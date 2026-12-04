'use client';

import { ShoppingBag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CartItem, getAuthToken, getCart, saveCart } from '@/lib/client-auth';
import { API_GATEWAY_URL } from '@/lib/config';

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
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <span className="inline-block rounded-full bg-amber-600 px-3 py-1 text-xs font-bold text-white">
          Rendering Method: CSR (Client-Side Rendering)
        </span>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">Shopping Cart &amp; Checkout</h1>
        <p className="mt-1 text-sm text-slate-700">
          Placing an order calls <strong>Orders Service</strong>, which synchronously reserves
          stock in the Teammate <strong>Inventory Service</strong> and broadcasts a live WebSocket
          event via <strong>Notifications Service</strong>.
        </p>
      </div>

      {cart.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-slate-600">Your cart is empty.</p>
          <Link
            href="/catalog"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Browse Catalog (ISR)
          </Link>
        </div>
      ) : (
        <form onSubmit={handlePlaceOrder} className="space-y-6">
          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {cart.map((item) => (
              <div key={item.sku} className="flex items-center justify-between p-4">
                <div>
                  <div className="font-semibold text-slate-900">{item.name}</div>
                  <div className="font-mono text-xs text-slate-500">
                    {item.sku} • ${item.price} each
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => updateQty(item.sku, -1)}
                    className="h-7 w-7 rounded border border-slate-300 text-sm font-bold hover:bg-slate-50"
                  >
                    -
                  </button>
                  <span className="w-6 text-center text-sm font-semibold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.sku, 1)}
                    className="h-7 w-7 rounded border border-slate-300 text-sm font-bold hover:bg-slate-50"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => updateQty(item.sku, -item.quantity)}
                    className="ml-2 text-rose-500 hover:text-rose-700"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Shipping Address
              </label>
              <input
                type="text"
                required
                minLength={5}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <span className="text-base font-semibold text-slate-700">Order Total</span>
              <span className="text-2xl font-bold text-slate-900">${total.toFixed(2)}</span>
            </div>

            {error && (
              <div className="rounded-lg bg-rose-50 p-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{loading ? 'Reserving Stock & Creating Order...' : 'Place Order'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
