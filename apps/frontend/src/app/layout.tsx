import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: 'NovaCart SOA | CS425 Service-Oriented E-Commerce Platform',
  description:
    'CS425 Service-Oriented System featuring NestJS microservices, MongoDB, WebSockets, and Next.js CSR/SSR/SSG/ISR.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
