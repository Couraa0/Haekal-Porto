import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Calculator,
  Check,
  Copy,
  Database,
  ExternalLink,
  FileSpreadsheet,
  Landmark,
  Mail,
  QrCode,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { resetSupabaseFallbackCircuit, supabase } from '../../lib/supabase';
import {
  isLocalFallbackActive,
  SUPABASE_FIX_401_SQL,
} from '../../lib/localCmsFallback';
import { MessageItem } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';
import { SupabaseMonitoringPanel } from '../../components/admin/SupabaseMonitoringPanel';

interface StatsState {
  projects: number;
  experiences: number;
  educations: number;
  skills: number;
  certifications: number;
  bioLinks: number;
  unreadMessages: number;
}

export const AdminOverviewPage: React.FC = () => {
  const { showToast } = useToast();
  const [stats, setStats] = useState<StatsState>({
    projects: 0,
    experiences: 0,
    educations: 0,
    skills: 0,
    certifications: 0,
    bioLinks: 0,
    unreadMessages: 0,
  });
  const [recentMessages, setRecentMessages] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState<boolean>(isLocalFallbackActive());
  const [copiedSql, setCopiedSql] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      // Probe first query sequentially so 401 circuit-breaker trips cleanly before parallel fan-out
      const proj = await supabase
        .from('projects')
        .select('*', { count: 'exact', head: true });

      const [exp, edu, skl, cert, bio, unread, recentMsg] = await Promise.all([
        supabase.from('experiences').select('*', { count: 'exact', head: true }),
        supabase.from('educations').select('*', { count: 'exact', head: true }),
        supabase.from('skills').select('*', { count: 'exact', head: true }),
        supabase.from('certifications').select('*', { count: 'exact', head: true }),
        supabase
          .from('bio_links')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true),
        supabase
          .from('messages')
          .select('*', { count: 'exact', head: true })
          .eq('is_read', false),
        supabase
          .from('messages')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(5),
      ]);

      setStats({
        projects: proj.count ?? 0,
        experiences: exp.count ?? 0,
        educations: edu.count ?? 0,
        skills: skl.count ?? 0,
        certifications: cert.count ?? 0,
        bioLinks: bio.count ?? 0,
        unreadMessages: unread.count ?? 0,
      });
      setRecentMessages((recentMsg.data ?? []) as MessageItem[]);
      setUsingFallback(isLocalFallbackActive());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleCopyFixSql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_FIX_401_SQL);
      setCopiedSql(true);
      showToast(
        'success',
        'Script SQL Fix 401 Disalin',
        'Tempel dan klik Run di Supabase Dashboard -> SQL Editor.'
      );
      window.setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      showToast('error', 'Gagal menyalin SQL');
    }
  };

  const handleReconnectSupabase = async () => {
    resetSupabaseFallbackCircuit();
    await loadStats();
    if (!isLocalFallbackActive()) {
      showToast('success', 'Terhubung ke Supabase Cloud', 'Sinkronisasi database aktif.');
    } else {
      showToast(
        'info',
        'Masih Menggunakan Penyimpanan Lokal',
        'Jalankan supabase/schema.sql (atau SQL Fix 401) di Supabase SQL Editor terlebih dahulu.'
      );
    }
  };

  const cards = [
    {
      label: 'Case Studies',
      value: stats.projects,
      sub: 'Studi kasus keuangan',
      icon: FileSpreadsheet,
      to: '/admin/projects',
      accent: 'bg-emerald-600 text-white',
    },
    {
      label: 'Jejak Karier',
      value: stats.experiences,
      sub: `${stats.educations} riwayat akademik`,
      icon: Briefcase,
      to: '/admin/experience',
      accent: 'bg-emerald-700 text-white',
    },
    {
      label: 'Skills & ERP',
      value: stats.skills,
      sub: 'Kompetensi & software',
      icon: Calculator,
      to: '/admin/skills',
      accent: 'bg-teal-600 text-white',
    },
    {
      label: 'Sertifikasi',
      value: stats.certifications,
      sub: 'Lisensi profesi aktif',
      icon: BadgeCheck,
      to: '/admin/certifications',
      accent: 'bg-emerald-800 text-white',
    },
    {
      label: 'Bio Links Aktif',
      value: stats.bioLinks,
      sub: 'Kartu halaman /bio',
      icon: QrCode,
      to: '/admin/bio',
      accent: 'bg-slate-800 text-white',
    },
    {
      label: 'Pesan Baru',
      value: stats.unreadMessages,
      sub: 'Belum dibaca di inbox',
      icon: Mail,
      to: '/admin/messages',
      accent: stats.unreadMessages > 0 ? 'bg-rose-600 text-white' : 'bg-slate-600 text-white',
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-7">
      {/* Executive Dark Corporate Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-executive-dark p-5 sm:p-8 text-white shadow-executive">
        <div className="pointer-events-none absolute inset-0 bg-ledger-dark opacity-70" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Finance &amp; Accounting CMS</span>
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
              Pusat Kendali Portofolio &amp; Kertas Kerja
            </h2>
            <p className="text-xs sm:text-sm text-emerald-50/85 leading-relaxed">
              Seluruh perubahan profil, metrik finansial, file CV PDF, studi kasus, maupun
              sertifikasi langsung tersinkronisasi ke halaman Landing Page dan Bio Hub.
            </p>
          </div>

          <div className="grid grid-cols-1 xs:grid-cols-3 sm:flex sm:flex-wrap gap-2.5 shrink-0">
            <Link
              to="/admin/profile"
              className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-emerald-400 transition-colors"
            >
              <Landmark className="h-4 w-4 shrink-0" />
              <span>Edit Profil</span>
            </Link>
            <Link
              to="/admin/bio"
              className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/20 transition-colors"
            >
              <QrCode className="h-4 w-4 text-emerald-300 shrink-0" />
              <span>Bio Hub</span>
            </Link>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-950/60 px-4 py-2.5 text-xs sm:text-sm font-bold text-emerald-200 hover:bg-emerald-900/70 transition-colors"
            >
              <span>Lihat Web</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>
        </div>
      </div>

      {/* Diagnostic Helper Card when Local Fallback is Active due to Supabase 401/RLS */}
      {usingFallback && (
        <div className="rounded-3xl border border-amber-200 bg-amber-50/90 p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
                <Database className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Mode Penyimpanan Lokal Aktif (Anti-Error 401)
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Semua fitur tambah, edit, hapus, dan Landing Page tetap berjalan normal. Agar
                  tersinkron penuh ke Supabase Cloud tanpa error <code className="font-mono font-bold">401 Unauthorized</code>, jalankan file{' '}
                  <code className="font-mono font-bold">supabase/schema.sql</code> terbaru (atau klik tombol{' '}
                  <strong>Salin SQL Fix 401</strong>) di Supabase SQL Editor.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 xs:grid-cols-2 sm:flex gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyFixSql}
                className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100/60 transition-colors"
              >
                {copiedSql ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>SQL Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Salin SQL Fix 401</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleReconnectSupabase}
                className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Cek Ulang Supabase</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6-Card Symmetric Responsive Stat Grid (2x3 Mobile, 3x2 Tablet, 6x1 XL) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="group rounded-2xl border border-emerald-100 bg-white p-4 sm:p-5 shadow-card hover:border-emerald-300 hover:shadow-card-hover transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl ${card.accent}`}
                >
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
              </div>

              <div className="mt-3.5">
                {loading ? (
                  <div className="h-7 w-12 rounded bg-slate-200 animate-pulse" />
                ) : (
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
                    {card.value}
                  </p>
                )}
                <p className="mt-1 text-xs sm:text-sm font-extrabold text-slate-800 truncate">
                  {card.label}
                </p>
                <p className="text-[11px] text-slate-500 truncate">{card.sub}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Supabase Database & Storage Monitoring */}
      <SupabaseMonitoringPanel />

      {/* Recent Inbox Table (Desktop Table + Mobile Card View) */}
      <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-card">
        <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2.5 border-b border-slate-100 px-4 sm:px-6 py-4">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              Pesan Masuk Terbaru
            </h3>
            <p className="text-xs text-slate-500">
              Ringkasan pesan pengunjung dari formulir kontak Landing Page
            </p>
          </div>
          <Link
            to="/admin/messages"
            className="min-h-[38px] inline-flex items-center justify-center gap-1.5 self-start xs:self-auto rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
          >
            <span>Kelola Semua Pesan</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-4 sm:p-6 space-y-2.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-14 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : recentMessages.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Belum ada pesan masuk dari pengunjung.
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-[#F4FAF7]/75 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pl-6 pr-3">Status</th>
                    <th className="px-3 py-3">Pengirim</th>
                    <th className="px-3 py-3">Subjek</th>
                    <th className="px-3 py-3">Tanggal</th>
                    <th className="py-3 pl-3 pr-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {recentMessages.map((msg) => (
                    <tr
                      key={msg.id}
                      className={`hover:bg-[#F4FAF7]/60 transition-colors ${
                        !msg.is_read ? 'bg-[#ECFDF5]/35' : ''
                      }`}
                    >
                      <td className="py-3.5 pl-6 pr-3 whitespace-nowrap">
                        {msg.is_read ? (
                          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                            Dibaca
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            Baru
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3.5 max-w-[210px]">
                        <p className="truncate font-bold text-slate-900">{msg.sender_name}</p>
                        <p className="truncate text-xs text-slate-500">{msg.sender_email}</p>
                      </td>
                      <td className="px-3 py-3.5 max-w-[280px]">
                        <p className="truncate font-semibold text-slate-800">{msg.subject}</p>
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap text-xs text-slate-500 tabular-nums">
                        {new Date(msg.created_at).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 pl-3 pr-6 text-right whitespace-nowrap">
                        <Link
                          to="/admin/messages"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-[#ECFDF5]"
                        >
                          <span>Buka</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List View */}
            <div className="md:hidden divide-y divide-slate-100">
              {recentMessages.map((msg) => (
                <Link
                  key={msg.id}
                  to="/admin/messages"
                  className={`block p-4 hover:bg-[#F4FAF7]/60 transition-colors ${
                    !msg.is_read ? 'bg-[#ECFDF5]/35' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    {!msg.is_read ? (
                      <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10.5px] font-bold text-white">
                        Pesan Baru
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-500">
                        Dibaca
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {new Date(msg.created_at).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-slate-900 line-clamp-1">
                    {msg.subject}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 truncate">
                    {msg.sender_name} • {msg.sender_email}
                  </p>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
