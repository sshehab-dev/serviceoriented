import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: 'SHEHAB STORE | Electronics & Live Order Tracking (CS425 SOA)',
  description:
    'SHEHAB STORE — Amazon-style CS425 Service-Oriented E-Commerce Platform built with NestJS microservices, MongoDB, WebSockets, and Next.js.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-[#EAEDED] text-[#0F1111] antialiased">
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
