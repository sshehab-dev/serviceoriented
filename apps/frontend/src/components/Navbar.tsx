'use client';

import {
  Bell,
  Hexagon,
  LogIn,
  LogOut,
  Search,
  ShoppingBag,
  Wifi,
} from 'lucide-react';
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
  const [searchQuery, setSearchQuery] = useState('');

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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/catalog?q=${encodeURIComponent(q)}` : '/catalog');
  };

  const navLinks = [
    { href: '/catalog', label: 'Store', badge: 'ISR' },
    { href: '/orders', label: 'Orders', badge: 'SSR' },
    { href: '/track', label: 'Live Track', badge: 'CSR+WS' },
    { href: '/about', label: 'Architecture', badge: 'SSG' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        {/* Original Geometric Brand Mark */}
        <div className="flex items-center gap-6">
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-emerald-700 text-white shadow-sm transition group-hover:scale-105">
              <Hexagon className="h-5 w-5 stroke-[2.2]" />
            </span>
            <div className="leading-none">
              <div className="flex items-center gap-1.5">
                <span className="text-base font-black tracking-tight text-slate-900 sm:text-lg">
                  SHEHAB STORE
                </span>
                <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  SOA
                </span>
              </div>
              <span className="text-[10px] font-medium tracking-wide text-slate-500">
                Curated Hardware &amp; Microservices
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => {
              const active = pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span>{link.label}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                      active
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {link.badge}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Clean Modern Search Pill */}
        <form
          onSubmit={handleSearch}
          className="order-last flex w-full flex-1 items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 focus-within:border-emerald-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-600/15 md:order-none md:max-w-sm"
        >
          <Search className="mr-2 h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search laptops, headphones, 4K gear..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            className="ml-2 rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            Find
          </button>
        </form>

        {/* Right Status + Bell + Bag + Auth */}
        <div className="flex items-center gap-2.5">
          {user && (
            <span
              title="WebSocket connection to Notifications Service"
              className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold xl:inline-flex ${
                wsConnected
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              <Wifi className="h-3.5 w-3.5" />
              {wsConnected ? 'WS Live' : 'WS Connecting'}
            </span>
          )}

          {/* Bag */}
          <Link
            href="/checkout"
            className="relative flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
          >
            <ShoppingBag className="h-4 w-4 text-emerald-700" />
            <span className="hidden sm:inline">Bag</span>
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[11px] font-bold text-white">
              {cartCount}
            </span>
          </Link>

          {/* Notifications */}
          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="relative flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 shadow-sm hover:bg-slate-50"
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
                <div className="absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl">
                  <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Real-Time Alerts
                    </span>
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-500">
                        No alerts yet. Place or update an order!
                      </p>
                    ) : (
                      notifications.map((n, idx) => (
                        <Link
                          key={n.id || n._id || idx}
                          href={`/track?orderId=${n.orderId}`}
                          onClick={() => setDropdownOpen(false)}
                          className="block rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-xs transition hover:border-emerald-200 hover:bg-emerald-50/40"
                        >
                          <div className="font-bold text-slate-900">{n.title}</div>
                          <div className="mt-0.5 text-slate-600">{n.message}</div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Account */}
          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden text-xs font-semibold text-slate-600 xl:inline">
                {user.fullName.split(' ')[0]}
              </span>
              <button
                type="button"
                onClick={() => {
                  clearAuthSession();
                  router.push('/login');
                }}
                className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Compact Navigation Row */}
      <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-1.5 lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto text-xs">
          {navLinks.map((link) => {
            const active = pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`shrink-0 rounded-lg px-2.5 py-1 font-semibold ${
                  active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}
