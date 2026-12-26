import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Database,
  ExternalLink,
  FolderOpen,
  HardDrive,
  RefreshCw,
  Server,
  Table2,
  WifiOff,
} from 'lucide-react';
import {
  isSupabaseConfigured,
  resetSupabaseFallbackCircuit,
  STORAGE_BUCKET,
  supabase,
} from '../../lib/supabase';
import { isLocalFallbackActive } from '../../lib/localCmsFallback';
import { StorageFolder } from '../../lib/storage';

const MONITORED_TABLES = [
  { name: 'site_profile', label: 'Profil Utama' },
  { name: 'bio_settings', label: 'Pengaturan Bio' },
  { name: 'bio_links', label: 'Bio Links' },
  { name: 'project_categories', label: 'Kategori Proyek' },
  { name: 'projects', label: 'Studi Kasus' },
  { name: 'experiences', label: 'Pengalaman' },
  { name: 'educations', label: 'Pendidikan' },
  { name: 'skills', label: 'Skills & ERP' },
  { name: 'certifications', label: 'Sertifikasi' },
  { name: 'messages', label: 'Pesan Masuk' },
  { name: 'website_logs', label: 'Website Logs' },
] as const;

const STORAGE_FOLDERS: { key: StorageFolder; label: string }[] = [
  { key: 'profile', label: 'Foto Profil' },
  { key: 'cv', label: 'CV / Resume' },
  { key: 'projects', label: 'Thumbnail Proyek' },
  { key: 'attachments', label: 'Lampiran' },
  { key: 'logos', label: 'Logo' },
  { key: 'certifications', label: 'Sertifikasi' },
];

// Supabase Free Tier reference quota (1 GB storage)
const STORAGE_QUOTA_BYTES = 1024 * 1024 * 1024;

interface TableMetric {
  name: string;
  label: string;
  count: number | null;
  latencyMs: number;
  status: 'online' | 'fallback' | 'error';
  error?: string;
}

interface FolderMetric {
  folder: string;
  label: string;
  fileCount: number;
  totalBytes: number;
  status: 'ok' | 'empty' | 'error';
  error?: string;
}

interface StorageFileSummary {
  name: string;
  folder: string;
  sizeBytes: number;
  updatedAt?: string;
  publicUrl: string;
}

interface MonitorSnapshot {
  checkedAt: string;
  dbMode: 'online' | 'fallback' | 'unconfigured';
  avgLatencyMs: number;
  totalRows: number;
  tables: TableMetric[];
  storageStatus: 'ok' | 'error' | 'unconfigured' | 'fallback';
  storageError?: string;
  totalFiles: number;
  totalBytes: number;
  folders: FolderMetric[];
  recentFiles: StorageFileSummary[];
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(2)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

function getSupabaseHostLabel(): string {
  const raw = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? '';
  try {
    if (!raw || raw.includes('your-project-id')) return 'Belum dikonfigurasi';
    return new URL(raw).host;
  } catch {
    return 'URL tidak valid';
  }
}

export const SupabaseMonitoringPanel: React.FC = () => {
  const [snapshot, setSnapshot] = useState<MonitorSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const runDiagnostics = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
      if (isSupabaseConfigured) {
        resetSupabaseFallbackCircuit();
      }
    } else {
      setLoading(true);
    }

    try {
      const tableResults: TableMetric[] = [];

      // Probe first table sequentially so circuit-breaker trips cleanly before parallel fan-out
      const firstTable = MONITORED_TABLES[0];
      const probeStart = performance.now();
      const firstRes = await supabase
        .from(firstTable.name)
        .select('*', { count: 'exact', head: true });
      const probeMs = Math.round(performance.now() - probeStart);
      const fallbackActiveAfterProbe = isLocalFallbackActive();

      tableResults.push({
        name: firstTable.name,
        label: firstTable.label,
        count: firstRes.count ?? 0,
        latencyMs: probeMs,
        status: firstRes.error
          ? 'error'
          : !isSupabaseConfigured || fallbackActiveAfterProbe
            ? 'fallback'
            : 'online',
        error: firstRes.error?.message,
      });

      const restResults = await Promise.all(
        MONITORED_TABLES.slice(1).map(async (tbl): Promise<TableMetric> => {
          const t0 = performance.now();
          const res = await supabase
            .from(tbl.name)
            .select('*', { count: 'exact', head: true });
          const ms = Math.round(performance.now() - t0);
          return {
            name: tbl.name,
            label: tbl.label,
            count: res.count ?? 0,
            latencyMs: ms,
            status: res.error
              ? 'error'
              : !isSupabaseConfigured || isLocalFallbackActive()
                ? 'fallback'
                : 'online',
            error: res.error?.message,
          };
        })
      );

      tableResults.push(...restResults);

      const totalRows = tableResults.reduce((sum, t) => sum + (t.count ?? 0), 0);
      const avgLatencyMs =
        tableResults.length > 0
          ? Math.round(
              tableResults.reduce((sum, t) => sum + t.latencyMs, 0) / tableResults.length
            )
          : 0;

      const dbMode: MonitorSnapshot['dbMode'] = !isSupabaseConfigured
        ? 'unconfigured'
        : isLocalFallbackActive()
          ? 'fallback'
          : 'online';

      // Storage bucket inspection
      let storageStatus: MonitorSnapshot['storageStatus'] = 'ok';
      let storageError: string | undefined;
      const folderMetrics: FolderMetric[] = [];
      const collectedFiles: StorageFileSummary[] = [];

      if (!isSupabaseConfigured) {
        storageStatus = 'unconfigured';
      } else if (isLocalFallbackActive()) {
        storageStatus = 'fallback';
      } else {
        let anyStorageError = false;

        const folderResults = await Promise.all(
          STORAGE_FOLDERS.map(async (f) => {
            const { data, error } = await supabase.storage
              .from(STORAGE_BUCKET)
              .list(f.key, {
                limit: 100,
                sortBy: { column: 'updated_at', order: 'desc' },
              });

            if (error) {
              anyStorageError = true;
              storageError = storageError || error.message;
              return {
                metric: {
                  folder: f.key,
                  label: f.label,
                  fileCount: 0,
                  totalBytes: 0,
                  status: 'error' as const,
                  error: error.message,
                },
                files: [] as StorageFileSummary[],
              };
            }

            const filesOnly = (data ?? []).filter(
              (item) => item.name && item.name !== '.emptyFolderPlaceholder' && item.id
            );

            let bytes = 0;
            const summaries: StorageFileSummary[] = filesOnly.map((item) => {
              const size =
                typeof item.metadata?.size === 'number'
                  ? item.metadata.size
                  : Number(item.metadata?.size ?? 0) || 0;
              bytes += size;
              const path = `${f.key}/${item.name}`;
              const { data: pub } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
              return {
                name: item.name,
                folder: f.key,
                sizeBytes: size,
                updatedAt: item.updated_at ?? item.created_at ?? undefined,
                publicUrl: pub.publicUrl,
              };
            });

            return {
              metric: {
                folder: f.key,
                label: f.label,
                fileCount: filesOnly.length,
                totalBytes: bytes,
                status: filesOnly.length > 0 ? ('ok' as const) : ('empty' as const),
              },
              files: summaries,
            };
          })
        );

        for (const r of folderResults) {
          folderMetrics.push(r.metric);
          collectedFiles.push(...r.files);
        }

        if (anyStorageError && collectedFiles.length === 0) {
          storageStatus = 'error';
        }
      }

      const totalFiles = folderMetrics.reduce((sum, f) => sum + f.fileCount, 0);
      const totalBytes = folderMetrics.reduce((sum, f) => sum + f.totalBytes, 0);

      collectedFiles.sort((a, b) => {
        const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
        const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
        return tb - ta;
      });

      setSnapshot({
        checkedAt: new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
        dbMode,
        avgLatencyMs,
        totalRows,
        tables: tableResults,
        storageStatus,
        storageError,
        totalFiles,
        totalBytes,
        folders: folderMetrics,
        recentFiles: collectedFiles.slice(0, 5),
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    runDiagnostics(false);
  }, [runDiagnostics]);

  const storagePercent = snapshot
    ? Math.min(100, (snapshot.totalBytes / STORAGE_QUOTA_BYTES) * 100)
    : 0;
  const hostLabel = getSupabaseHostLabel();

  const latencyBadgeColor =
    !snapshot
      ? 'text-slate-600'
      : snapshot.avgLatencyMs < 250
        ? 'text-emerald-700'
        : snapshot.avgLatencyMs < 700
          ? 'text-amber-700'
          : 'text-rose-700';

  return (
    <section
      aria-label="Monitoring Database dan Storage Supabase"
      className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-card"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 bg-[#F4FAF7]/65 px-4 sm:px-6 py-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                Monitoring Database &amp; Storage Supabase
              </h3>
              {snapshot?.dbMode === 'online' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Online · Cloud
                </span>
              )}
              {snapshot?.dbMode === 'fallback' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-800">
                  <AlertTriangle className="h-3 w-3" />
                  Fallback Lokal
                </span>
              )}
              {snapshot?.dbMode === 'unconfigured' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10.5px] font-bold text-slate-600">
                  <WifiOff className="h-3 w-3" />
                  Belum Dikonfigurasi
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Host: <span className="font-mono font-semibold text-slate-700">{hostLabel}</span>
              {snapshot ? ` • Diperiksa pukul ${snapshot.checkedAt}` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => runDiagnostics(true)}
          disabled={loading || refreshing}
          className="min-h-[38px] inline-flex items-center justify-center gap-1.5 self-start sm:self-auto rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50 disabled:opacity-60 transition-colors"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Memeriksa...' : 'Refresh Status'}</span>
        </button>
      </div>

      <div className="p-4 sm:p-6 space-y-5">
        {loading && !snapshot ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-24 rounded-2xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* Top 4 Summary Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-emerald-100 bg-[#F4FAF7]/60 p-3.5 sm:p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                  <Server className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Status DB</span>
                </div>
                <p className="mt-2 text-lg sm:text-xl font-extrabold text-slate-900">
                  {snapshot?.dbMode === 'online'
                    ? 'Terhubung'
                    : snapshot?.dbMode === 'fallback'
                      ? 'Lokal'
                      : 'Offline'}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                  {snapshot?.tables.filter((t) => t.status === 'error').length ?? 0} error tabel
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-[#F4FAF7]/60 p-3.5 sm:p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                  <Activity className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Latensi Rata-rata</span>
                </div>
                <p className={`mt-2 text-lg sm:text-xl font-extrabold tabular-nums ${latencyBadgeColor}`}>
                  {snapshot?.avgLatencyMs ?? 0} ms
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {(snapshot?.avgLatencyMs ?? 0) < 250
                    ? 'Respons sangat cepat'
                    : (snapshot?.avgLatencyMs ?? 0) < 700
                      ? 'Respons normal'
                      : 'Perlu pengecekan jaringan'}
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-[#F4FAF7]/60 p-3.5 sm:p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                  <Database className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Total Baris</span>
                </div>
                <p className="mt-2 text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums">
                  {snapshot?.totalRows ?? 0}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {MONITORED_TABLES.length} tabel CMS dipantau
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-[#F4FAF7]/60 p-3.5 sm:p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                  <HardDrive className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Storage Terpakai</span>
                </div>
                <p className="mt-2 text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums">
                  {formatBytes(snapshot?.totalBytes ?? 0)}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                  {snapshot?.totalFiles ?? 0} file • bucket {STORAGE_BUCKET}
                </p>
              </div>
            </div>

            {/* Detail Grid: Left = Database Tables, Right = Storage Bucket */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
              {/* Database Table Status */}
              <div className="lg:col-span-7 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Table2 className="h-4 w-4 text-emerald-600" />
                    <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-800">
                      Tabel Database (PostgreSQL)
                    </h4>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Baris • Latensi
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(snapshot?.tables ?? []).map((tbl) => (
                    <div
                      key={tbl.name}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/75 bg-white px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-slate-800">
                          {tbl.label}
                        </p>
                        <p className="truncate font-mono text-[10px] text-slate-400">
                          {tbl.name}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right">
                          <p className="text-xs font-extrabold text-slate-900 tabular-nums">
                            {tbl.count ?? 0}
                          </p>
                          <p className="font-mono text-[10px] text-slate-400 tabular-nums">
                            {tbl.latencyMs}ms
                          </p>
                        </div>
                        {tbl.status === 'online' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        ) : (
                          <AlertTriangle
                            className={`h-4 w-4 shrink-0 ${
                              tbl.status === 'error' ? 'text-rose-500' : 'text-amber-500'
                            }`}
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Storage Bucket Usage & Folders */}
              <div className="lg:col-span-5 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FolderOpen className="h-4 w-4 text-emerald-600" />
                    <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-800">
                      Storage ({STORAGE_BUCKET})
                    </h4>
                  </div>
                  <span className="font-mono text-[10.5px] font-bold text-emerald-700 tabular-nums">
                    {storagePercent.toFixed(2)}% / 1 GB
                  </span>
                </div>

                {/* Quota Bar (Ref: Supabase Free Tier 1 GB) */}
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                    style={{ width: `${Math.max(storagePercent, (snapshot?.totalBytes ?? 0) > 0 ? 2 : 0)}%` }}
                  />
                </div>

                {snapshot?.storageStatus === 'unconfigured' ||
                snapshot?.storageStatus === 'fallback' ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs text-amber-800 leading-relaxed">
                    {snapshot.storageStatus === 'unconfigured'
                      ? 'Tambahkan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di .env untuk memantau isi bucket Storage secara langsung.'
                      : 'Monitoring Storage otomatis nonaktif selama Mode Fallback Lokal aktif. Klik "Refresh Status" setelah konfigurasi Supabase siap.'}
                  </div>
                ) : snapshot?.storageStatus === 'error' ? (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800 leading-relaxed">
                    Gagal membaca bucket <code className="font-mono font-bold">{STORAGE_BUCKET}</code>:{' '}
                    {snapshot.storageError || 'Periksa policy RLS storage.objects.'}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(snapshot?.folders ?? []).map((f) => (
                      <div
                        key={f.folder}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/75 bg-white px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-800">
                            {f.label}
                          </p>
                          <p className="font-mono text-[10px] text-slate-400">
                            /{f.folder}
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-xs font-extrabold text-slate-900 tabular-nums">
                            {f.fileCount} file
                          </p>
                          <p className="font-mono text-[10px] text-slate-500 tabular-nums">
                            {formatBytes(f.totalBytes)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Recent Files Preview */}
                {(snapshot?.recentFiles.length ?? 0) > 0 && (
                  <div className="border-t border-slate-200/80 pt-3 space-y-1.5">
                    <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
                      File Terbaru
                    </p>
                    <div className="space-y-1.5">
                      {snapshot!.recentFiles.map((file) => (
                        <a
                          key={`${file.folder}/${file.name}`}
                          href={file.publicUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 rounded-lg border border-transparent hover:border-emerald-200 hover:bg-white px-2 py-1.5 text-xs transition-colors"
                        >
                          <div className="min-w-0 flex items-center gap-1.5">
                            <span className="shrink-0 rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-emerald-700">
                              {file.folder}
                            </span>
                            <span className="truncate font-medium text-slate-700">
                              {file.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 text-[10.5px] font-mono text-slate-400">
                            <span>{formatBytes(file.sizeBytes)}</span>
                            <ExternalLink className="h-3 w-3 text-emerald-600" />
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
