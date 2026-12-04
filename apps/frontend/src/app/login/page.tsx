'use client';

import { ShieldCheck, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { saveAuthSession } from '@/lib/client-auth';
import { API_GATEWAY_URL } from '@/lib/config';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('customer@novacart.dev');
  const [password, setPassword] = useState('Customer123!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const body =
        mode === 'login' ? { email, password } : { fullName, email, password };

      const res = await fetch(`${API_GATEWAY_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'Authentication failed');
      }

      saveAuthSession(data.accessToken, data.user);
      router.push('/catalog');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-5 py-4">
      <div className="text-center">
        <Link href="/" className="inline-flex items-baseline gap-1 text-2xl font-black">
          <span className="text-[#131921]">SHEHAB</span>
          <span className="text-[#FF9900]">STORE</span>
        </Link>
        <div className="mt-1">
          <span className="rounded-full bg-[#232F3E] px-2.5 py-0.5 text-[10px] font-bold text-[#FF9900]">
            CSR • Auth Microservice JWT + Cookie
          </span>
        </div>
      </div>

      <div className="rounded-lg border border-slate-300 bg-white p-6 shadow-sm">
        <h1 className="mb-4 text-xl font-bold text-[#0F1111]">
          {mode === 'login' ? 'Sign in' : 'Create account'}
        </h1>

        <div className="mb-5 flex gap-1.5 rounded-md bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 rounded py-1.5 text-xs font-bold ${
              mode === 'login' ? 'bg-white text-[#0F1111] shadow-sm' : 'text-slate-600'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 rounded py-1.5 text-xs font-bold ${
              mode === 'register' ? 'bg-white text-[#0F1111] shadow-sm' : 'text-slate-600'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-[#0F1111]">Your name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Shehab Ahmed"
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/30"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#0F1111]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/30"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F1111]">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/30"
            />
          </div>

          {error && (
            <div className="rounded border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="amazon-btn-primary flex w-full items-center justify-center gap-2 rounded-full border py-2.5 text-sm font-bold shadow-sm disabled:opacity-50"
          >
            {mode === 'login' ? (
              <ShieldCheck className="h-4 w-4" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            <span>
              {loading
                ? 'Signing in...'
                : mode === 'login'
                  ? 'Continue'
                  : 'Create your SHEHAB STORE account'}
            </span>
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-4">
          <div className="text-xs font-bold text-slate-600">Quick Demo Credentials:</div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setEmail('customer@novacart.dev');
                setPassword('Customer123!');
              }}
              className="rounded-md border border-slate-300 bg-[#F0F2F2] px-3 py-2 text-xs font-bold text-[#0F1111] hover:bg-slate-200"
            >
              Demo Customer
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setEmail('admin@novacart.dev');
                setPassword('Admin123!');
              }}
              className="rounded-md border border-slate-300 bg-[#F0F2F2] px-3 py-2 text-xs font-bold text-[#0F1111] hover:bg-slate-200"
            >
              Demo Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
