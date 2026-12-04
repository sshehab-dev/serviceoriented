import Link from 'next/link';
import { AddToCartButton } from '@/components/AddToCartButton';
import {
  API_GATEWAY_INTERNAL_URL,
  FALLBACK_PRODUCTS,
  ProductItem,
} from '@/lib/config';

export const revalidate = 60;

async function fetchCatalogProducts(): Promise<{
  products: ProductItem[];
  source: 'live-api' | 'fallback';
}> {
  try {
    const res = await fetch(`${API_GATEWAY_INTERNAL_URL}/inventory/products`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as ProductItem[];
    if (Array.isArray(data) && data.length > 0) {
      return { products: data, source: 'live-api' };
    }
  } catch {
    // Graceful fallback when building offline without running backend
  }
  return { products: FALLBACK_PRODUCTS, source: 'fallback' };
}

export default async function CatalogPage() {
  const { products, source } = await fetchCatalogProducts();
  const generatedAt = new Date().toISOString();

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-block rounded-full bg-indigo-600 px-3 py-1 text-xs font-bold text-white">
            Rendering Method: ISR (Incremental Static Regeneration — revalidate = 60s)
          </span>
          <span className="text-xs font-medium text-indigo-900">
            Data Source: <code>{source}</code> • Generated: <code>{generatedAt}</code>
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">Product Catalog</h1>
        <p className="mt-1 text-sm text-slate-700">
          Catalog items are served from the Teammate <strong>Inventory Service</strong> via the
          API Gateway and cached with ISR (<code>revalidate = 60</code>).
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <div
            key={product.sku}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                  {product.category}
                </span>
                <span className="text-amber-600">★ {product.rating.toFixed(1)}</span>
              </div>
              <Link
                href={`/catalog/${encodeURIComponent(product.sku)}`}
                className="mt-3 block text-lg font-bold text-slate-900 hover:text-indigo-600"
              >
                {product.name}
              </Link>
              <p className="mt-1 text-xs font-mono text-slate-500">SKU: {product.sku}</p>
              <p className="mt-2 text-sm text-slate-600">{product.description}</p>
            </div>

            <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xl font-bold text-slate-900">${product.price}</span>
                <span
                  className={`text-xs font-semibold ${
                    product.stock > 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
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
        ))}
      </div>
    </div>
  );
}
