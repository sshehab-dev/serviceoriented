import {
  ArrowRight,
  Boxes,
  Layers,
  Radio,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import Link from 'next/link';
import { ProductCard } from '@/components/ProductCard';
import {
  API_GATEWAY_INTERNAL_URL,
  FALLBACK_PRODUCTS,
  ProductItem,
} from '@/lib/config';

export const revalidate = 60;

async function fetchFeaturedProducts(): Promise<ProductItem[]> {
  try {
    const res = await fetch(`${API_GATEWAY_INTERNAL_URL}/inventory/products`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const data = (await res.json()) as ProductItem[];
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch {
    // Fallback when building offline
  }
  return FALLBACK_PRODUCTS;
}

export default async function HomePage() {
  const products = await fetchFeaturedProducts();

  const categoryShowcases = [
    {
      title: 'Workstations',
      category: 'Laptops',
      image: '/images/products/laptop.jpg',
      subtitle: 'Pro Aluminum Laptops',
    },
    {
      title: 'Studio Audio',
      category: 'Audio',
      image: '/images/products/headphones.jpg',
      subtitle: 'ANC Wireless Gear',
    },
    {
      title: '4K Monitors',
      category: 'Monitors',
      image: '/images/products/monitor.jpg',
      subtitle: 'Color-Calibrated IPS',
    },
    {
      title: 'Desk Hardware',
      category: 'Accessories',
      image: '/images/products/keyboard.jpg',
      subtitle: 'Keyboards, Mice & Docks',
    },
  ];

  const renderingCards = [
    {
      method: 'ISR (Incremental Static Regeneration)',
      route: '/catalog',
      desc: 'Live catalog fetched from Inventory Microservice and revalidated every 60s.',
      badgeColor: 'bg-emerald-600 text-white',
    },
    {
      method: 'SSR (Server-Side Rendering)',
      route: '/orders',
      desc: 'Dynamic per-request Order History authenticated via HTTP cookie JWT.',
      badgeColor: 'bg-sky-600 text-white',
    },
    {
      method: 'CSR + Real-Time WebSockets',
      route: '/track',
      desc: 'Interactive Socket.IO Order Tracker with live push status notifications.',
      badgeColor: 'bg-indigo-600 text-white',
    },
    {
      method: 'SSG (Static Site Generation)',
      route: '/about',
      desc: 'Pre-rendered system topology, SLA, and NestJS service documentation.',
      badgeColor: 'bg-slate-900 text-white',
    },
  ];

  return (
    <div className="space-y-10">
      {/* Split Editorial Hardware Hero (Original Layout) */}
      <section className="grid overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 text-white shadow-xl lg:grid-cols-12">
        <div className="flex flex-col justify-center space-y-5 p-8 sm:p-12 lg:col-span-7">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>SHEHAB STORE • CS425 Microservices Commerce</span>
          </div>

          <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
            Precision Hardware.{' '}
            <span className="text-emerald-400">Real-Time Fulfillment.</span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Curated laptops, studio acoustics, 4K displays, and desk peripherals powered by
            isolated NestJS microservices, atomic MongoDB stock locking, and live
            Socket.IO order telemetry.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/catalog"
              className="store-btn-accent inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold shadow-lg transition"
            >
              <span>Explore Store</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/track"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Radio className="h-4 w-4 text-emerald-400" />
              <span>Live Package Tracker</span>
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-300 hover:underline"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Demo Customer Sign In</span>
            </Link>
          </div>
        </div>

        <div className="relative min-h-[260px] overflow-hidden bg-slate-900 lg:col-span-5">
          <img
            src="/images/hero-banner.jpg"
            alt="SHEHAB STORE Studio Hardware Collection"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent lg:bg-gradient-to-r lg:from-slate-950/70" />
        </div>
      </section>

      {/* Clean Department Pills Grid */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categoryShowcases.map((cat) => (
          <Link
            key={cat.category}
            href={`/catalog?category=${encodeURIComponent(cat.category)}`}
            className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-400 hover:shadow-md"
          >
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#F7F8FA] p-2">
              <img
                src={cat.image}
                alt={cat.title}
                className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">
                {cat.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">{cat.subtitle}</p>
              <span className="mt-2 inline-block text-xs font-bold text-emerald-700">
                Browse →
              </span>
            </div>
          </Link>
        ))}
      </section>

      {/* Storefront Guarantees Bar */}
      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-5 text-xs shadow-sm sm:grid-cols-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Truck className="h-5 w-5" />
          </span>
          <div>
            <div className="font-bold text-slate-900">Synchronized Stock Locking</div>
            <div className="text-slate-500">Real-time reservation via Inventory Service</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <Radio className="h-5 w-5" />
          </span>
          <div>
            <div className="font-bold text-slate-900">Instant Socket.IO Telemetry</div>
            <div className="text-slate-500">Live room events with zero page refresh</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <div className="font-bold text-slate-900">JWT + RBAC API Gateway</div>
            <div className="text-slate-500">Guarded downstream endpoints &amp; DTO pipes</div>
          </div>
        </div>
      </section>

      {/* Featured Products Grid */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-slate-900">
              Featured Studio Collection
            </h2>
            <p className="text-xs text-slate-500">
              Live inventory synchronized directly from the Inventory Microservice
            </p>
          </div>
          <Link
            href="/catalog"
            className="text-sm font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
          >
            View full catalog →
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.sku} product={product} />
          ))}
        </div>
      </section>

      {/* CS425 Architecture & Rendering Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-emerald-700" />
            <h2 className="text-lg font-bold text-slate-900">
              CS425 Next.js Rendering &amp; Microservices Architecture
            </h2>
          </div>
          <Link
            href="/about"
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            Inspect Architecture (SSG) →
          </Link>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {renderingCards.map((card) => (
            <Link
              key={card.route}
              href={card.route}
              className="group rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-emerald-400 hover:bg-white"
            >
              <span
                className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold ${card.badgeColor}`}
              >
                {card.route}
              </span>
              <div className="mt-2 text-sm font-bold text-slate-900 group-hover:text-emerald-700">
                {card.method}
              </div>
              <p className="mt-1 text-xs text-slate-600">{card.desc}</p>
            </Link>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
            <Boxes className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <div className="text-xs">
              <div className="font-bold text-slate-900">Orders Service (:3002)</div>
              <div className="text-slate-600">Owns order lifecycle &amp; reserves stock</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
            <Radio className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            <div className="text-xs">
              <div className="font-bold text-slate-900">Notifications + WS (:3003)</div>
              <div className="text-slate-600">Persists alerts &amp; streams Socket.IO rooms</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-700" />
            <div className="text-xs">
              <div className="font-bold text-slate-900">Inventory + Auth (:3004 / :3001)</div>
              <div className="text-slate-600">Catalog stock sync &amp; shared JWT RBAC</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
