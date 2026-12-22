import React, { useEffect, useState } from 'react';
import { Loader2, Plus, Save, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { createEmptySiteProfile, fetchPortfolioBundle } from '../../lib/portfolioApi';
import { AboutHighlightItem, MetricItem, SiteProfile } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';
import { FileUploader } from '../../components/ui/FileUploader';

export const AdminProfilePage: React.FC = () => {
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
    <form onSubmit={handleSave} className="space-y-8 pb-12">
      {/* Sticky Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-white p-5 shadow-card">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Pengaturan Umum, Hero, About & Kontak
          </h2>
          <p className="text-xs text-slate-500">
            Kelola seluruh teks, foto profil, file CV PDF, angka statistik, hingga copyright footer.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>Simpan Semua Perubahan</span>
            </>
          )}
        </button>
      </div>

      {/* 1. Branding & SEO */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card space-y-5">
        <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
          1. Branding Navbar & Judul Tab Website (SEO)
        </h3>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Nama Brand Navbar
            </label>
            <input
              type="text"
              required
              value={form.navbar_brand}
              onChange={(e) => updateField('navbar_brand', e.target.value)}
              placeholder="Contoh: Haekal.Finance"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Judul Tab Browser (SEO Title)
            </label>
            <input
              type="text"
              required
              value={form.seo_title}
              onChange={(e) => updateField('seo_title', e.target.value)}
              placeholder="Contoh: Muhammad Haekal, S.Ak. — Portofolio Finance & Accounting"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>
      </section>

      {/* 2. Hero Section & Typing Roles */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card space-y-5">
        <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
          2. Hero Section, Typing Roles, Foto Profil & File CV
        </h3>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-4">
          <label className="inline-flex items-center gap-2.5 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={form.availability_active}
              onChange={(e) => updateField('availability_active', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-sm font-bold text-slate-800">Tampilkan Badge Status</span>
          </label>
          <input
            type="text"
            value={form.availability_text}
            onChange={(e) => updateField('availability_text', e.target.value)}
            placeholder="Open for Opportunities — Accounting, Tax & Financial Analysis"
            className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Nama Lengkap & Gelar
            </label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => updateField('full_name', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Teks Tombol Download CV
            </label>
            <input
              type="text"
              value={form.cv_button_text}
              onChange={(e) => updateField('cv_button_text', e.target.value)}
              placeholder="Download CV"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Typing Roles Tag Editor */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            Daftar Typing Roles (Animasi Ketik Dinamis)
          </label>
          <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-3 min-h-[3.25rem]">
            {form.typing_roles.map((role, idx) => (
              <span
                key={`${role}-${idx}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-emerald-800"
              >
                <span>{role}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveRole(idx)}
                  className="rounded-full p-0.5 hover:bg-emerald-200/70 text-emerald-700"
                  aria-label={`Hapus role ${role}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            {form.typing_roles.length === 0 && (
              <span className="text-xs text-slate-400 self-center">
                Belum ada role ditambahkan.
              </span>
            )}
          </div>
          <div className="flex gap-2">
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
              placeholder="Ketik nama role (misal: Senior Tax Specialist) lalu klik Tambah..."
              className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddRole}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah</span>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Headline Utama Hero
          </label>
          <input
            type="text"
            required
            value={form.hero_headline}
            onChange={(e) => updateField('hero_headline', e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Deskripsi Singkat Hero
          </label>
          <textarea
            rows={3}
            value={form.hero_description}
            onChange={(e) => updateField('hero_description', e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {/* CTA Buttons */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Teks CTA Utama
            </label>
            <input
              type="text"
              value={form.primary_cta_text}
              onChange={(e) => updateField('primary_cta_text', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Tujuan CTA Utama
            </label>
            <input
              type="text"
              value={form.primary_cta_link}
              onChange={(e) => updateField('primary_cta_link', e.target.value)}
              placeholder="#projects"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Teks CTA Sekunder
            </label>
            <input
              type="text"
              value={form.secondary_cta_text}
              onChange={(e) => updateField('secondary_cta_text', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Tujuan CTA Sekunder
            </label>
            <input
              type="text"
              value={form.secondary_cta_link}
              onChange={(e) => updateField('secondary_cta_link', e.target.value)}
              placeholder="#contact"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        {/* Uploads: Profile Photo & CV PDF */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 pt-2">
          <FileUploader
            label="Foto Profil (Supabase Storage)"
            value={form.profile_photo_url}
            onChange={(url) => updateField('profile_photo_url', url)}
            folder="profile"
            accept="image/*"
            mode="image"
            helperText="Rekomendasi rasio potret 4:4.5 (PNG, JPG, WebP maks 10 MB)."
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

      {/* 3. Empat Metrik Statistik Highlight */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card space-y-5">
        <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
          3. Empat Kartu Metrik Statistik Highlight
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {form.metrics.slice(0, 4).map((metric, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-4 space-y-3"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Kartu Metrik #{idx + 1}
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Angka / Nilai
                  </label>
                  <input
                    type="text"
                    value={metric.value}
                    onChange={(e) => handleMetricChange(idx, 'value', e.target.value)}
                    placeholder="Contoh: 99.8%"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Label Keterangan
                  </label>
                  <input
                    type="text"
                    value={metric.label}
                    onChange={(e) => handleMetricChange(idx, 'label', e.target.value)}
                    placeholder="Contoh: Akurasi Audit"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. About Section & Highlights */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card space-y-5">
        <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
          4. About Section & Poin Keunggulan Utama
        </h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Badge Kecil About
            </label>
            <input
              type="text"
              value={form.about_badge}
              onChange={(e) => updateField('about_badge', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Judul Section About
            </label>
            <input
              type="text"
              value={form.about_title}
              onChange={(e) => updateField('about_title', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Paragraf Ringkasan Latar Belakang Finance & Accounting
          </label>
          <textarea
            rows={5}
            value={form.about_description}
            onChange={(e) => updateField('about_description', e.target.value)}
            placeholder="Pisahkan antar paragraf dengan baris baru (Enter)..."
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm leading-relaxed"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Poin Keunggulan Utama ({form.about_highlights.length})
            </label>
            <button
              type="button"
              onClick={handleAddHighlight}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Poin</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {form.about_highlights.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-700">Poin #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveHighlight(idx)}
                    className="rounded-lg p-1 text-rose-500 hover:bg-rose-50"
                    aria-label="Hapus poin"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => handleHighlightChange(idx, 'title', e.target.value)}
                  placeholder="Judul keunggulan..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
                />
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) => handleHighlightChange(idx, 'description', e.target.value)}
                  placeholder="Penjelasan singkat..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Judul & Subjudul Section Lainnya */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card space-y-5">
        <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
          5. Header & Subjudul Section (Skills, Pengalaman, Studi Kasus, Sertifikasi)
        </h3>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5">
            <p className="text-xs font-bold uppercase text-emerald-700">Section Skills & Tools</p>
            <input
              type="text"
              value={form.skills_badge}
              onChange={(e) => updateField('skills_badge', e.target.value)}
              placeholder="Badge Skills"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={form.skills_title}
              onChange={(e) => updateField('skills_title', e.target.value)}
              placeholder="Judul Skills"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
            />
            <textarea
              rows={2}
              value={form.skills_subtitle}
              onChange={(e) => updateField('skills_subtitle', e.target.value)}
              placeholder="Subjudul Skills"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5">
            <p className="text-xs font-bold uppercase text-emerald-700">
              Section Pengalaman & Pendidikan
            </p>
            <input
              type="text"
              value={form.experience_badge}
              onChange={(e) => updateField('experience_badge', e.target.value)}
              placeholder="Badge Pengalaman"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={form.experience_title}
              onChange={(e) => updateField('experience_title', e.target.value)}
              placeholder="Judul Pengalaman"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
            />
            <textarea
              rows={2}
              value={form.experience_subtitle}
              onChange={(e) => updateField('experience_subtitle', e.target.value)}
              placeholder="Subjudul Pengalaman"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5">
            <p className="text-xs font-bold uppercase text-emerald-700">Section Studi Kasus</p>
            <input
              type="text"
              value={form.projects_badge}
              onChange={(e) => updateField('projects_badge', e.target.value)}
              placeholder="Badge Studi Kasus"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={form.projects_title}
              onChange={(e) => updateField('projects_title', e.target.value)}
              placeholder="Judul Studi Kasus"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
            />
            <textarea
              rows={2}
              value={form.projects_subtitle}
              onChange={(e) => updateField('projects_subtitle', e.target.value)}
              placeholder="Subjudul Studi Kasus"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5">
            <p className="text-xs font-bold uppercase text-emerald-700">Section Sertifikasi</p>
            <input
              type="text"
              value={form.certifications_badge}
              onChange={(e) => updateField('certifications_badge', e.target.value)}
              placeholder="Badge Sertifikasi"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={form.certifications_title}
              onChange={(e) => updateField('certifications_title', e.target.value)}
              placeholder="Judul Sertifikasi"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
            />
            <textarea
              rows={2}
              value={form.certifications_subtitle}
              onChange={(e) => updateField('certifications_subtitle', e.target.value)}
              placeholder="Subjudul Sertifikasi"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
        </div>
      </section>

      {/* 6. Kontak & Footer */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card space-y-5">
        <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
          6. Informasi Kontak, Teks Kolaborasi & Copyright Footer
        </h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Badge Kontak
            </label>
            <input
              type="text"
              value={form.contact_badge}
              onChange={(e) => updateField('contact_badge', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Judul Ajakan Kontak
            </label>
            <input
              type="text"
              value={form.contact_title}
              onChange={(e) => updateField('contact_title', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Deskripsi Ajakan Kolaborasi
          </label>
          <textarea
            rows={2}
            value={form.contact_subtitle}
            onChange={(e) => updateField('contact_subtitle', e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Nomor WhatsApp (Format Internasional, misal: 6281234567890)
            </label>
            <input
              type="text"
              value={form.whatsapp}
              onChange={(e) => updateField('whatsapp', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              URL LinkedIn
            </label>
            <input
              type="url"
              value={form.linkedin_url}
              onChange={(e) => updateField('linkedin_url', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Label Tampilan LinkedIn
            </label>
            <input
              type="text"
              value={form.linkedin_label}
              onChange={(e) => updateField('linkedin_label', e.target.value)}
              placeholder="linkedin.com/in/username"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Lokasi / Domisili
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 border-t border-slate-100 pt-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Tagline Singkat Footer
            </label>
            <input
              type="text"
              value={form.footer_tagline}
              onChange={(e) => updateField('footer_tagline', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Teks Copyright Footer
            </label>
            <input
              type="text"
              value={form.footer_copyright}
              onChange={(e) => updateField('footer_copyright', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Simpan Semua Perubahan</span>
        </button>
      </div>
    </form>
  );
};
