import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
  X,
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
  { key: 'calculator', label: 'Finance / Studi Kasus', icon: Calculator },
  { key: 'award', label: 'Sertifikasi', icon: Award },
  { key: 'briefcase', label: 'Karier / Bisnis', icon: Briefcase },
];

const ACCENT_OPTIONS: {
  key: BioAccentColor;
  label: string;
  swatch: string;
}[] = [
  { key: 'emerald', label: 'Emerald', swatch: 'bg-emerald-600' },
  { key: 'forest', label: 'Forest', swatch: 'bg-emerald-800' },
  { key: 'teal', label: 'Teal', swatch: 'bg-teal-600' },
  { key: 'blue', label: 'Corporate Blue', swatch: 'bg-sky-600' },
  { key: 'amber', label: 'Gold / Amber', swatch: 'bg-amber-500' },
  { key: 'slate', label: 'Executive Slate', swatch: 'bg-slate-800' },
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
  const [activeTab, setActiveTab] = useState<'links' | 'settings'>('links');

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

  const handleMoveLink = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= links.length) return;
    const curr = links[index];
    const swap = links[targetIdx];

    await Promise.all([
      supabase.from('bio_links').update({ sort_order: targetIdx + 1 }).eq('id', curr.id),
      supabase.from('bio_links').update({ sort_order: index + 1 }).eq('id', swap.id),
    ]);
    await loadBioAdminData();
  };

  const handleDeleteLink = async (row: BioLinkRow) => {
    if (!window.confirm(`Hapus link "${row.title}" dari halaman Bio?`)) return;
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
    <div className="space-y-6 pb-12">
      {/* Top Banner + Auto-Sync Overview */}
      <div className="rounded-3xl border border-emerald-200 bg-white p-5 sm:p-6 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-0.5 text-xs font-bold text-emerald-800 mb-1.5">
              <QrCode className="h-3.5 w-3.5" />
              <span>Bio Link Hub Manager (/bio & bio.*)</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Kelola Kartu ID Profesional & Official Links
            </h2>
            <p className="text-xs text-slate-500">
              Foto profil, nama lengkap, daftar typing role, file CV, dan highlight otomatis
              tersinkronisasi dari data utama Admin.
            </p>
          </div>

          <a
            href="/bio"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors shrink-0"
          >
            <span>Buka Halaman /bio</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>

        {/* Auto-Sync Status Pills */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 border border-slate-100">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase text-slate-400">Identitas & CV</p>
              <p className="truncate font-bold text-slate-800">
                {profile?.full_name || 'Belum diatur'}
              </p>
            </div>
            <Link
              to="/admin/profile"
              className="text-emerald-700 font-bold hover:underline shrink-0"
            >
              Edit
            </Link>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 border border-slate-100">
            <div>
              <p className="text-[10px] font-bold uppercase text-slate-400">Featured Case Study</p>
              <p className="font-bold text-slate-800">
                {syncCounts.featuredProjects} Proyek Featured
              </p>
            </div>
            <Link
              to="/admin/projects"
              className="text-emerald-700 font-bold hover:underline shrink-0"
            >
              Atur
            </Link>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 border border-slate-100">
            <div>
              <p className="text-[10px] font-bold uppercase text-slate-400">Sertifikasi</p>
              <p className="font-bold text-slate-800">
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

        {/* Sub-Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="inline-flex rounded-xl border border-emerald-200 bg-[#F4FAF7] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('links')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-colors ${
                activeTab === 'links'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-emerald-700'
              }`}
            >
              <Link2 className="h-4 w-4" />
              <span>Daftar Bio Links ({links.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-colors ${
                activeTab === 'settings'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-emerald-700'
              }`}
            >
              <Settings2 className="h-4 w-4" />
              <span>Pengaturan ID Card, SEO & vCard</span>
            </button>
          </div>

          {activeTab === 'links' && (
            <button
              type="button"
              onClick={openCreateLink}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Bio Link</span>
            </button>
          )}
        </div>
      </div>

      {/* ====================================================================
          TAB 1: CRUD BIO LINKS
      ==================================================================== */}
      {activeTab === 'links' && (
        <div className="space-y-3">
          {links.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-14 text-center text-sm text-slate-500">
              Belum ada kartu link bio. Klik "Tambah Bio Link" untuk membuat link pertama.
            </div>
          ) : (
            links.map((row, idx) => {
              const Icon =
                ICON_OPTIONS.find((o) => o.key === row.icon_key)?.icon ?? Globe;
              const swatch =
                ACCENT_OPTIONS.find((a) => a.key === row.accent_color)?.swatch ??
                'bg-emerald-600';

              return (
                <div
                  key={row.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border bg-white p-4 shadow-card transition-opacity ${
                    row.is_active
                      ? 'border-slate-200'
                      : 'border-slate-200/70 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${swatch}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-sm font-extrabold text-slate-900">
                          {row.title}
                        </h3>
                        {row.use_profile_cv && (
                          <span className="rounded-full bg-[#ECFDF5] border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            Auto CV PDF
                          </span>
                        )}
                        {!row.is_active && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                            Nonaktif
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs font-medium text-slate-600">
                        {row.subtitle}
                      </p>
                      <p className="truncate font-mono text-[11px] text-emerald-700">
                        {row.use_profile_cv
                          ? profile?.cv_file_url || '(Mengikuti File CV di Profil)'
                          : row.url}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 shrink-0 border-t sm:border-t-0 pt-2.5 sm:pt-0 border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(row)}
                      className={`rounded-xl border p-2 transition-colors ${
                        row.is_active
                          ? 'border-emerald-200 bg-[#ECFDF5] text-emerald-700'
                          : 'border-slate-200 bg-slate-50 text-slate-400'
                      }`}
                      title={row.is_active ? 'Nonaktifkan link' : 'Aktifkan link'}
                    >
                      {row.is_active ? (
                        <Eye className="h-4 w-4" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveLink(idx, -1)}
                      className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                      title="Naikkan urutan"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      disabled={idx === links.length - 1}
                      onClick={() => handleMoveLink(idx, 1)}
                      className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                      title="Turunkan urutan"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditLink(row)}
                      className="rounded-xl border border-emerald-200 bg-[#ECFDF5] p-2 text-emerald-700 hover:bg-emerald-100"
                      title="Edit link"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteLink(row)}
                      className="rounded-xl border border-rose-200 bg-white p-2 text-rose-600 hover:bg-rose-50"
                      title="Hapus link"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ====================================================================
          TAB 2: BIO SETTINGS (ID CARD, SEO, MAIN WEBSITE, VCARD, TOGGLES)
      ==================================================================== */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          {/* 1. SEO & ID Card Settings */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              1. SEO Tab Browser & Identitas ID Card
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Judul Tab Browser (SEO Bio) *
                </label>
                <input
                  type="text"
                  required
                  value={settings.seo_title}
                  onChange={(e) => updateSetting('seo_title', e.target.value)}
                  placeholder="Haekal | Official Link Hub"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Badge Navbar Bio
                </label>
                <input
                  type="text"
                  value={settings.hub_badge_text}
                  onChange={(e) => updateSetting('hub_badge_text', e.target.value)}
                  placeholder="Official Link Hub"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Kode Nomor ID Card
                </label>
                <input
                  type="text"
                  value={settings.id_badge_code}
                  onChange={(e) => updateSetting('id_badge_code', e.target.value)}
                  placeholder="ID · FIN-2026"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-3.5 space-y-2">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.status_active}
                    onChange={(e) => updateSetting('status_active', e.target.checked)}
                    className="h-4 w-4 rounded text-emerald-600"
                  />
                  <span className="text-xs font-bold text-slate-800">
                    Tampilkan Badge Status Ketersediaan
                  </span>
                </label>
                <input
                  type="text"
                  value={settings.status_text}
                  onChange={(e) => updateSetting('status_text', e.target.value)}
                  placeholder="Open to Work / Opportunities"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="rounded-2xl border border-slate-200 p-3.5 space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Lokasi di ID Card (Kosongkan untuk ikut Profil Utama)
                </label>
                <input
                  type="text"
                  value={settings.location_override}
                  onChange={(e) => updateSetting('location_override', e.target.value)}
                  placeholder={profile?.location || 'Jakarta Selatan, Indonesia'}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </section>

          {/* 2. Main Website Banner Card */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              2. Main Website Banner Card (Kartu Utama Emerald)
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Teks Badge Kecil
                </label>
                <input
                  type="text"
                  value={settings.main_card_badge}
                  onChange={(e) => updateSetting('main_card_badge', e.target.value)}
                  placeholder="MAIN WEBSITE"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Judul Website Portofolio *
                </label>
                <input
                  type="text"
                  required
                  value={settings.main_card_title}
                  onChange={(e) => updateSetting('main_card_title', e.target.value)}
                  placeholder="Portofolio Finance & Accounting"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Deskripsi Singkat 1 Baris
                  </label>
                  <span
                    className={`text-[11px] font-mono font-bold ${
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
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  URL Website Portofolio Utama
                </label>
                <input
                  type="text"
                  value={settings.main_card_url}
                  onChange={(e) => updateSetting('main_card_url', e.target.value)}
                  placeholder="/ atau https://domain-anda.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </section>

          {/* 3. vCard (.vcf) Contact Settings */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              3. Konfigurasi Kartu Kontak Digital (vCard .vcf)
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Nama Lengkap vCard
                </label>
                <input
                  type="text"
                  value={settings.vcard_full_name}
                  onChange={(e) => updateSetting('vcard_full_name', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Jabatan Profesional
                </label>
                <input
                  type="text"
                  value={settings.vcard_title}
                  onChange={(e) => updateSetting('vcard_title', e.target.value)}
                  placeholder="Finance & Accounting Specialist"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Organisasi / Bidang
                </label>
                <input
                  type="text"
                  value={settings.vcard_org}
                  onChange={(e) => updateSetting('vcard_org', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Email vCard
                </label>
                <input
                  type="email"
                  value={settings.vcard_email}
                  onChange={(e) => updateSetting('vcard_email', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Telepon / WhatsApp
                </label>
                <input
                  type="text"
                  value={settings.vcard_phone}
                  onChange={(e) => updateSetting('vcard_phone', e.target.value)}
                  placeholder="+6281234567890"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Website URL (Opsional)
                </label>
                <input
                  type="text"
                  value={settings.vcard_url}
                  onChange={(e) => updateSetting('vcard_url', e.target.value)}
                  placeholder="Otomatis domain aktif jika kosong"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Catatan Singkat vCard
              </label>
              <input
                type="text"
                value={settings.vcard_note}
                onChange={(e) => updateSetting('vcard_note', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </section>

          {/* 4. Component Visibility Toggles & Section Labels */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              4. Kontrol Tampil / Sembunyikan Komponen & Label Section
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.show_qr_button}
                  onChange={(e) => updateSetting('show_qr_button', e.target.checked)}
                  className="h-4 w-4 rounded text-emerald-600"
                />
                <div>
                  <p className="text-sm font-bold text-slate-900">Tombol & Modal QR Code</p>
                  <p className="text-xs text-slate-500">QR multi-target di Navbar Bio</p>
                </div>
              </label>

              <label className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.show_vcard_button}
                  onChange={(e) => updateSetting('show_vcard_button', e.target.checked)}
                  className="h-4 w-4 rounded text-emerald-600"
                />
                <div>
                  <p className="text-sm font-bold text-slate-900">Tombol Save Contact (.vcf)</p>
                  <p className="text-xs text-slate-500">Unduh kontak ke buku telepon HP</p>
                </div>
              </label>

              <label className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.show_cv_button}
                  onChange={(e) => updateSetting('show_cv_button', e.target.checked)}
                  className="h-4 w-4 rounded text-emerald-600"
                />
                <div>
                  <p className="text-sm font-bold text-slate-900">Tombol Download CV di ID Card</p>
                  <p className="text-xs text-slate-500">Tersinkronisasi dengan file CV Profil</p>
                </div>
              </label>

              <label className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.show_featured_highlights}
                  onChange={(e) => updateSetting('show_featured_highlights', e.target.checked)}
                  className="h-4 w-4 rounded text-emerald-600"
                />
                <div>
                  <p className="text-sm font-bold text-slate-900">Featured Highlights Carousel</p>
                  <p className="text-xs text-slate-500">Strip studi kasus & sertifikasi pilihan</p>
                </div>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-2">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Judul Section Links
                </label>
                <input
                  type="text"
                  value={settings.links_section_title}
                  onChange={(e) => updateSetting('links_section_title', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Badge Section Links
                </label>
                <input
                  type="text"
                  value={settings.links_section_badge}
                  onChange={(e) => updateSetting('links_section_badge', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Judul Section Highlights
                </label>
                <input
                  type="text"
                  value={settings.highlights_section_title}
                  onChange={(e) => updateSetting('highlights_section_title', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Badge Section Highlights
                </label>
                <input
                  type="text"
                  value={settings.highlights_section_badge}
                  onChange={(e) => updateSetting('highlights_section_badge', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
            </div>
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors"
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
          MODAL ADD / EDIT BIO LINK (WITH LIVE 1-LINE MOBILE PREVIEW)
      ==================================================================== */}
      {linkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#F4FAF7] px-6 py-4">
              <h3 className="text-lg font-extrabold text-slate-900">
                {linkForm.id ? 'Edit Kartu Bio Link' : 'Tambah Kartu Bio Link'}
              </h3>
              <button
                type="button"
                onClick={() => setLinkModalOpen(false)}
                className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLink} className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Judul Link *
                </label>
                <input
                  type="text"
                  required
                  maxLength={38}
                  value={linkForm.title}
                  onChange={(e) => setLinkForm({ ...linkForm, title: e.target.value })}
                  placeholder="Contoh: LinkedIn Profesional / Email Resmi"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Deskripsi Singkat (Wajib Pas 1 Baris Mobile) *
                  </label>
                  <span
                    className={`font-mono text-xs font-bold ${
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
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Dibatasi maks {MAX_LINK_SUBTITLE_LEN} karakter agar email & keterangan utuh 1
                  baris di layar HP.
                </p>
              </div>

              {/* Option: Sync with Profile CV */}
              <div className="rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-3.5 space-y-2.5">
                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={linkForm.use_profile_cv}
                    onChange={(e) =>
                      setLinkForm({ ...linkForm, use_profile_cv: e.target.checked })
                    }
                    className="h-4 w-4 rounded text-emerald-600"
                  />
                  <span className="text-xs font-bold text-slate-800">
                    Arahkan otomatis ke File CV PDF dari Pengaturan Profil
                  </span>
                </label>

                {!linkForm.use_profile_cv && (
                  <input
                    type="text"
                    required
                    value={linkForm.url}
                    onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })}
                    placeholder="https://... atau mailto:nama@domain.com atau /#projects"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm"
                  />
                )}
              </div>

              {/* Icon & Color Picker */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Pilih Ikon
                  </label>
                  <select
                    value={linkForm.icon_key}
                    onChange={(e) =>
                      setLinkForm({ ...linkForm, icon_key: e.target.value as BioIconKey })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Warna Aksen Ikon
                  </label>
                  <select
                    value={linkForm.accent_color}
                    onChange={(e) =>
                      setLinkForm({
                        ...linkForm,
                        accent_color: e.target.value as BioAccentColor,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                  >
                    {ACCENT_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={linkForm.is_active}
                  onChange={(e) => setLinkForm({ ...linkForm, is_active: e.target.checked })}
                  className="h-4 w-4 rounded text-emerald-600"
                />
                <span className="text-xs font-bold text-slate-800">
                  Tampilkan link ini di halaman /bio
                </span>
              </label>

              {/* Live Mobile Width Preview (320px Card Width Check) */}
              <div className="rounded-2xl border border-dashed border-emerald-200 bg-[#F4FAF7] p-3.5 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800">
                  <span>Live Preview Layar Mobile (1 Baris)</span>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                </div>
                <div className="mx-auto max-w-[320px] flex items-center gap-3 rounded-2xl border border-emerald-100 bg-white px-3.5 py-2.5 shadow-xs">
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

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setLinkModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingLink}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {savingLink ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>Simpan Link</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
