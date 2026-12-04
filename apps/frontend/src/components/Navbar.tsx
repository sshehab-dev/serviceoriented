'use client';

import { Bell, LogIn, LogOut, Package, ShoppingCart, Wifi } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  AuthUser,
  clearAuthSession,
  getAuthToken,
  getAuthUser,
  getCart,
} from '@/lib/client-auth';
import { API_GATEWAY_URL, WS_URL } from '@/lib/config';

interface LiveNotification {
  id?: string;
  _id?: string;
  orderId: string;
  orderNumber: string;
  title: string;
  message: string;
  status: string;
  read?: boolean;
  timestamp?: string;
  createdAt?: string;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [notifications, setNotifications] = useState<LiveNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [wsConnected, setWsConnected] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const syncLocalState = () => {
    setUser(getAuthUser());
    const total = getCart().reduce((sum, item) => sum + item.quantity, 0);
    setCartCount(total);
  };

  useEffect(() => {
    syncLocalState();
    window.addEventListener('novacart-auth-changed', syncLocalState);
    window.addEventListener('novacart-cart-changed', syncLocalState);
    return () => {
      window.removeEventListener('novacart-auth-changed', syncLocalState);
      window.removeEventListener('novacart-cart-changed', syncLocalState);
    };
  }, []);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setNotifications([]);
      setUnreadCount(0);
      setWsConnected(false);
      return;
    }

    fetch(`${API_GATEWAY_URL}/notifications`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => {
        const list: LiveNotification[] = body?.data || [];
        setNotifications(list);
        setUnreadCount(list.filter((n) => !n.read).length);
      })
      .catch(() => {});

    const socket: Socket = io(WS_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => setWsConnected(true));
    socket.on('disconnect', () => setWsConnected(false));
    socket.on('notification:new', (event: LiveNotification) => {
      setNotifications((prev) => [event, ...prev].slice(0, 15));
      setUnreadCount((prev) => prev + 1);
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const markAllRead = async () => {
    const token = getAuthToken();
    if (!token) return;
    await fetch(`${API_GATEWAY_URL}/notifications/read-all`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const navLinks = [
    { href: '/catalog', label: 'Catalog', badge: 'ISR' },
    { href: '/orders', label: 'Orders', badge: 'SSR' },
    { href: '/track', label: 'Live Track', badge: 'CSR + WS' },
    { href: '/about', label: 'Architecture', badge: 'SSG' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Package className="h-4 w-4" />
            </span>
            <span>NovaCart SOA</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => {
              const active = pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span>{link.label}</span>
                  <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                    {link.badge}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <span
              title="WebSocket connection to Notifications Service"
              className={`hidden items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium sm:inline-flex ${
                wsConnected
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              <Wifi className="h-3.5 w-3.5" />
              {wsConnected ? 'WS Live' : 'WS Connecting'}
            </span>
          )}

          <Link
            href="/checkout"
            className="relative flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="relative flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Real-Time Notifications
                    </span>
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-xs font-medium text-indigo-600 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-500">
                        No notifications yet. Place or update an order!
                      </p>
                    ) : (
                      notifications.map((n, idx) => (
                        <Link
                          key={n.id || n._id || idx}
                          href={`/track?orderId=${n.orderId}`}
                          onClick={() => setDropdownOpen(false)}
                          className="block rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-xs hover:bg-indigo-50"
                        >
                          <div className="font-semibold text-slate-900">{n.title}</div>
                          <div className="mt-0.5 text-slate-600">{n.message}</div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden text-xs font-medium text-slate-600 lg:inline">
                {user.fullName} ({user.role})
              </span>
              <button
                type="button"
                onClick={() => {
                  clearAuthSession();
                  router.push('/login');
                }}
                className="flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <LogIn className="h-4 w-4" />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
