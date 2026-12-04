'use client';

import {
  CheckCircle2,
  FastForward,
  Package,
  Radio,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { getAuthToken } from '@/lib/client-auth';
import { API_GATEWAY_URL, getProductVisual, WS_URL } from '@/lib/config';

interface OrderItem {
  sku: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

interface OrderRecord {
  _id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  shippingAddress: string;
  items: OrderItem[];
  timeline: Array<{ status: string; note: string; timestamp: string }>;
}

interface LiveEvent {
  eventType: string;
  orderNumber: string;
  status: string;
  title: string;
  message: string;
  timestamp: string;
}

const STEPS = ['PENDING', 'CONFIRMED', 'PACKING', 'SHIPPED', 'DELIVERED'];

function TrackContent() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get('orderId') || '';

  const [token, setToken] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState(initialOrderId);
  const [activeOrder, setActiveOrder] = useState<OrderRecord | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [socketId, setSocketId] = useState<string>('');
  const [liveEvents, setLiveEvents] = useState<LiveEvent[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const loadOrders = useCallback(
    async (authToken: string) => {
      try {
        const res = await fetch(`${API_GATEWAY_URL}/orders`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const body = await res.json();
        if (res.ok && Array.isArray(body?.data)) {
          setOrders(body.data);
          if (!selectedOrderId && body.data.length > 0) {
            setSelectedOrderId(body.data[0]._id);
          }
        }
      } catch {
        setError('Could not load orders from API Gateway');
      }
    },
    [selectedOrderId],
  );

  const loadOrderDetail = useCallback(async (authToken: string, orderId: string) => {
    if (!orderId) return;
    try {
      const res = await fetch(`${API_GATEWAY_URL}/orders/${orderId}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const body = await res.json();
      if (res.ok && body?.data) {
        setActiveOrder(body.data);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const t = getAuthToken();
    setToken(t);
    if (t) {
      loadOrders(t);
    }
  }, [loadOrders]);

  useEffect(() => {
    if (token && selectedOrderId) {
      loadOrderDetail(token, selectedOrderId);
    }
  }, [token, selectedOrderId, loadOrderDetail]);

  useEffect(() => {
    if (!token || !selectedOrderId) return;

    const socket: Socket = io(WS_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      setWsConnected(true);
      setSocketId(socket.id || '');
      socket.emit('subscribeOrder', { orderId: selectedOrderId });
    });

    socket.on('disconnect', () => {
      setWsConnected(false);
    });

    socket.on('order:update', (event: LiveEvent) => {
      setLiveEvents((prev) => [event, ...prev]);
      loadOrderDetail(token, selectedOrderId);
    });

    return () => {
      socket.emit('unsubscribeOrder', { orderId: selectedOrderId });
      socket.disconnect();
    };
  }, [token, selectedOrderId, loadOrderDetail]);

  const handleAdvanceStatus = async () => {
    if (!token || !selectedOrderId) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch(
        `${API_GATEWAY_URL}/orders/${selectedOrderId}/advance-demo`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const body = await res.json();
      if (!res.ok) throw new Error(body?.message || 'Cannot advance status');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to advance');
    } finally {
      setBusy(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!token || !selectedOrderId) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`${API_GATEWAY_URL}/orders/${selectedOrderId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.message || 'Cannot cancel order');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel');
    } finally {
      setBusy(false);
    }
  };

  if (!token) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-10 text-center shadow-sm">
        <Package className="mx-auto h-12 w-12 text-slate-300" />
        <h2 className="mt-3 text-lg font-bold text-[#0F1111]">
          Sign in to track your SHEHAB STORE package live
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Log in with the Demo Customer account and place an order to watch live Socket.IO
          WebSocket events.
        </p>
        <Link
          href="/login"
          className="amazon-btn-primary mt-5 inline-block rounded-full border px-6 py-2.5 text-sm font-bold shadow-sm"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const currentStepIdx = activeOrder ? STEPS.indexOf(activeOrder.status) : -1;

  return (
    <div className="space-y-5">
      {/* Header Strip */}
      <div className="rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-[#0F1111]">
              Live Package Tracking &amp; Event Stream
            </h1>
            <p className="mt-0.5 text-xs text-slate-600">
              Subscribed to Socket.IO room <code>order:{selectedOrderId || '...'}</code> on{' '}
              <strong>Notifications Service</strong>. Trigger a status update to observe zero-refresh
              real-time push events.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#232F3E] px-3 py-1 text-xs font-bold text-[#FF9900]">
              CSR + WebSockets
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                wsConnected
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              <Radio className="h-3.5 w-3.5" />
              {wsConnected
                ? `WebSocket Connected (${socketId})`
                : 'Connecting to Socket.IO...'}
            </span>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Select Order:
          </label>
          <select
            value={selectedOrderId}
            onChange={(e) => {
              setSelectedOrderId(e.target.value);
              setLiveEvents([]);
            }}
            className="rounded-md border border-slate-300 bg-[#F0F2F2] px-3 py-2 text-sm font-semibold text-[#0F1111]"
          >
            {orders.length === 0 && <option value="">No orders found</option>}
            {orders.map((o) => (
              <option key={o._id} value={o._id}>
                {o.orderNumber} — {o.status} (${o.totalAmount.toFixed(2)})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => loadOrders(token)}
            className="rounded-md border border-slate-300 bg-white p-2 text-slate-600 hover:bg-slate-50"
            title="Refresh order list"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>

        {activeOrder && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={
                busy ||
                activeOrder.status === 'DELIVERED' ||
                activeOrder.status === 'CANCELLED'
              }
              onClick={handleAdvanceStatus}
              className="amazon-btn-primary inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold shadow-sm disabled:opacity-40"
            >
              <FastForward className="h-3.5 w-3.5" />
              <span>Advance Order Status (Live WS Push)</span>
            </button>
            <button
              type="button"
              disabled={
                busy ||
                activeOrder.status === 'SHIPPED' ||
                activeOrder.status === 'DELIVERED' ||
                activeOrder.status === 'CANCELLED'
              }
              onClick={handleCancelOrder}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-40"
            >
              <XCircle className="h-3.5 w-3.5" />
              <span>Cancel &amp; Release Stock</span>
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {activeOrder && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            {/* Stepper + Items */}
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <div className="font-mono text-lg font-black text-[#0F1111]">
                    {activeOrder.orderNumber}
                  </div>
                  <div className="text-xs text-slate-600">
                    Shipping to: <span className="font-medium">{activeOrder.shippingAddress}</span>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    activeOrder.status === 'CANCELLED'
                      ? 'bg-rose-100 text-rose-700'
                      : activeOrder.status === 'DELIVERED'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-[#C7511F]'
                  }`}
                >
                  {activeOrder.status}
                </span>
              </div>

              {/* Amazon-style Progress Track */}
              <div className="mt-6 grid grid-cols-5 gap-2">
                {STEPS.map((step, idx) => {
                  const completed =
                    activeOrder.status !== 'CANCELLED' && currentStepIdx >= idx;
                  return (
                    <div key={step} className="text-center">
                      <div className="mb-2 flex justify-center">
                        <CheckCircle2
                          className={`h-5 w-5 ${
                            completed ? 'text-[#007600]' : 'text-slate-300'
                          }`}
                        />
                      </div>
                      <div
                        className={`h-2 rounded-full transition-all ${
                          completed ? 'bg-[#007600]' : 'bg-slate-200'
                        }`}
                      />
                      <div
                        className={`mt-2 text-[11px] font-bold ${
                          completed ? 'text-[#007600]' : 'text-slate-400'
                        }`}
                      >
                        {step}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Items inside Order */}
              <div className="mt-6 border-t border-slate-100 pt-4">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Items in This Shipment
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {activeOrder.items.map((item, idx) => {
                    const visual = getProductVisual(item.sku, item.unitPrice);
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-3 rounded-md border border-slate-100 bg-[#F7F8F8] p-2.5"
                      >
                        <img
                          src={visual.image}
                          alt={item.name}
                          className="h-12 w-12 rounded bg-white object-contain p-1"
                        />
                        <div className="min-w-0 text-xs">
                          <div className="truncate font-bold text-[#0F1111]">
                            {item.name}
                          </div>
                          <div className="text-slate-500">
                            Qty {item.quantity} • ${item.unitPrice.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Persisted Order Timeline */}
              <div className="mt-6 border-t border-slate-100 pt-4">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Persisted Order Timeline (novacart_orders)
                </h3>
                <ul className="mt-3 space-y-2">
                  {activeOrder.timeline.map((entry, idx) => (
                    <li
                      key={idx}
                      className="flex items-start justify-between rounded-md bg-[#F7F8F8] px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-bold text-[#0F1111]">{entry.status}</span>
                        <span className="ml-2 text-slate-600">{entry.note}</span>
                      </div>
                      <span className="text-slate-400">
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right: Socket.IO Event Stream */}
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#0F1111]">
              <Radio className="h-4 w-4 text-[#007600]" />
              <span>Real-Time WebSocket Feed</span>
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Incoming <code>order:update</code> events received live over Socket.IO.
            </p>
            <div className="mt-4 space-y-2.5">
              {liveEvents.length === 0 ? (
                <p className="rounded-md bg-[#F7F8F8] p-4 text-center text-xs text-slate-500">
                  Listening for live events... Click &ldquo;Advance Order Status&rdquo; to
                  push a WebSocket event.
                </p>
              ) : (
                liveEvents.map((ev, idx) => (
                  <div
                    key={idx}
                    className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-bold text-emerald-900">
                      <span>{ev.eventType}</span>
                      <span>{ev.status}</span>
                    </div>
                    <div className="mt-1 text-emerald-800">{ev.message}</div>
                    <div className="mt-1 text-[10px] text-emerald-600">
                      {new Date(ev.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-slate-500">
          Loading package tracker...
        </div>
      }
    >
      <TrackContent />
    </Suspense>
  );
}
