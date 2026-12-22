import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Building2,
  Edit3,
  GraduationCap,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { EducationItem, ExperienceItem } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';
import { FileUploader } from '../../components/ui/FileUploader';

interface ExpForm {
  id?: string;
  role_title: string;
  company_name: string;
  employment_type: string;
  location: string;
  period: string;
  logo_url: string;
  description: string;
  sort_order: number;
}

interface EduForm {
  id?: string;
  institution: string;
  degree: string;
  gpa: string;
  period: string;
  logo_url: string;
  description: string;
  sort_order: number;
}

export const AdminExperiencePage: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'experience' | 'education'>('experience');
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [educations, setEducations] = useState<EducationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [expModalOpen, setExpModalOpen] = useState(false);
  const [expForm, setExpForm] = useState<ExpForm>({
    role_title: '',
    company_name: '',
    employment_type: 'Full-time',
    location: '',
    period: '',
    logo_url: '',
    description: '',
    sort_order: 1,
  });
  const [savingExp, setSavingExp] = useState(false);

  const [eduModalOpen, setEduModalOpen] = useState(false);
  const [eduForm, setEduForm] = useState<EduForm>({
    institution: '',
    degree: '',
    gpa: '',
    period: '',
    logo_url: '',
    description: '',
    sort_order: 1,
  });
  const [savingEdu, setSavingEdu] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [expRes, eduRes] = await Promise.all([
        supabase
          .from('experiences')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: false }),
        supabase
          .from('educations')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: false }),
      ]);
      if (expRes.error) throw expRes.error;
      if (eduRes.error) throw eduRes.error;

      setExperiences((expRes.data ?? []) as ExperienceItem[]);
      setEducations((eduRes.data ?? []) as EducationItem[]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat riwayat.';
      showToast('error', 'Gagal Memuat', msg);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ---------------- Experience Actions ----------------
  const openCreateExp = () => {
    const nextOrder =
      experiences.length > 0 ? Math.max(...experiences.map((e) => e.sort_order)) + 1 : 1;
    setExpForm({
      role_title: '',
      company_name: '',
      employment_type: 'Full-time',
      location: '',
      period: '',
      logo_url: '',
      description: '',
      sort_order: nextOrder,
    });
    setExpModalOpen(true);
  };

  const openEditExp = (item: ExperienceItem) => {
    setExpForm({
      id: item.id,
      role_title: item.role_title,
      company_name: item.company_name,
      employment_type: item.employment_type,
      location: item.location,
      period: item.period,
      logo_url: item.logo_url,
      description: item.description,
      sort_order: item.sort_order,
    });
    setExpModalOpen(true);
  };

  const handleSaveExp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingExp(true);
      const payload = {
        role_title: expForm.role_title.trim(),
        company_name: expForm.company_name.trim(),
        employment_type: expForm.employment_type.trim(),
        location: expForm.location.trim(),
        period: expForm.period.trim(),
        logo_url: expForm.logo_url,
        description: expForm.description.trim(),
        sort_order: Number(expForm.sort_order) || 0,
      };

      if (expForm.id) {
        const { error } = await supabase
          .from('experiences')
          .update(payload)
          .eq('id', expForm.id);
        if (error) throw error;
        showToast('success', 'Pengalaman diperbarui');
      } else {
        const { error } = await supabase.from('experiences').insert(payload);
        if (error) throw error;
        showToast('success', 'Pengalaman ditambahkan');
      }
      setExpModalOpen(false);
      await loadData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan pengalaman.';
      showToast('error', 'Gagal', msg);
    } finally {
      setSavingExp(false);
    }
  };

  const handleDeleteExp = async (item: ExperienceItem) => {
    if (!window.confirm(`Hapus pengalaman "${item.role_title} - ${item.company_name}"?`)) return;
    const { error } = await supabase.from('experiences').delete().eq('id', item.id);
    if (error) {
      showToast('error', 'Gagal menghapus', error.message);
      return;
    }
    showToast('success', 'Pengalaman dihapus');
    await loadData();
  };

  const handleMoveExp = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= experiences.length) return;
    const curr = experiences[index];
    const swap = experiences[targetIdx];

    await Promise.all([
      supabase.from('experiences').update({ sort_order: targetIdx + 1 }).eq('id', curr.id),
      supabase.from('experiences').update({ sort_order: index + 1 }).eq('id', swap.id),
    ]);
    await loadData();
  };

  // ---------------- Education Actions ----------------
  const openCreateEdu = () => {
    const nextOrder =
      educations.length > 0 ? Math.max(...educations.map((e) => e.sort_order)) + 1 : 1;
    setEduForm({
      institution: '',
      degree: '',
      gpa: '',
      period: '',
      logo_url: '',
      description: '',
      sort_order: nextOrder,
    });
    setEduModalOpen(true);
  };

  const openEditEdu = (item: EducationItem) => {
    setEduForm({
      id: item.id,
      institution: item.institution,
      degree: item.degree,
      gpa: item.gpa,
      period: item.period,
      logo_url: item.logo_url,
      description: item.description,
      sort_order: item.sort_order,
    });
    setEduModalOpen(true);
  };

  const handleSaveEdu = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingEdu(true);
      const payload = {
        institution: eduForm.institution.trim(),
        degree: eduForm.degree.trim(),
        gpa: eduForm.gpa.trim(),
        period: eduForm.period.trim(),
        logo_url: eduForm.logo_url,
        description: eduForm.description.trim(),
        sort_order: Number(eduForm.sort_order) || 0,
      };

      if (eduForm.id) {
        const { error } = await supabase
          .from('educations')
          .update(payload)
          .eq('id', eduForm.id);
        if (error) throw error;
        showToast('success', 'Pendidikan diperbarui');
      } else {
        const { error } = await supabase.from('educations').insert(payload);
        if (error) throw error;
        showToast('success', 'Pendidikan ditambahkan');
      }
      setEduModalOpen(false);
      await loadData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan pendidikan.';
      showToast('error', 'Gagal', msg);
    } finally {
      setSavingEdu(false);
    }
  };

  const handleDeleteEdu = async (item: EducationItem) => {
    if (!window.confirm(`Hapus riwayat pendidikan "${item.institution}"?`)) return;
    const { error } = await supabase.from('educations').delete().eq('id', item.id);
    if (error) {
      showToast('error', 'Gagal menghapus', error.message);
      return;
    }
    showToast('success', 'Pendidikan dihapus');
    await loadData();
  };

  const handleMoveEdu = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= educations.length) return;
    const curr = educations[index];
    const swap = educations[targetIdx];

    await Promise.all([
      supabase.from('educations').update({ sort_order: targetIdx + 1 }).eq('id', curr.id),
      supabase.from('educations').update({ sort_order: index + 1 }).eq('id', swap.id),
    ]);
    await loadData();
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
      {/* Header & Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card">
        <div className="inline-flex rounded-xl border border-emerald-200 bg-[#F4FAF7] p-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('experience')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-all ${
              activeTab === 'experience'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-emerald-700'
            }`}
          >
            <Briefcase className="h-4 w-4" />
            <span>Pengalaman Kerja ({experiences.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('education')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-all ${
              activeTab === 'education'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-emerald-700'
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            <span>Pendidikan ({educations.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={activeTab === 'experience' ? openCreateExp : openCreateEdu}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>
            {activeTab === 'experience' ? 'Tambah Pengalaman' : 'Tambah Pendidikan'}
          </span>
        </button>
      </div>

      {/* Tab 1: Experiences */}
      {activeTab === 'experience' && (
        <div className="space-y-4">
          {experiences.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-14 text-center text-sm text-slate-500">
              Belum ada data pengalaman kerja / magang.
            </div>
          ) : (
            experiences.map((exp, idx) => (
              <div
                key={exp.id}
                className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                    {exp.logo_url ? (
                      <img
                        src={exp.logo_url}
                        alt={exp.company_name}
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <Building2 className="h-6 w-6 text-emerald-600" />
                    )}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                        {exp.period}
                      </span>
                      {exp.employment_type && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                          {exp.employment_type}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{exp.role_title}</h3>
                    <p className="text-xs font-semibold text-emerald-700">
                      {exp.company_name}
                      {exp.location ? ` • ${exp.location}` : ''}
                    </p>
                    {exp.description && (
                      <p className="whitespace-pre-line text-xs text-slate-600 pt-1 line-clamp-3">
                        {exp.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMoveExp(idx, -1)}
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                    title="Naikkan urutan"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === experiences.length - 1}
                    onClick={() => handleMoveExp(idx, 1)}
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                    title="Turunkan urutan"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditExp(exp)}
                    className="rounded-xl border border-emerald-200 bg-[#ECFDF5] p-2 text-emerald-700 hover:bg-emerald-100"
                    title="Edit"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteExp(exp)}
                    className="rounded-xl border border-rose-200 bg-white p-2 text-rose-600 hover:bg-rose-50"
                    title="Hapus"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Educations */}
      {activeTab === 'education' && (
        <div className="space-y-4">
          {educations.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-14 text-center text-sm text-slate-500">
              Belum ada data riwayat pendidikan.
            </div>
          ) : (
            educations.map((edu, idx) => (
              <div
                key={edu.id}
                className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                    {edu.logo_url ? (
                      <img
                        src={edu.logo_url}
                        alt={edu.institution}
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <GraduationCap className="h-6 w-6 text-emerald-700" />
                    )}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                        {edu.period}
                      </span>
                      {edu.gpa && (
                        <span className="rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          {edu.gpa}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{edu.degree}</h3>
                    <p className="text-xs font-semibold text-emerald-700">{edu.institution}</p>
                    {edu.description && (
                      <p className="whitespace-pre-line text-xs text-slate-600 pt-1 line-clamp-3">
                        {edu.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMoveEdu(idx, -1)}
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                    title="Naikkan urutan"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === educations.length - 1}
                    onClick={() => handleMoveEdu(idx, 1)}
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                    title="Turunkan urutan"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditEdu(edu)}
                    className="rounded-xl border border-emerald-200 bg-[#ECFDF5] p-2 text-emerald-700 hover:bg-emerald-100"
                    title="Edit"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteEdu(edu)}
                    className="rounded-xl border border-rose-200 bg-white p-2 text-rose-600 hover:bg-rose-50"
                    title="Hapus"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Experience Modal */}
      {expModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#F4FAF7] px-6 py-4">
              <h3 className="text-lg font-extrabold text-slate-900">
                {expForm.id ? 'Edit Pengalaman Kerja' : 'Tambah Pengalaman Kerja'}
              </h3>
              <button
                type="button"
                onClick={() => setExpModalOpen(false)}
                className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveExp} className="overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Jabatan / Posisi *
                  </label>
                  <input
                    type="text"
                    required
                    value={expForm.role_title}
                    onChange={(e) => setExpForm({ ...expForm, role_title: e.target.value })}
                    placeholder="Contoh: Accounting & Tax Staff"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Nama Perusahaan / KAP *
                  </label>
                  <input
                    type="text"
                    required
                    value={expForm.company_name}
                    onChange={(e) => setExpForm({ ...expForm, company_name: e.target.value })}
                    placeholder="Contoh: KAP Pratama & Rekan"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Periode *
                  </label>
                  <input
                    type="text"
                    required
                    value={expForm.period}
                    onChange={(e) => setExpForm({ ...expForm, period: e.target.value })}
                    placeholder="Jan 2024 – Sekarang"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Tipe Pekerjaan
                  </label>
                  <select
                    value={expForm.employment_type}
                    onChange={(e) => setExpForm({ ...expForm, employment_type: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Internship">Internship</option>
                    <option value="Contract">Contract</option>
                    <option value="Freelance">Freelance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Lokasi
                  </label>
                  <input
                    type="text"
                    value={expForm.location}
                    onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
                    placeholder="Jakarta Selatan"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <FileUploader
                label="Logo Perusahaan / Organisasi"
                value={expForm.logo_url}
                onChange={(url) => setExpForm({ ...expForm, logo_url: url })}
                folder="logos"
                accept="image/*"
                mode="image"
              />

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Deskripsi Tugas & Pencapaian
                </label>
                <textarea
                  rows={5}
                  value={expForm.description}
                  onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
                  placeholder="Gunakan poin • untuk daftar pencapaian utama..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setExpModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingExp}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {savingExp ? (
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

      {/* Education Modal */}
      {eduModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#F4FAF7] px-6 py-4">
              <h3 className="text-lg font-extrabold text-slate-900">
                {eduForm.id ? 'Edit Riwayat Pendidikan' : 'Tambah Riwayat Pendidikan'}
              </h3>
              <button
                type="button"
                onClick={() => setEduModalOpen(false)}
                className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdu} className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Nama Kampus / Institusi *
                </label>
                <input
                  type="text"
                  required
                  value={eduForm.institution}
                  onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
                  placeholder="Contoh: Universitas Padjadjaran"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Jurusan / Gelar Akademik *
                </label>
                <input
                  type="text"
                  required
                  value={eduForm.degree}
                  onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
                  placeholder="Contoh: Sarjana Akuntansi (S.Ak.)"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Tahun / Periode *
                  </label>
                  <input
                    type="text"
                    required
                    value={eduForm.period}
                    onChange={(e) => setEduForm({ ...eduForm, period: e.target.value })}
                    placeholder="2018 – 2022"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    IPK / Predikat Kelulusan
                  </label>
                  <input
                    type="text"
                    value={eduForm.gpa}
                    onChange={(e) => setEduForm({ ...eduForm, gpa: e.target.value })}
                    placeholder="IPK 3.86 / 4.00 (Cum Laude)"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <FileUploader
                label="Logo Kampus / Institusi"
                value={eduForm.logo_url}
                onChange={(url) => setEduForm({ ...eduForm, logo_url: url })}
                folder="logos"
                accept="image/*"
                mode="image"
              />

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Deskripsi / Konsentrasi / Prestasi
                </label>
                <textarea
                  rows={4}
                  value={eduForm.description}
                  onChange={(e) => setEduForm({ ...eduForm, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setEduModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingEdu}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {savingEdu ? (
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
