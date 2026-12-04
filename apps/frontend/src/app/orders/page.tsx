import { cookies } from 'next/headers';
import Link from 'next/link';
import { API_GATEWAY_INTERNAL_URL } from '@/lib/config';

export const dynamic = 'force-dynamic';

interface OrderRecord {
  _id: string;
  orderNumber: string;
  customerEmail: string;
  totalAmount: number;
  status: string;
  shippingAddress: string;
  createdAt: string;
  items: Array<{ sku: string; name: string; quantity: number; unitPrice: number }>;
}

async function fetchServerOrders(token: string): Promise<{
  orders: OrderRecord[];
  error?: string;
}> {
  try {
    const res = await fetch(`${API_GATEWAY_INTERNAL_URL}/orders`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    const body = await res.json();
    if (!res.ok) {
      return { orders: [], error: body?.message || `HTTP ${res.status}` };
    }
    return { orders: (body?.data || []) as OrderRecord[] };
  } catch {
    return { orders: [], error: 'Orders Service via API Gateway is currently unreachable' };
  }
}

export default async function OrdersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('novacart_token')?.value;
  const renderedAt = new Date().toISOString();

  if (!token) {
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
          <span className="inline-block rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
            Rendering Method: SSR (Server-Side Rendering — force-dynamic)
          </span>
          <h1 className="mt-3 text-2xl font-bold text-slate-900">Order History Dashboard</h1>
          <p className="mt-1 text-xs text-emerald-900">
            Rendered on server at: <code>{renderedAt}</code>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="text-lg font-bold text-slate-900">Sign in required for SSR Orders</h2>
          <p className="mt-2 text-sm text-slate-600">
            This SSR page reads your <code>novacart_token</code> cookie on the server on every
            request. Log in first to view your live orders.
          </p>
          <Link
            href="/login"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const { orders, error } = await fetchServerOrders(decodeURIComponent(token));

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-block rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
            Rendering Method: SSR (Server-Side Rendering — force-dynamic)
          </span>
          <span className="text-xs font-medium text-emerald-900">
            Rendered on server at: <code>{renderedAt}</code>
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">Order History Dashboard</h1>
        <p className="mt-1 text-sm text-slate-700">
          Fetched fresh on the server from <strong>Orders Service</strong> on every request with{' '}
          <code>cache: &apos;no-store&apos;</code>.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-slate-600">No orders placed yet.</p>
          <Link
            href="/catalog"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Shop Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-base font-bold text-slate-900">
                    {order.orderNumber}
                  </span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                    {order.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Ship to: {order.shippingAddress}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-lg font-bold text-slate-900">
                    ${order.totalAmount.toFixed(2)}
                  </div>
                  <div className="text-xs text-slate-400">
                    {new Date(order.createdAt).toLocaleString()}
                  </div>
                </div>
                <Link
                  href={`/track?orderId=${order._id}`}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Track Live (WS)
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
