'use client';

export type UserRole =
  | 'customer'
  | 'staff'
  | 'admin'
  | 'delivery'
  | 'customer_service';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  permissions?: string[];
}

export interface CartItem {
  sku: string;
  name: string;
  price: number;
  quantity: number;
}

const TOKEN_KEY = 'novacart_token';
const USER_KEY = 'novacart_user';
const CART_KEY = 'novacart_cart';

export function saveAuthSession(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  document.cookie = `${TOKEN_KEY}=${encodeURIComponent(token)}; path=/; max-age=604800; SameSite=Lax`;
  window.dispatchEvent(new Event('novacart-auth-changed'));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  document.cookie = `${TOKEN_KEY}=; path=/; max-age=0; SameSite=Lax`;
  window.dispatchEvent(new Event('novacart-auth-changed'));
}

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getAuthUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function getCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(CART_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as CartItem[];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('novacart-cart-changed'));
}

export function addToCart(product: { sku: string; name: string; price: number }) {
  const cart = getCart();
  const existing = cart.find((item) => item.sku === product.sku);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  saveCart(cart);
}
