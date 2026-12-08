export const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://127.0.0.1:3000/api';

export const API_GATEWAY_INTERNAL_URL =
  process.env.API_GATEWAY_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_GATEWAY_URL ||
  'http://127.0.0.1:3000/api';

export const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL || 'http://127.0.0.1:3003';

export interface ProductItem {
  _id?: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  rating: number;
  imageUrl?: string;
}

export interface ProductVisual {
  image: string;
  brand: string;
  listPrice: number;
  reviews: number;
  badge: string;
  highlights: string[];
}

export const PRODUCT_IMAGE_OPTIONS = [
  { label: 'Pro Laptop Studio', path: '/images/products/laptop.jpg' },
  { label: 'ANC Studio Headphones', path: '/images/products/headphones.jpg' },
  { label: '75% Mechanical Keyboard', path: '/images/products/keyboard.jpg' },
  { label: '27" 4K IPS Monitor', path: '/images/products/monitor.jpg' },
  { label: 'Wireless Pro Mouse', path: '/images/products/mouse.jpg' },
  { label: 'Thunderbolt USB-C Dock', path: '/images/products/dock.jpg' },
];

export const PRODUCT_VISUALS: Record<string, ProductVisual> = {
  'NC-LAPTOP-01': {
    image: '/images/products/laptop.jpg',
    brand: 'AeroBook',
    listPrice: 1499,
    reviews: 2847,
    badge: 'Flagship Pick',
    highlights: [
      '14-inch high-brightness anti-glare pro display',
      '16GB unified high-speed memory & 512GB NVMe SSD',
      'CNC-machined aerospace aluminum unibody chassis',
      'Dual Thunderbolt ports & up to 18-hour battery life',
    ],
  },
  'NC-AUDIO-02': {
    image: '/images/products/headphones.jpg',
    brand: 'Pulse Audio',
    listPrice: 299,
    reviews: 4120,
    badge: 'Staff Favorite',
    highlights: [
      'Hybrid adaptive active noise cancellation (-45dB)',
      '40mm custom acoustic drivers with studio tuning',
      '40-hour wireless playback with USB-C rapid charge',
      'Multi-point Bluetooth 5.3 & memory foam ear cushions',
    ],
  },
  'NC-KEYB-03': {
    image: '/images/products/keyboard.jpg',
    brand: 'TactileKey',
    listPrice: 169,
    reviews: 1593,
    badge: 'Top Rated',
    highlights: [
      'Compact 75% gasket-mounted acoustic typing feel',
      'Hot-swappable PCB compatible with 3-pin/5-pin switches',
      'Double-shot PBT keycaps with warm amber accent set',
      'Tri-mode connectivity: 2.4GHz wireless, BT 5.1 & USB-C',
    ],
  },
  'NC-MON-04': {
    image: '/images/products/monitor.jpg',
    brand: 'UltraView',
    listPrice: 599,
    reviews: 984,
    badge: 'Limited Deal',
    highlights: [
      '27-inch 4K UHD (3840x2160) factory-calibrated IPS panel',
      '99% sRGB & 95% DCI-P3 color accuracy for creators',
      'Single-cable 90W USB-C power delivery + DisplayPort',
      'Height, tilt, and pivot ergonomic aluminum stand',
    ],
  },
  'NC-MOUSE-05': {
    image: '/images/products/mouse.jpg',
    brand: 'PrecisionGlide',
    listPrice: 109,
    reviews: 3210,
    badge: 'Staff Favorite',
    highlights: [
      'Ultra-lightweight 59g sculpted ergonomic silhouette',
      '26,000 DPI flagship optical sensor for zero latency',
      'Machined magnetic scroll wheel & crisp optical switches',
      'Up to 90 hours battery life per USB-C fast charge',
    ],
  },
  'NC-DOCK-06': {
    image: '/images/products/dock.jpg',
    brand: 'ThunderHub',
    listPrice: 219,
    reviews: 742,
    badge: 'Flagship Pick',
    highlights: [
      'Dual 4K 60Hz HDMI outputs for multi-monitor setups',
      '100W USB-C Power Delivery pass-through charging',
      '2.5GbE Gigabit Ethernet + UHS-II SD & microSD slots',
      'Precision-milled finned aluminum thermal enclosure',
    ],
  },
};

export function getProductVisual(
  sku: string,
  fallbackPrice = 199,
  customImageUrl?: string,
): ProductVisual {
  const preset = PRODUCT_VISUALS[sku];
  if (preset) {
    return customImageUrl ? { ...preset, image: customImageUrl } : preset;
  }

  return {
    image: customImageUrl || '/images/products/laptop.jpg',
    brand: 'SHEHAB Edition',
    listPrice: Math.round(fallbackPrice * 1.15),
    reviews: 128,
    badge: 'New Arrival',
    highlights: [
      '2-year international warranty in Egypt & United States',
      'Express tracked delivery to your doorstep',
      '30-day hassle-free returns & customer care support',
    ],
  };
}

export const FALLBACK_PRODUCTS: ProductItem[] = [
  {
    sku: 'NC-LAPTOP-01',
    name: 'AeroBook Pro 14"',
    category: 'Laptops',
    price: 1299,
    stock: 25,
    rating: 4.9,
    description: 'Lightweight aluminum workstation with 16GB RAM and 512GB NVMe SSD.',
  },
  {
    sku: 'NC-AUDIO-02',
    name: 'Pulse ANC Wireless Headphones',
    category: 'Audio',
    price: 249,
    stock: 60,
    rating: 4.7,
    description: 'Active noise-cancelling studio headphones with 40-hour battery life.',
  },
  {
    sku: 'NC-KEYB-03',
    name: 'TactileKey 75% Mechanical Keyboard',
    category: 'Accessories',
    price: 139,
    stock: 45,
    rating: 4.8,
    description: 'Hot-swappable wireless mechanical keyboard with gasket mount and PBT keycaps.',
  },
  {
    sku: 'NC-MON-04',
    name: 'UltraView 27" 4K USB-C Monitor',
    category: 'Monitors',
    price: 499,
    stock: 18,
    rating: 4.8,
    description: 'Color-calibrated IPS 4K display with 90W USB-C power delivery.',
  },
  {
    sku: 'NC-MOUSE-05',
    name: 'PrecisionGlide Pro Wireless Mouse',
    category: 'Accessories',
    price: 89,
    stock: 80,
    rating: 4.6,
    description: 'Ergonomic ultra-light mouse with 26,000 DPI optical sensor.',
  },
  {
    sku: 'NC-DOCK-06',
    name: 'ThunderHub 11-in-1 Dock',
    category: 'Accessories',
    price: 179,
    stock: 35,
    rating: 4.7,
    description: 'Dual 4K HDMI, 2.5G Ethernet, SD UHS-II, and 100W pass-through charging.',
  },
];
