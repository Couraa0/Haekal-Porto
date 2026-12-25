import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  FolderEdit,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { SkillItem } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';
import { useConfirm } from '../../contexts/ConfirmContext';
import {
  getSkillCategoryFinanceMeta,
  getSkillLevelMeta,
} from '../../components/landing/FinanceVisuals';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_SELECT_CLASS,
  AdminModal,
  AdminSearchInput,
} from '../../components/admin/AdminUI';

interface SkillForm {
  id?: string;
  category: string;
  name: string;
  level_badge: string;
  sort_order: number;
}

const SUGGESTED_LEVELS = ['Expert', 'Certified', 'Advanced', 'Proficient', 'Intermediate'];

export const AdminSkillsPage: React.FC = () => {
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCat, setFilterCat] = useState<string>('all');

  // Create / Edit Skill Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<SkillForm>({
    category: '',
    name: '',
    level_badge: 'Advanced',
    sort_order: 1,
  });
  const [useCustomCategory, setUseCustomCategory] = useState(false);
  const [saving, setSaving] = useState(false);

  // Rename Category Modal (Replaces browser window.prompt for mobile ergonomics)
  const [renameTarget, setRenameTarget] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [renaming, setRenaming] = useState(false);

  const loadSkills = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('skills')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (error) throw error;
      setSkills((data ?? []) as SkillItem[]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat daftar skill.';
      showToast('error', 'Gagal Memuat', msg);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const s of skills) {
      if (s.category.trim()) set.add(s.category.trim());
    }
    return Array.from(set);
  }, [skills]);

  const grouped = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const map = new Map<string, SkillItem[]>();

    for (const s of skills) {
      const cat = s.category.trim();
      if (filterCat !== 'all' && cat !== filterCat) continue;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !cat.toLowerCase().includes(q) &&
        !s.level_badge.toLowerCase().includes(q)
      ) {
        continue;
      }
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(s);
    }
    return Array.from(map.entries());
  }, [skills, filterCat, searchQuery]);

  // Full un-filtered map so order moves swap within the real group items
  const rawGroupMap = useMemo(() => {
    const map = new Map<string, SkillItem[]>();
    for (const s of skills) {
      const cat = s.category.trim();
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(s);
    }
    return map;
  }, [skills]);

  const openCreateModal = (presetCategory?: string) => {
    const nextOrder =
      skills.length > 0 ? Math.max(...skills.map((s) => s.sort_order)) + 1 : 1;
    const defaultCat = presetCategory ?? categories[0] ?? '';
    setUseCustomCategory(!defaultCat);
    setForm({
      category: defaultCat,
      name: '',
      level_badge: 'Advanced',
      sort_order: nextOrder,
    });
    setModalOpen(true);
  };

  const openEditModal = (item: SkillItem) => {
    setUseCustomCategory(false);
    setForm({
      id: item.id,
      category: item.category,
      name: item.name,
      level_badge: item.level_badge,
      sort_order: item.sort_order,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.category.trim() || !form.name.trim()) {
      showToast('error', 'Belum lengkap', 'Kategori grup dan nama skill wajib diisi.');
      return;
    }

    try {
      setSaving(true);
      const payload = {
        category: form.category.trim(),
        name: form.name.trim(),
        level_badge: form.level_badge.trim(),
        sort_order: Number(form.sort_order) || 0,
      };

      if (form.id) {
        const { error } = await supabase.from('skills').update(payload).eq('id', form.id);
        if (error) throw error;
        showToast('success', 'Skill diperbarui');
      } else {
        const { error } = await supabase.from('skills').insert(payload);
        if (error) throw error;
        showToast('success', 'Skill baru ditambahkan');
      }
      setModalOpen(false);
      await loadSkills();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan skill.';
      showToast('error', 'Gagal', msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: SkillItem) => {
    const ok = await confirm({
      title: 'Hapus Skill?',
      description: `Skill "${item.name}" akan dihapus permanen dari daftar keahlian.`,
      confirmText: 'Ya, Hapus',
      variant: 'danger',
    });
    if (!ok) return;
    const { error } = await supabase.from('skills').delete().eq('id', item.id);
    if (error) {
      showToast('error', 'Gagal menghapus', error.message);
      return;
    }
    showToast('success', 'Skill dihapus');
    await loadSkills();
  };

  const handleMoveInGroup = async (category: string, item: SkillItem, dir: -1 | 1) => {
    const groupItems = rawGroupMap.get(category) ?? [];
    const idx = groupItems.findIndex((s) => s.id === item.id);
    const targetIdx = idx + dir;
    if (idx < 0 || targetIdx < 0 || targetIdx >= groupItems.length) return;
    const curr = groupItems[idx];
    const swap = groupItems[targetIdx];

    await Promise.all([
      supabase.from('skills').update({ sort_order: swap.sort_order }).eq('id', curr.id),
      supabase.from('skills').update({ sort_order: curr.sort_order }).eq('id', swap.id),
    ]);
    await loadSkills();
  };

  const openRenameModal = (oldCategory: string) => {
    setRenameTarget(oldCategory);
    setRenameValue(oldCategory);
  };

  const handleConfirmRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTarget || !renameValue.trim() || renameValue.trim() === renameTarget) {
      setRenameTarget(null);
      return;
    }
    try {
      setRenaming(true);
      const { error } = await supabase
        .from('skills')
        .update({ category: renameValue.trim() })
        .eq('category', renameTarget);
      if (error) throw error;
      if (filterCat === renameTarget) setFilterCat(renameValue.trim());
      showToast('success', 'Nama kategori grup diperbarui');
      setRenameTarget(null);
      await loadSkills();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengubah nama grup.';
      showToast('error', 'Gagal', msg);
    } finally {
      setRenaming(false);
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
    <div className="space-y-5 sm:space-y-6 pb-6">
      {/* Header & Filter Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Tabel Skills &amp; Software ERP ({skills.length})
            </h2>
            <p className="text-xs text-slate-500">
              Kelola grup keahlian akuntansi, perpajakan, audit, dan software ERP beserta level
              kemahiran.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openCreateModal()}
            className="min-h-[44px] sm:min-h-[40px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Skill / Software</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <AdminSearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Cari skill, ERP, standar PSAK, atau level..."
            className="sm:col-span-2"
          />
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            aria-label="Filter grup kompetensi"
            className={ADMIN_SELECT_CLASS}
          >
            <option value="all">Semua Grup ({categories.length})</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grouped Responsive Tables / Mobile Cards */}
      {grouped.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-14 px-4 text-center text-sm text-slate-500">
          {searchQuery || filterCat !== 'all'
            ? 'Tidak ada skill yang cocok dengan pencarian / filter.'
            : 'Belum ada data skill. Klik "Tambah Skill / Software" untuk menambahkan.'}
        </div>
      ) : (
        <div className="space-y-5">
          {grouped.map(([category, groupItems], groupIdx) => {
            const { Icon, ledgerCode } = getSkillCategoryFinanceMeta(category, groupIdx);
            const fullGroupList = rawGroupMap.get(category) ?? [];

            return (
              <section
                key={category}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card"
              >
                {/* Group Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 bg-[#F4FAF7]/60 px-4 sm:px-6 py-3.5 sm:py-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10.5px] font-bold text-emerald-700">
                          {ledgerCode}
                        </span>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-500">
                          {groupItems.length} item
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                        {category}
                      </h3>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openRenameModal(category)}
                      className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-emerald-200 hover:text-emerald-700"
                    >
                      <FolderEdit className="h-3.5 w-3.5" />
                      <span>Ubah Grup</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openCreateModal(category)}
                      className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Tambah Item</span>
                    </button>
                  </div>
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-white text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                        <th className="py-2.5 pl-6 pr-2 w-12">#</th>
                        <th className="px-3 py-2.5">Nama Kompetensi / Software</th>
                        <th className="px-3 py-2.5">Level Kemahiran</th>
                        <th className="px-3 py-2.5 text-center">Urutan</th>
                        <th className="py-2.5 pl-3 pr-6 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {groupItems.map((item) => {
                        const rawIdx = fullGroupList.findIndex((s) => s.id === item.id);
                        const { bars, pillClass } = getSkillLevelMeta(item.level_badge);
                        return (
                          <tr key={item.id} className="hover:bg-[#F4FAF7]/60 transition-colors">
                            <td className="py-3 pl-6 pr-2 font-mono text-xs font-bold text-slate-400">
                              {rawIdx + 1}
                            </td>
                            <td className="px-3 py-3 font-bold text-slate-900">{item.name}</td>
                            <td className="px-3 py-3 whitespace-nowrap">
                              <div className="inline-flex items-center gap-2.5">
                                <div className="flex items-center gap-1" aria-hidden="true">
                                  {[1, 2, 3, 4].map((seg) => (
                                    <span
                                      key={seg}
                                      className={`h-1.5 w-2.5 rounded-full ${
                                        seg <= bars ? 'bg-emerald-600' : 'bg-slate-200'
                                      }`}
                                    />
                                  ))}
                                </div>
                                {item.level_badge && (
                                  <span
                                    className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${pillClass}`}
                                  >
                                    {item.level_badge}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap text-center">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={rawIdx <= 0}
                                  onClick={() => handleMoveInGroup(category, item, -1)}
                                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                                  title="Naik"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={rawIdx === fullGroupList.length - 1}
                                  onClick={() => handleMoveInGroup(category, item, 1)}
                                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                                  title="Turun"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                            <td className="py-3 pl-3 pr-6 whitespace-nowrap text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(item)}
                                  className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(item)}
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
                  {groupItems.map((item) => {
                    const rawIdx = fullGroupList.findIndex((s) => s.id === item.id);
                    const { bars, pillClass } = getSkillLevelMeta(item.level_badge);
                    return (
                      <div key={item.id} className="p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                              <span className="font-mono text-[11px] text-slate-400 mr-1.5">
                                #{rawIdx + 1}
                              </span>
                              {item.name}
                            </p>
                          </div>

                          {item.level_badge && (
                            <span
                              className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${pillClass}`}
                            >
                              {item.level_badge}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <div className="flex items-center gap-1" aria-hidden="true">
                            {[1, 2, 3, 4].map((seg) => (
                              <span
                                key={seg}
                                className={`h-1.5 w-3.5 rounded-full ${
                                  seg <= bars ? 'bg-emerald-600' : 'bg-slate-200'
                                }`}
                              />
                            ))}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={rawIdx <= 0}
                              onClick={() => handleMoveInGroup(category, item, -1)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                              aria-label="Naik"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={rawIdx === fullGroupList.length - 1}
                              onClick={() => handleMoveInGroup(category, item, 1)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                              aria-label="Turun"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className="min-h-[34px] inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-[#ECFDF5] px-2.5 text-xs font-bold text-emerald-800"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600"
                              aria-label="Hapus skill"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* ====================================================================
          RENAME GROUP MODAL (MOBILE-FRIENDLY REPLACEMENT FOR PROMPT)
      ==================================================================== */}
      <AdminModal
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Ubah Nama Grup Kompetensi"
        subtitle={renameTarget || undefined}
        maxWidth="sm"
        footer={
          <div className="flex flex-col-reverse xs:flex-row justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setRenameTarget(null)}
              className="min-h-[42px] w-full xs:w-auto rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600"
            >
              Batal
            </button>
            <button
              type="submit"
              form="rename-skill-group-form"
              disabled={renaming}
              className="min-h-[42px] w-full xs:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {renaming ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Simpan Nama Grup</span>
            </button>
          </div>
        }
      >
        <form id="rename-skill-group-form" onSubmit={handleConfirmRename} className="space-y-3">
          <div>
            <label className={ADMIN_LABEL_CLASS}>Nama Grup Baru *</label>
            <input
              type="text"
              required
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <p className="text-xs text-slate-500">
            Seluruh kompetensi di dalam grup ini akan otomatis diperbarui ke nama grup baru.
          </p>
        </form>
      </AdminModal>

      {/* ====================================================================
          CREATE / EDIT SKILL MODAL
      ==================================================================== */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Skill / Software' : 'Tambah Skill / Software'}
        subtitle="Kompetensi akuntansi, perpajakan, audit, atau sistem ERP"
        maxWidth="md"
        footer={
          <div className="flex flex-col-reverse xs:flex-row justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[44px] sm:min-h-[40px] w-full xs:w-auto rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600"
            >
              Batal
            </button>
            <button
              type="submit"
              form="skill-crud-form"
              disabled={saving}
              className="min-h-[44px] sm:min-h-[40px] w-full xs:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Simpan Skill</span>
            </button>
          </div>
        }
      >
        <form id="skill-crud-form" onSubmit={handleSave} className="space-y-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-[11.5px] sm:text-xs font-bold uppercase tracking-wider text-slate-700">
                Kategori Grup *
              </label>
              {categories.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setUseCustomCategory((prev) => !prev);
                    setForm((prev) => ({
                      ...prev,
                      category: !useCustomCategory ? '' : categories[0] ?? '',
                    }));
                  }}
                  className="text-xs font-bold text-emerald-700 hover:underline"
                >
                  {useCustomCategory ? 'Pilih Grup yang Ada' : '+ Buat Grup Baru'}
                </button>
              )}
            </div>

            {!useCustomCategory && categories.length > 0 ? (
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={ADMIN_SELECT_CLASS}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Contoh: Taxation & Brevet / Accounting Tools & ERP"
                className={ADMIN_INPUT_CLASS}
              />
            )}
          </div>

          <div>
            <label className={ADMIN_LABEL_CLASS}>Nama Skill / Standar / Software *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Contoh: SAP S/4HANA FICO / Rekonsiliasi Fiskal PPh Badan"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="space-y-2.5">
            <label className={ADMIN_LABEL_CLASS}>Level / Badge Kemahiran</label>
            <input
              type="text"
              value={form.level_badge}
              onChange={(e) => setForm({ ...form, level_badge: e.target.value })}
              placeholder="Contoh: Expert, Certified, Advanced"
              className={ADMIN_INPUT_CLASS}
            />
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setForm({ ...form, level_badge: lvl })}
                  className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-bold border transition-colors ${
                    form.level_badge === lvl
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};
