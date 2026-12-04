'use client';

import { ArrowUp } from 'lucide-react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-16 text-white">
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="flex w-full items-center justify-center gap-2 bg-[#37475A] py-3 text-xs font-semibold text-white transition hover:bg-[#485769]"
      >
        <ArrowUp className="h-3.5 w-3.5" />
        <span>Back to top</span>
      </button>

      <div className="bg-[#232F3E] px-4 py-10">
        <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="text-sm font-bold text-white">Shop SHEHAB STORE</h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-300">
              <li>
                <Link href="/catalog" className="hover:underline">
                  All Electronics (ISR)
                </Link>
              </li>
              <li>
                <Link href="/catalog?category=Laptops" className="hover:underline">
                  Laptops &amp; Workstations
                </Link>
              </li>
              <li>
                <Link href="/catalog?category=Audio" className="hover:underline">
                  Studio Headphones &amp; Audio
                </Link>
              </li>
              <li>
                <Link href="/catalog?category=Monitors" className="hover:underline">
                  4K USB-C Monitors
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">Your Account &amp; Orders</h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-300">
              <li>
                <Link href="/orders" className="hover:underline">
                  Order History (SSR)
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:underline">
                  Live Order Tracking (WebSockets)
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:underline">
                  Shopping Cart &amp; Checkout
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:underline">
                  Sign In / Demo Credentials
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">CS425 SOA Microservices</h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-300">
              <li>API Gateway (:3000)</li>
              <li>Auth Service &amp; RBAC (:3001)</li>
              <li>Orders Service (:3002)</li>
              <li>Notifications + Socket.IO (:3003)</li>
              <li>Teammate Inventory Service (:3004)</li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">Next.js Rendering Modes</h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-300">
              <li>
                <Link href="/about" className="hover:underline">
                  /about — Static Site Generation (SSG)
                </Link>
              </li>
              <li>
                <Link href="/catalog" className="hover:underline">
                  /catalog — Incremental Static (ISR)
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:underline">
                  /orders — Server-Side Rendering (SSR)
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:underline">
                  /track — Client + WebSockets (CSR)
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#131921] px-4 py-5 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-bold">
          <span>SHEHAB</span>
          <span className="text-[#FF9900]">STORE</span>
          <span className="text-xs font-normal text-slate-400">
            • CS425 Service-Oriented Computing Platform
          </span>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">
          NestJS Microservices • Isolated MongoDB Databases • Next.js App Router • Socket.IO
        </p>
      </div>
    </footer>
  );
}
