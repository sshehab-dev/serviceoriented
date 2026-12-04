'use client';

import {
  Bell,
  ChevronDown,
  LogIn,
  LogOut,
  MapPin,
  Package,
  Search,
  ShoppingCart,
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
  const [searchCategory, setSearchCategory] = useState('All');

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
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (searchCategory !== 'All') params.set('category', searchCategory);
    const qs = params.toString();
    router.push(qs ? `/catalog?${qs}` : '/catalog');
  };

  const firstName = user?.fullName?.split(' ')[0] || 'Sign in';

  const subLinks = [
    { href: '/catalog', label: 'All Deals', badge: 'ISR' },
    { href: '/catalog?category=Laptops', label: 'Laptops' },
    { href: '/catalog?category=Audio', label: 'Audio' },
    { href: '/catalog?category=Monitors', label: 'Monitors' },
    { href: '/catalog?category=Accessories', label: 'Accessories' },
    { href: '/orders', label: 'Your Orders', badge: 'SSR' },
    { href: '/track', label: 'Live Track', badge: 'CSR+WS' },
    { href: '/about', label: 'Architecture', badge: 'SSG' },
  ];

  return (
    <header className="sticky top-0 z-50 shadow-md">
      {/* Main Amazon-style Top Bar */}
      <div className="bg-[#131921] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-2.5 lg:flex-nowrap">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 rounded border border-transparent px-2 py-1 hover:border-white/60"
          >
            <div className="relative flex flex-col leading-none">
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-black tracking-tight text-white sm:text-xl">
                  SHEHAB
                </span>
                <span className="text-lg font-extrabold tracking-tight text-[#FF9900] sm:text-xl">
                  STORE
                </span>
                <span className="ml-0.5 rounded bg-white/10 px-1 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-300">
                  SOA
                </span>
              </div>
              {/* Signature Amazon-like smile curve */}
              <svg
                viewBox="0 0 120 12"
                className="mt-0.5 h-2.5 w-28 text-[#FF9900]"
                fill="none"
              >
                <path
                  d="M6 2.5C36 10.5 82 10.5 111 3.5"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M105 1.5L113 3.3L108.5 9.5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </Link>

          {/* Deliver To */}
          <div className="hidden shrink-0 items-center gap-1.5 rounded border border-transparent px-2 py-1 text-xs hover:border-white/60 xl:flex">
            <MapPin className="h-4 w-4 text-slate-300" />
            <div className="leading-tight">
              <div className="text-[11px] text-slate-300">Deliver to</div>
              <div className="font-bold text-white">Cairo, Egypt</div>
            </div>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="order-last flex w-full flex-1 overflow-hidden rounded-md bg-white ring-2 ring-transparent focus-within:ring-[#FF9900] lg:order-none lg:w-auto"
          >
            <div className="relative hidden sm:block">
              <select
                aria-label="Search category"
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="h-10 appearance-none border-r border-slate-300 bg-[#E6E6E6] pl-3 pr-7 text-xs font-medium text-slate-700 hover:bg-slate-200 focus:outline-none"
              >
                <option value="All">All</option>
                <option value="Laptops">Laptops</option>
                <option value="Audio">Audio</option>
                <option value="Monitors">Monitors</option>
                <option value="Accessories">Accessories</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-3 h-3.5 w-3.5 text-slate-600" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search SHEHAB STORE — laptops, headphones, 4K monitors, docks..."
              className="h-10 flex-1 px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search catalog"
              className="flex h-10 w-12 items-center justify-center bg-[#FEBD69] text-[#131921] transition hover:bg-[#F3A847]"
            >
              <Search className="h-5 w-5 stroke-[2.4]" />
            </button>
          </form>

          {/* Right Controls */}
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Account */}
            {user ? (
              <div className="flex items-center gap-1">
                <Link
                  href="/orders"
                  className="hidden rounded border border-transparent px-2 py-1 leading-tight hover:border-white/60 sm:block"
                >
                  <div className="text-[11px] text-slate-300">
                    Hello, {firstName}
                  </div>
                  <div className="text-xs font-bold text-white">
                    Account &amp; Orders
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    clearAuthSession();
                    router.push('/login');
                  }}
                  title="Sign out"
                  className="flex items-center gap-1 rounded border border-white/20 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-white hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 rounded border border-transparent px-2.5 py-1 hover:border-white/60"
              >
                <LogIn className="h-4 w-4 text-[#FF9900]" />
                <div className="leading-tight">
                  <div className="text-[11px] text-slate-300">Hello, Guest</div>
                  <div className="text-xs font-bold text-white">Sign In</div>
                </div>
              </Link>
            )}

            {/* Returns & Orders */}
            <Link
              href="/orders"
              className="hidden rounded border border-transparent px-2 py-1 leading-tight hover:border-white/60 md:block"
            >
              <div className="text-[11px] text-slate-300">Returns</div>
              <div className="text-xs font-bold text-white">&amp; Orders</div>
            </Link>

            {/* Notifications Bell */}
            {user && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDropdownOpen((o) => !o)}
                  className="relative flex items-center justify-center rounded border border-transparent p-2 text-slate-200 hover:border-white/60 hover:text-white"
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF9900] px-1 text-[10px] font-black text-[#131921]">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 z-50 mt-2 w-80 rounded-lg border border-slate-200 bg-white p-3 text-slate-900 shadow-2xl">
                    <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-600">
                        Live Order Alerts
                      </span>
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-xs font-semibold text-[#007185] hover:text-[#C7511F] hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-64 space-y-2 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="py-4 text-center text-xs text-slate-500">
                          No notifications yet. Place or advance an order!
                        </p>
                      ) : (
                        notifications.map((n, idx) => (
                          <Link
                            key={n.id || n._id || idx}
                            href={`/track?orderId=${n.orderId}`}
                            onClick={() => setDropdownOpen(false)}
                            className="block rounded-md border border-slate-100 bg-slate-50 p-2.5 text-xs hover:border-amber-300 hover:bg-amber-50/50"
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

            {/* Cart */}
            <Link
              href="/checkout"
              className="relative flex items-end gap-1.5 rounded border border-transparent px-2.5 py-1.5 hover:border-white/60"
            >
              <div className="relative">
                <ShoppingCart className="h-6 w-6 text-white" />
                <span className="absolute -right-1.5 -top-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FF9900] px-1 text-xs font-black text-[#131921]">
                  {cartCount}
                </span>
              </div>
              <span className="hidden text-xs font-bold text-white sm:inline">
                Cart
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Secondary Category & SOA Strategy Navigation Bar */}
      <div className="bg-[#232F3E] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 overflow-x-auto px-4 py-1.5 text-xs">
          <nav className="flex items-center gap-1">
            {subLinks.map((link) => {
              const active =
                link.href === '/catalog'
                  ? pathname === '/catalog'
                  : pathname?.startsWith(link.href.split('?')[0]) &&
                    !link.href.includes('?');
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex shrink-0 items-center gap-1.5 rounded border px-2.5 py-1 font-medium transition ${
                    active
                      ? 'border-[#FF9900] bg-white/10 text-white'
                      : 'border-transparent text-slate-200 hover:border-white/50 hover:text-white'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="rounded bg-[#37475A] px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="hidden shrink-0 items-center gap-3 sm:flex">
            {user ? (
              <span
                title="WebSocket connection to Notifications Service"
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  wsConnected
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                <Wifi className="h-3 w-3" />
                {wsConnected ? 'Live WS Ready' : 'Connecting WS'}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] text-amber-300">
                <Package className="h-3.5 w-3.5" />
                <span>CS425 Microservices Live</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
