export const dynamic = 'force-static';

const BUILD_TIMESTAMP = new Date().toISOString();

export default function AboutPage() {
  const rows = [
    { page: '/about', method: 'SSG (Static Site Generation)', reason: 'Architecture overview and SLA policies rarely change; pre-rendered at build time for instant CDN delivery.' },
    { page: '/catalog & /catalog/[id]', method: 'ISR (Incremental Static Regeneration)', reason: 'Product catalog updates periodically; revalidate = 60 balances fast cached responses with fresh stock/prices.' },
    { page: '/orders', method: 'SSR (Server-Side Rendering)', reason: 'Per-user order history requires fresh server-side authentication via cookies and zero stale cache.' },
    { page: '/track, /checkout, /login', method: 'CSR (Client-Side Rendering)', reason: 'Interactive cart state, auth forms, and live WebSocket order tracking require browser APIs and persistent sockets.' },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-sky-200 bg-sky-50 p-6">
        <span className="inline-block rounded-full bg-sky-600 px-3 py-1 text-xs font-bold text-white">
          Rendering Method: SSG (Static Site Generation)
        </span>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          NovaCart Service-Oriented Architecture
        </h1>
        <p className="mt-2 text-sm text-slate-700">
          This page is statically generated at build time using{' '}
          <code className="rounded bg-white px-1.5 py-0.5 text-xs">
            export const dynamic = &apos;force-static&apos;
          </code>
          . Notice the build timestamp below remains identical across page refreshes until the next
          deployment build.
        </p>
        <p className="mt-2 text-xs font-semibold text-sky-900">
          Static Build Timestamp: <code>{BUILD_TIMESTAMP}</code>
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">
            Next.js Rendering Strategy Matrix
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-6 py-3">Route</th>
                <th className="px-6 py-3">Rendering Method</th>
                <th className="px-6 py-3">Engineering Rationale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rows.map((row) => (
                <tr key={row.page}>
                  <td className="px-6 py-4 font-mono text-xs font-semibold text-indigo-700">
                    {row.page}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{row.method}</td>
                  <td className="px-6 py-4 text-slate-600">{row.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="font-bold text-slate-900">Service Ownership &amp; Databases</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>• <strong>API Gateway (:3000)</strong> — Shared entry point &amp; JWT header forwarding</li>
            <li>• <strong>Auth Service (:3001)</strong> — Shared JWT auth &amp; RBAC (<code>novacart_auth</code>)</li>
            <li>• <strong>Orders Service (:3002)</strong> — Student Service 1 (<code>novacart_orders</code>)</li>
            <li>• <strong>Notifications Service (:3003)</strong> — Student Service 2 + WebSockets (<code>novacart_notifications</code>)</li>
            <li>• <strong>Inventory Service (:3004)</strong> — Teammate integration service (<code>novacart_inventory</code>)</li>
          </ul>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="font-bold text-slate-900">NestJS Building Blocks Included</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>• <strong>Controllers &amp; Modules</strong> — Clean feature isolation per service</li>
            <li>• <strong>Services &amp; Gateways</strong> — Business logic, HTTP clients &amp; Socket.IO gateway</li>
            <li>• <strong>DTOs &amp; Pipes</strong> — <code>ValidationPipe</code> + custom <code>ParseObjectIdPipe</code></li>
            <li>• <strong>Interceptors</strong> — <code>TransformLoggingInterceptor</code> (latency &amp; response envelope)</li>
            <li>• <strong>Guards</strong> — <code>JwtAuthGuard</code>, <code>RolesGuard</code>, <code>InternalServiceGuard</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
