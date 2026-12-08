'use client';

export type CountryCode = 'EG' | 'US';

export interface StoreLocation {
  code: CountryCode;
  name: 'Egypt' | 'United States';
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
    flag: '🇪🇬',
    cityHint: 'Cairo, Egypt',
    defaultAddress: '14 Nile Corniche, Maadi, Cairo, Egypt',
  },
  US: {
    code: 'US',
    name: 'United States',
    flag: '🇺🇸',
    cityHint: 'New York, United States',
    defaultAddress: '350 Fifth Avenue, Suite 2100, New York, NY, United States',
  },
};

const STORAGE_KEY = 'shehab_store_location';

export function inferInitialLocation(): StoreLocation {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as StoreLocation;
        if (parsed?.code === 'EG' || parsed?.code === 'US') {
          return parsed;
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

export function saveStoreLocation(loc: StoreLocation) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
  window.dispatchEvent(new Event('shehab-location-changed'));
}

function classifyByCoordinates(lat: number, lng: number): CountryCode | null {
  // Egypt geographic bounding box
  if (lat >= 21.5 && lat <= 32.0 && lng >= 24.5 && lng <= 37.5) {
    return 'EG';
  }
  // Continental US, Alaska, and Hawaii bounds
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
