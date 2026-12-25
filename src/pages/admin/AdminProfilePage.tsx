import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loader2, Plus, Save, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { createEmptySiteProfile, fetchPortfolioBundle } from '../../lib/portfolioApi';
import { AboutHighlightItem, MetricItem, SiteProfile } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';
import { FileUploader } from '../../components/ui/FileUploader';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_TEXTAREA_CLASS,
  AdminToggle,
} from '../../components/admin/AdminUI';

type ProfileSectionKey =
  | 'brand'
  | 'hero'
  | 'metrics'
  | 'about'
  | 'sections'
  | 'contact';

const VALID_SECTIONS: { key: ProfileSectionKey; label: string; to: string }[] = [
  { key: 'brand', label: 'Brand & SEO', to: '/admin/profile/brand' },
  { key: 'hero', label: 'Hero & CV', to: '/admin/profile/hero' },
  { key: 'metrics', label: 'Metrik', to: '/admin/profile/metrics' },
  { key: 'about', label: 'Tentang Saya', to: '/admin/profile/about' },
  { key: 'sections', label: 'Judul Section', to: '/admin/profile/sections' },
  { key: 'contact', label: 'Kontak & Footer', to: '/admin/profile/contact' },
];

export const AdminProfilePage: React.FC = () => {
  const { section: sectionParam } = useParams<{ section?: string }>();
  const activeSection: ProfileSectionKey = VALID_SECTIONS.some(
    (s) => s.key === sectionParam
  )
    ? (sectionParam as ProfileSectionKey)
    : 'brand';

  const [form, setForm] = useState<SiteProfile>(createEmptySiteProfile());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newRoleInput, setNewRoleInput] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const bundle = await fetchPortfolioBundle();
        if (bundle.profile) {
          const paddedMetrics: MetricItem[] = [...bundle.profile.metrics];
          while (paddedMetrics.length < 4) {
            paddedMetrics.push({ value: '', label: '' });
          }
          setForm({
            ...bundle.profile,
            metrics: paddedMetrics,
          });
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gagal memuat profil.';
        showToast('error', 'Gagal memuat data', msg);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [showToast]);

  const updateField = <K extends keyof SiteProfile>(key: K, val: SiteProfile[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleAddRole = () => {
    const trimmed = newRoleInput.trim();
    if (!trimmed) return;
    if (form.typing_roles.includes(trimmed)) {
      setNewRoleInput('');
      return;
    }
    updateField('typing_roles', [...form.typing_roles, trimmed]);
    setNewRoleInput('');
  };

  const handleRemoveRole = (idx: number) => {
    updateField(
      'typing_roles',
      form.typing_roles.filter((_, i) => i !== idx)
    );
  };

  const handleMetricChange = (idx: number, field: keyof MetricItem, val: string) => {
    const next = form.metrics.map((m, i) => (i === idx ? { ...m, [field]: val } : m));
    updateField('metrics', next);
  };

  const handleAddHighlight = () => {
    updateField('about_highlights', [
      ...form.about_highlights,
      { title: '', description: '' },
    ]);
  };

  const handleHighlightChange = (
    idx: number,
    field: keyof AboutHighlightItem,
    val: string
  ) => {
    const next = form.about_highlights.map((h, i) =>
      i === idx ? { ...h, [field]: val } : h
    );
    updateField('about_highlights', next);
  };

  const handleRemoveHighlight = (idx: number) => {
    updateField(
      'about_highlights',
      form.about_highlights.filter((_, i) => i !== idx)
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const cleanMetrics = form.metrics.filter(
        (m) => m.value.trim() !== '' || m.label.trim() !== ''
      );
      const cleanHighlights = form.about_highlights.filter(
        (h) => h.title.trim() !== '' || h.description.trim() !== ''
      );

      const payload = {
        ...form,
        id: 1,
        metrics: cleanMetrics,
        about_highlights: cleanHighlights,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('site_profile').upsert(payload);
      if (error) throw error;

      showToast(
        'success',
        'Pengaturan Tersimpan',
        'Seluruh pembaruan profil, hero, about, dan kontak berhasil disimpan.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan profil.';
      showToast('error', 'Simpan Gagal', msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5 sm:space-y-6 pb-6">
      {/* Sub-Menu Tabs & Instant Save Bar */}
      <div className="sticky top-[3.75rem] sm:top-[4.25rem] z-20 -mx-1 px-1">
        <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-emerald-200/95 bg-white p-2.5 sm:p-3.5 shadow-md">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0 flex-1">
            {VALID_SECTIONS.map((sec) => {
              const isActive = activeSection === sec.key;
              return (
                <Link
                  key={sec.key}
                  to={sec.to}
                  className={`shrink-0 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'border border-emerald-100 bg-[#F4FAF7] text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  {sec.label}
                </Link>
              );
            })}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="min-h-[40px] shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 sm:px-5 py-2 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-60 transition-colors"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="hidden xs:inline">Menyimpan...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Simpan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 1. Branding & SEO */}
      {activeSection === 'brand' && (
      <section
        id="sec-brand"
        className="scroll-mt-32 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 lg:p-7 shadow-card space-y-4"
      >
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
            1. Branding Navbar &amp; Judul Tab Website (SEO)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Identitas utama yang tampil pada bagian atas website dan tab browser.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={ADMIN_LABEL_CLASS}>Nama Brand Navbar *</label>
            <input
              type="text"
              required
              value={form.navbar_brand}
              onChange={(e) => updateField('navbar_brand', e.target.value)}
              placeholder="Contoh: Haekal"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Judul Tab Browser (SEO Title) *</label>
            <input
              type="text"
              required
              value={form.seo_title}
              onChange={(e) => updateField('seo_title', e.target.value)}
              placeholder="Contoh: Haekal | Portofolio Finance & Accounting"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>
      </section>
      )}

      {/* 2. Hero Section & Typing Roles */}
      {activeSection === 'hero' && (
      <section
        id="sec-hero"
        className="scroll-mt-32 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 lg:p-7 shadow-card space-y-5"
      >
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
            2. Hero Section, Typing Roles, Foto Profil &amp; File CV
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Konten pembuka pada halaman utama serta file PDF resume yang dapat diunduh.
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-emerald-100 bg-[#F4FAF7]/60 p-3.5 sm:p-4">
          <AdminToggle
            checked={form.availability_active}
            onChange={(val) => updateField('availability_active', val)}
            label="Tampilkan Badge Status Ketersediaan"
            description="Menampilkan indikator hijau 'Open for Opportunities' di atas nama."
            className="bg-white"
          />
          <div>
            <label className={ADMIN_LABEL_CLASS}>Teks Badge Status</label>
            <input
              type="text"
              value={form.availability_text}
              onChange={(e) => updateField('availability_text', e.target.value)}
              placeholder="Open for Opportunities — Accounting, Tax & Financial Analysis"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={ADMIN_LABEL_CLASS}>Nama Lengkap &amp; Gelar *</label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => updateField('full_name', e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className={ADMIN_LABEL_CLASS}>Teks Tombol Download CV</label>
            <input
              type="text"
              value={form.cv_button_text}
              onChange={(e) => updateField('cv_button_text', e.target.value)}
              placeholder="Download CV"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        {/* Typing Roles Tag Editor */}
        <div className="space-y-2">
          <label className={ADMIN_LABEL_CLASS}>
            Daftar Typing Roles (Animasi Ketik Dinamis)
          </label>
          <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 min-h-[3.25rem]">
            {form.typing_roles.map((role, idx) => (
              <span
                key={`${role}-${idx}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-[#ECFDF5] pl-3 pr-2 py-1.5 text-xs font-bold text-emerald-800"
              >
                <span>{role}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveRole(idx)}
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full hover:bg-emerald-200/70 text-emerald-700"
                  aria-label={`Hapus role ${role}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
            {form.typing_roles.length === 0 && (
              <span className="text-xs text-slate-400 self-center">
                Belum ada role ditambahkan.
              </span>
            )}
          </div>
          <div className="flex flex-col xs:flex-row gap-2">
            <input
              type="text"
              value={newRoleInput}
              onChange={(e) => setNewRoleInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddRole();
                }
              }}
              placeholder="Ketik role baru (misal: Tax Specialist)..."
              className={`${ADMIN_INPUT_CLASS} flex-1`}
            />
            <button
              type="button"
              onClick={handleAddRole}
              className="min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Role</span>
            </button>
          </div>
        </div>

        <div>
          <label className={ADMIN_LABEL_CLASS}>Headline Utama Hero *</label>
          <input
            type="text"
            required
            value={form.hero_headline}
            onChange={(e) => updateField('hero_headline', e.target.value)}
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        <div>
          <label className={ADMIN_LABEL_CLASS}>Deskripsi Singkat Hero</label>
          <textarea
            rows={3}
            value={form.hero_description}
            onChange={(e) => updateField('hero_description', e.target.value)}
            className={ADMIN_TEXTAREA_CLASS}
          />
        </div>

        {/* CTA Buttons */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={ADMIN_LABEL_CLASS}>Teks CTA Utama</label>
            <input
              type="text"
              value={form.primary_cta_text}
              onChange={(e) => updateField('primary_cta_text', e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Tujuan CTA Utama</label>
            <input
              type="text"
              value={form.primary_cta_link}
              onChange={(e) => updateField('primary_cta_link', e.target.value)}
              placeholder="#projects"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Teks CTA Sekunder</label>
            <input
              type="text"
              value={form.secondary_cta_text}
              onChange={(e) => updateField('secondary_cta_text', e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Tujuan CTA Sekunder</label>
            <input
              type="text"
              value={form.secondary_cta_link}
              onChange={(e) => updateField('secondary_cta_link', e.target.value)}
              placeholder="#contact"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        {/* Uploads: Profile Photo & CV PDF */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 pt-1">
          <FileUploader
            label="Foto Profil (Supabase Storage)"
            value={form.profile_photo_url}
            onChange={(url) => updateField('profile_photo_url', url)}
            folder="profile"
            accept="image/*"
            mode="image"
            helperText="Rekomendasi rasio potret 4:4.3 (PNG, JPG, WebP maks 10 MB)."
          />
          <FileUploader
            label="File CV PDF (Supabase Storage)"
            value={form.cv_file_url}
            onChange={(url) => updateField('cv_file_url', url)}
            folder="cv"
            accept=".pdf,application/pdf"
            mode="pdf"
            helperText="Unggah file CV dalam format PDF agar pengunjung dapat mengunduh langsung."
          />
        </div>
      </section>
      )}

      {/* 3. Empat Metrik Statistik Highlight */}
      {activeSection === 'metrics' && (
      <section
        id="sec-metrics"
        className="scroll-mt-32 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 lg:p-7 shadow-card space-y-4"
      >
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
            3. Empat Kartu Metrik Statistik Highlight
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Ikon finansial &amp; grafik sparkline menyesuaikan otomatis dengan label keterangan.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {form.metrics.slice(0, 4).map((metric, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-3.5 sm:p-4 space-y-3"
            >
              <p className="font-mono text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                Kartu Metrik #{idx + 1}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Angka / Nilai</label>
                  <input
                    type="text"
                    value={metric.value}
                    onChange={(e) => handleMetricChange(idx, 'value', e.target.value)}
                    placeholder="Contoh: 99.8%"
                    className={`${ADMIN_INPUT_CLASS} font-bold`}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Label Keterangan</label>
                  <input
                    type="text"
                    value={metric.label}
                    onChange={(e) => handleMetricChange(idx, 'label', e.target.value)}
                    placeholder="Contoh: Akurasi Audit"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* 4. About Section & Highlights */}
      {activeSection === 'about' && (
      <section
        id="sec-about"
        className="scroll-mt-32 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 lg:p-7 shadow-card space-y-5"
      >
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
            4. About Section &amp; Poin Keunggulan Utama
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Ringkasan latar belakang profesi Finance &amp; Accounting beserta kartu pilar keahlian.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={ADMIN_LABEL_CLASS}>Badge Kecil About</label>
            <input
              type="text"
              value={form.about_badge}
              onChange={(e) => updateField('about_badge', e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={ADMIN_LABEL_CLASS}>Judul Section About</label>
            <input
              type="text"
              value={form.about_title}
              onChange={(e) => updateField('about_title', e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label className={ADMIN_LABEL_CLASS}>
            Paragraf Ringkasan Latar Belakang Finance &amp; Accounting
          </label>
          <textarea
            rows={5}
            value={form.about_description}
            onChange={(e) => updateField('about_description', e.target.value)}
            placeholder="Pisahkan antar paragraf dengan baris baru (Enter)..."
            className={ADMIN_TEXTAREA_CLASS}
          />
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Poin Keunggulan Utama ({form.about_highlights.length})
            </label>
            <button
              type="button"
              onClick={handleAddHighlight}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Poin</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {form.about_highlights.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold text-emerald-700">
                    FIN-0{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveHighlight(idx)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-100 bg-white text-rose-500 hover:bg-rose-50"
                    aria-label="Hapus poin"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Judul Pilar Keunggulan</label>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => handleHighlightChange(idx, 'title', e.target.value)}
                    placeholder="Judul keunggulan..."
                    className={`${ADMIN_INPUT_CLASS} font-semibold`}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Deskripsi Singkat</label>
                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) => handleHighlightChange(idx, 'description', e.target.value)}
                    placeholder="Penjelasan singkat..."
                    className={ADMIN_TEXTAREA_CLASS}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 5. Judul & Subjudul Section Lainnya */}
      {activeSection === 'sections' && (
      <section
        id="sec-headers"
        className="scroll-mt-32 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 lg:p-7 shadow-card space-y-4"
      >
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
            5. Header &amp; Subjudul Section (Skills, Karier, Studi Kasus, Sertifikasi)
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-[#F4FAF7]/40 p-3.5 sm:p-4 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              Section Skills &amp; Tools
            </p>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Badge</label>
              <input
                type="text"
                value={form.skills_badge}
                onChange={(e) => updateField('skills_badge', e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Judul Section</label>
              <input
                type="text"
                value={form.skills_title}
                onChange={(e) => updateField('skills_title', e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Subjudul</label>
              <textarea
                rows={2}
                value={form.skills_subtitle}
                onChange={(e) => updateField('skills_subtitle', e.target.value)}
                className={ADMIN_TEXTAREA_CLASS}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#F4FAF7]/40 p-3.5 sm:p-4 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              Section Pengalaman &amp; Pendidikan
            </p>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Badge</label>
              <input
                type="text"
                value={form.experience_badge}
                onChange={(e) => updateField('experience_badge', e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Judul Section</label>
              <input
                type="text"
                value={form.experience_title}
                onChange={(e) => updateField('experience_title', e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Subjudul</label>
              <textarea
                rows={2}
                value={form.experience_subtitle}
                onChange={(e) => updateField('experience_subtitle', e.target.value)}
                className={ADMIN_TEXTAREA_CLASS}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#F4FAF7]/40 p-3.5 sm:p-4 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              Section Studi Kasus
            </p>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Badge</label>
              <input
                type="text"
                value={form.projects_badge}
                onChange={(e) => updateField('projects_badge', e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Judul Section</label>
              <input
                type="text"
                value={form.projects_title}
                onChange={(e) => updateField('projects_title', e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Subjudul</label>
              <textarea
                rows={2}
                value={form.projects_subtitle}
                onChange={(e) => updateField('projects_subtitle', e.target.value)}
                className={ADMIN_TEXTAREA_CLASS}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#F4FAF7]/40 p-3.5 sm:p-4 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              Section Sertifikasi
            </p>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Badge</label>
              <input
                type="text"
                value={form.certifications_badge}
                onChange={(e) => updateField('certifications_badge', e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Judul Section</label>
              <input
                type="text"
                value={form.certifications_title}
                onChange={(e) => updateField('certifications_title', e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Subjudul</label>
              <textarea
                rows={2}
                value={form.certifications_subtitle}
                onChange={(e) => updateField('certifications_subtitle', e.target.value)}
                className={ADMIN_TEXTAREA_CLASS}
              />
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 6. Kontak & Footer */}
      {activeSection === 'contact' && (
      <section
        id="sec-contact"
        className="scroll-mt-32 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 lg:p-7 shadow-card space-y-5"
      >
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
            6. Informasi Kontak, Teks Kolaborasi &amp; Copyright Footer
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={ADMIN_LABEL_CLASS}>Badge Kontak</label>
            <input
              type="text"
              value={form.contact_badge}
              onChange={(e) => updateField('contact_badge', e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={ADMIN_LABEL_CLASS}>Judul Ajakan Kontak</label>
            <input
              type="text"
              value={form.contact_title}
              onChange={(e) => updateField('contact_title', e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label className={ADMIN_LABEL_CLASS}>Deskripsi Ajakan Kolaborasi</label>
          <textarea
            rows={2}
            value={form.contact_subtitle}
            onChange={(e) => updateField('contact_subtitle', e.target.value)}
            className={ADMIN_TEXTAREA_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={ADMIN_LABEL_CLASS}>Email Resmi</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Nomor WhatsApp (Format 628...)</label>
            <input
              type="tel"
              value={form.whatsapp}
              onChange={(e) => updateField('whatsapp', e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>URL LinkedIn</label>
            <input
              type="url"
              value={form.linkedin_url}
              onChange={(e) => updateField('linkedin_url', e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Label Tampilan LinkedIn</label>
            <input
              type="text"
              value={form.linkedin_label}
              onChange={(e) => updateField('linkedin_label', e.target.value)}
              placeholder="linkedin.com/in/username"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={ADMIN_LABEL_CLASS}>Lokasi / Domisili</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-slate-100 pt-5">
          <div>
            <label className={ADMIN_LABEL_CLASS}>Tagline Singkat Footer</label>
            <input
              type="text"
              value={form.footer_tagline}
              onChange={(e) => updateField('footer_tagline', e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Teks Copyright Footer</label>
            <input
              type="text"
              value={form.footer_copyright}
              onChange={(e) => updateField('footer_copyright', e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>
      </section>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="min-h-[46px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Simpan Semua Perubahan</span>
        </button>
      </div>
    </form>
  );
};
