import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { AddToCartButton } from '@/components/AddToCartButton';
import {
  API_GATEWAY_INTERNAL_URL,
  FALLBACK_PRODUCTS,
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
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold">Product not found</h1>
        <Link href="/catalog" className="mt-4 inline-block text-sm text-indigo-600 hover:underline">
          Back to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/catalog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Catalog (ISR)</span>
      </Link>

      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
          ISR Dynamic Product Page (revalidate = 60s)
        </span>
        <h1 className="mt-4 text-3xl font-bold text-slate-900">{product.name}</h1>
        <p className="mt-1 font-mono text-xs text-slate-500">
          SKU: {product.sku} • Category: {product.category}
        </p>
        <p className="mt-4 text-slate-700">{product.description}</p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
          <div>
            <div className="text-3xl font-bold text-slate-900">${product.price}</div>
            <div className="text-sm font-medium text-emerald-600">
              Available Stock: {product.stock} units
            </div>
          </div>
          <div className="w-full max-w-xs">
            <AddToCartButton
              sku={product.sku}
              name={product.name}
              price={product.price}
              disabled={product.stock <= 0}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
