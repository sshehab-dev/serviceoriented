import { PackageCheck, Radio } from 'lucide-react';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { API_GATEWAY_INTERNAL_URL, getProductVisual } from '@/lib/config';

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
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <div>
            <h1 className="text-2xl font-black text-[#0F1111]">Your Orders</h1>
            <p className="mt-0.5 text-xs text-slate-600">
              Server-rendered at: <code>{renderedAt}</code>
            </p>
          </div>
          <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
            SSR (force-dynamic)
          </span>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center shadow-sm">
          <PackageCheck className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-3 text-lg font-bold text-[#0F1111]">
            Sign in to view your SHEHAB STORE orders
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            This SSR page reads your <code>novacart_token</code> HTTP cookie on the server on
            every request. Log in first to view your live order history.
          </p>
          <Link
            href="/login"
            className="amazon-btn-primary mt-5 inline-block rounded-full border px-6 py-2.5 text-sm font-bold shadow-sm"
          >
            Sign In to Your Account
          </Link>
        </div>
      </div>
    );
  }

  const { orders, error } = await fetchServerOrders(decodeURIComponent(token));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-[#0F1111]">Your Orders</h1>
          <p className="mt-0.5 text-xs text-slate-600">
            Fetched live on the server from <strong>Orders Service</strong> with{' '}
            <code>cache: &apos;no-store&apos;</code> • Rendered: <code>{renderedAt.slice(11, 19)}Z</code>
          </p>
        </div>
        <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
          SSR (Server-Side Rendering)
        </span>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="text-sm text-slate-600">You have not placed any orders yet.</p>
          <Link
            href="/catalog"
            className="amazon-btn-primary mt-4 inline-block rounded-full border px-6 py-2 text-sm font-bold"
          >
            Shop SHEHAB STORE Deals
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="overflow-hidden rounded-lg border border-slate-300 bg-white shadow-sm"
            >
              {/* Amazon Order Card Header Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-[#F0F2F2] px-5 py-3 text-xs text-slate-600">
                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-500">
                      Order Placed
                    </div>
                    <div className="font-semibold text-[#0F1111]">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-500">
                      Total
                    </div>
                    <div className="font-bold text-[#0F1111]">
                      ${order.totalAmount.toFixed(2)}
                    </div>
                  </div>
                  <div className="hidden sm:block">
                    <div className="text-[10px] font-bold uppercase text-slate-500">
                      Ship To
                    </div>
                    <div className="max-w-xs truncate font-semibold text-[#007185]">
                      {order.shippingAddress}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-[10px] font-bold uppercase text-slate-500">
                      Order #
                    </div>
                    <div className="font-mono font-bold text-[#0F1111]">
                      {order.orderNumber}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      order.status === 'CANCELLED'
                        ? 'bg-rose-100 text-rose-700'
                        : order.status === 'DELIVERED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-[#C7511F]'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Order Card Items Body */}
              <div className="flex flex-col justify-between gap-4 p-5 md:flex-row md:items-center">
                <div className="space-y-3">
                  {order.items.map((item, idx) => {
                    const visual = getProductVisual(item.sku, item.unitPrice);
                    return (
                      <div key={idx} className="flex items-center gap-3">
                        <Link
                          href={`/catalog/${encodeURIComponent(item.sku)}`}
                          className="flex h-16 w-16 shrink-0 items-center justify-center rounded border border-slate-100 bg-[#F7F8F8] p-1.5"
                        >
                          <img
                            src={visual.image}
                            alt={item.name}
                            className="h-full w-full object-contain"
                          />
                        </Link>
                        <div>
                          <Link
                            href={`/catalog/${encodeURIComponent(item.sku)}`}
                            className="text-sm font-bold text-[#007185] hover:text-[#C7511F] hover:underline"
                          >
                            {item.name}
                          </Link>
                          <div className="text-xs text-slate-500">
                            Qty: {item.quantity} • ${item.unitPrice.toFixed(2)} each
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link
                    href={`/track?orderId=${order._id}`}
                    className="amazon-btn-primary inline-flex items-center gap-1.5 rounded-full border px-5 py-2 text-xs font-bold shadow-sm"
                  >
                    <Radio className="h-3.5 w-3.5" />
                    <span>Track package (Live WS)</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
