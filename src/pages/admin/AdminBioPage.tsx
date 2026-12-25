import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Award,
  Briefcase,
  Calculator,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Link2,
  Linkedin,
  Loader2,
  Mail,
  MessageCircle,
  Plus,
  QrCode,
  Save,
  Settings2,
  Trash2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { createDefaultBioSettings } from '../../lib/portfolioApi';
import {
  BioAccentColor,
  BioIconKey,
  BioLinkRow,
  BioSettings,
  SiteProfile,
} from '../../types/database';
import { useToast } from '../../contexts/ToastContext';
import { useConfirm } from '../../contexts/ConfirmContext';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  AdminModal,
  AdminSearchInput,
  AdminToggle,
} from '../../components/admin/AdminUI';

const MAX_LINK_SUBTITLE_LEN = 44;
const MAX_MAIN_DESC_LEN = 56;

const ICON_OPTIONS: {
  key: BioIconKey;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { key: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  { key: 'mail', label: 'Email', icon: Mail },
  { key: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { key: 'file-text', label: 'Dokumen / CV', icon: FileText },
  { key: 'globe', label: 'Website', icon: Globe },
  { key: 'calculator', label: 'Finance', icon: Calculator },
  { key: 'award', label: 'Sertifikasi', icon: Award },
  { key: 'briefcase', label: 'Karier', icon: Briefcase },
];

const ACCENT_OPTIONS: {
  key: BioAccentColor;
  label: string;
  swatch: string;
}[] = [
  { key: 'emerald', label: 'Emerald', swatch: 'bg-emerald-600' },
  { key: 'forest', label: 'Forest', swatch: 'bg-emerald-800' },
  { key: 'teal', label: 'Teal', swatch: 'bg-teal-600' },
  { key: 'blue', label: 'Blue', swatch: 'bg-sky-600' },
  { key: 'amber', label: 'Amber', swatch: 'bg-amber-500' },
  { key: 'slate', label: 'Slate', swatch: 'bg-slate-800' },
];

interface BioLinkFormState {
  id?: string;
  title: string;
  subtitle: string;
  url: string;
  icon_key: BioIconKey;
  accent_color: BioAccentColor;
  use_profile_cv: boolean;
  is_active: boolean;
  sort_order: number;
}

export const AdminBioPage: React.FC = () => {
  const { showToast } = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const { tab: tabParam } = useParams<{ tab?: string }>();
  const [activeTab, setActiveTab] = useState<'links' | 'settings'>(
    tabParam === 'settings' ? 'settings' : 'links'
  );
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setActiveTab(tabParam === 'settings' ? 'settings' : 'links');
  }, [tabParam]);

  const [profile, setProfile] = useState<SiteProfile | null>(null);
  const [settings, setSettings] = useState<BioSettings>(createDefaultBioSettings());
  const [links, setLinks] = useState<BioLinkRow[]>([]);
  const [syncCounts, setSyncCounts] = useState({ featuredProjects: 0, certifications: 0 });
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  // Link Modal State
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [savingLink, setSavingLink] = useState(false);
  const [linkForm, setLinkForm] = useState<BioLinkFormState>({
    title: '',
    subtitle: '',
    url: '',
    icon_key: 'globe',
    accent_color: 'emerald',
    use_profile_cv: false,
    is_active: true,
    sort_order: 1,
  });

  const loadBioAdminData = useCallback(async () => {
    try {
      setLoading(true);
      const [profRes, setRes, linksRes, projCountRes, certCountRes] = await Promise.all([
        supabase.from('site_profile').select('*').eq('id', 1).maybeSingle(),
        supabase.from('bio_settings').select('*').eq('id', 1).maybeSingle(),
        supabase
          .from('bio_links')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase
          .from('projects')
          .select('*', { count: 'exact', head: true })
          .eq('is_featured', true),
        supabase.from('certifications').select('*', { count: 'exact', head: true }),
      ]);

      if (profRes.error) throw profRes.error;
      if (setRes.error) throw setRes.error;
      if (linksRes.error) throw linksRes.error;

      const profData = (profRes.data as SiteProfile | null) ?? null;
      setProfile(profData);
      setSettings(
        (setRes.data as BioSettings | null) ?? createDefaultBioSettings(profData)
      );
      setLinks((linksRes.data ?? []) as BioLinkRow[]);
      setSyncCounts({
        featuredProjects: projCountRes.count ?? 0,
        certifications: certCountRes.count ?? 0,
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Gagal memuat data Bio Hub. Pastikan schema.sql terbaru telah dijalankan.';
      showToast('error', 'Gagal Memuat Bio Hub', msg);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadBioAdminData();
  }, [loadBioAdminData]);

  const filteredLinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return links;
    return links.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.subtitle.toLowerCase().includes(q) ||
        l.url.toLowerCase().includes(q)
    );
  }, [links, searchQuery]);

  // ---------------- Save Bio Settings ----------------
  const updateSetting = <K extends keyof BioSettings>(key: K, val: BioSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: val }));
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (settings.main_card_description.trim().length > MAX_MAIN_DESC_LEN) {
      showToast(
        'error',
        'Deskripsi Main Website terlalu panjang',
        `Maksimal ${MAX_MAIN_DESC_LEN} karakter agar tetap pas 1 baris di layar mobile.`
      );
      return;
    }

    try {
      setSavingSettings(true);
      const payload = {
        ...settings,
        id: 1,
        main_card_description: settings.main_card_description.trim(),
        updated_at: new Date().toISOString(),
      };
      const { error } = await supabase.from('bio_settings').upsert(payload);
      if (error) throw error;
      showToast('success', 'Pengaturan Bio Hub Tersimpan', 'Halaman /bio telah diperbarui.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan pengaturan Bio.';
      showToast('error', 'Simpan Gagal', msg);
    } finally {
      setSavingSettings(false);
    }
  };

  // ---------------- CRUD Bio Links ----------------
  const openCreateLink = () => {
    const nextOrder =
      links.length > 0 ? Math.max(...links.map((l) => l.sort_order)) + 1 : 1;
    setLinkForm({
      title: '',
      subtitle: '',
      url: '',
      icon_key: 'globe',
      accent_color: 'emerald',
      use_profile_cv: false,
      is_active: true,
      sort_order: nextOrder,
    });
    setLinkModalOpen(true);
  };

  const openEditLink = (row: BioLinkRow) => {
    setLinkForm({
      id: row.id,
      title: row.title,
      subtitle: row.subtitle,
      url: row.url,
      icon_key: row.icon_key,
      accent_color: row.accent_color,
      use_profile_cv: row.use_profile_cv,
      is_active: row.is_active,
      sort_order: row.sort_order,
    });
    setLinkModalOpen(true);
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = linkForm.title.trim();
    const cleanSub = linkForm.subtitle.trim();

    if (!cleanTitle || !cleanSub) {
      showToast('error', 'Data belum lengkap', 'Judul dan deskripsi 1 baris wajib diisi.');
      return;
    }

    if (cleanSub.length > MAX_LINK_SUBTITLE_LEN) {
      showToast(
        'error',
        'Deskripsi melebihi batas 1 baris mobile',
        `Maksimal ${MAX_LINK_SUBTITLE_LEN} karakter agar tidak turun menjadi 2 baris di mobile.`
      );
      return;
    }

    if (!linkForm.use_profile_cv && !linkForm.url.trim()) {
      showToast('error', 'URL Tujuan Kosong', 'Masukkan URL tujuan atau aktifkan opsi File CV.');
      return;
    }

    try {
      setSavingLink(true);
      const payload = {
        title: cleanTitle,
        subtitle: cleanSub,
        url: linkForm.use_profile_cv ? '/#contact' : linkForm.url.trim(),
        icon_key: linkForm.icon_key,
        accent_color: linkForm.accent_color,
        use_profile_cv: linkForm.use_profile_cv,
        is_active: linkForm.is_active,
        sort_order: Number(linkForm.sort_order) || 0,
      };

      if (linkForm.id) {
        const { error } = await supabase
          .from('bio_links')
          .update(payload)
          .eq('id', linkForm.id);
        if (error) throw error;
        showToast('success', 'Link Bio diperbarui');
      } else {
        const { error } = await supabase.from('bio_links').insert(payload);
        if (error) throw error;
        showToast('success', 'Link Bio baru ditambahkan');
      }
      setLinkModalOpen(false);
      await loadBioAdminData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan link bio.';
      showToast('error', 'Simpan Gagal', msg);
    } finally {
      setSavingLink(false);
    }
  };

  const handleToggleActive = async (row: BioLinkRow) => {
    const { error } = await supabase
      .from('bio_links')
      .update({ is_active: !row.is_active })
      .eq('id', row.id);
    if (error) {
      showToast('error', 'Gagal mengubah status', error.message);
      return;
    }
    await loadBioAdminData();
  };

  const handleMoveLink = async (row: BioLinkRow, dir: -1 | 1) => {
    const index = links.findIndex((l) => l.id === row.id);
    const targetIdx = index + dir;
    if (index < 0 || targetIdx < 0 || targetIdx >= links.length) return;
    const curr = links[index];
    const swap = links[targetIdx];

    await Promise.all([
      supabase.from('bio_links').update({ sort_order: targetIdx + 1 }).eq('id', curr.id),
      supabase.from('bio_links').update({ sort_order: index + 1 }).eq('id', swap.id),
    ]);
    await loadBioAdminData();
  };

  const handleDeleteLink = async (row: BioLinkRow) => {
    const ok = await confirm({
      title: 'Hapus Link Bio?',
      description: `Link "${row.title}" akan dihapus permanen dari halaman Bio Hub.`,
      confirmText: 'Ya, Hapus',
      variant: 'danger',
    });
    if (!ok) return;
    const { error } = await supabase.from('bio_links').delete().eq('id', row.id);
    if (error) {
      showToast('error', 'Gagal menghapus', error.message);
      return;
    }
    showToast('success', 'Link Bio dihapus');
    await loadBioAdminData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  const PreviewIcon =
    ICON_OPTIONS.find((o) => o.key === linkForm.icon_key)?.icon ?? Globe;

  return (
    <div className="space-y-5 sm:space-y-6 pb-6">
      {/* Top Banner + Auto-Sync Overview */}
      <div className="rounded-3xl border border-emerald-200 bg-white p-4 sm:p-6 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-0.5 text-xs font-bold text-emerald-800 mb-1.5">
              <QrCode className="h-3.5 w-3.5" />
              <span>Bio Link Hub Manager (/bio &amp; bio.*)</span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Kartu ID Profesional &amp; Official Links
            </h2>
            <p className="text-xs text-slate-500">
              Foto profil, nama, typing role, file CV, dan highlight otomatis tersinkronisasi.
            </p>
          </div>

          <a
            href="/bio"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[42px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors shrink-0"
          >
            <span>Buka Halaman /bio</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>

        {/* Auto-Sync Status Pills */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-3 text-xs">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 border border-slate-100">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase text-slate-400">Identitas &amp; CV</p>
              <p className="truncate font-bold text-slate-800">
                {profile?.full_name || 'Belum diatur'}
              </p>
            </div>
            <Link to="/admin/profile" className="text-emerald-700 font-bold hover:underline shrink-0">
              Edit
            </Link>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 border border-slate-100">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase text-slate-400">Featured Case Study</p>
              <p className="truncate font-bold text-slate-800">
                {syncCounts.featuredProjects} Proyek Featured
              </p>
            </div>
            <Link to="/admin/projects" className="text-emerald-700 font-bold hover:underline shrink-0">
              Atur
            </Link>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 border border-slate-100">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase text-slate-400">Sertifikasi</p>
              <p className="truncate font-bold text-slate-800">
                {syncCounts.certifications} Lisensi Aktif
              </p>
            </div>
            <Link
              to="/admin/certifications"
              className="text-emerald-700 font-bold hover:underline shrink-0"
            >
              Atur
            </Link>
          </div>
        </div>

        {/* Mobile-Safe Sub-Tabs */}
        <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-xl border border-emerald-200 bg-[#F4FAF7] p-1 gap-1">
          <button
            type="button"
            onClick={() => navigate('/admin/bio/links')}
            className={`min-h-[40px] inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors ${
              activeTab === 'links'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-emerald-700'
            }`}
          >
            <Link2 className="h-4 w-4 shrink-0" />
            <span className="truncate">Bio Links ({links.length})</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/bio/settings')}
            className={`min-h-[40px] inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors ${
              activeTab === 'settings'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-emerald-700'
            }`}
          >
            <Settings2 className="h-4 w-4 shrink-0" />
            <span className="truncate">ID Card &amp; vCard</span>
          </button>
        </div>
      </div>

      {/* ====================================================================
          TAB 1: RESPONSIVE TABLE & MOBILE CARDS FOR BIO LINKS
      ==================================================================== */}
      {activeTab === 'links' && (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
          {/* Toolbar: Search + Add Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 p-4 sm:px-6">
            <AdminSearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Cari judul link, deskripsi, atau URL..."
              className="w-full sm:max-w-xs"
            />
            <button
              type="button"
              onClick={openCreateLink}
              className="min-h-[44px] sm:min-h-[40px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition-colors shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Bio Link</span>
            </button>
          </div>

          {filteredLinks.length === 0 ? (
            <div className="py-14 px-4 text-center text-sm text-slate-500">
              {searchQuery
                ? 'Tidak ada link bio yang cocok dengan pencarian.'
                : 'Belum ada kartu link bio. Klik "Tambah Bio Link" untuk membuat link pertama.'}
            </div>
          ) : (
            <>
              {/* Desktop Data Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-[#F4FAF7]/75 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pl-6 pr-2 w-12">#</th>
                      <th className="px-3 py-3">Kartu Link &amp; Deskripsi</th>
                      <th className="px-3 py-3">Tujuan URL</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-3 py-3 text-center">Urutan</th>
                      <th className="py-3 pl-3 pr-6 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredLinks.map((row) => {
                      const fullIdx = links.findIndex((l) => l.id === row.id);
                      const Icon =
                        ICON_OPTIONS.find((o) => o.key === row.icon_key)?.icon ?? Globe;
                      const swatch =
                        ACCENT_OPTIONS.find((a) => a.key === row.accent_color)?.swatch ??
                        'bg-emerald-600';

                      return (
                        <tr
                          key={row.id}
                          className={`hover:bg-[#F4FAF7]/60 transition-colors ${
                            !row.is_active ? 'opacity-60' : ''
                          }`}
                        >
                          <td className="py-3.5 pl-6 pr-2 font-mono text-xs font-bold text-slate-400">
                            {fullIdx + 1}
                          </td>
                          <td className="px-3 py-3.5 max-w-[270px]">
                            <div className="flex items-center gap-3">
                              <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white ${swatch}`}
                              >
                                <Icon className="h-4 w-4" />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-extrabold text-slate-900">
                                  {row.title}
                                </p>
                                <p className="truncate text-xs text-slate-500">{row.subtitle}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3.5 max-w-[220px]">
                            {row.use_profile_cv ? (
                              <span className="inline-flex rounded-full border border-emerald-200 bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                                Auto File CV PDF
                              </span>
                            ) : (
                              <p className="truncate font-mono text-xs text-emerald-700">
                                {row.url}
                              </p>
                            )}
                          </td>
                          <td className="px-3 py-3.5 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleToggleActive(row)}
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold transition-colors ${
                                row.is_active
                                  ? 'bg-[#ECFDF5] text-emerald-800 border border-emerald-200'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200'
                              }`}
                            >
                              {row.is_active ? (
                                <>
                                  <Eye className="h-3.5 w-3.5" />
                                  <span>Aktif</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-3.5 w-3.5" />
                                  <span>Nonaktif</span>
                                </>
                              )}
                            </button>
                          </td>
                          <td className="px-3 py-3.5 whitespace-nowrap text-center">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={fullIdx <= 0}
                                onClick={() => handleMoveLink(row, -1)}
                                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                                title="Naik"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={fullIdx === links.length - 1}
                                onClick={() => handleMoveLink(row, 1)}
                                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                                title="Turun"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="py-3.5 pl-3 pr-6 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditLink(row)}
                                className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteLink(row)}
                                className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                                title="Hapus"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Data Card List View */}
              <div className="md:hidden divide-y divide-slate-100">
                {filteredLinks.map((row) => {
                  const fullIdx = links.findIndex((l) => l.id === row.id);
                  const Icon =
                    ICON_OPTIONS.find((o) => o.key === row.icon_key)?.icon ?? Globe;
                  const swatch =
                    ACCENT_OPTIONS.find((a) => a.key === row.accent_color)?.swatch ??
                    'bg-emerald-600';

                  return (
                    <div
                      key={row.id}
                      className={`p-4 space-y-3 ${!row.is_active ? 'opacity-65 bg-slate-50/40' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white ${swatch}`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[10.5px] font-bold text-slate-400">
                                #{fullIdx + 1}
                              </span>
                              <h3 className="truncate text-sm font-extrabold text-slate-900">
                                {row.title}
                              </h3>
                            </div>
                            <p className="truncate text-xs text-slate-600">{row.subtitle}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={fullIdx <= 0}
                            onClick={() => handleMoveLink(row, -1)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                            aria-label="Naikkan urutan"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={fullIdx === links.length - 1}
                            onClick={() => handleMoveLink(row, 1)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                            aria-label="Turunkan urutan"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-100 bg-[#F4FAF7]/80 px-3 py-2 font-mono text-[11px] text-emerald-800 truncate">
                        {row.use_profile_cv
                          ? 'Auto CV PDF (Mengikuti File CV Profil)'
                          : row.url}
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(row)}
                          className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold ${
                            row.is_active
                              ? 'border-emerald-200 bg-[#ECFDF5] text-emerald-800'
                              : 'border-slate-200 bg-white text-slate-500'
                          }`}
                        >
                          {row.is_active ? (
                            <>
                              <Eye className="h-3.5 w-3.5" />
                              <span>Aktif</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3.5 w-3.5" />
                              <span>Off</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditLink(row)}
                          className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-2.5 text-xs font-bold text-emerald-700"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteLink(row)}
                          className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-2.5 text-xs font-bold text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* ====================================================================
          TAB 2: BIO SETTINGS (MOBILE-SAFE INPUTS & TOGGLE SWITCHES)
      ==================================================================== */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="space-y-5">
          {/* 1. SEO & ID Card Settings */}
          <section className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-card space-y-4">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              1. SEO Tab Browser &amp; Identitas ID Card
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className={ADMIN_LABEL_CLASS}>Judul Tab Browser (SEO Bio) *</label>
                <input
                  type="text"
                  required
                  value={settings.seo_title}
                  onChange={(e) => updateSetting('seo_title', e.target.value)}
                  placeholder="Haekal | Official Link Hub"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className={ADMIN_LABEL_CLASS}>Badge Navbar Bio</label>
                <input
                  type="text"
                  value={settings.hub_badge_text}
                  onChange={(e) => updateSetting('hub_badge_text', e.target.value)}
                  placeholder="Official Link Hub"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className={ADMIN_LABEL_CLASS}>Kode Nomor ID Card</label>
                <input
                  type="text"
                  value={settings.id_badge_code}
                  onChange={(e) => updateSetting('id_badge_code', e.target.value)}
                  placeholder="ID · FIN-2026"
                  className={`${ADMIN_INPUT_CLASS} font-mono`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-100 bg-[#F4FAF7]/60 p-3.5 space-y-3">
                <AdminToggle
                  checked={settings.status_active}
                  onChange={(v) => updateSetting('status_active', v)}
                  label="Tampilkan Status Ketersediaan"
                  className="bg-white"
                />
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Teks Status di ID Card</label>
                  <input
                    type="text"
                    value={settings.status_text}
                    onChange={(e) => updateSetting('status_text', e.target.value)}
                    placeholder="Open to Work / Opportunities"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 p-3.5 flex flex-col justify-center">
                <label className={ADMIN_LABEL_CLASS}>
                  Lokasi di ID Card (Kosongkan untuk ikut Profil Utama)
                </label>
                <input
                  type="text"
                  value={settings.location_override}
                  onChange={(e) => updateSetting('location_override', e.target.value)}
                  placeholder={profile?.location || 'Jakarta Selatan, Indonesia'}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>
          </section>

          {/* 2. Main Website Banner Card */}
          <section className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-card space-y-4">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              2. Main Website Banner Card (Kartu Utama Emerald)
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className={ADMIN_LABEL_CLASS}>Teks Badge Kecil</label>
                <input
                  type="text"
                  value={settings.main_card_badge}
                  onChange={(e) => updateSetting('main_card_badge', e.target.value)}
                  placeholder="MAIN WEBSITE"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={ADMIN_LABEL_CLASS}>Judul Website Portofolio *</label>
                <input
                  type="text"
                  required
                  value={settings.main_card_title}
                  onChange={(e) => updateSetting('main_card_title', e.target.value)}
                  placeholder="Portofolio Finance & Accounting"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11.5px] sm:text-xs font-bold uppercase tracking-wider text-slate-700">
                    Deskripsi Singkat 1 Baris
                  </label>
                  <span
                    className={`text-xs font-mono font-bold ${
                      settings.main_card_description.length > MAX_MAIN_DESC_LEN
                        ? 'text-rose-600'
                        : 'text-emerald-700'
                    }`}
                  >
                    {settings.main_card_description.length}/{MAX_MAIN_DESC_LEN}
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={MAX_MAIN_DESC_LEN}
                  value={settings.main_card_description}
                  onChange={(e) => updateSetting('main_card_description', e.target.value)}
                  placeholder="Studi kasus laporan keuangan, pajak & audit"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className={ADMIN_LABEL_CLASS}>URL Website Portofolio Utama</label>
                <input
                  type="text"
                  value={settings.main_card_url}
                  onChange={(e) => updateSetting('main_card_url', e.target.value)}
                  placeholder="/ atau https://domain-anda.com"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>
          </section>

          {/* 3. vCard (.vcf) Contact Settings */}
          <section className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-card space-y-4">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              3. Konfigurasi Kartu Kontak Digital (vCard .vcf)
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className={ADMIN_LABEL_CLASS}>Nama Lengkap vCard</label>
                <input
                  type="text"
                  value={settings.vcard_full_name}
                  onChange={(e) => updateSetting('vcard_full_name', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Jabatan Profesional</label>
                <input
                  type="text"
                  value={settings.vcard_title}
                  onChange={(e) => updateSetting('vcard_title', e.target.value)}
                  placeholder="Finance & Accounting Specialist"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Organisasi / Bidang</label>
                <input
                  type="text"
                  value={settings.vcard_org}
                  onChange={(e) => updateSetting('vcard_org', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className={ADMIN_LABEL_CLASS}>Email vCard</label>
                <input
                  type="email"
                  value={settings.vcard_email}
                  onChange={(e) => updateSetting('vcard_email', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Telepon / WhatsApp</label>
                <input
                  type="tel"
                  value={settings.vcard_phone}
                  onChange={(e) => updateSetting('vcard_phone', e.target.value)}
                  placeholder="+6281234567890"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Website URL (Opsional)</label>
                <input
                  type="text"
                  value={settings.vcard_url}
                  onChange={(e) => updateSetting('vcard_url', e.target.value)}
                  placeholder="Otomatis domain aktif jika kosong"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label className={ADMIN_LABEL_CLASS}>Catatan Singkat vCard</label>
              <input
                type="text"
                value={settings.vcard_note}
                onChange={(e) => updateSetting('vcard_note', e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </section>

          {/* 4. Component Visibility Toggles & Section Labels */}
          <section className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-card space-y-4">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              4. Kontrol Tampil / Sembunyikan Komponen &amp; Label Section
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <AdminToggle
                checked={settings.show_qr_button}
                onChange={(v) => updateSetting('show_qr_button', v)}
                label="Tombol & Modal QR Code"
                description="QR multi-target di Navbar Bio"
              />
              <AdminToggle
                checked={settings.show_vcard_button}
                onChange={(v) => updateSetting('show_vcard_button', v)}
                label="Tombol Save Contact (.vcf)"
                description="Unduh kontak ke buku telepon HP"
              />
              <AdminToggle
                checked={settings.show_cv_button}
                onChange={(v) => updateSetting('show_cv_button', v)}
                label="Tombol Download CV di ID Card"
                description="Tersinkronisasi dengan file CV Profil"
              />
              <AdminToggle
                checked={settings.show_featured_highlights}
                onChange={(v) => updateSetting('show_featured_highlights', v)}
                label="Featured Highlights Carousel"
                description="Strip studi kasus & sertifikasi pilihan"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-2">
              <div>
                <label className={ADMIN_LABEL_CLASS}>Judul Section Links</label>
                <input
                  type="text"
                  value={settings.links_section_title}
                  onChange={(e) => updateSetting('links_section_title', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Badge Section Links</label>
                <input
                  type="text"
                  value={settings.links_section_badge}
                  onChange={(e) => updateSetting('links_section_badge', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Judul Section Highlights</label>
                <input
                  type="text"
                  value={settings.highlights_section_title}
                  onChange={(e) => updateSetting('highlights_section_title', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Badge Section Highlights</label>
                <input
                  type="text"
                  value={settings.highlights_section_badge}
                  onChange={(e) => updateSetting('highlights_section_badge', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="min-h-[46px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors"
            >
              {savingSettings ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Simpan Pengaturan Bio Hub</span>
            </button>
          </div>
        </form>
      )}

      {/* ====================================================================
          MODAL ADD / EDIT BIO LINK (PINNED HEADER & FOOTER + VISUAL PICKERS)
      ==================================================================== */}
      <AdminModal
        open={linkModalOpen}
        onClose={() => setLinkModalOpen(false)}
        title={linkForm.id ? 'Edit Kartu Bio Link' : 'Tambah Kartu Bio Link'}
        subtitle="Pratinjau otomatis menyesuaikan ukuran layar HP"
        maxWidth="md"
        footer={
          <div className="flex flex-col-reverse xs:flex-row justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setLinkModalOpen(false)}
              className="min-h-[44px] sm:min-h-[40px] w-full xs:w-auto rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              form="bio-link-form"
              disabled={savingLink}
              className="min-h-[44px] sm:min-h-[40px] w-full xs:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {savingLink ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Simpan Link</span>
            </button>
          </div>
        }
      >
        <form id="bio-link-form" onSubmit={handleSaveLink} className="space-y-4">
          <div>
            <label className={ADMIN_LABEL_CLASS}>Judul Link *</label>
            <input
              type="text"
              required
              maxLength={38}
              value={linkForm.title}
              onChange={(e) => setLinkForm({ ...linkForm, title: e.target.value })}
              placeholder="Contoh: LinkedIn Profesional / Email Resmi"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="text-[11.5px] sm:text-xs font-bold uppercase tracking-wider text-slate-700">
                Deskripsi Singkat (1 Baris Mobile) *
              </label>
              <span
                className={`font-mono text-xs font-bold shrink-0 ${
                  linkForm.subtitle.length > MAX_LINK_SUBTITLE_LEN
                    ? 'text-rose-600'
                    : 'text-emerald-700'
                }`}
              >
                {linkForm.subtitle.length}/{MAX_LINK_SUBTITLE_LEN}
              </span>
            </div>
            <input
              type="text"
              required
              maxLength={MAX_LINK_SUBTITLE_LEN}
              value={linkForm.subtitle}
              onChange={(e) => setLinkForm({ ...linkForm, subtitle: e.target.value })}
              placeholder="Contoh: haekal.syamputra@finance.id"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          {/* Option: Sync with Profile CV */}
          <div className="space-y-2.5">
            <AdminToggle
              checked={linkForm.use_profile_cv}
              onChange={(v) => setLinkForm({ ...linkForm, use_profile_cv: v })}
              label="Gunakan File CV PDF Otomatis"
              description="Link otomatis mengarah ke dokumen CV dari Pengaturan Profil"
            />

            {!linkForm.use_profile_cv && (
              <div>
                <label className={ADMIN_LABEL_CLASS}>URL Tujuan *</label>
                <input
                  type="text"
                  required
                  value={linkForm.url}
                  onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })}
                  placeholder="https://... atau mailto:nama@domain.com"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            )}
          </div>

          {/* Visual Touch-Friendly Icon Grid Picker */}
          <div>
            <label className={ADMIN_LABEL_CLASS}>Pilih Ikon Kartu</label>
            <div className="grid grid-cols-4 gap-2">
              {ICON_OPTIONS.map((opt) => {
                const OptIcon = opt.icon;
                const selected = linkForm.icon_key === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setLinkForm({ ...linkForm, icon_key: opt.key })}
                    className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2.5 px-1.5 text-[11px] font-bold transition-all ${
                      selected
                        ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-200'
                    }`}
                  >
                    <OptIcon className="h-4 w-4" />
                    <span className="truncate max-w-full">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Visual Touch-Friendly Color Swatch Picker */}
          <div>
            <label className={ADMIN_LABEL_CLASS}>Warna Aksen Ikon</label>
            <div className="grid grid-cols-3 gap-2">
              {ACCENT_OPTIONS.map((opt) => {
                const selected = linkForm.accent_color === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setLinkForm({ ...linkForm, accent_color: opt.key })}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                      selected
                        ? 'border-emerald-600 bg-[#ECFDF5] text-emerald-900 ring-1 ring-emerald-500'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-200'
                    }`}
                  >
                    <span className={`h-3.5 w-3.5 rounded-full shrink-0 ${opt.swatch}`} />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AdminToggle
            checked={linkForm.is_active}
            onChange={(v) => setLinkForm({ ...linkForm, is_active: v })}
            label="Tampilkan Link di Halaman /bio"
            description="Matikan sementara jika link sedang tidak ingin dipublikasikan"
          />

          {/* Live Mobile Width Preview */}
          <div className="rounded-2xl border border-dashed border-emerald-200 bg-[#F4FAF7] p-3.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800">
              <span>Live Preview Layar Mobile (1 Baris)</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <div className="mx-auto w-full max-w-[320px] flex items-center gap-3 rounded-2xl border border-emerald-100 bg-white px-3.5 py-2.5 shadow-xs">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-[#ECFDF5] text-emerald-700">
                <PreviewIcon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-slate-900">
                  {linkForm.title || 'Judul Link'}
                </p>
                <p className="truncate whitespace-nowrap text-[11px] text-slate-500">
                  {linkForm.subtitle || 'Deskripsi singkat 1 baris penuh'}
                </p>
              </div>
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F4FAF7] text-emerald-700">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </div>
            </div>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};
