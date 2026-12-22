import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  ExternalLink,
  FolderKanban,
  Mail,
  QrCode,
  UserCog,
  Wrench,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { MessageItem } from '../../types/database';

interface StatsState {
  projects: number;
  experiences: number;
  educations: number;
  skills: number;
  certifications: number;
  unreadMessages: number;
}

export const AdminOverviewPage: React.FC = () => {
  const [stats, setStats] = useState<StatsState>({
    projects: 0,
    experiences: 0,
    educations: 0,
    skills: 0,
    certifications: 0,
    unreadMessages: 0,
  });
  const [recentMessages, setRecentMessages] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        const [proj, exp, edu, skl, cert, unread, recentMsg] = await Promise.all([
          supabase.from('projects').select('*', { count: 'exact', head: true }),
          supabase.from('experiences').select('*', { count: 'exact', head: true }),
          supabase.from('educations').select('*', { count: 'exact', head: true }),
          supabase.from('skills').select('*', { count: 'exact', head: true }),
          supabase.from('certifications').select('*', { count: 'exact', head: true }),
          supabase
            .from('messages')
            .select('*', { count: 'exact', head: true })
            .eq('is_read', false),
          supabase
            .from('messages')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(4),
        ]);

        setStats({
          projects: proj.count ?? 0,
          experiences: exp.count ?? 0,
          educations: edu.count ?? 0,
          skills: skl.count ?? 0,
          certifications: cert.count ?? 0,
          unreadMessages: unread.count ?? 0,
        });
        setRecentMessages((recentMsg.data ?? []) as MessageItem[]);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  const cards = [
    {
      label: 'Case Studies',
      value: stats.projects,
      sub: 'Studi kasus keuangan & pajak',
      icon: FolderKanban,
      to: '/admin/projects',
      accent: 'bg-emerald-600 text-white',
    },
    {
      label: 'Pengalaman Kerja',
      value: stats.experiences,
      sub: `${stats.educations} riwayat pendidikan`,
      icon: Briefcase,
      to: '/admin/experience',
      accent: 'bg-emerald-700 text-white',
    },
    {
      label: 'Skills & Software',
      value: stats.skills,
      sub: 'Kompetensi & ERP tools',
      icon: Wrench,
      to: '/admin/skills',
      accent: 'bg-emerald-600 text-white',
    },
    {
      label: 'Sertifikasi Profesi',
      value: stats.certifications,
      sub: 'Lisensi & sertifikat resmi',
      icon: Award,
      to: '/admin/certifications',
      accent: 'bg-emerald-700 text-white',
    },
    {
      label: 'Pesan Belum Dibaca',
      value: stats.unreadMessages,
      sub: 'Kotak masuk pengunjung',
      icon: Mail,
      to: '/admin/messages',
      accent: stats.unreadMessages > 0 ? 'bg-rose-600 text-white' : 'bg-slate-700 text-white',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-card">
        <div className="space-y-1.5">
          <span className="inline-flex items-center rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-emerald-800">
            100% Dynamic Portfolio CMS
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Selamat Datang di Pusat Kendali Konten
          </h2>
          <p className="text-sm text-slate-600 max-w-xl">
            Seluruh perubahan teks, metrik, file CV, foto, studi kasus, maupun sertifikasi akan
            langsung diperbarui secara real-time di halaman Landing Page publik.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/admin/profile"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
          >
            <UserCog className="h-4 w-4" />
            <span>Edit Hero & Profil</span>
          </Link>
          <Link
            to="/admin/bio"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-4 py-2.5 text-sm font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
          >
            <QrCode className="h-4 w-4" />
            <span>Bio Hub</span>
          </Link>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-700 hover:border-emerald-200 hover:text-emerald-700 transition-colors"
          >
            <span>Buka Landing Page</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* Stat Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="group rounded-2xl border border-emerald-100 bg-white p-5 shadow-card hover:border-emerald-300 hover:shadow-card-hover transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
              </div>

              <div className="mt-4">
                {loading ? (
                  <div className="h-8 w-14 rounded bg-slate-200 animate-pulse" />
                ) : (
                  <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
                    {card.value}
                  </p>
                )}
                <p className="mt-1 text-sm font-bold text-slate-800">{card.label}</p>
                <p className="text-xs text-slate-500">{card.sub}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Inbox Preview */}
      <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Pesan Masuk Terbaru</h3>
            <p className="text-xs text-slate-500">
              Pesan dari formulir kontak pengunjung di halaman Landing Page
            </p>
          </div>
          <Link
            to="/admin/messages"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800"
          >
            <span>Kelola Semua Pesan</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : recentMessages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-[#F4FAF7] py-8 text-center text-sm text-slate-500">
            Belum ada pesan masuk dari pengunjung.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentMessages.map((msg) => (
              <Link
                key={msg.id}
                to="/admin/messages"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3.5 hover:bg-[#F4FAF7]/60 px-3 -mx-3 rounded-xl transition-colors"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    {!msg.is_read && (
                      <span className="inline-block h-2 w-2 rounded-full bg-emerald-600" />
                    )}
                    <p className="truncate text-sm font-bold text-slate-900">{msg.subject}</p>
                  </div>
                  <p className="truncate text-xs text-slate-500">
                    Dari: <span className="font-semibold text-slate-700">{msg.sender_name}</span> (
                    {msg.sender_email})
                  </p>
                </div>
                <span className="shrink-0 text-xs text-slate-400 tabular-nums">
                  {new Date(msg.created_at).toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
