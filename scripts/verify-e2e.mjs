import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { io } = require(path.join(rootDir, 'apps/frontend/node_modules/socket.io-client'));

const GATEWAY = process.env.GATEWAY_URL || 'http://127.0.0.1:3000';
const WS_URL = process.env.WS_URL || 'http://127.0.0.1:3003';
const FRONTEND = process.env.FRONTEND_URL || 'http://127.0.0.1:3100';

async function waitForHealth(url, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.text();
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function waitForAllServices(timeoutMs = 45000) {
  const start = Date.now();
  let lastAgg = null;
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${GATEWAY}/api/health`);
      if (res.ok) {
        lastAgg = await res.json();
        if (lastAgg?.services?.every((s) => s.reachable === true)) {
          return lastAgg;
        }
      }
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Timed out waiting for downstream services: ${JSON.stringify(lastAgg)}`);
}

async function run() {
  console.log('1. Checking API Gateway & all downstream services...');
  await waitForHealth(`${GATEWAY}/health`);
  const agg = await waitForAllServices();
  for (const svc of agg.services) {
    assert.equal(svc.reachable, true, `Expected ${svc.service} to be reachable`);
  }
  console.log('   All 4 downstream services reachable via API Gateway.');

  console.log('2. Logging in as Demo Customer & Demo Admin...');
  const loginRes = await fetch(`${GATEWAY}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'customer@novacart.dev', password: 'Customer123!' }),
  });
  assert.equal(loginRes.status, 201);
  const customerAuth = await loginRes.json();
  const customerToken = customerAuth.accessToken;
  assert.ok(customerToken, 'Expected customer JWT');

  const adminRes = await fetch(`${GATEWAY}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'admin@novacart.dev', password: 'Admin123!' }),
  });
  assert.equal(adminRes.status, 201);
  const adminToken = (await adminRes.json()).accessToken;

  console.log('3. Fetching Teammate Inventory Service catalog...');
  const productsRes = await fetch(`${GATEWAY}/api/inventory/products`);
  assert.equal(productsRes.status, 200);
  const products = await productsRes.json();
  assert.ok(products.length >= 4, 'Expected seeded inventory products');
  const laptop = products.find((p) => p.sku === 'NC-LAPTOP-01');
  assert.ok(laptop, 'Expected NC-LAPTOP-01');
  const initialStock = laptop.stock;

  console.log('4. Connecting Socket.IO client to Notifications Service...');
  const socket = io(WS_URL, {
    auth: { token: customerToken },
    transports: ['websocket'],
  });

  await new Promise((resolve, reject) => {
    socket.on('connect', resolve);
    socket.on('connect_error', reject);
    setTimeout(() => reject(new Error('WS connect timeout')), 10000);
  });

  const receivedUserNotifications = [];
  const receivedOrderUpdates = [];
  socket.on('notification:new', (ev) => receivedUserNotifications.push(ev));
  socket.on('order:update', (ev) => receivedOrderUpdates.push(ev));

  console.log('5. Creating order (tests Orders -> Inventory reserve + Notifications WS push)...');
  const orderRes = await fetch(`${GATEWAY}/api/orders`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      Authorization: `Bearer ${customerToken}`,
    },
    body: JSON.stringify({
      items: [{ sku: 'NC-LAPTOP-01', quantity: 2 }],
      shippingAddress: '123 SOA Verification St, Cairo',
    }),
  });
  assert.equal(orderRes.status, 201);
  const orderBody = await orderRes.json();
  assert.equal(orderBody.success, true, 'Expected TransformLoggingInterceptor envelope');
  const order = orderBody.data;
  assert.equal(order.status, 'PENDING');

  // Verify Teammate Inventory stock decreased by 2
  const laptopAfterOrder = await (await fetch(`${GATEWAY}/api/inventory/products/NC-LAPTOP-01`)).json();
  assert.equal(laptopAfterOrder.stock, initialStock - 2, 'Expected stock decremented by 2');

  // Subscribe to order room and trigger status advance
  socket.emit('subscribeOrder', { orderId: order._id });
  await new Promise((r) => setTimeout(r, 300));

  console.log('6. Verifying NestJS Guards (RolesGuard 403 for customer, 200 for admin) & ParseObjectIdPipe (400)...');
  const badIdRes = await fetch(`${GATEWAY}/api/orders/not-an-object-id`, {
    headers: { Authorization: `Bearer ${customerToken}` },
  });
  assert.equal(badIdRes.status, 400, 'ParseObjectIdPipe should reject invalid ObjectId');

  const forbiddenRes = await fetch(`${GATEWAY}/api/orders/${order._id}/status`, {
    method: 'PATCH',
    headers: {
      'content-type': 'application/json',
      Authorization: `Bearer ${customerToken}`,
    },
    body: JSON.stringify({ status: 'CONFIRMED' }),
  });
  assert.equal(forbiddenRes.status, 403, 'RolesGuard should block customer from admin status update');

  const adminPatchRes = await fetch(`${GATEWAY}/api/orders/${order._id}/status`, {
    method: 'PATCH',
    headers: {
      'content-type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ status: 'CONFIRMED', note: 'Verified by Admin E2E' }),
  });
  assert.equal(adminPatchRes.status, 200);

  await new Promise((r) => setTimeout(r, 500));
  assert.ok(receivedUserNotifications.length >= 2, 'Expected WS user notification events');
  assert.ok(
    receivedOrderUpdates.some((ev) => ev.status === 'CONFIRMED'),
    'Expected real-time WS order:update for CONFIRMED status',
  );
  console.log('   Real-time WebSocket events verified!');

  console.log('7. Cancelling order and verifying Teammate Inventory stock release...');
  const cancelRes = await fetch(`${GATEWAY}/api/orders/${order._id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${customerToken}` },
  });
  assert.equal(cancelRes.status, 200);
  const laptopAfterCancel = await (await fetch(`${GATEWAY}/api/inventory/products/NC-LAPTOP-01`)).json();
  assert.equal(laptopAfterCancel.stock, initialStock, 'Expected stock restored on order cancellation');

  socket.disconnect();

  console.log('8. Checking Next.js SSG (/about), ISR (/catalog), SSR (/orders), CSR (/track) routes...');
  await waitForHealth(FRONTEND);
  for (const route of ['/about', '/catalog', '/orders', '/track', '/checkout', '/login']) {
    const pageRes = await fetch(`${FRONTEND}${route}`, {
      headers: route === '/orders' ? { Cookie: `novacart_token=${customerToken}` } : undefined,
    });
    assert.equal(pageRes.status, 200, `Expected HTTP 200 for Next.js route ${route}`);
    const html = await pageRes.text();
    assert.ok(html.length > 500, `Expected rendered HTML for ${route}`);
  }
  console.log('\nALL END-TO-END CHECKS PASSED!');
}

run().catch((err) => {
  console.error('\nE2E Verification failed:', err);
  process.exit(1);
});
