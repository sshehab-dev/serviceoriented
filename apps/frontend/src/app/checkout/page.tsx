'use client';

import { Lock, ShieldCheck, ShoppingBag, Trash2, Truck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CartItem, getAuthToken, getCart, saveCart } from '@/lib/client-auth';
import { API_GATEWAY_URL, getProductVisual } from '@/lib/config';

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [shippingAddress, setShippingAddress] = useState(
    'Building 4, Smart Village Tech Campus, Giza',
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setCart(getCart());
  }, []);

  const updateQty = (sku: string, delta: number) => {
    const next = cart
      .map((item) =>
        item.sku === sku ? { ...item, quantity: item.quantity + delta } : item,
      )
      .filter((item) => item.quantity > 0);
    setCart(next);
    saveCart(next);
  };

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getAuthToken();
    if (!token) {
      router.push('/login');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_GATEWAY_URL}/orders`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: cart.map((i) => ({ sku: i.sku, quantity: i.quantity })),
          shippingAddress,
        }),
      });

      const body = await res.json();
      if (!res.ok) {
        throw new Error(body?.message || 'Failed to place order');
      }

      const createdOrder = body?.data;
      saveCart([]);
      setCart([]);
      router.push(`/track?orderId=${createdOrder._id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-[#0F1111]">
            SHEHAB STORE Shopping Cart
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            Checkout synchronizes <strong>Orders Service</strong>, reserves stock in{' '}
            <strong>Inventory Service</strong>, and triggers a live WebSocket notification.
          </p>
        </div>
        <span className="rounded-full bg-[#232F3E] px-3 py-1 text-xs font-bold text-[#FF9900]">
          CSR (Client-Side Rendering)
        </span>
      </div>

      {cart.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-12 text-center shadow-sm">
          <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-3 text-lg font-bold text-[#0F1111]">
            Your SHEHAB STORE Cart is empty
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Explore our laptops, studio audio, monitors, and accessories to get started.
          </p>
          <Link
            href="/catalog"
            className="amazon-btn-primary mt-5 inline-block rounded-full border px-6 py-2.5 text-sm font-bold shadow-sm"
          >
            Shop Today&apos;s Deals
          </Link>
        </div>
      ) : (
        <form onSubmit={handlePlaceOrder} className="grid gap-6 lg:grid-cols-12">
          {/* Left: Cart Line Items */}
          <div className="space-y-4 lg:col-span-8">
            <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white shadow-sm">
              {cart.map((item) => {
                const visual = getProductVisual(item.sku, item.price);
                return (
                  <div
                    key={item.sku}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <Link
                        href={`/catalog/${encodeURIComponent(item.sku)}`}
                        className="flex h-24 w-24 shrink-0 items-center justify-center rounded-md bg-[#F7F8F8] p-2"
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
                          className="text-base font-bold text-[#0F1111] hover:text-[#C7511F]"
                        >
                          {item.name}
                        </Link>
                        <div className="mt-0.5 text-xs font-semibold text-[#007600]">
                          In Stock • SHEHAB Express FREE Delivery
                        </div>
                        <div className="mt-1 font-mono text-[11px] text-slate-500">
                          SKU: {item.sku} • ${item.price}.00 each
                        </div>

                        <div className="mt-3 flex items-center gap-3">
                          <div className="inline-flex items-center rounded-full border border-slate-300 bg-[#F0F2F2]">
                            <button
                              type="button"
                              onClick={() => updateQty(item.sku, -1)}
                              className="px-3 py-1 text-sm font-bold hover:bg-slate-200 rounded-l-full"
                            >
                              -
                            </button>
                            <span className="px-3 text-xs font-bold">
                              Qty: {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.sku, 1)}
                              className="px-3 py-1 text-sm font-bold hover:bg-slate-200 rounded-r-full"
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => updateQty(item.sku, -item.quantity)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#007185] hover:text-[#B12704] hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-bold text-[#0F1111]">
                        ${(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Amazon Order Summary Box */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 rounded-md bg-emerald-50 p-2.5 text-xs font-semibold text-[#007600]">
                <Truck className="h-4 w-4 shrink-0" />
                <span>Your order qualifies for FREE SHEHAB Express Shipping.</span>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
                  Shipping Address
                </label>
                <input
                  type="text"
                  required
                  minLength={5}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5 border-t border-slate-100 pt-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Items ({totalCount}):</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Express Shipping:</span>
                  <span className="font-semibold text-[#007600]">FREE</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2 text-lg font-bold text-[#B12704]">
                  <span>Order Total:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              {error && (
                <div className="rounded-md border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="amazon-btn-primary flex w-full items-center justify-center gap-2 rounded-full border py-2.5 text-sm font-bold shadow-sm disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{loading ? 'Reserving Stock & Placing Order...' : 'Place Your Order'}</span>
              </button>

              <div className="space-y-1 pt-1 text-[11px] text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Lock className="h-3 w-3" />
                  <span>Protected by API Gateway JWT Guard</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3 w-3" />
                  <span>Atomic stock reservation on Inventory Service</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
