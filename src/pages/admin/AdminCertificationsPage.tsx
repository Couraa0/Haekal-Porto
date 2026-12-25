import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BadgeCheck,
  Calendar,
  Edit3,
  ExternalLink,
  Eye,
  Loader2,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { CertificationItem } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';
import { useConfirm } from '../../contexts/ConfirmContext';
import { FileUploader } from '../../components/ui/FileUploader';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  AdminModal,
  AdminSearchInput,
} from '../../components/admin/AdminUI';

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
  const confirm = useConfirm();
  const [items, setItems] = useState<CertificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // View & Edit Modal states
  const [viewCert, setViewCert] = useState<CertificationItem | null>(null);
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

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q) ||
        c.issue_year.toLowerCase().includes(q) ||
        c.credential_id.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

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
    setViewCert(null);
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
    const ok = await confirm({
      title: 'Hapus Sertifikasi?',
      description: `Sertifikasi "${cert.name}" akan dihapus permanen dari portofolio Anda.`,
      confirmText: 'Ya, Hapus',
      variant: 'danger',
    });
    if (!ok) return;
    const { error } = await supabase.from('certifications').delete().eq('id', cert.id);
    if (error) {
      showToast('error', 'Gagal menghapus', error.message);
      return;
    }
    if (viewCert?.id === cert.id) setViewCert(null);
    showToast('success', 'Sertifikasi dihapus');
    await loadCerts();
  };

  const handleMove = async (cert: CertificationItem, dir: -1 | 1) => {
    const index = items.findIndex((c) => c.id === cert.id);
    const targetIdx = index + dir;
    if (index < 0 || targetIdx < 0 || targetIdx >= items.length) return;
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
    <div className="space-y-5 sm:space-y-6 pb-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
        {/* Header & Search Bar */}
        <div className="border-b border-slate-100 p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Tabel Sertifikasi &amp; Lisensi ({items.length})
              </h2>
              <p className="text-xs text-slate-500">
                Kelola sertifikat resmi (Brevet Pajak, CAP, CFI, BNSP) untuk pratinjau Landing Page.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateModal}
              className="min-h-[44px] sm:min-h-[40px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Sertifikat</span>
            </button>
          </div>

          <AdminSearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Cari nama sertifikat, lembaga penerbit, tahun, atau Credential ID..."
          />
        </div>

        {filteredItems.length === 0 ? (
          <div className="py-14 px-4 text-center text-sm text-slate-500">
            {searchQuery
              ? 'Tidak ada sertifikasi yang cocok dengan pencarian.'
              : 'Belum ada sertifikasi terdaftar.'}
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-[#F4FAF7]/75 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pl-6 pr-2 w-12">#</th>
                    <th className="px-3 py-3">Sertifikat &amp; Penerbit</th>
                    <th className="px-3 py-3">Tahun</th>
                    <th className="px-3 py-3">Credential ID</th>
                    <th className="px-3 py-3 text-center">Urutan</th>
                    <th className="py-3 pl-3 pr-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredItems.map((cert) => {
                    const fullIdx = items.findIndex((c) => c.id === cert.id);
                    return (
                      <tr key={cert.id} className="hover:bg-[#F4FAF7]/60 transition-colors">
                        <td className="py-3.5 pl-6 pr-2 font-mono text-xs font-bold text-slate-400">
                          {fullIdx + 1}
                        </td>
                        <td className="px-3 py-3.5 max-w-[300px]">
                          <div className="flex items-center gap-3">
                            <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-emerald-100 bg-[#F4FAF7] flex items-center justify-center">
                              {cert.image_url ? (
                                <img
                                  src={cert.image_url}
                                  alt={cert.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <BadgeCheck className="h-5 w-5 text-emerald-600" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-extrabold text-slate-900">{cert.name}</p>
                              <p className="truncate text-xs font-semibold text-emerald-700">
                                {cert.issuer}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap">
                          <span className="inline-flex rounded-md bg-[#ECFDF5] border border-emerald-200 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800">
                            {cert.issue_year}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 max-w-[190px]">
                          {cert.credential_id ? (
                            <span className="inline-block truncate max-w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-xs text-slate-700">
                              {cert.credential_id}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap text-center">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              disabled={fullIdx <= 0}
                              onClick={() => handleMove(cert, -1)}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                              title="Naik"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={fullIdx === items.length - 1}
                              onClick={() => handleMove(cert, 1)}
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
                              onClick={() => setViewCert(cert)}
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:border-emerald-200 hover:text-emerald-700"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>Lihat</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(cert)}
                              className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(cert)}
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
              {filteredItems.map((cert) => {
                const fullIdx = items.findIndex((c) => c.id === cert.id);
                return (
                  <div key={cert.id} className="p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="h-16 w-22 shrink-0 overflow-hidden rounded-xl border border-emerald-100 bg-[#F4FAF7] flex items-center justify-center">
                        {cert.image_url ? (
                          <img
                            src={cert.image_url}
                            alt={cert.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <BadgeCheck className="h-6 w-6 text-emerald-600" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10.5px] font-bold text-slate-400">
                            #{fullIdx + 1}
                          </span>
                          <span className="rounded-md bg-[#ECFDF5] border border-emerald-200 px-2 py-0.5 font-mono text-[10.5px] font-bold text-emerald-800">
                            {cert.issue_year}
                          </span>
                        </div>
                        <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                          {cert.name}
                        </h3>
                        <p className="truncate text-xs font-bold text-emerald-700">{cert.issuer}</p>
                      </div>
                    </div>

                    {cert.credential_id && (
                      <div className="rounded-xl border border-slate-100 bg-[#F4FAF7]/80 px-3 py-1.5 font-mono text-[11px] text-slate-700 truncate">
                        ID: {cert.credential_id}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={fullIdx <= 0}
                          onClick={() => handleMove(cert, -1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                          aria-label="Naikkan urutan"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={fullIdx === items.length - 1}
                          onClick={() => handleMove(cert, 1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                          aria-label="Turunkan urutan"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewCert(cert)}
                          className="min-h-[38px] inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Lihat</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(cert)}
                          className="min-h-[38px] inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3 text-xs font-bold text-emerald-800"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cert)}
                          className="min-h-[38px] inline-flex items-center justify-center rounded-xl border border-rose-200 bg-white px-2.5 text-rose-600"
                          aria-label="Hapus sertifikat"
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
      </div>

      {/* ====================================================================
          VIEW CERTIFICATE PREVIEW MODAL
      ==================================================================== */}
      <AdminModal
        open={Boolean(viewCert)}
        onClose={() => setViewCert(null)}
        title={viewCert?.name || 'Detail Sertifikat'}
        subtitle={viewCert?.issuer}
        maxWidth="lg"
        footer={
          viewCert && (
            <div className="flex flex-col-reverse xs:flex-row justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setViewCert(null)}
                className="min-h-[42px] w-full xs:w-auto rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => openEditModal(viewCert)}
                className="min-h-[42px] w-full xs:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white"
              >
                <Edit3 className="h-4 w-4" />
                <span>Edit Sertifikat</span>
              </button>
            </div>
          )
        }
      >
        {viewCert && (
          <div className="space-y-4">
            {viewCert.image_url ? (
              <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-slate-50 p-1.5 flex items-center justify-center">
                <img
                  src={viewCert.image_url}
                  alt={viewCert.name}
                  className="max-h-[52dvh] w-full object-contain rounded-xl"
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-200 bg-[#F4FAF7] py-12 text-center">
                <BadgeCheck className="h-12 w-12 text-emerald-600 mb-2" />
                <p className="text-sm font-bold text-slate-700">Belum ada gambar sertifikat</p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-3.5 text-xs">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 font-bold text-slate-700">
                  <Calendar className="h-4 w-4 text-emerald-600" />
                  <span>Tahun: {viewCert.issue_year}</span>
                </span>
                {viewCert.credential_id && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-2.5 py-1 font-mono font-semibold text-emerald-800 break-all">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{viewCert.credential_id}</span>
                  </span>
                )}
              </div>

              {viewCert.credential_url && (
                <a
                  href={viewCert.credential_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 font-bold text-white"
                >
                  <span>Buka Link Verifikasi</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        )}
      </AdminModal>

      {/* ====================================================================
          CREATE / EDIT CERTIFICATE FORM MODAL
      ==================================================================== */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Sertifikat' : 'Tambah Sertifikat Baru'}
        subtitle="Lisensi profesi Finance, Accounting, Tax & Audit"
        maxWidth="lg"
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
              form="cert-crud-form"
              disabled={saving}
              className="min-h-[44px] sm:min-h-[40px] w-full xs:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Simpan Sertifikat</span>
            </button>
          </div>
        }
      >
        <form id="cert-crud-form" onSubmit={handleSave} className="space-y-4">
          <div>
            <label className={ADMIN_LABEL_CLASS}>Nama Sertifikat / Lisensi *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Contoh: Sertifikat Brevet Pajak Terpadu A & B"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className={ADMIN_LABEL_CLASS}>Lembaga Penerbit *</label>
              <input
                type="text"
                required
                value={form.issuer}
                onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                placeholder="Contoh: Ikatan Akuntan Indonesia (IAI)"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Tahun *</label>
              <input
                type="text"
                required
                value={form.issue_year}
                onChange={(e) => setForm({ ...form, issue_year: e.target.value })}
                placeholder="2024"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Credential ID</label>
              <input
                type="text"
                value={form.credential_id}
                onChange={(e) => setForm({ ...form, credential_id: e.target.value })}
                placeholder="Contoh: IAI-BRV-2024-08419"
                className={`${ADMIN_INPUT_CLASS} font-mono`}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Credential URL (Opsional)</label>
              <input
                type="url"
                value={form.credential_url}
                onChange={(e) => setForm({ ...form, credential_url: e.target.value })}
                placeholder="https://..."
                className={ADMIN_INPUT_CLASS}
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
        </form>
      </AdminModal>
    </div>
  );
};
