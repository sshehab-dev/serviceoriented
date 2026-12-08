import {
  ArrowRight,
  Award,
  Globe2,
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
    // Fallback when offline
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

  return (
    <div className="space-y-10">
      {/* Flagship Hero */}
      <section className="grid overflow-hidden rounded-3xl border border-slate-200/80 bg-slate-950 text-white shadow-2xl lg:grid-cols-12">
        <div className="flex flex-col justify-center space-y-5 p-8 sm:p-12 lg:col-span-7">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>SHEHAB STORE • 2026 Flagship Tech Collection</span>
          </div>

          <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
            Precision Hardware.{' '}
            <span className="text-emerald-400">Delivered Express.</span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Discover studio-grade laptops, active noise-cancelling audio, 4K displays, and
            ergonomic desk setups — shipped fast across Egypt and the United States with
            live doorstep delivery tracking.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/catalog"
              className="store-btn-accent inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold shadow-lg transition"
            >
              <span>Shop Catalog</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/track"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Radio className="h-4 w-4 text-emerald-400" />
              <span>Track Your Order</span>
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

      {/* Department Showcases */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categoryShowcases.map((cat) => (
          <Link
            key={cat.category}
            href={`/catalog?category=${encodeURIComponent(cat.category)}`}
            className="group flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm backdrop-blur transition hover:border-emerald-400 hover:shadow-md"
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
                Shop now →
              </span>
            </div>
          </Link>
        ))}
      </section>

      {/* Customer Value Props */}
      <section className="grid gap-4 rounded-2xl border border-slate-200/90 bg-white/95 px-6 py-5 text-xs shadow-sm backdrop-blur sm:grid-cols-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Truck className="h-5 w-5" />
          </span>
          <div>
            <div className="font-bold text-slate-900">Express Delivery</div>
            <div className="text-slate-500">Same-day dispatch across Egypt &amp; US</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <Globe2 className="h-5 w-5" />
          </span>
          <div>
            <div className="font-bold text-slate-900">Regional Hubs</div>
            <div className="text-slate-500">Auto-detected country availability via GPS</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <div className="font-bold text-slate-900">2-Year Official Warranty</div>
            <div className="text-slate-500">30-day returns &amp; 24/7 customer care</div>
          </div>
        </div>
      </section>

      {/* Featured Catalog Grid */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-slate-900">
              Featured Studio Collection
            </h2>
            <p className="text-xs text-slate-500">
              Hand-picked flagship devices ready for immediate dispatch
            </p>
          </div>
          <Link
            href="/catalog"
            className="text-sm font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
          >
            Explore all products →
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.sku} product={product} />
          ))}
        </div>
      </section>

      {/* Why Shop With Us Editorial Banner */}
      <section className="grid gap-6 rounded-3xl border border-slate-200/90 bg-white/95 p-8 shadow-sm backdrop-blur md:grid-cols-3">
        <div className="space-y-2">
          <Award className="h-6 w-6 text-emerald-600" />
          <h3 className="text-base font-bold text-slate-900">Curated Quality</h3>
          <p className="text-xs leading-relaxed text-slate-600">
            Every laptop, display, and peripheral is verified for build precision, color
            fidelity, and long-term durability before joining our catalog.
          </p>
        </div>
        <div className="space-y-2">
          <Radio className="h-6 w-6 text-emerald-600" />
          <h3 className="text-base font-bold text-slate-900">Live Shipment Tracking</h3>
          <p className="text-xs leading-relaxed text-slate-600">
            Follow your order step by step from warehouse packing to your courier&apos;s
            doorstep arrival in real time.
          </p>
        </div>
        <div className="space-y-2">
          <ShieldCheck className="h-6 w-6 text-emerald-600" />
          <h3 className="text-base font-bold text-slate-900">Dedicated Care Team</h3>
          <p className="text-xs leading-relaxed text-slate-600">
            Need help choosing specs or adjusting a shipment? Our support specialists and
            delivery coordinators are here to help every day.
          </p>
        </div>
      </section>
    </div>
  );
}
