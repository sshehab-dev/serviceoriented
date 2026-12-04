'use client';

import { Check, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { addToCart } from '@/lib/client-auth';

export function AddToCartButton({
  sku,
  name,
  price,
  disabled,
  label,
}: {
  sku: string;
  name: string;
  price: number;
  disabled?: boolean;
  label?: string;
}) {
  const [added, setAdded] = useState(false);

  const handleClick = () => {
    addToCart({ sku, name, price });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      className={`flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold shadow-sm transition ${
        disabled
          ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
          : added
            ? 'border-emerald-600 bg-emerald-600 text-white'
            : 'amazon-btn-primary border-[#FCD200] text-[#0F1111]'
      }`}
    >
      {added ? (
        <>
          <Check className="h-4 w-4" />
          <span>Added to Cart</span>
        </>
      ) : (
        <>
          <ShoppingCart className="h-4 w-4" />
          <span>{disabled ? 'Out of Stock' : label || 'Add to Cart'}</span>
        </>
      )}
    </button>
  );
}
