import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Check,
  Copy,
  Eye,
  Globe,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  Monitor,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Tablet,
  Trash2,
  Users,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { WEBSITE_LOGS_SQL } from '../../lib/activityLogger';
import { isLocalFallbackActive } from '../../lib/localCmsFallback';
import { WebsiteLogEventType, WebsiteLogItem } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';
import { useConfirm } from '../../contexts/ConfirmContext';
import { AdminSearchInput } from '../../components/admin/AdminUI';

type LogFilter = 'all' | 'visitors' | 'security' | 'messages';
type DateRangeFilter = 'today' | '7d' | '30d' | 'all';

const EVENT_META: Record<
  WebsiteLogEventType,
  {
    label: string;
    className: string;
    icon: React.FC<{ className?: string }>;
  }
> = {
  page_view: {
    label: 'Kunjungan',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: Eye,
  },
  login_success: {
    label: 'Login OK',
    className: 'bg-sky-50 text-sky-800 border-sky-200',
    icon: LogIn,
  },
  login_failed: {
    label: 'Login Gagal',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: ShieldAlert,
  },
  logout: {
    label: 'Logout',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: LogOut,
  },
  contact_submit: {
    label: 'Pesan Masuk',
    className: 'bg-teal-50 text-teal-800 border-teal-200',
    icon: Mail,
  },
  security_alert: {
    label: 'Alert Keamanan',
    className: 'bg-rose-50 text-rose-800 border-rose-200',
    icon: AlertTriangle,
  },
};

function DeviceIcon({ type }: { type: WebsiteLogItem['device_type'] }) {
  if (type === 'mobile') return <Smartphone className="h-3.5 w-3.5 text-emerald-600" />;
  if (type === 'tablet') return <Tablet className="h-3.5 w-3.5 text-teal-600" />;
  return <Monitor className="h-3.5 w-3.5 text-slate-500" />;
}

export const AdminLogsPage: React.FC = () => {
  const { showToast } = useToast();
  const confirm = useConfirm();

  const [logs, setLogs] = useState<WebsiteLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<LogFilter>('all');
  const [dateRange, setDateRange] = useState<DateRangeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedSql, setCopiedSql] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);

  const loadLogs = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const { data, error } = await supabase
        .from('website_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500);
      if (error) throw error;
      const filtered = ((data ?? []) as WebsiteLogItem[]).filter((log) => {
        const isAuthEvent =
          log.event_type === 'login_success' ||
          log.event_type === 'login_failed' ||
          log.event_type === 'logout';
        if (!isAuthEvent) return true;
        const summaryLower = (log.summary || '').toLowerCase();
        const attemptedUser = String(log.metadata?.attempted_user ?? '').toLowerCase();
        const isLocalAdmin =
          summaryLower.includes('(@admin)') ||
          summaryLower.includes('(admin)') ||
          summaryLower.includes('username: admin') ||
          attemptedUser === 'admin' ||
          (log.event_type === 'login_success' && log.metadata?.provider === 'local');
        return !isLocalAdmin;
      });
      setLogs(filtered);
      setUsingFallback(isLocalFallbackActive());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat website logs.';
      showToast('error', 'Gagal Memuat Logs', msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadLogs(false);
  }, [loadLogs]);

  const rangedLogs = useMemo(() => {
    if (dateRange === 'all') return logs;
    const now = Date.now();
    if (dateRange === 'today') {
      const todayKey = new Date().toISOString().slice(0, 10);
      return logs.filter((l) => l.created_at.slice(0, 10) === todayKey);
    }
    const daysMs = (dateRange === '7d' ? 7 : 30) * 24 * 60 * 60 * 1000;
    return logs.filter((l) => now - new Date(l.created_at).getTime() <= daysMs);
  }, [logs, dateRange]);

  const metrics = useMemo(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const pageViews = rangedLogs.filter((l) => l.event_type === 'page_view');
    const todayViews = logs.filter(
      (l) => l.event_type === 'page_view' && l.created_at.slice(0, 10) === todayKey
    ).length;
    const uniqueVisitors = new Set(pageViews.map((l) => l.visitor_id).filter(Boolean)).size;
    const loginSuccess = rangedLogs.filter((l) => l.event_type === 'login_success').length;
    const loginFailed = rangedLogs.filter((l) => l.event_type === 'login_failed').length;
    const securityWarnings = rangedLogs.filter(
      (l) => l.severity === 'warning' || l.severity === 'danger' || l.event_type === 'login_failed'
    ).length;

    // 7-day traffic histogram (always uses last 7 days from all logs for trend context)
    const allPageViews = logs.filter((l) => l.event_type === 'page_view');
    const days: { key: string; label: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('id-ID', { weekday: 'short' });
      const count = allPageViews.filter((l) => l.created_at.slice(0, 10) === key).length;
      days.push({ key, label, count });
    }
    const maxDay = Math.max(1, ...days.map((d) => d.count));

    // Page breakdown
    const pathCounts = new Map<string, number>();
    for (const pv of pageViews) {
      const key = pv.path || '/';
      pathCounts.set(key, (pathCounts.get(key) ?? 0) + 1);
    }
    const topPages = Array.from(pathCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // Device breakdown
    const devices = { desktop: 0, mobile: 0, tablet: 0 };
    for (const pv of pageViews) {
      if (pv.device_type === 'mobile') devices.mobile += 1;
      else if (pv.device_type === 'tablet') devices.tablet += 1;
      else devices.desktop += 1;
    }

    return {
      totalPageViews: pageViews.length,
      todayViews,
      uniqueVisitors,
      loginSuccess,
      loginFailed,
      securityWarnings,
      days,
      maxDay,
      topPages,
      devices,
    };
  }, [logs, rangedLogs]);

  const visibleLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rangedLogs.filter((log) => {
      if (filter === 'visitors' && log.event_type !== 'page_view') return false;
      if (
        filter === 'security' &&
        !['login_success', 'login_failed', 'logout', 'security_alert'].includes(log.event_type)
      ) {
        return false;
      }
      if (filter === 'messages' && log.event_type !== 'contact_submit') return false;
      if (!q) return true;
      return (
        log.summary.toLowerCase().includes(q) ||
        log.path.toLowerCase().includes(q) ||
        log.referrer.toLowerCase().includes(q) ||
        log.visitor_id.toLowerCase().includes(q) ||
        log.event_type.toLowerCase().includes(q)
      );
    });
  }, [rangedLogs, filter, searchQuery]);

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(WEBSITE_LOGS_SQL);
      setCopiedSql(true);
      showToast(
        'success',
        'SQL website_logs Disalin',
        'Tempel dan Run di Supabase Dashboard → SQL Editor.'
      );
      window.setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      showToast('error', 'Gagal menyalin SQL');
    }
  };

  const handleClearAllLogs = async () => {
    if (logs.length === 0) return;
    const ok = await confirm({
      title: 'Bersihkan Semua Website Logs?',
      description: `Seluruh ${logs.length} catatan kunjungan dan log keamanan akan dihapus permanen.`,
      confirmText: 'Ya, Bersihkan',
      variant: 'danger',
    });
    if (!ok) return;

    const { error } = await supabase
      .from('website_logs')
      .delete()
      .not('id', 'is', null);
    if (error) {
      showToast('error', 'Gagal menghapus logs', error.message);
      return;
    }
    showToast('success', 'Website logs berhasil dibersihkan');
    setLogs([]);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6 pb-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-3xl border border-emerald-200 bg-white p-4 sm:p-6 shadow-card">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-xs">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Website Logs &amp; Keamanan
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Pantau total pengunjung, halaman terpopuler, perangkat, dan aktivitas login admin.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center rounded-xl border border-emerald-200 bg-[#F4FAF7] p-1 gap-0.5">
            {(
              [
                { key: 'today', label: 'Hari Ini' },
                { key: '7d', label: '7 Hari' },
                { key: '30d', label: '30 Hari' },
                { key: 'all', label: 'Semua' },
              ] as const
            ).map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setDateRange(r.key)}
                className={`min-h-[34px] rounded-lg px-2.5 py-1 text-[11.5px] font-bold transition-colors ${
                  dateRange === r.key
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-emerald-800'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => loadLogs(true)}
            disabled={refreshing}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-[#F4FAF7] px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          {logs.length > 0 && (
            <button
              type="button"
              onClick={handleClearAllLogs}
              className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Bersihkan</span>
            </button>
          )}
        </div>
      </div>

      {/* Fallback SQL helper if table isn't created yet */}
      {usingFallback && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
            <p className="leading-relaxed">
              Logs sedang disimpan di penyimpanan lokal browser. Untuk sinkronisasi lintas perangkat ke Supabase Cloud, jalankan SQL tabel{' '}
              <code className="font-mono font-bold">website_logs</code> di Supabase SQL Editor.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopySql}
            className="min-h-[38px] shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100/70"
          >
            {copiedSql ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>SQL Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Salin SQL Tabel</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-emerald-100 bg-white p-4 sm:p-5 shadow-card">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <Eye className="h-4 w-4 text-emerald-600" />
            <span>Total Kunjungan</span>
          </div>
          <p className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
            {metrics.totalPageViews}
          </p>
          <p className="mt-1 text-[11px] font-semibold text-emerald-700">
            +{metrics.todayViews} hari ini
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-4 sm:p-5 shadow-card">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <Users className="h-4 w-4 text-teal-600" />
            <span>Pengunjung Unik</span>
          </div>
          <p className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
            {metrics.uniqueVisitors}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Berdasarkan browser anonim</p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-4 sm:p-5 shadow-card">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <ShieldCheck className="h-4 w-4 text-sky-600" />
            <span>Login Admin</span>
          </div>
          <p className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
            {metrics.loginSuccess}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {metrics.loginFailed} percobaan gagal
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-4 sm:p-5 shadow-card">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <ShieldAlert
              className={`h-4 w-4 ${
                metrics.securityWarnings > 0 ? 'text-amber-600' : 'text-emerald-600'
              }`}
            />
            <span>Peringatan</span>
          </div>
          <p
            className={`mt-2.5 text-2xl sm:text-3xl font-extrabold tabular-nums ${
              metrics.securityWarnings > 0 ? 'text-amber-700' : 'text-emerald-700'
            }`}
          >
            {metrics.securityWarnings}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {metrics.securityWarnings > 0 ? 'Perlu diperhatikan' : 'Aman & normal'}
          </p>
        </div>
      </div>

      {/* Traffic & Breakdown Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 7-Day Mini Bar Chart */}
        <div className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">
              Kunjungan 7 Hari Terakhir
            </h3>
            <span className="text-[11px] font-bold text-emerald-700">Page Views</span>
          </div>

          <div className="flex items-end justify-between gap-2 h-36 pt-4">
            {metrics.days.map((d) => {
              const pct = Math.round((d.count / metrics.maxDay) * 100);
              return (
                <div key={d.key} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[10.5px] font-bold text-slate-700 tabular-nums">
                    {d.count}
                  </span>
                  <div className="w-full max-w-[36px] flex-1 flex items-end">
                    <div
                      className="w-full rounded-t-xl bg-gradient-to-t from-emerald-600 to-teal-400 transition-all duration-300"
                      style={{ height: `${Math.max(d.count > 0 ? pct : 4, 4)}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Pages & Devices */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card space-y-3">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-emerald-600" />
              <h3 className="text-sm font-extrabold text-slate-900">Halaman Populer</h3>
            </div>
            {metrics.topPages.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">Belum ada data kunjungan.</p>
            ) : (
              <div className="space-y-2.5">
                {metrics.topPages.map(([path, count]) => {
                  const pct =
                    metrics.totalPageViews > 0
                      ? Math.round((count / metrics.totalPageViews) * 100)
                      : 0;
                  return (
                    <div key={path} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-slate-800 truncate">
                          {path}
                        </span>
                        <span className="font-bold text-emerald-700 tabular-nums shrink-0 ml-2">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card space-y-3">
            <div className="flex items-center gap-2">
              <Monitor className="h-4 w-4 text-emerald-600" />
              <h3 className="text-sm font-extrabold text-slate-900">Perangkat</h3>
            </div>
            <div className="space-y-2.5 pt-1">
              {(
                [
                  { key: 'desktop', label: 'Desktop', count: metrics.devices.desktop, icon: Monitor },
                  { key: 'mobile', label: 'Mobile', count: metrics.devices.mobile, icon: Smartphone },
                  { key: 'tablet', label: 'Tablet', count: metrics.devices.tablet, icon: Tablet },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const pct =
                  metrics.totalPageViews > 0
                    ? Math.round((item.count / metrics.totalPageViews) * 100)
                    : 0;
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#F4FAF7]/60 px-3 py-2"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                      <Icon className="h-4 w-4 text-emerald-600" />
                      <span>{item.label}</span>
                    </div>
                    <span className="text-xs font-extrabold text-slate-900 tabular-nums">
                      {item.count} <span className="text-slate-400 font-semibold">({pct}%)</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Log Table */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
        <div className="border-b border-slate-100 p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base font-extrabold text-slate-900">
              Riwayat Aktivitas ({visibleLogs.length})
            </h3>
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-emerald-200 bg-[#F4FAF7] p-1">
              {(
                [
                  { key: 'all', label: 'Semua' },
                  { key: 'visitors', label: 'Pengunjung' },
                  { key: 'security', label: 'Keamanan & Auth' },
                  { key: 'messages', label: 'Pesan' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                    filter === tab.key
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-emerald-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <AdminSearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Cari aktivitas, path, referrer, atau ID pengunjung..."
          />
        </div>

        {visibleLogs.length === 0 ? (
          <div className="py-14 px-4 text-center text-sm text-slate-500">
            Belum ada catatan log yang sesuai filter.
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-[#F4FAF7]/75 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pl-5 pr-3">Waktu</th>
                    <th className="px-3 py-3">Tipe Event</th>
                    <th className="px-3 py-3">Aktivitas</th>
                    <th className="px-3 py-3">Path</th>
                    <th className="py-3 pl-3 pr-5">Perangkat / Sumber</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {visibleLogs.slice(0, 150).map((log) => {
                    const meta = EVENT_META[log.event_type] ?? EVENT_META.page_view;
                    const Icon = meta.icon;
                    return (
                      <tr key={log.id} className="hover:bg-[#F4FAF7]/50 transition-colors">
                        <td className="py-3 pl-5 pr-3 whitespace-nowrap font-mono text-[11px] text-slate-500 tabular-nums">
                          {new Date(log.created_at).toLocaleString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${meta.className}`}
                          >
                            <Icon className="h-3 w-3" />
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-3 py-3 max-w-[300px]">
                          <p className="font-semibold text-slate-800 truncate">{log.summary}</p>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap font-mono text-[11px] text-emerald-700">
                          {log.path}
                        </td>
                        <td className="py-3 pl-3 pr-5 max-w-[200px]">
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <DeviceIcon type={log.device_type} />
                            <span className="capitalize font-semibold">{log.device_type}</span>
                            <span className="text-slate-300">•</span>
                            <span className="truncate text-slate-500">
                              {log.referrer || 'Direct'}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {visibleLogs.slice(0, 100).map((log) => {
                const meta = EVENT_META[log.event_type] ?? EVENT_META.page_view;
                const Icon = meta.icon;
                return (
                  <div key={log.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${meta.className}`}
                      >
                        <Icon className="h-3 w-3" />
                        {meta.label}
                      </span>
                      <span className="font-mono text-[10.5px] text-slate-400 tabular-nums">
                        {new Date(log.created_at).toLocaleString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-800 leading-snug">
                      {log.summary}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <DeviceIcon type={log.device_type} />
                      <span className="font-mono text-emerald-700 truncate">{log.path}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
