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
      <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
        <h1 className="text-xl font-bold text-[#0F1111]">Product not found</h1>
        <Link
          href="/catalog"
          className="mt-4 inline-block text-sm font-semibold text-[#007185] hover:text-[#C7511F] hover:underline"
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
  const fullStars = Math.round(product.rating);

  return (
    <div className="space-y-5">
      {/* Breadcrumb + ISR badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <Link
          href="/catalog"
          className="inline-flex items-center gap-1.5 font-semibold text-[#007185] hover:text-[#C7511F] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Catalog ({product.category})</span>
        </Link>
        <span className="rounded-full bg-[#232F3E] px-3 py-1 font-bold text-[#FF9900]">
          ISR Dynamic Product Page (revalidate = 60s)
        </span>
      </div>

      {/* Amazon 3-Column Product Detail Stage */}
      <div className="grid gap-6 rounded-lg border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-12">
        {/* Column 1: Studio Photo */}
        <div className="lg:col-span-5">
          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-slate-100 bg-[#F7F8F8] p-8">
            <img
              src={visual.image}
              alt={product.name}
              className="h-full w-full object-contain"
            />
            <span className="absolute left-3 top-3 rounded bg-[#232F3E] px-2.5 py-1 text-xs font-bold text-white">
              {visual.badge}
            </span>
          </div>
        </div>

        {/* Column 2: Product Info & Bullets */}
        <div className="space-y-4 lg:col-span-4">
          <div>
            <Link
              href={`/catalog?category=${encodeURIComponent(product.category)}`}
              className="text-xs font-semibold text-[#007185] hover:text-[#C7511F] hover:underline"
            >
              Visit the {visual.brand} Store
            </Link>
            <h1 className="mt-1 text-2xl font-bold leading-tight text-[#0F1111]">
              {product.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <div className="flex items-center gap-0.5 text-[#FFA41C]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < fullStars ? 'fill-[#FFA41C] text-[#FFA41C]' : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              <span className="font-semibold text-[#007185]">
                {product.rating.toFixed(1)} • {visual.reviews.toLocaleString()} ratings
              </span>
              <span className="text-slate-400">|</span>
              <span className="font-mono text-slate-500">SKU: {product.sku}</span>
            </div>
          </div>

          <div className="border-y border-slate-100 py-3">
            {discountPct > 0 && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-xl font-light text-[#CC0C39]">-{discountPct}%</span>
                <div className="flex items-start font-bold text-[#0F1111]">
                  <span className="mt-1 text-xs">$</span>
                  <span className="text-3xl leading-none">{Math.floor(product.price)}</span>
                  <span className="mt-0.5 text-xs">00</span>
                </div>
              </div>
            )}
            {discountPct > 0 && (
              <div className="mt-1 text-xs text-slate-500">
                List Price:{' '}
                <span className="line-through">${visual.listPrice}.00</span>
              </div>
            )}
            <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#007185]">
              <Truck className="h-4 w-4 text-[#FF9900]" />
              <span>SHEHAB Express • FREE Same-Day Delivery</span>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold text-[#0F1111]">About this item</h2>
            <p className="mt-1.5 text-sm text-slate-700">{product.description}</p>
            <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
              {visual.highlights.map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#007185]" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Column 3: Amazon Buy Box */}
        <div className="lg:col-span-3">
          <div className="space-y-4 rounded-lg border border-slate-300 bg-white p-5">
            <div className="flex items-start font-bold text-[#0F1111]">
              <span className="mt-1 text-xs">$</span>
              <span className="text-3xl leading-none">{Math.floor(product.price)}</span>
              <span className="mt-0.5 text-xs">00</span>
            </div>

            <div className="space-y-1 text-xs text-slate-700">
              <div className="font-semibold text-[#007185]">
                FREE delivery Tomorrow
              </div>
              <div>Deliver to Cairo, Egypt</div>
            </div>

            <div
              className={`text-base font-bold ${
                product.stock > 0 ? 'text-[#007600]' : 'text-[#B12704]'
              }`}
            >
              {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
            </div>

            <AddToCartButton
              sku={product.sku}
              name={product.name}
              price={product.price}
              disabled={product.stock <= 0}
            />

            <Link
              href="/checkout"
              className="amazon-btn-secondary block w-full rounded-full border py-2 text-center text-sm font-semibold shadow-sm"
            >
              Go to Cart &amp; Checkout
            </Link>

            <div className="space-y-2 border-t border-slate-100 pt-3 text-[11px] text-slate-600">
              <div className="flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-slate-500" />
                <span>Secure JWT SOA transaction</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-slate-500" />
                <span>Ships from SHEHAB Fulfillment</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
                <span>Instant stock release on cancellation</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
