import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, QrCode } from 'lucide-react';
import { FinanceBrandMark } from '../components/landing/FinanceVisuals';
import { SITE_URL, useSeo } from '../lib/seo';

export const NotFoundPage: React.FC = () => {
  useSeo({
    title: '404 — Halaman Tidak Ditemukan | Haekal Portofolio',
    description: 'Halaman yang Anda cari tidak tersedia di mhaekal.my.id.',
    canonical: `${SITE_URL}/404`,
    robots: 'noindex, nofollow',
  });

  return (
    <div className="min-h-[100dvh] bg-[#F4FAF7] bg-finance-grid flex flex-col items-center justify-center px-5 py-12 text-center">
      <div className="w-full max-w-md rounded-3xl border border-emerald-200/90 bg-white p-7 sm:p-10 shadow-executive space-y-6">
        <div className="flex flex-col items-center gap-3">
          <FinanceBrandMark size="lg" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-emerald-700">
            <Compass className="h-3.5 w-3.5" />
            <span>Error 404</span>
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight text-slate-900">
            404
          </h1>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-800">
            Halaman Tidak Ditemukan
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Tautan yang Anda buka mungkin sudah dipindahkan, dihapus, atau alamat URL kurang
            tepat.
          </p>
        </div>

        <div className="grid grid-cols-1 xs:grid-cols-2 gap-2.5 pt-1">
          <Link
            to="/"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Ke Portofolio</span>
          </Link>

          <Link
            to="/bio"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-[#F4FAF7] px-4 py-2.5 text-xs sm:text-sm font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
          >
            <QrCode className="h-4 w-4" />
            <span>Buka Bio Hub</span>
          </Link>
        </div>

        <p className="font-mono text-[11px] font-semibold text-slate-400">
          mhaekal.my.id
        </p>
      </div>
    </div>
  );
};
