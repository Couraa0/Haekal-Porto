import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  FolderPlus,
  Loader2,
  Plus,
  Save,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { ProjectCategory, ProjectItem } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';
import { FileUploader } from '../../components/ui/FileUploader';

interface ProjectFormState {
  id?: string;
  category_id: string;
  title: string;
  summary: string;
  detail_content: string;
  result_metric: string;
  tools: string[];
  thumbnail_url: string;
  attachment_url: string;
  attachment_label: string;
  is_featured: boolean;
  sort_order: number;
}

const emptyProjectForm = (nextOrder = 1, defaultCategoryId = ''): ProjectFormState => ({
  category_id: defaultCategoryId,
  title: '',
  summary: '',
  detail_content: '',
  result_metric: '',
  tools: [],
  thumbnail_url: '',
  attachment_url: '',
  attachment_label: 'Lihat Lampiran Studi Kasus',
  is_featured: false,
  sort_order: nextOrder,
});

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const AdminProjectsPage: React.FC = () => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<ProjectCategory[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Category editor state
  const [catName, setCatName] = useState('');
  const [editingCat, setEditingCat] = useState<ProjectCategory | null>(null);
  const [savingCat, setSavingCat] = useState(false);

  // Project modal editor state
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(emptyProjectForm());
  const [toolInput, setToolInput] = useState('');
  const [savingProj, setSavingProj] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [catRes, projRes] = await Promise.all([
        supabase
          .from('project_categories')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase
          .from('projects')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: false }),
      ]);
      if (catRes.error) throw catRes.error;
      if (projRes.error) throw projRes.error;

      setCategories((catRes.data ?? []) as ProjectCategory[]);
      setProjects((projRes.data ?? []) as ProjectItem[]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat data proyek.';
      showToast('error', 'Gagal Memuat', msg);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // ---------------- Category CRUD ----------------
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = catName.trim();
    if (!trimmed) return;

    try {
      setSavingCat(true);
      if (editingCat) {
        const { error } = await supabase
          .from('project_categories')
          .update({ name: trimmed, slug: slugify(trimmed) || editingCat.slug })
          .eq('id', editingCat.id);
        if (error) throw error;
        showToast('success', 'Kategori diperbarui');
      } else {
        const nextOrder =
          categories.length > 0
            ? Math.max(...categories.map((c) => c.sort_order)) + 1
            : 1;
        const baseSlug = slugify(trimmed) || `cat-${Date.now()}`;
        const { error } = await supabase.from('project_categories').insert({
          name: trimmed,
          slug: `${baseSlug}-${Math.random().toString(36).slice(2, 5)}`,
          sort_order: nextOrder,
        });
        if (error) throw error;
        showToast('success', 'Kategori ditambahkan');
      }
      setCatName('');
      setEditingCat(null);
      await loadAll();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan kategori.';
      showToast('error', 'Gagal', msg);
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (cat: ProjectCategory) => {
    if (!window.confirm(`Hapus kategori "${cat.name}"? Proyek terkait akan menjadi tanpa kategori.`)) {
      return;
    }
    const { error } = await supabase.from('project_categories').delete().eq('id', cat.id);
    if (error) {
      showToast('error', 'Gagal menghapus kategori', error.message);
      return;
    }
    showToast('success', 'Kategori dihapus');
    await loadAll();
  };

  const handleMoveCategory = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const current = categories[index];
    const swap = categories[targetIdx];

    await Promise.all([
      supabase
        .from('project_categories')
        .update({ sort_order: targetIdx + 1 })
        .eq('id', current.id),
      supabase
        .from('project_categories')
        .update({ sort_order: index + 1 })
        .eq('id', swap.id),
    ]);
    await loadAll();
  };

  // ---------------- Project CRUD ----------------
  const openCreateModal = () => {
    const nextOrder =
      projects.length > 0 ? Math.max(...projects.map((p) => p.sort_order)) + 1 : 1;
    setForm(emptyProjectForm(nextOrder, categories[0]?.id ?? ''));
    setToolInput('');
    setModalOpen(true);
  };

  const openEditModal = (proj: ProjectItem) => {
    setForm({
      id: proj.id,
      category_id: proj.category_id ?? '',
      title: proj.title,
      summary: proj.summary,
      detail_content: proj.detail_content,
      result_metric: proj.result_metric,
      tools: Array.isArray(proj.tools) ? proj.tools : [],
      thumbnail_url: proj.thumbnail_url,
      attachment_url: proj.attachment_url,
      attachment_label: proj.attachment_label || 'Lihat Lampiran Studi Kasus',
      is_featured: proj.is_featured,
      sort_order: proj.sort_order,
    });
    setToolInput('');
    setModalOpen(true);
  };

  const handleAddTool = () => {
    const t = toolInput.trim();
    if (!t) return;
    if (!form.tools.includes(t)) {
      setForm((prev) => ({ ...prev, tools: [...prev.tools, t] }));
    }
    setToolInput('');
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.summary.trim()) {
      showToast('error', 'Data belum lengkap', 'Judul dan ringkasan wajib diisi.');
      return;
    }

    try {
      setSavingProj(true);
      const payload = {
        category_id: form.category_id || null,
        title: form.title.trim(),
        summary: form.summary.trim(),
        detail_content: form.detail_content.trim(),
        result_metric: form.result_metric.trim(),
        tools: form.tools,
        thumbnail_url: form.thumbnail_url,
        attachment_url: form.attachment_url,
        attachment_label: form.attachment_label.trim() || 'Lihat Lampiran Studi Kasus',
        is_featured: form.is_featured,
        sort_order: Number(form.sort_order) || 0,
      };

      if (form.id) {
        const { error } = await supabase.from('projects').update(payload).eq('id', form.id);
        if (error) throw error;
        showToast('success', 'Studi kasus diperbarui');
      } else {
        const { error } = await supabase.from('projects').insert(payload);
        if (error) throw error;
        showToast('success', 'Studi kasus baru ditambahkan');
      }

      setModalOpen(false);
      await loadAll();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan studi kasus.';
      showToast('error', 'Simpan Gagal', msg);
    } finally {
      setSavingProj(false);
    }
  };

  const handleDeleteProject = async (proj: ProjectItem) => {
    if (!window.confirm(`Hapus studi kasus "${proj.title}"?`)) return;
    const { error } = await supabase.from('projects').delete().eq('id', proj.id);
    if (error) {
      showToast('error', 'Gagal menghapus', error.message);
      return;
    }
    showToast('success', 'Studi kasus dihapus');
    await loadAll();
  };

  const handleMoveProject = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= projects.length) return;
    const current = projects[index];
    const swap = projects[targetIdx];

    await Promise.all([
      supabase
        .from('projects')
        .update({ sort_order: targetIdx + 1 })
        .eq('id', current.id),
      supabase
        .from('projects')
        .update({ sort_order: index + 1 })
        .eq('id', swap.id),
    ]);
    await loadAll();
  };

  const toggleFeatured = async (proj: ProjectItem) => {
    const { error } = await supabase
      .from('projects')
      .update({ is_featured: !proj.is_featured })
      .eq('id', proj.id);
    if (!error) {
      await loadAll();
    }
  };

  const catMap = new Map(categories.map((c) => [c.id, c.name]));

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Section 1: Category Manager */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card space-y-5">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Kategori Studi Kasus</h2>
          <p className="text-xs text-slate-500">
            Kategori ini digunakan sebagai tombol filter dinamis pada section Portofolio di Landing
            Page.
          </p>
        </div>

        <form onSubmit={handleSaveCategory} className="flex flex-wrap gap-2.5">
          <input
            type="text"
            required
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="Nama kategori (misal: Accounting, Tax, Audit, Financial Modeling)..."
            className="flex-1 min-w-[220px] rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={savingCat}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {savingCat ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FolderPlus className="h-4 w-4" />
            )}
            <span>{editingCat ? 'Simpan Perubahan' : 'Tambah Kategori'}</span>
          </button>
          {editingCat && (
            <button
              type="button"
              onClick={() => {
                setEditingCat(null);
                setCatName('');
              }}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              Batal
            </button>
          )}
        </form>

        <div className="flex flex-wrap gap-2.5">
          {categories.map((cat, idx) => (
            <div
              key={cat.id}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-[#F4FAF7] px-3 py-2 text-xs font-bold text-slate-800"
            >
              <span>{cat.name}</span>
              <div className="flex items-center gap-0.5 border-l border-emerald-200 pl-2">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveCategory(idx, -1)}
                  className="rounded p-1 text-slate-500 hover:bg-white disabled:opacity-30"
                  title="Geser kiri"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === categories.length - 1}
                  onClick={() => handleMoveCategory(idx, 1)}
                  className="rounded p-1 text-slate-500 hover:bg-white disabled:opacity-30"
                  title="Geser kanan"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCat(cat);
                    setCatName(cat.name);
                  }}
                  className="rounded p-1 text-emerald-700 hover:bg-white"
                  title="Edit kategori"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat)}
                  className="rounded p-1 text-rose-600 hover:bg-white"
                  title="Hapus kategori"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
          {categories.length === 0 && (
            <p className="text-xs text-slate-400">Belum ada kategori dibuat.</p>
          )}
        </div>
      </section>

      {/* Section 2: Case Studies List */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Daftar Proyek & Case Studies ({projects.length})
            </h2>
            <p className="text-xs text-slate-500">
              Kelola detail studi kasus, metrik dampak, thumbnail, dan dokumen PDF lampiran.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Studi Kasus</span>
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-14 text-center text-sm text-slate-500">
            Belum ada studi kasus. Klik tombol "Tambah Studi Kasus" untuk membuat baru.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {projects.map((proj, idx) => (
              <div
                key={proj.id}
                className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card"
              >
                <div className="h-24 w-full sm:w-36 shrink-0 overflow-hidden rounded-xl border border-emerald-100 bg-[#F4FAF7]">
                  {proj.thumbnail_url ? (
                    <img
                      src={proj.thumbnail_url}
                      alt={proj.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs font-semibold text-emerald-700">
                      No Cover
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {proj.category_id && catMap.get(proj.category_id) && (
                      <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                        {catMap.get(proj.category_id)}
                      </span>
                    )}
                    {proj.result_metric && (
                      <span className="rounded-md border border-emerald-200 bg-white px-2 py-0.5 text-xs font-bold text-emerald-700">
                        {proj.result_metric}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 truncate">{proj.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{proj.summary}</p>
                </div>

                <div className="flex items-center justify-end gap-1.5 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                  <button
                    type="button"
                    onClick={() => toggleFeatured(proj)}
                    title="Toggle Featured"
                    className={`rounded-xl border p-2 transition-colors ${
                      proj.is_featured
                        ? 'border-amber-200 bg-amber-50 text-amber-600'
                        : 'border-slate-200 bg-white text-slate-400 hover:text-amber-500'
                    }`}
                  >
                    <Star className={`h-4 w-4 ${proj.is_featured ? 'fill-amber-500' : ''}`} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMoveProject(idx, -1)}
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                    title="Naikkan urutan"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === projects.length - 1}
                    onClick={() => handleMoveProject(idx, 1)}
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                    title="Turunkan urutan"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(proj)}
                    className="rounded-xl border border-emerald-200 bg-[#ECFDF5] p-2 text-emerald-700 hover:bg-emerald-100"
                    title="Edit"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProject(proj)}
                    className="rounded-xl border border-rose-200 bg-white p-2 text-rose-600 hover:bg-rose-50"
                    title="Hapus"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Project Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#F4FAF7] px-6 py-4">
              <h3 className="text-lg font-extrabold text-slate-900">
                {form.id ? 'Edit Studi Kasus' : 'Tambah Studi Kasus Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Judul Studi Kasus *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Contoh: Otomasi Monthly Closing Laporan Keuangan"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Kategori
                  </label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="">-- Tanpa Kategori --</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Badge Metrik Hasil / Dampak
                  </label>
                  <input
                    type="text"
                    value={form.result_metric}
                    onChange={(e) => setForm({ ...form, result_metric: e.target.value })}
                    placeholder="Contoh: Efisiensi Closing 50% (H+5) / Selisih 0%"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="flex items-end pb-1">
                  <label className="inline-flex items-center gap-2.5 cursor-pointer rounded-xl border border-emerald-200 bg-[#F4FAF7] px-4 py-2.5 w-full">
                    <input
                      type="checkbox"
                      checked={form.is_featured}
                      onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                      className="h-4 w-4 rounded text-emerald-600"
                    />
                    <span className="text-xs font-bold text-slate-800">Featured Project</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Ringkasan Singkat (Tampil di Kartu) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Penjelasan Lengkap Studi Kasus (Tampil di Modal Detail)
                </label>
                <textarea
                  rows={6}
                  value={form.detail_content}
                  onChange={(e) => setForm({ ...form, detail_content: e.target.value })}
                  placeholder="Jelaskan latar belakang masalah, metodologi akuntansi/pajak/audit, serta hasil terukur..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm leading-relaxed"
                />
              </div>

              {/* Software & Tools tags */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Software, ERP & Standar yang Dipakai
                </label>
                <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5 min-h-[2.75rem]">
                  {form.tools.map((t, idx) => (
                    <span
                      key={`${t}-${idx}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800"
                    >
                      {t}
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            tools: form.tools.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={toolInput}
                    onChange={(e) => setToolInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTool();
                      }
                    }}
                    placeholder="Ketik nama software (misal: SAP FICO, Excel VBA, e-Faktur) lalu klik Tambah"
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAddTool}
                    className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white hover:bg-slate-900"
                  >
                    Tambah
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <FileUploader
                  label="Thumbnail Cover Studi Kasus"
                  value={form.thumbnail_url}
                  onChange={(url) => setForm({ ...form, thumbnail_url: url })}
                  folder="projects"
                  accept="image/*"
                  mode="image"
                />

                <div className="space-y-3">
                  <FileUploader
                    label="Dokumen Lampiran PDF / Link Eksternal"
                    value={form.attachment_url}
                    onChange={(url) => setForm({ ...form, attachment_url: url })}
                    folder="attachments"
                    accept=".pdf,application/pdf,image/*"
                    mode="pdf"
                  />
                  <input
                    type="text"
                    value={form.attachment_label}
                    onChange={(e) => setForm({ ...form, attachment_label: e.target.value })}
                    placeholder="Label tombol lampiran (misal: Unduh Kertas Kerja PDF)"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingProj}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {savingProj ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>Simpan Studi Kasus</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
