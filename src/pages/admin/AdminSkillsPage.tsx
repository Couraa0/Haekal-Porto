import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { SkillItem } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';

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
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<SkillForm>({
    category: '',
    name: '',
    level_badge: 'Advanced',
    sort_order: 1,
  });
  const [useCustomCategory, setUseCustomCategory] = useState(false);
  const [saving, setSaving] = useState(false);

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
    const map = new Map<string, SkillItem[]>();
    for (const s of skills) {
      const cat = s.category.trim();
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(s);
    }
    return Array.from(map.entries());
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
    if (!window.confirm(`Hapus skill "${item.name}"?`)) return;
    const { error } = await supabase.from('skills').delete().eq('id', item.id);
    if (error) {
      showToast('error', 'Gagal menghapus', error.message);
      return;
    }
    showToast('success', 'Skill dihapus');
    await loadSkills();
  };

  const handleMoveInGroup = async (groupItems: SkillItem[], idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= groupItems.length) return;
    const curr = groupItems[idx];
    const swap = groupItems[targetIdx];

    await Promise.all([
      supabase.from('skills').update({ sort_order: swap.sort_order }).eq('id', curr.id),
      supabase.from('skills').update({ sort_order: curr.sort_order }).eq('id', swap.id),
    ]);
    await loadSkills();
  };

  const handleRenameCategory = async (oldCategory: string) => {
    const nextName = window.prompt('Ubah nama kategori grup:', oldCategory);
    if (!nextName || !nextName.trim() || nextName.trim() === oldCategory) return;

    const { error } = await supabase
      .from('skills')
      .update({ category: nextName.trim() })
      .eq('category', oldCategory);
    if (error) {
      showToast('error', 'Gagal mengubah kategori', error.message);
      return;
    }
    showToast('success', 'Nama kategori diperbarui');
    await loadSkills();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Manajemen Skills & Software Tools ({skills.length})
          </h2>
          <p className="text-xs text-slate-500">
            Kelola grup keahlian akuntansi, perpajakan, audit, dan software ERP beserta badge
            kemahiran.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openCreateModal()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Skill / Software</span>
        </button>
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-14 text-center text-sm text-slate-500">
          Belum ada data skill. Klik "Tambah Skill / Software" untuk menambahkan.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {grouped.map(([category, groupItems]) => (
            <div
              key={category}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-4"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">{category}</h3>
                  <p className="text-xs text-slate-500">{groupItems.length} item</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleRenameCategory(category)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-emerald-200 hover:text-emerald-700"
                  >
                    Ubah Grup
                  </button>
                  <button
                    type="button"
                    onClick={() => openCreateModal(category)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#ECFDF5] border border-emerald-200 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {groupItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-[#F4FAF7]/70 px-3.5 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{item.name}</p>
                      {item.level_badge && (
                        <span className="inline-block mt-0.5 rounded-full border border-emerald-200 bg-white px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                          {item.level_badge}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveInGroup(groupItems, idx, -1)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white disabled:opacity-30"
                        title="Naik"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === groupItems.length - 1}
                        onClick={() => handleMoveInGroup(groupItems, idx, 1)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white disabled:opacity-30"
                        title="Turun"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="rounded-lg p-1.5 text-emerald-700 hover:bg-white"
                        title="Edit"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-white"
                        title="Hapus"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Skill Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#F4FAF7] px-6 py-4">
              <h3 className="text-lg font-extrabold text-slate-900">
                {form.id ? 'Edit Skill / Software' : 'Tambah Skill / Software'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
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
                      {useCustomCategory ? 'Pilih Kategori yang Ada' : '+ Buat Kategori Grup Baru'}
                    </button>
                  )}
                </div>

                {!useCustomCategory && categories.length > 0 ? (
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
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
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Nama Skill / Standar / Software *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: SAP S/4HANA FICO / Rekonsiliasi Fiskal PPh Badan"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Level / Badge Kemahiran
                </label>
                <input
                  type="text"
                  value={form.level_badge}
                  onChange={(e) => setForm({ ...form, level_badge: e.target.value })}
                  placeholder="Contoh: Expert, Certified, Advanced"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setForm({ ...form, level_badge: lvl })}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                        form.level_badge === lvl
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-200'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>Simpan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
