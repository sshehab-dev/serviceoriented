import { ShieldCheck, Star, Truck } from 'lucide-react';
import Link from 'next/link';
import { AddToCartButton } from '@/components/AddToCartButton';
import { getProductVisual, ProductItem } from '@/lib/config';

export function ProductCard({ product }: { product: ProductItem }) {
  const visual = getProductVisual(product.sku, product.price);
  const discountPct =
    visual.listPrice > product.price
      ? Math.round(((visual.listPrice - product.price) / visual.listPrice) * 100)
      : 0;
  const fullStars = Math.round(product.rating);

  return (
    <div className="group flex flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-white transition hover:shadow-lg">
      {/* Studio Image Stage */}
      <Link
        href={`/catalog/${encodeURIComponent(product.sku)}`}
        className="relative flex aspect-square items-center justify-center overflow-hidden bg-[#F7F8F8] p-6"
      >
        <img
          src={visual.image}
          alt={product.name}
          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
        />
        <span
          className={`absolute left-3 top-3 rounded px-2 py-0.5 text-[11px] font-bold tracking-wide shadow-sm ${
            visual.badge === 'Best Seller'
              ? 'bg-[#E47911] text-white'
              : visual.badge === 'Limited Deal'
                ? 'bg-[#CC0C39] text-white'
                : 'bg-[#232F3E] text-white'
          }`}
        >
          {visual.badge}
        </span>
        <span className="absolute right-3 top-3 rounded bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-slate-600 shadow-sm">
          {product.category}
        </span>
      </Link>

      {/* Product Details */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {visual.brand}
          </div>
          <Link
            href={`/catalog/${encodeURIComponent(product.sku)}`}
            className="mt-1 line-clamp-2 text-base font-bold leading-snug text-[#0F1111] hover:text-[#C7511F]"
          >
            {product.name}
          </Link>

          {/* Rating & Reviews */}
          <div className="mt-1.5 flex items-center gap-1.5">
            <div className="flex items-center text-[#FFA41C]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-3.5 w-3.5 ${
                    i < fullStars ? 'fill-[#FFA41C] text-[#FFA41C]' : 'text-slate-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-semibold text-[#007185]">
              {product.rating.toFixed(1)} ({visual.reviews.toLocaleString()})
            </span>
          </div>

          <p className="mt-2 line-clamp-2 text-xs text-slate-600">
            {product.description}
          </p>
        </div>

        {/* Price + Prime/Express + Button */}
        <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3">
          <div>
            {discountPct > 0 && (
              <div className="flex items-center gap-1.5 text-xs">
                <span className="rounded bg-[#CC0C39] px-1.5 py-0.5 text-[11px] font-bold text-white">
                  -{discountPct}%
                </span>
                <span className="text-slate-500">Limited time deal</span>
              </div>
            )}
            <div className="mt-1 flex items-baseline gap-2">
              <div className="flex items-start font-bold text-[#0F1111]">
                <span className="mt-1 text-xs">$</span>
                <span className="text-2xl leading-none">
                  {Math.floor(product.price)}
                </span>
                <span className="mt-0.5 text-xs">00</span>
              </div>
              {discountPct > 0 && (
                <span className="text-xs text-slate-500 line-through">
                  List: ${visual.listPrice}.00
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-[#007185]">
              <Truck className="h-3.5 w-3.5 text-[#FF9900]" />
              <span>SHEHAB Express</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                product.stock > 0 ? 'text-[#007600]' : 'text-[#B12704]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of stock'}
            </span>
          </div>

          <AddToCartButton
            sku={product.sku}
            name={product.name}
            price={product.price}
            disabled={product.stock <= 0}
          />
        </div>
      </div>
    </div>
  );
}
