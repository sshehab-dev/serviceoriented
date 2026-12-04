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
];
