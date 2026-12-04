import { Hexagon } from 'lucide-react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <Hexagon className="h-4 w-4" />
            </span>
            <span className="text-base font-black tracking-tight">SHEHAB STORE</span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Service-Oriented Tech Storefront built for CS425 with NestJS microservices,
            per-service MongoDB databases, and real-time Socket.IO fulfillment telemetry.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Departments
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-slate-400">
            <li>
              <Link href="/catalog" className="hover:text-emerald-400">
                All Hardware (ISR)
              </Link>
            </li>
            <li>
              <Link href="/catalog?category=Laptops" className="hover:text-emerald-400">
                Workstations &amp; Laptops
              </Link>
            </li>
            <li>
              <Link href="/catalog?category=Audio" className="hover:text-emerald-400">
                Studio Headphones
              </Link>
            </li>
            <li>
              <Link href="/catalog?category=Monitors" className="hover:text-emerald-400">
                4K Reference Monitors
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Customer Portal
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-slate-400">
            <li>
              <Link href="/orders" className="hover:text-emerald-400">
                Order History (SSR)
              </Link>
            </li>
            <li>
              <Link href="/track" className="hover:text-emerald-400">
                Live Order Tracker (WS)
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-emerald-400">
                Shopping Bag &amp; Checkout
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-emerald-400">
                Account &amp; Demo Sign In
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Microservices Stack
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-slate-400">
            <li>API Gateway (:3000) &amp; Auth (:3001)</li>
            <li>Orders Service (:3002)</li>
            <li>Notifications + WebSockets (:3003)</li>
            <li>Inventory Service (:3004)</li>
            <li>
              <Link href="/about" className="text-emerald-400 hover:underline">
                View System Architecture (SSG) →
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80 px-4 py-5 text-center text-[11px] text-slate-500">
        © 2026 SHEHAB STORE — CS425 Service-Oriented Architecture Project
      </div>
    </footer>
  );
}
