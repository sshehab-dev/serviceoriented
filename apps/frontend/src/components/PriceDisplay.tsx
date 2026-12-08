'use client';

import { formatStorePrice, useStoreLocation } from '@/lib/location';

export function PriceDisplay({
  amountUsd,
  decimals = false,
  className = '',
}: {
  amountUsd: number;
  decimals?: boolean;
  className?: string;
}) {
  const location = useStoreLocation();
  return (
    <span className={className}>
      {formatStorePrice(amountUsd, location.code, decimals)}
    </span>
  );
}
