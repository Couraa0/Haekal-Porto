import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Edit3,
  ExternalLink,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { CertificationItem } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';
import { FileUploader } from '../../components/ui/FileUploader';

interface CertForm {
  id?: string;
  name: string;
  issuer: string;
  issue_year: string;
  credential_id: string;
  credential_url: string;
  image_url: string;
  sort_order: number;
}

export const AdminCertificationsPage: React.FC = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<CertificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<CertForm>({
    name: '',
    issuer: '',
    issue_year: new Date().getFullYear().toString(),
    credential_id: '',
    credential_url: '',
    image_url: '',
    sort_order: 1,
  });
  const [saving, setSaving] = useState(false);

  const loadCerts = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('certifications')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });
      if (error) throw error;
      setItems((data ?? []) as CertificationItem[]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat sertifikasi.';
      showToast('error', 'Gagal Memuat', msg);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadCerts();
  }, [loadCerts]);

  const openCreateModal = () => {
    const nextOrder =
      items.length > 0 ? Math.max(...items.map((c) => c.sort_order)) + 1 : 1;
    setForm({
      name: '',
      issuer: '',
      issue_year: new Date().getFullYear().toString(),
      credential_id: '',
      credential_url: '',
      image_url: '',
      sort_order: nextOrder,
    });
    setModalOpen(true);
  };

  const openEditModal = (cert: CertificationItem) => {
    setForm({
      id: cert.id,
      name: cert.name,
      issuer: cert.issuer,
      issue_year: cert.issue_year,
      credential_id: cert.credential_id,
      credential_url: cert.credential_url,
      image_url: cert.image_url,
      sort_order: cert.sort_order,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        name: form.name.trim(),
        issuer: form.issuer.trim(),
        issue_year: form.issue_year.trim(),
        credential_id: form.credential_id.trim(),
        credential_url: form.credential_url.trim(),
        image_url: form.image_url,
        sort_order: Number(form.sort_order) || 0,
      };

      if (form.id) {
        const { error } = await supabase
          .from('certifications')
          .update(payload)
          .eq('id', form.id);
        if (error) throw error;
        showToast('success', 'Sertifikasi diperbarui');
      } else {
        const { error } = await supabase.from('certifications').insert(payload);
        if (error) throw error;
        showToast('success', 'Sertifikasi ditambahkan');
      }
      setModalOpen(false);
      await loadCerts();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan sertifikasi.';
      showToast('error', 'Gagal', msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cert: CertificationItem) => {
    if (!window.confirm(`Hapus sertifikasi "${cert.name}"?`)) return;
    const { error } = await supabase.from('certifications').delete().eq('id', cert.id);
    if (error) {
      showToast('error', 'Gagal menghapus', error.message);
      return;
    }
    showToast('success', 'Sertifikasi dihapus');
    await loadCerts();
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const curr = items[index];
    const swap = items[targetIdx];

    await Promise.all([
      supabase.from('certifications').update({ sort_order: targetIdx + 1 }).eq('id', curr.id),
      supabase.from('certifications').update({ sort_order: index + 1 }).eq('id', swap.id),
    ]);
    await loadCerts();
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
            Manajemen Sertifikasi & Lisensi ({items.length})
          </h2>
          <p className="text-xs text-slate-500">
            Unggah gambar sertifikat (Brevet Pajak, CAP, BNSP, Financial Modeling) untuk preview di
            Landing Page.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Sertifikat</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-14 text-center text-sm text-slate-500">
          Belum ada sertifikasi terdaftar.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((cert, idx) => (
            <div
              key={cert.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
            >
              <div className="flex items-start gap-4">
                <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-emerald-100 bg-[#F4FAF7] flex items-center justify-center">
                  {cert.image_url ? (
                    <img
                      src={cert.image_url}
                      alt={cert.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Award className="h-8 w-8 text-emerald-600" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#ECFDF5] px-2 py-0.5 text-xs font-bold text-emerald-800">
                      {cert.issue_year}
                    </span>
                    <span className="truncate text-xs font-semibold text-slate-500">
                      {cert.issuer}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">{cert.name}</h3>
                  {cert.credential_id && (
                    <p className="font-mono text-xs text-slate-500 truncate">
                      ID: {cert.credential_id}
                    </p>
                  )}
                  {cert.credential_url && (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                    >
                      <span>Link Kredensial</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-1.5 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                  title="Naikkan urutan"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                  title="Turunkan urutan"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(cert)}
                  className="rounded-xl border border-emerald-200 bg-[#ECFDF5] p-2 text-emerald-700 hover:bg-emerald-100"
                  title="Edit"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cert)}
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

      {/* Certification Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#F4FAF7] px-6 py-4">
              <h3 className="text-lg font-extrabold text-slate-900">
                {form.id ? 'Edit Sertifikat' : 'Tambah Sertifikat Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Nama Sertifikat / Lisensi *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Sertifikat Brevet Pajak Terpadu A & B"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Lembaga Penerbit *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.issuer}
                    onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                    placeholder="Contoh: Ikatan Akuntan Indonesia (IAI)"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Tahun *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.issue_year}
                    onChange={(e) => setForm({ ...form, issue_year: e.target.value })}
                    placeholder="2024"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Credential ID
                  </label>
                  <input
                    type="text"
                    value={form.credential_id}
                    onChange={(e) => setForm({ ...form, credential_id: e.target.value })}
                    placeholder="Contoh: IAI-BRV-2024-08419"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Credential URL (Opsional)
                  </label>
                  <input
                    type="url"
                    value={form.credential_url}
                    onChange={(e) => setForm({ ...form, credential_url: e.target.value })}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <FileUploader
                label="Gambar Sertifikat (Untuk Preview Lightbox)"
                value={form.image_url}
                onChange={(url) => setForm({ ...form, image_url: url })}
                folder="certifications"
                accept="image/*"
                mode="image"
              />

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
                  <span>Simpan Sertifikat</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
