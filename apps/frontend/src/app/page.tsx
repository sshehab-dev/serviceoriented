import { ArrowRight, Boxes, Layers, Radio, ShieldCheck, Zap } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const renderingCards = [
    {
      method: 'ISR (Incremental Static Regeneration)',
      route: '/catalog',
      desc: 'Product catalog fetched from Teammate Inventory Service and revalidated every 60s.',
      color: 'border-indigo-200 bg-indigo-50/50',
    },
    {
      method: 'SSR (Server-Side Rendering)',
      route: '/orders',
      desc: 'Dynamic per-request server-rendered Order Dashboard using HTTP cookie JWT.',
      color: 'border-emerald-200 bg-emerald-50/50',
    },
    {
      method: 'CSR (Client-Side Rendering + WebSockets)',
      route: '/track',
      desc: 'Interactive real-time Order Tracker powered by Socket.IO WebSockets.',
      color: 'border-amber-200 bg-amber-50/50',
    },
    {
      method: 'SSG (Static Site Generation)',
      route: '/about',
      desc: 'Build-time pre-rendered architecture overview, SLA, and service topology.',
      color: 'border-sky-200 bg-sky-50/50',
    },
  ];

  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-8 text-white shadow-lg md:p-12">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200">
          <Zap className="h-3.5 w-3.5" />
          <span>CS425 Service-Oriented Computing Project</span>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-5xl">
          NovaCart E-Commerce & Live Order Tracking
        </h1>
        <p className="mt-4 max-w-2xl text-slate-300">
          Built with NestJS microservices, isolated MongoDB databases per service, an API Gateway,
          JWT Authentication Service, real-time WebSocket notifications, and Next.js demonstrating
          SSG, ISR, SSR, and CSR.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400"
          >
            <span>Browse Catalog (ISR)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/track"
            className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
          >
            <Radio className="h-4 w-4" />
            <span>Live Order Tracker (WebSockets)</span>
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Demo Login</span>
          </Link>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center gap-2">
          <Layers className="h-5 w-5 text-indigo-600" />
          <h2 className="text-xl font-bold text-slate-900">
            Next.js Rendering Strategies (All 4 Required)
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {renderingCards.map((card) => (
            <Link
              key={card.route}
              href={card.route}
              className={`group rounded-xl border p-5 transition hover:shadow-md ${card.color}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">{card.method}</span>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-slate-700" />
              </div>
              <p className="mt-2 text-sm text-slate-600">{card.desc}</p>
              <code className="mt-3 inline-block rounded bg-white px-2 py-0.5 text-xs font-semibold text-slate-700">
                {card.route}
              </code>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center gap-2">
          <Boxes className="h-5 w-5 text-indigo-600" />
          <h2 className="text-xl font-bold text-slate-900">Microservices Architecture</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-slate-200 p-4">
            <div className="text-xs font-bold uppercase text-indigo-600">Student Service 1</div>
            <div className="mt-1 font-bold">Orders Service (:3002)</div>
            <p className="mt-1 text-xs text-slate-600">
              Own DB: <code>novacart_orders</code>. Integrates with Teammate Inventory &amp; emits
              order lifecycle events.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 p-4">
            <div className="text-xs font-bold uppercase text-indigo-600">
              Student Service 2 + Real-Time
            </div>
            <div className="mt-1 font-bold">Notifications Service (:3003)</div>
            <p className="mt-1 text-xs text-slate-600">
              Own DB: <code>novacart_notifications</code>. Persistent alerts + Socket.IO WebSocket
              Gateway.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 p-4">
            <div className="text-xs font-bold uppercase text-emerald-600">
              Teammate Integration
            </div>
            <div className="mt-1 font-bold">Inventory Service (:3004)</div>
            <p className="mt-1 text-xs text-slate-600">
              Own DB: <code>novacart_inventory</code>. Stock reservation &amp; release endpoints
              called by Orders Service.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
