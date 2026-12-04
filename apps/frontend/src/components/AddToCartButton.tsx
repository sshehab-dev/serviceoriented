'use client';

import { Check, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { addToCart } from '@/lib/client-auth';

export function AddToCartButton({
  sku,
  name,
  price,
  disabled,
}: {
  sku: string;
  name: string;
  price: number;
  disabled?: boolean;
}) {
  const [added, setAdded] = useState(false);

  const handleClick = () => {
    addToCart({ sku, name, price });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
        disabled
          ? 'cursor-not-allowed bg-slate-200 text-slate-500'
          : added
            ? 'bg-emerald-600 text-white'
            : 'bg-indigo-600 text-white hover:bg-indigo-700'
      }`}
    >
      {added ? (
        <>
          <Check className="h-4 w-4" />
          <span>Added to Cart</span>
        </>
      ) : (
        <>
          <ShoppingBag className="h-4 w-4" />
          <span>{disabled ? 'Out of Stock' : 'Add to Cart'}</span>
        </>
      )}
    </button>
  );
}
