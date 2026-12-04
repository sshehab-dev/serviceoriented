import { Suspense } from 'react';
import { CatalogBrowser } from '@/components/CatalogBrowser';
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
    <div className="space-y-5">
      {/* Compact Store Header + ISR Indicator */}
      <div className="rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-black text-[#0F1111]">
              SHEHAB STORE Electronics Catalog
            </h1>
            <p className="mt-0.5 text-xs text-slate-600">
              Served from the Teammate <strong>Inventory Service</strong> via API Gateway
              with Next.js ISR (<code>revalidate = 60</code>).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-[#232F3E] px-3 py-1 font-bold text-[#FF9900]">
              ISR (60s)
            </span>
            <span className="rounded bg-slate-100 px-2.5 py-1 text-slate-600">
              Source: <code>{source}</code> • <code>{generatedAt.slice(11, 19)}Z</code>
            </span>
          </div>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="rounded-lg bg-white p-8 text-center text-sm text-slate-500">
            Loading catalog...
          </div>
        }
      >
        <CatalogBrowser products={products} />
      </Suspense>
    </div>
  );
}
