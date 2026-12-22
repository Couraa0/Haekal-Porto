import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Database,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { FinanceBrandMark } from '../components/landing/FinanceVisuals';
import { SITE_URL, useSeo } from '../lib/seo';

type LoginMethod = 'local' | 'supabase';

export const LoginPage: React.FC = () => {
  const { user, loading: authLoading, isSupabaseAuthAvailable, signIn, signInWithSupabase } =
    useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  useSeo({
    title: 'Login Admin | Haekal Portofolio',
    description: 'Portal login terproteksi untuk mengelola konten portofolio mhaekal.my.id.',
    canonical: `${SITE_URL}/login`,
    robots: 'noindex, nofollow',
  });

  const [method, setMethod] = useState<LoginMethod>('local');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!authLoading && user) {
    return <Navigate to="/admin" replace />;
  }

  const handleMethodChange = (nextMethod: LoginMethod) => {
    setMethod(nextMethod);
    setPassword('');
    setShowPass(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (method === 'local') {
      if (!username.trim() || !password) {
        showToast('error', 'Data Belum Lengkap', 'Masukkan username dan password admin.');
        return;
      }

      try {
        setSubmitting(true);
        const result = await signIn(username, password);
        if (!result.ok) {
          showToast(
            'error',
            'Autentikasi Gagal',
            result.error || 'Username atau password tidak valid.'
          );
          return;
        }

        showToast('success', 'Login Berhasil', 'Selamat datang di Dashboard Admin CMS.');
        navigate('/admin', { replace: true });
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!email.trim() || !password) {
      showToast('error', 'Data Belum Lengkap', 'Masukkan email dan password akun Supabase.');
      return;
    }

    try {
      setSubmitting(true);
      const result = await signInWithSupabase(email, password);
      if (!result.ok) {
        showToast(
          'error',
          'Login Supabase Gagal',
          result.error || 'Email atau password Supabase tidak valid.'
        );
        return;
      }

      showToast(
        'success',
        'Login Supabase Berhasil',
        'Selamat datang di Dashboard Admin CMS.'
      );
      navigate('/admin', { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#F4FAF7] bg-finance-grid flex flex-col justify-center px-4 py-8 sm:py-12">
      <div className="mx-auto w-full max-w-md space-y-5">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-white/90 px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-700 hover:border-emerald-300 hover:text-emerald-700 shadow-xs transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-emerald-600" />
          <span>Kembali ke Landing Page</span>
        </Link>

        <div className="overflow-hidden rounded-3xl border border-emerald-200/90 bg-white shadow-executive">
          {/* Executive Dark Header */}
          <div className="relative overflow-hidden bg-executive-dark px-5 py-6 sm:px-8 text-white">
            <div className="pointer-events-none absolute inset-0 bg-ledger-dark opacity-70" />
            <div className="relative flex items-center gap-3.5">
              <FinanceBrandMark size="lg" />
              <div className="min-w-0">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  EXECUTIVE PORTAL
                </span>
                <h1 className="text-lg sm:text-xl font-extrabold text-white">
                  Finance &amp; Accounting CMS
                </h1>
                <p className="text-xs text-emerald-100/80 truncate">
                  Pusat kendali konten portofolio &amp; Bio Hub
                </p>
              </div>
            </div>
          </div>

          {/* Form Body */}
          <div className="p-5 sm:p-8 space-y-5">
            {/* Auth Method Switcher */}
            <div
              role="tablist"
              aria-label="Metode Login Admin"
              className="grid grid-cols-2 gap-1.5 rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={method === 'local'}
                onClick={() => handleMethodChange('local')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                  method === 'local'
                    ? 'bg-white text-emerald-800 shadow-xs border border-emerald-200/80'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <User className="h-3.5 w-3.5 shrink-0" />
                <span>Admin Lokal</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={method === 'supabase'}
                onClick={() => handleMethodChange('supabase')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                  method === 'supabase'
                    ? 'bg-white text-emerald-800 shadow-xs border border-emerald-200/80'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Database className="h-3.5 w-3.5 shrink-0" />
                <span>Supabase Auth</span>
              </button>
            </div>

            {method === 'supabase' && !isSupabaseAuthAvailable && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs text-amber-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <p className="leading-relaxed">
                  Environment variable Supabase belum diisi. Tambahkan{' '}
                  <code className="font-mono font-semibold">VITE_SUPABASE_URL</code> dan{' '}
                  <code className="font-mono font-semibold">VITE_SUPABASE_ANON_KEY</code> di file{' '}
                  <code className="font-mono font-semibold">.env</code> untuk mengaktifkan login
                  Supabase.
                </p>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              {method === 'local' ? (
                <div>
                  <label
                    htmlFor="admin-username"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                  >
                    Username Admin
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      id="admin-username"
                      type="text"
                      required
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Masukkan username"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-3 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[46px]"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="supabase-email"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                  >
                    Email Supabase
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      id="supabase-email"
                      type="email"
                      required
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@mhaekal.my.id"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-3 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[46px]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="admin-password"
                    type={showPass ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-11 py-3 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[46px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-slate-600"
                    aria-label="Tampilkan password"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || (method === 'supabase' && !isSupabaseAuthAvailable)}
                className="mt-2 min-h-[46px] inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:from-emerald-700 hover:to-emerald-800 disabled:opacity-60 transition-all"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Memverifikasi Kredensial...</span>
                  </>
                ) : (
                  <span>
                    {method === 'supabase'
                      ? 'Masuk dengan Supabase'
                      : 'Masuk ke Dashboard'}
                  </span>
                )}
              </button>
            </form>

            <div className="flex items-center justify-center gap-1.5 border-t border-slate-100 pt-4 text-[11px] font-semibold text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>
                {method === 'supabase'
                  ? 'Autentikasi via Supabase Auth'
                  : 'Akses Portal Admin Terproteksi'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
