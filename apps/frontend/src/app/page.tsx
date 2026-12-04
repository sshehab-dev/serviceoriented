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
      title: 'Pro Laptops & Workstations',
      category: 'Laptops',
      image: '/images/products/laptop.jpg',
      subtitle: 'Starting at $1,299 • Aluminum builds',
    },
    {
      title: 'Studio Noise-Cancelling Audio',
      category: 'Audio',
      image: '/images/products/headphones.jpg',
      subtitle: 'Best sellers with 40h battery',
    },
    {
      title: '4K Creator Displays',
      category: 'Monitors',
      image: '/images/products/monitor.jpg',
      subtitle: 'Color-calibrated IPS USB-C screens',
    },
    {
      title: 'Mechanical & Desk Gear',
      category: 'Accessories',
      image: '/images/products/keyboard.jpg',
      subtitle: 'Keyboards, pro mice & Thunderbolt docks',
    },
  ];

  const renderingCards = [
    {
      method: 'ISR (Incremental Static Regeneration)',
      route: '/catalog',
      desc: 'Live catalog fetched from Inventory Microservice and revalidated every 60s.',
      badgeColor: 'bg-[#FF9900] text-[#131921]',
    },
    {
      method: 'SSR (Server-Side Rendering)',
      route: '/orders',
      desc: 'Dynamic per-request Order History authenticated via HTTP cookie JWT.',
      badgeColor: 'bg-emerald-600 text-white',
    },
    {
      method: 'CSR + Real-Time WebSockets',
      route: '/track',
      desc: 'Interactive Socket.IO Order Tracker with live push status notifications.',
      badgeColor: 'bg-[#007185] text-white',
    },
    {
      method: 'SSG (Static Site Generation)',
      route: '/about',
      desc: 'Pre-rendered system topology, SLA, and NestJS service documentation.',
      badgeColor: 'bg-[#232F3E] text-white',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Amazon-style Hero Banner + Overlapping Bento Categories */}
      <section className="relative">
        <div className="relative overflow-hidden rounded-xl bg-[#131921] text-white shadow-lg">
          <img
            src="/images/hero-banner.jpg"
            alt="SHEHAB STORE Flagship Tech Setup"
            className="absolute inset-0 h-full w-full object-cover object-right opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#131921] via-[#131921]/90 to-transparent" />

          <div className="relative z-10 max-w-2xl px-6 py-12 sm:px-10 md:py-16 lg:pb-24">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FF9900]/40 bg-[#FF9900]/15 px-3 py-1 text-xs font-bold text-[#FEBD69]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>SHEHAB STORE • CS425 Microservices Platform</span>
            </div>

            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
              Premium Tech.{' '}
              <span className="text-[#FF9900]">Live Order Tracking.</span>
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
              Shop curated workstations, studio audio, and desk hardware backed by isolated
              NestJS microservices, real-time MongoDB inventory reservation, and instant
              WebSocket delivery updates.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/catalog"
                className="amazon-btn-primary inline-flex items-center gap-2 rounded-full border px-6 py-2.5 text-sm font-bold shadow"
              >
                <span>Shop All Deals</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/track"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                <Radio className="h-4 w-4 text-[#FF9900]" />
                <span>Track Package Live</span>
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-300 hover:underline"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Demo Customer Sign In</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Overlapping 4-Card Amazon Department Grid */}
        <div className="relative z-20 mx-auto -mt-8 grid gap-4 px-2 sm:grid-cols-2 lg:-mt-12 lg:grid-cols-4 lg:px-4">
          {categoryShowcases.map((cat) => (
            <Link
              key={cat.category}
              href={`/catalog?category=${encodeURIComponent(cat.category)}`}
              className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 shadow-md transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <div>
                <h2 className="text-base font-bold text-[#0F1111] group-hover:text-[#C7511F]">
                  {cat.title}
                </h2>
                <div className="mt-3 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md bg-[#F7F8F8] p-4">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                  />
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-500">{cat.subtitle}</span>
                <span className="font-semibold text-[#007185] group-hover:text-[#C7511F]">
                  Shop now →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Express Trust Strip */}
      <section className="grid gap-3 rounded-lg border border-slate-200 bg-white px-5 py-4 text-xs shadow-sm sm:grid-cols-3">
        <div className="flex items-center gap-3">
          <Truck className="h-5 w-5 shrink-0 text-[#FF9900]" />
          <div>
            <div className="font-bold text-[#0F1111]">SHEHAB Express Fulfillment</div>
            <div className="text-slate-500">Synchronous stock reservation via Inventory API</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Radio className="h-5 w-5 shrink-0 text-[#007185]" />
          <div>
            <div className="font-bold text-[#0F1111]">Real-Time Socket.IO Alerts</div>
            <div className="text-slate-500">Zero-refresh push updates on every order step</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 shrink-0 text-[#007600]" />
          <div>
            <div className="font-bold text-[#0F1111]">JWT + RBAC Secured Gateway</div>
            <div className="text-slate-500">Role-guarded endpoints &amp; validation pipes</div>
          </div>
        </div>
      </section>

      {/* Featured Deals Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-black text-[#0F1111] sm:text-2xl">
              Today&apos;s Featured Tech Deals
            </h2>
            <p className="text-xs text-slate-600">
              Live products pulled from the Inventory Microservice with real stock counts
            </p>
          </div>
          <Link
            href="/catalog"
            className="text-sm font-semibold text-[#007185] hover:text-[#C7511F] hover:underline"
          >
            See all deals →
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.sku} product={product} />
          ))}
        </div>
      </section>

      {/* CS425 SOA & Rendering Showcase */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#FF9900]" />
            <h2 className="text-lg font-bold text-[#0F1111]">
              CS425 Next.js Rendering &amp; Microservices Overview
            </h2>
          </div>
          <Link
            href="/about"
            className="text-xs font-semibold text-[#007185] hover:text-[#C7511F] hover:underline"
          >
            Inspect Full Architecture (SSG) →
          </Link>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {renderingCards.map((card) => (
            <Link
              key={card.route}
              href={card.route}
              className="group rounded-lg border border-slate-200 bg-[#F7F8F8] p-4 transition hover:border-[#FF9900] hover:bg-white"
            >
              <span
                className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold ${card.badgeColor}`}
              >
                {card.route}
              </span>
              <div className="mt-2 text-sm font-bold text-[#0F1111] group-hover:text-[#C7511F]">
                {card.method}
              </div>
              <p className="mt-1 text-xs text-slate-600">{card.desc}</p>
            </Link>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50 p-3">
            <Boxes className="mt-0.5 h-4 w-4 shrink-0 text-[#007185]" />
            <div className="text-xs">
              <div className="font-bold text-[#0F1111]">Orders Service (:3002)</div>
              <div className="text-slate-600">Owns order lifecycle &amp; reserves stock</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50 p-3">
            <Radio className="mt-0.5 h-4 w-4 shrink-0 text-[#FF9900]" />
            <div className="text-xs">
              <div className="font-bold text-[#0F1111]">Notifications + WS (:3003)</div>
              <div className="text-slate-600">Persists alerts &amp; streams Socket.IO rooms</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50 p-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#007600]" />
            <div className="text-xs">
              <div className="font-bold text-[#0F1111]">Inventory + Auth (:3004 / :3001)</div>
              <div className="text-slate-600">Catalog stock sync &amp; shared JWT RBAC</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
