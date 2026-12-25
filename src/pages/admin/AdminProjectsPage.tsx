import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  FolderPlus,
  Loader2,
  Plus,
  Save,
  Star,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { ProjectCategory, ProjectItem } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';
import { useConfirm } from '../../contexts/ConfirmContext';
import { FileUploader } from '../../components/ui/FileUploader';
import {
  FormattedFinanceText,
  getProjectCategoryFinanceIcon,
} from '../../components/landing/FinanceVisuals';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_SELECT_CLASS,
  ADMIN_TEXTAREA_CLASS,
  AdminModal,
  AdminSearchInput,
  AdminToggle,
} from '../../components/admin/AdminUI';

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
  const confirm = useConfirm();
  const [categories, setCategories] = useState<ProjectCategory[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter & Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCatId, setFilterCatId] = useState<string>('all');

  // Category editor state
  const [catName, setCatName] = useState('');
  const [editingCat, setEditingCat] = useState<ProjectCategory | null>(null);
  const [savingCat, setSavingCat] = useState(false);

  // Project View & Edit Modal state
  const [viewProj, setViewProj] = useState<ProjectItem | null>(null);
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

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (filterCatId !== 'all' && (p.category_id || '') !== filterCatId) return false;
      if (!q) return true;
      const catLabel = (p.category_id ? catMap.get(p.category_id) : '') || '';
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.result_metric.toLowerCase().includes(q) ||
        catLabel.toLowerCase().includes(q) ||
        (p.tools || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, filterCatId, searchQuery, catMap]);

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
    const ok = await confirm({
      title: 'Hapus Kategori Proyek?',
      description: `Kategori "${cat.name}" akan dihapus. Studi kasus terkait akan menjadi tanpa kategori.`,
      confirmText: 'Ya, Hapus',
      variant: 'warning',
    });
    if (!ok) return;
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
    setViewProj(null);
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
    const ok = await confirm({
      title: 'Hapus Studi Kasus?',
      description: `Studi kasus "${proj.title}" akan dihapus permanen dari portofolio Anda.`,
      confirmText: 'Ya, Hapus',
      variant: 'danger',
    });
    if (!ok) return;
    const { error } = await supabase.from('projects').delete().eq('id', proj.id);
    if (error) {
      showToast('error', 'Gagal menghapus', error.message);
      return;
    }
    if (viewProj?.id === proj.id) setViewProj(null);
    showToast('success', 'Studi kasus dihapus');
    await loadAll();
  };

  const handleMoveProject = async (proj: ProjectItem, dir: -1 | 1) => {
    const index = projects.findIndex((p) => p.id === proj.id);
    const targetIdx = index + dir;
    if (index < 0 || targetIdx < 0 || targetIdx >= projects.length) return;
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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-7 pb-6">
      {/* ====================================================================
          SECTION 1: CATEGORY MANAGER (Mobile List + Desktop Chips/Form)
      ==================================================================== */}
      <section className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-card space-y-4">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
            Kategori Studi Kasus Keuangan ({categories.length})
          </h2>
          <p className="text-xs text-slate-500">
            Digunakan sebagai tombol filter pada section Portofolio di Landing Page.
          </p>
        </div>

        <form onSubmit={handleSaveCategory} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            required
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="Nama kategori (misal: Accounting, Tax, Audit)..."
            className={`${ADMIN_INPUT_CLASS} flex-1`}
          />
          <div className="flex gap-2 shrink-0">
            <button
              type="submit"
              disabled={savingCat}
              className="min-h-[44px] sm:min-h-[40px] flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {savingCat ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FolderPlus className="h-4 w-4" />
              )}
              <span>{editingCat ? 'Simpan Kategori' : 'Tambah Kategori'}</span>
            </button>
            {editingCat && (
              <button
                type="button"
                onClick={() => {
                  setEditingCat(null);
                  setCatName('');
                }}
                className="min-h-[44px] sm:min-h-[40px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Batal
              </button>
            )}
          </div>
        </form>

        {/* Responsive Category Rows on Mobile / Chips on Desktop */}
        {categories.length === 0 ? (
          <p className="text-xs text-slate-400">Belum ada kategori dibuat.</p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
            {categories.map((cat, idx) => {
              const CatIcon = getProjectCategoryFinanceIcon(cat.name);
              const count = projects.filter((p) => p.category_id === cat.id).length;
              return (
                <div
                  key={cat.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-[#F4FAF7] px-3 py-2 text-xs font-bold text-slate-800"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CatIcon className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span className="truncate">{cat.name}</span>
                    <span className="rounded-full bg-white border border-emerald-100 px-1.5 py-0.5 font-mono text-[10px] text-emerald-700">
                      {count}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 border-l border-emerald-200 pl-2 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveCategory(idx, -1)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/80 text-slate-600 hover:bg-white disabled:opacity-30"
                      title="Naik"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === categories.length - 1}
                      onClick={() => handleMoveCategory(idx, 1)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/80 text-slate-600 hover:bg-white disabled:opacity-30"
                      title="Turun"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCat(cat);
                        setCatName(cat.name);
                      }}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/80 text-emerald-700 hover:bg-white"
                      title="Edit kategori"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/80 text-rose-600 hover:bg-white"
                      title="Hapus kategori"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ====================================================================
          SECTION 2: CASE STUDIES DATA TABLE (Desktop) & CARDS (Mobile)
      ==================================================================== */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
        {/* Header & Filter Toolbar */}
        <div className="border-b border-slate-100 p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Tabel Proyek &amp; Case Studies ({projects.length})
              </h2>
              <p className="text-xs text-slate-500">
                Kelola kertas kerja, metrik dampak finansial, cover, dan dokumen lampiran.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateModal}
              className="min-h-[44px] sm:min-h-[40px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Studi Kasus</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <AdminSearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Cari judul, metrik, software..."
              className="sm:col-span-2"
            />
            <select
              value={filterCatId}
              onChange={(e) => setFilterCatId(e.target.value)}
              aria-label="Filter kategori proyek"
              className={ADMIN_SELECT_CLASS}
            >
              <option value="all">Semua Kategori ({projects.length})</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="py-14 px-4 text-center text-sm text-slate-500">
            {searchQuery || filterCatId !== 'all'
              ? 'Tidak ada studi kasus yang cocok dengan filter.'
              : 'Belum ada studi kasus. Klik "Tambah Studi Kasus" untuk membuat baru.'}
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-[#F4FAF7]/75 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pl-6 pr-2 w-12">#</th>
                    <th className="px-3 py-3">Studi Kasus</th>
                    <th className="px-3 py-3">Kategori</th>
                    <th className="px-3 py-3">Metrik Dampak</th>
                    <th className="px-3 py-3 text-center">Featured</th>
                    <th className="px-3 py-3 text-center">Urutan</th>
                    <th className="py-3 pl-3 pr-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredProjects.map((proj) => {
                    const fullIdx = projects.findIndex((p) => p.id === proj.id);
                    const catLabel = proj.category_id ? catMap.get(proj.category_id) : undefined;
                    return (
                      <tr key={proj.id} className="hover:bg-[#F4FAF7]/60 transition-colors">
                        <td className="py-3.5 pl-6 pr-2 font-mono text-xs font-bold text-slate-400">
                          {fullIdx + 1}
                        </td>
                        <td className="px-3 py-3.5 max-w-[300px]">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-18 shrink-0 overflow-hidden rounded-lg border border-emerald-100 bg-[#F4FAF7] flex items-center justify-center">
                              {proj.thumbnail_url ? (
                                <img
                                  src={proj.thumbnail_url}
                                  alt={proj.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-extrabold text-slate-900">{proj.title}</p>
                              <p className="truncate text-xs text-slate-500">{proj.summary}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap">
                          {catLabel ? (
                            <span className="inline-flex rounded-full bg-[#ECFDF5] border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                              {catLabel}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-3 py-3.5 max-w-[180px]">
                          {proj.result_metric ? (
                            <span className="inline-block truncate max-w-full rounded-lg border border-emerald-200 bg-white px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                              {proj.result_metric}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-3 py-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => toggleFeatured(proj)}
                            title="Toggle Featured"
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                              proj.is_featured
                                ? 'border-amber-200 bg-amber-50 text-amber-600'
                                : 'border-slate-200 bg-white text-slate-400 hover:text-amber-500'
                            }`}
                          >
                            <Star
                              className={`h-4 w-4 ${proj.is_featured ? 'fill-amber-500' : ''}`}
                            />
                          </button>
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap text-center">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              disabled={fullIdx <= 0}
                              onClick={() => handleMoveProject(proj, -1)}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                              title="Naik"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={fullIdx === projects.length - 1}
                              onClick={() => handleMoveProject(proj, 1)}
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
                              onClick={() => setViewProj(proj)}
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:border-emerald-200 hover:text-emerald-700"
                              title="Lihat Detail"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>Detail</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(proj)}
                              className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProject(proj)}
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

            {/* Mobile Card List View */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredProjects.map((proj) => {
                const fullIdx = projects.findIndex((p) => p.id === proj.id);
                const catLabel = proj.category_id ? catMap.get(proj.category_id) : undefined;
                return (
                  <div key={proj.id} className="p-4 space-y-3">
                    {/* Top Row: Thumbnail + Meta + Reorder/Featured */}
                    <div className="flex items-start gap-3">
                      <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-emerald-100 bg-[#F4FAF7] flex items-center justify-center">
                        {proj.thumbnail_url ? (
                          <img
                            src={proj.thumbnail_url}
                            alt={proj.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <FileSpreadsheet className="h-6 w-6 text-emerald-600" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10.5px] font-bold text-slate-400">
                            #{fullIdx + 1}
                          </span>
                          {catLabel && (
                            <span className="rounded-full bg-[#ECFDF5] border border-emerald-200 px-2 py-0.5 text-[10.5px] font-bold text-emerald-800">
                              {catLabel}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-extrabold text-slate-900 line-clamp-2 leading-snug">
                          {proj.title}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleFeatured(proj)}
                        aria-label="Toggle Featured"
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                          proj.is_featured
                            ? 'border-amber-200 bg-amber-50 text-amber-600'
                            : 'border-slate-200 bg-white text-slate-400'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${proj.is_featured ? 'fill-amber-500' : ''}`} />
                      </button>
                    </div>

                    {proj.result_metric && (
                      <div className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-[#F4FAF7] px-3 py-1.5 text-xs font-bold text-emerald-800">
                        <TrendingUp className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span className="truncate">{proj.result_metric}</span>
                      </div>
                    )}

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {proj.summary}
                    </p>

                    {/* Bottom Mobile Action Row */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={fullIdx <= 0}
                          onClick={() => handleMoveProject(proj, -1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                          aria-label="Naikkan urutan"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={fullIdx === projects.length - 1}
                          onClick={() => handleMoveProject(proj, 1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                          aria-label="Turunkan urutan"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 flex-1 justify-end">
                        <button
                          type="button"
                          onClick={() => setViewProj(proj)}
                          className="min-h-[38px] inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Detail</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(proj)}
                          className="min-h-[38px] inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3 text-xs font-bold text-emerald-800"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(proj)}
                          className="min-h-[38px] inline-flex items-center justify-center rounded-xl border border-rose-200 bg-white px-2.5 text-rose-600"
                          aria-label="Hapus studi kasus"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* ====================================================================
          VIEW DETAIL CASE STUDY MODAL (READ-ONLY ADMIN PREVIEW)
      ==================================================================== */}
      <AdminModal
        open={Boolean(viewProj)}
        onClose={() => setViewProj(null)}
        title="Detail Studi Kasus"
        subtitle={
          viewProj?.category_id ? catMap.get(viewProj.category_id) : 'Pratinjau Kertas Kerja'
        }
        maxWidth="lg"
        footer={
          viewProj && (
            <div className="flex flex-col-reverse xs:flex-row items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setViewProj(null)}
                className="min-h-[42px] w-full xs:w-auto rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-slate-600"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => openEditModal(viewProj)}
                className="min-h-[42px] w-full xs:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700"
              >
                <Edit3 className="h-4 w-4" />
                <span>Edit Studi Kasus Ini</span>
              </button>
            </div>
          )
        }
      >
        {viewProj && (
          <div className="space-y-4">
            {viewProj.thumbnail_url && (
              <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-[#F4FAF7]">
                <img
                  src={viewProj.thumbnail_url}
                  alt={viewProj.title}
                  className="max-h-56 w-full object-cover"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                {viewProj.title}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {viewProj.summary}
              </p>
            </div>

            {viewProj.result_metric && (
              <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-[#ECFDF5] px-4 py-3">
                <TrendingUp className="h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-700">
                    Metrik Dampak
                  </p>
                  <p className="text-sm font-extrabold text-slate-900">{viewProj.result_metric}</p>
                </div>
              </div>
            )}

            {viewProj.tools && viewProj.tools.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {viewProj.tools.map((t, i) => (
                  <span
                    key={`${t}-${i}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}

            {viewProj.detail_content && (
              <div className="rounded-2xl border border-slate-200 bg-[#F4FAF7]/60 p-4">
                <FormattedFinanceText text={viewProj.detail_content} compact />
              </div>
            )}

            {viewProj.attachment_url && (
              <a
                href={viewProj.attachment_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-4 py-2.5 text-xs font-bold text-emerald-800"
              >
                <FileText className="h-4 w-4" />
                <span>{viewProj.attachment_label || 'Buka Dokumen Lampiran'}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}
      </AdminModal>

      {/* ====================================================================
          CREATE / EDIT PROJECT FORM MODAL (PINNED HEADER & FOOTER)
      ==================================================================== */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Studi Kasus' : 'Tambah Studi Kasus Baru'}
        subtitle="Formulir kertas kerja & proyek Finance / Accounting"
        maxWidth="xl"
        footer={
          <div className="flex flex-col-reverse xs:flex-row items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[44px] sm:min-h-[40px] w-full xs:w-auto rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              form="project-crud-form"
              disabled={savingProj}
              className="min-h-[44px] sm:min-h-[40px] w-full xs:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {savingProj ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Simpan Studi Kasus</span>
            </button>
          </div>
        }
      >
        <form id="project-crud-form" onSubmit={handleSaveProject} className="space-y-4 sm:space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className={ADMIN_LABEL_CLASS}>Judul Studi Kasus *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Contoh: Otomasi Monthly Closing Laporan Keuangan"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Kategori</label>
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className={ADMIN_SELECT_CLASS}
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-start">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Badge Metrik Hasil / Dampak</label>
              <input
                type="text"
                value={form.result_metric}
                onChange={(e) => setForm({ ...form, result_metric: e.target.value })}
                placeholder="Contoh: Efisiensi Closing 50% (H+5) / Selisih 0%"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="sm:pt-5">
              <AdminToggle
                checked={form.is_featured}
                onChange={(v) => setForm({ ...form, is_featured: v })}
                label="Tandai Featured Case Study"
                description="Tampil menonjol & muncul di Bio Hub Carousel"
              />
            </div>
          </div>

          <div>
            <label className={ADMIN_LABEL_CLASS}>Ringkasan Singkat (Tampil di Kartu) *</label>
            <textarea
              rows={2}
              required
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className={ADMIN_TEXTAREA_CLASS}
            />
          </div>

          <div>
            <label className={ADMIN_LABEL_CLASS}>
              Penjelasan Lengkap Studi Kasus (Tampil di Modal Detail)
            </label>
            <textarea
              rows={6}
              value={form.detail_content}
              onChange={(e) => setForm({ ...form, detail_content: e.target.value })}
              placeholder="Jelaskan latar belakang masalah, metodologi akuntansi/pajak/audit, serta hasil terukur..."
              className={ADMIN_TEXTAREA_CLASS}
            />
          </div>

          {/* Software & Tools tags */}
          <div className="space-y-2">
            <label className={ADMIN_LABEL_CLASS}>Software, ERP &amp; Standar yang Dipakai</label>
            <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-3 min-h-[3rem]">
              {form.tools.map((t, idx) => (
                <span
                  key={`${t}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white pl-3 pr-2 py-1 text-xs font-bold text-emerald-800"
                >
                  <span>{t}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        tools: form.tools.filter((_, i) => i !== idx),
                      })
                    }
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
              {form.tools.length === 0 && (
                <span className="text-xs text-slate-400 self-center">
                  Belum ada software ditambahkan.
                </span>
              )}
            </div>
            <div className="flex flex-col xs:flex-row gap-2">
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
                placeholder="Misal: SAP FICO, Excel VBA, e-Faktur..."
                className={`${ADMIN_INPUT_CLASS} flex-1`}
              />
              <button
                type="button"
                onClick={handleAddTool}
                className="min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-900 shrink-0"
              >
                Tambah Tool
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
              <div>
                <label className={ADMIN_LABEL_CLASS}>Label Tombol Lampiran</label>
                <input
                  type="text"
                  value={form.attachment_label}
                  onChange={(e) => setForm({ ...form, attachment_label: e.target.value })}
                  placeholder="Contoh: Unduh Kertas Kerja PDF"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};
