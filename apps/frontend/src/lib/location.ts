'use client';

import { useEffect, useState } from 'react';

export type CountryCode = 'EG' | 'US';

export const USD_TO_EGP_RATE = 50;

export interface StoreLocation {
  code: CountryCode;
  name: 'Egypt' | 'United States';
  currency: 'EGP' | 'USD';
  flag: string;
  cityHint: string;
  defaultAddress: string;
  source: 'gps' | 'timezone' | 'manual';
  coords?: { lat: number; lng: number };
}

export const COUNTRY_PRESETS: Record<
  CountryCode,
  Omit<StoreLocation, 'source' | 'coords'>
> = {
  EG: {
    code: 'EG',
    name: 'Egypt',
    currency: 'EGP',
    flag: '🇪🇬',
    cityHint: 'Cairo, Egypt',
    defaultAddress: '14 Nile Corniche, Maadi, Cairo, Egypt',
  },
  US: {
    code: 'US',
    name: 'United States',
    currency: 'USD',
    flag: '🇺🇸',
    cityHint: 'New York, United States',
    defaultAddress: '350 Fifth Avenue, Suite 2100, New York, NY, United States',
  },
};

const STORAGE_KEY = 'shehab_store_location';

export function formatStorePrice(
  usdAmount: number,
  countryCode: CountryCode,
  showDecimals = false,
): string {
  if (countryCode === 'EG') {
    const egp = Math.round(usdAmount * USD_TO_EGP_RATE);
    return `${egp.toLocaleString('en-US')} ج.م`;
  }
  return showDecimals
    ? `$${usdAmount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`
    : `$${usdAmount.toLocaleString('en-US')}`;
}

export function inferInitialLocation(): StoreLocation {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<StoreLocation>;
        if (parsed?.code === 'EG' || parsed?.code === 'US') {
          return {
            ...COUNTRY_PRESETS[parsed.code],
            ...parsed,
            currency: parsed.code === 'EG' ? 'EGP' : 'USD',
            source: parsed.source || 'manual',
          } as StoreLocation;
        }
      }
    } catch {
      // ignore storage errors
    }

    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz.startsWith('America/')) {
        return { ...COUNTRY_PRESETS.US, source: 'timezone' };
      }
    } catch {
      // ignore timezone errors
    }
  }
  return { ...COUNTRY_PRESETS.EG, source: 'timezone' };
}

export function useStoreLocation(): StoreLocation {
  const [location, setLocation] = useState<StoreLocation>({
    ...COUNTRY_PRESETS.US,
    source: 'timezone',
  });

  useEffect(() => {
    setLocation(inferInitialLocation());
    const sync = () => setLocation(inferInitialLocation());
    window.addEventListener('shehab-location-changed', sync);
    return () => window.removeEventListener('shehab-location-changed', sync);
  }, []);

  return location;
}

export function saveStoreLocation(loc: StoreLocation) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
  window.dispatchEvent(new Event('shehab-location-changed'));
}

function classifyByCoordinates(lat: number, lng: number): CountryCode | null {
  if (lat >= 21.5 && lat <= 32.0 && lng >= 24.5 && lng <= 37.5) {
    return 'EG';
  }
  const inMainlandUS = lat >= 24.0 && lat <= 50.0 && lng >= -125.5 && lng <= -66.5;
  const inAlaska = lat >= 51.0 && lat <= 72.0 && lng >= -170.0 && lng <= -129.0;
  const inHawaii = lat >= 18.5 && lat <= 22.5 && lng >= -161.0 && lng <= -154.0;
  if (inMainlandUS || inAlaska || inHawaii) {
    return 'US';
  }
  return null;
}

export async function detectCountryViaGPS(): Promise<StoreLocation> {
  if (typeof window === 'undefined' || !('geolocation' in navigator)) {
    throw new Error('GPS geolocation is not supported in this browser');
  }

  const position = await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 60000,
    });
  });

  const lat = position.coords.latitude;
  const lng = position.coords.longitude;

  let code = classifyByCoordinates(lat, lng);
  let cityHint: string | undefined;

  if (!code) {
    try {
      const res = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`,
      );
      if (res.ok) {
        const data = (await res.json()) as {
          countryCode?: string;
          city?: string;
          locality?: string;
        };
        if (data.countryCode === 'US') code = 'US';
        else if (data.countryCode === 'EG') code = 'EG';
        if (data.city || data.locality) {
          cityHint = data.city || data.locality;
        }
      }
    } catch {
      // Fallback safely below
    }
  }

  const finalCode: CountryCode = code || (lng < -30 ? 'US' : 'EG');
  const preset = COUNTRY_PRESETS[finalCode];
  const loc: StoreLocation = {
    ...preset,
    cityHint: cityHint ? `${cityHint}, ${preset.name}` : preset.cityHint,
    source: 'gps',
    coords: { lat: Number(lat.toFixed(4)), lng: Number(lng.toFixed(4)) },
  };
  saveStoreLocation(loc);
  return loc;
}
