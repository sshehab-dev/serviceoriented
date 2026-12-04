import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import Link from 'next/link';
import { AddToCartButton } from '@/components/AddToCartButton';
import {
  API_GATEWAY_INTERNAL_URL,
  FALLBACK_PRODUCTS,
  getProductVisual,
  ProductItem,
} from '@/lib/config';

export const revalidate = 60;

async function fetchProduct(id: string): Promise<ProductItem | null> {
  try {
    const res = await fetch(
      `${API_GATEWAY_INTERNAL_URL}/inventory/products/${encodeURIComponent(id)}`,
      { next: { revalidate: 60 } },
    );
    if (res.ok) {
      return (await res.json()) as ProductItem;
    }
  } catch {
    // Fallback
  }
  return FALLBACK_PRODUCTS.find((p) => p.sku === id) || null;
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await fetchProduct(decodeURIComponent(id));

  if (!product) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Product not found</h1>
        <Link
          href="/catalog"
          className="mt-4 inline-block text-sm font-semibold text-emerald-700 hover:underline"
        >
          Back to SHEHAB STORE Catalog
        </Link>
      </div>
    );
  }

  const visual = getProductVisual(product.sku, product.price);
  const discountPct =
    visual.listPrice > product.price
      ? Math.round(((visual.listPrice - product.price) / visual.listPrice) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <Link
          href="/catalog"
          className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-emerald-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Catalog ({product.category})</span>
        </Link>
        <span className="rounded-full bg-emerald-600 px-3 py-1 font-bold text-white">
          ISR Dynamic Product Page (revalidate = 60s)
        </span>
      </div>

      {/* Original 2-Column Editorial Product Stage */}
      <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-10 lg:grid-cols-12">
        {/* Studio Gallery Stage */}
        <div className="lg:col-span-6">
          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-[#F7F8FA] p-10">
            <img
              src={visual.image}
              alt={product.name}
              className="h-full w-full object-contain"
            />
            <span className="absolute left-4 top-4 rounded-lg bg-slate-900 px-3 py-1 text-xs font-bold text-white">
              {visual.badge}
            </span>
          </div>
        </div>

        {/* Specifications & Purchase Panel */}
        <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href={`/catalog?category=${encodeURIComponent(product.category)}`}
                className="text-xs font-bold uppercase tracking-wider text-emerald-700 hover:underline"
              >
                {visual.brand} • {product.category}
              </Link>
              <span className="font-mono text-xs text-slate-400">SKU: {product.sku}</span>
            </div>

            <h1 className="text-3xl font-black tracking-tight text-slate-900">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 text-xs">
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(product.rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>
              <span className="font-bold text-slate-800">{product.rating.toFixed(1)}</span>
              <span className="text-slate-500">
                ({visual.reviews.toLocaleString()} verified reviews)
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3 border-y border-slate-100 py-4">
              <span className="text-4xl font-black tracking-tight text-slate-900">
                ${product.price.toLocaleString()}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-sm text-slate-400 line-through">
                    ${visual.listPrice.toLocaleString()}
                  </span>
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <p className="text-sm leading-relaxed text-slate-600">{product.description}</p>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Key Highlights
              </h2>
              <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
                {visual.highlights.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                <Truck className="h-4 w-4 text-emerald-600" />
                <span>Next-day dispatch across Egypt</span>
              </span>
              <span
                className={`font-bold ${
                  product.stock > 0 ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of Stock'}
              </span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <AddToCartButton
                sku={product.sku}
                name={product.name}
                price={product.price}
                disabled={product.stock <= 0}
              />
              <Link
                href="/checkout"
                className="store-btn-accent flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-bold shadow-sm transition"
              >
                Go to Checkout
              </Link>
            </div>

            <div className="flex flex-wrap gap-4 border-t border-slate-200/80 pt-3 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Lock className="h-3.5 w-3.5" /> JWT Secured
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" /> Verified Inventory
              </span>
              <span className="inline-flex items-center gap-1">
                <RotateCcw className="h-3.5 w-3.5" /> Instant Release on Cancel
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
