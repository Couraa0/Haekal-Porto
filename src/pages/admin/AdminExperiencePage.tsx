import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Building2,
  Calendar,
  Edit3,
  Eye,
  GraduationCap,
  Loader2,
  MapPin,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { EducationItem, ExperienceItem } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';
import { useConfirm } from '../../contexts/ConfirmContext';
import { FileUploader } from '../../components/ui/FileUploader';
import { FormattedFinanceText } from '../../components/landing/FinanceVisuals';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_SELECT_CLASS,
  ADMIN_TEXTAREA_CLASS,
  AdminModal,
  AdminSearchInput,
} from '../../components/admin/AdminUI';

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
  const confirm = useConfirm();
  const [activeTab, setActiveTab] = useState<'experience' | 'education'>('experience');
  const [searchQuery, setSearchQuery] = useState('');
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [educations, setEducations] = useState<EducationItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Detail Preview state
  const [viewExp, setViewExp] = useState<ExperienceItem | null>(null);
  const [viewEdu, setViewEdu] = useState<EducationItem | null>(null);

  // Edit/Create Experience state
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

  // Edit/Create Education state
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

  const filteredExperiences = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return experiences;
    return experiences.filter(
      (e) =>
        e.role_title.toLowerCase().includes(q) ||
        e.company_name.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.period.toLowerCase().includes(q)
    );
  }, [experiences, searchQuery]);

  const filteredEducations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return educations;
    return educations.filter(
      (e) =>
        e.institution.toLowerCase().includes(q) ||
        e.degree.toLowerCase().includes(q) ||
        e.gpa.toLowerCase().includes(q) ||
        e.period.toLowerCase().includes(q)
    );
  }, [educations, searchQuery]);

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
    setViewExp(null);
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
    const ok = await confirm({
      title: 'Hapus Pengalaman Kerja?',
      description: `Pengalaman "${item.role_title} - ${item.company_name}" akan dihapus permanen.`,
      confirmText: 'Ya, Hapus',
      variant: 'danger',
    });
    if (!ok) return;
    const { error } = await supabase.from('experiences').delete().eq('id', item.id);
    if (error) {
      showToast('error', 'Gagal menghapus', error.message);
      return;
    }
    if (viewExp?.id === item.id) setViewExp(null);
    showToast('success', 'Pengalaman dihapus');
    await loadData();
  };

  const handleMoveExp = async (item: ExperienceItem, dir: -1 | 1) => {
    const index = experiences.findIndex((e) => e.id === item.id);
    const targetIdx = index + dir;
    if (index < 0 || targetIdx < 0 || targetIdx >= experiences.length) return;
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
    setViewEdu(null);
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
    const ok = await confirm({
      title: 'Hapus Riwayat Pendidikan?',
      description: `Riwayat pendidikan "${item.institution}" akan dihapus permanen.`,
      confirmText: 'Ya, Hapus',
      variant: 'danger',
    });
    if (!ok) return;
    const { error } = await supabase.from('educations').delete().eq('id', item.id);
    if (error) {
      showToast('error', 'Gagal menghapus', error.message);
      return;
    }
    if (viewEdu?.id === item.id) setViewEdu(null);
    showToast('success', 'Pendidikan dihapus');
    await loadData();
  };

  const handleMoveEdu = async (item: EducationItem, dir: -1 | 1) => {
    const index = educations.findIndex((e) => e.id === item.id);
    const targetIdx = index + dir;
    if (index < 0 || targetIdx < 0 || targetIdx >= educations.length) return;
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
    <div className="space-y-5 sm:space-y-6 pb-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
        {/* Header, Tab Switcher & Search Toolbar */}
        <div className="border-b border-slate-100 p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-xl border border-emerald-200 bg-[#F4FAF7] p-1 gap-1">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('experience');
                  setSearchQuery('');
                }}
                className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-lg px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
                  activeTab === 'experience'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-emerald-700'
                }`}
              >
                <Briefcase className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  <span className="hidden xs:inline">Pengalaman</span>
                  <span className="xs:hidden">Karier</span> ({experiences.length})
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('education');
                  setSearchQuery('');
                }}
                className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-lg px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
                  activeTab === 'education'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-emerald-700'
                }`}
              >
                <GraduationCap className="h-4 w-4 shrink-0" />
                <span className="truncate">Pendidikan ({educations.length})</span>
              </button>
            </div>

            <button
              type="button"
              onClick={activeTab === 'experience' ? openCreateExp : openCreateEdu}
              className="min-h-[44px] sm:min-h-[40px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>
                {activeTab === 'experience' ? 'Tambah Pengalaman' : 'Tambah Pendidikan'}
              </span>
            </button>
          </div>

          <AdminSearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={
              activeTab === 'experience'
                ? 'Cari jabatan, perusahaan/KAP, lokasi, atau periode...'
                : 'Cari kampus/institusi, gelar, atau predikat IPK...'
            }
          />
        </div>

        {/* ==================================================================
            TAB 1: EXPERIENCES (DESKTOP TABLE + MOBILE CARDS)
        ================================================================== */}
        {activeTab === 'experience' &&
          (filteredExperiences.length === 0 ? (
            <div className="py-14 px-4 text-center text-sm text-slate-500">
              {searchQuery
                ? 'Tidak ada pengalaman kerja yang cocok dengan pencarian.'
                : 'Belum ada data pengalaman kerja / magang.'}
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-[#F4FAF7]/75 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pl-6 pr-2 w-12">#</th>
                      <th className="px-3 py-3">Jabatan &amp; Perusahaan</th>
                      <th className="px-3 py-3">Tipe &amp; Lokasi</th>
                      <th className="px-3 py-3">Periode</th>
                      <th className="px-3 py-3 text-center">Urutan</th>
                      <th className="py-3 pl-3 pr-6 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredExperiences.map((exp) => {
                      const fullIdx = experiences.findIndex((e) => e.id === exp.id);
                      return (
                        <tr key={exp.id} className="hover:bg-[#F4FAF7]/60 transition-colors">
                          <td className="py-3.5 pl-6 pr-2 font-mono text-xs font-bold text-slate-400">
                            {fullIdx + 1}
                          </td>
                          <td className="px-3 py-3.5 max-w-[290px]">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                {exp.logo_url ? (
                                  <img
                                    src={exp.logo_url}
                                    alt={exp.company_name}
                                    className="h-full w-full object-contain p-1"
                                  />
                                ) : (
                                  <Building2 className="h-5 w-5 text-emerald-600" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-extrabold text-slate-900">
                                  {exp.role_title}
                                </p>
                                <p className="truncate text-xs font-semibold text-emerald-700">
                                  {exp.company_name}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3.5 whitespace-nowrap">
                            <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                              {exp.employment_type || 'Full-time'}
                            </span>
                            {exp.location && (
                              <p className="mt-0.5 text-xs text-slate-500">{exp.location}</p>
                            )}
                          </td>
                          <td className="px-3 py-3.5 whitespace-nowrap">
                            <span className="inline-flex rounded-full bg-[#ECFDF5] border border-emerald-200 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800">
                              {exp.period}
                            </span>
                          </td>
                          <td className="px-3 py-3.5 whitespace-nowrap text-center">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={fullIdx <= 0}
                                onClick={() => handleMoveExp(exp, -1)}
                                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                                title="Naik"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={fullIdx === experiences.length - 1}
                                onClick={() => handleMoveExp(exp, 1)}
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
                                onClick={() => setViewExp(exp)}
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:border-emerald-200 hover:text-emerald-700"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span>Detail</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditExp(exp)}
                                className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteExp(exp)}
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

              {/* Mobile Cards View */}
              <div className="md:hidden divide-y divide-slate-100">
                {filteredExperiences.map((exp) => {
                  const fullIdx = experiences.findIndex((e) => e.id === exp.id);
                  return (
                    <div key={exp.id} className="p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                          {exp.logo_url ? (
                            <img
                              src={exp.logo_url}
                              alt={exp.company_name}
                              className="h-full w-full object-contain p-1"
                            />
                          ) : (
                            <Building2 className="h-5 w-5 text-emerald-600" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[10.5px] font-bold text-slate-400">
                              #{fullIdx + 1}
                            </span>
                            <span className="rounded-full bg-[#ECFDF5] border border-emerald-200 px-2 py-0.5 font-mono text-[10.5px] font-bold text-emerald-800">
                              {exp.period}
                            </span>
                            {exp.employment_type && (
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-600">
                                {exp.employment_type}
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                            {exp.role_title}
                          </h3>
                          <p className="text-xs font-bold text-emerald-700">
                            {exp.company_name}
                            {exp.location ? ` • ${exp.location}` : ''}
                          </p>
                        </div>
                      </div>

                      {exp.description && (
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {exp.description}
                        </p>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={fullIdx <= 0}
                            onClick={() => handleMoveExp(exp, -1)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                            aria-label="Naikkan urutan"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={fullIdx === experiences.length - 1}
                            onClick={() => handleMoveExp(exp, 1)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                            aria-label="Turunkan urutan"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewExp(exp)}
                            className="min-h-[38px] inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Detail</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditExp(exp)}
                            className="min-h-[38px] inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3 text-xs font-bold text-emerald-800"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteExp(exp)}
                            className="min-h-[38px] inline-flex items-center justify-center rounded-xl border border-rose-200 bg-white px-2.5 text-rose-600"
                            aria-label="Hapus pengalaman"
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
          ))}

        {/* ==================================================================
            TAB 2: EDUCATIONS (DESKTOP TABLE + MOBILE CARDS)
        ================================================================== */}
        {activeTab === 'education' &&
          (filteredEducations.length === 0 ? (
            <div className="py-14 px-4 text-center text-sm text-slate-500">
              {searchQuery
                ? 'Tidak ada riwayat pendidikan yang cocok dengan pencarian.'
                : 'Belum ada data riwayat pendidikan.'}
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-[#F4FAF7]/75 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pl-6 pr-2 w-12">#</th>
                      <th className="px-3 py-3">Gelar &amp; Institusi</th>
                      <th className="px-3 py-3">IPK / Predikat</th>
                      <th className="px-3 py-3">Periode</th>
                      <th className="px-3 py-3 text-center">Urutan</th>
                      <th className="py-3 pl-3 pr-6 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredEducations.map((edu) => {
                      const fullIdx = educations.findIndex((e) => e.id === edu.id);
                      return (
                        <tr key={edu.id} className="hover:bg-[#F4FAF7]/60 transition-colors">
                          <td className="py-3.5 pl-6 pr-2 font-mono text-xs font-bold text-slate-400">
                            {fullIdx + 1}
                          </td>
                          <td className="px-3 py-3.5 max-w-[320px]">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                {edu.logo_url ? (
                                  <img
                                    src={edu.logo_url}
                                    alt={edu.institution}
                                    className="h-full w-full object-contain p-1"
                                  />
                                ) : (
                                  <GraduationCap className="h-5 w-5 text-emerald-700" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-extrabold text-slate-900">
                                  {edu.degree}
                                </p>
                                <p className="truncate text-xs font-semibold text-emerald-700">
                                  {edu.institution}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3.5 whitespace-nowrap">
                            {edu.gpa ? (
                              <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                                {edu.gpa}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-3 py-3.5 whitespace-nowrap">
                            <span className="inline-flex rounded-full bg-[#ECFDF5] border border-emerald-200 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800">
                              {edu.period}
                            </span>
                          </td>
                          <td className="px-3 py-3.5 whitespace-nowrap text-center">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={fullIdx <= 0}
                                onClick={() => handleMoveEdu(edu, -1)}
                                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                                title="Naik"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={fullIdx === educations.length - 1}
                                onClick={() => handleMoveEdu(edu, 1)}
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
                                onClick={() => setViewEdu(edu)}
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:border-emerald-200 hover:text-emerald-700"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span>Detail</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditEdu(edu)}
                                className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteEdu(edu)}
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

              {/* Mobile Cards View */}
              <div className="md:hidden divide-y divide-slate-100">
                {filteredEducations.map((edu) => {
                  const fullIdx = educations.findIndex((e) => e.id === edu.id);
                  return (
                    <div key={edu.id} className="p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                          {edu.logo_url ? (
                            <img
                              src={edu.logo_url}
                              alt={edu.institution}
                              className="h-full w-full object-contain p-1"
                            />
                          ) : (
                            <GraduationCap className="h-5 w-5 text-emerald-700" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[10.5px] font-bold text-slate-400">
                              #{fullIdx + 1}
                            </span>
                            <span className="rounded-full bg-[#ECFDF5] border border-emerald-200 px-2 py-0.5 font-mono text-[10.5px] font-bold text-emerald-800">
                              {edu.period}
                            </span>
                            {edu.gpa && (
                              <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10.5px] font-bold text-amber-800">
                                {edu.gpa}
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                            {edu.degree}
                          </h3>
                          <p className="text-xs font-bold text-emerald-700">{edu.institution}</p>
                        </div>
                      </div>

                      {edu.description && (
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {edu.description}
                        </p>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={fullIdx <= 0}
                            onClick={() => handleMoveEdu(edu, -1)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                            aria-label="Naikkan urutan"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={fullIdx === educations.length - 1}
                            onClick={() => handleMoveEdu(edu, 1)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                            aria-label="Turunkan urutan"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewEdu(edu)}
                            className="min-h-[38px] inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Detail</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditEdu(edu)}
                            className="min-h-[38px] inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3 text-xs font-bold text-emerald-800"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEdu(edu)}
                            className="min-h-[38px] inline-flex items-center justify-center rounded-xl border border-rose-200 bg-white px-2.5 text-rose-600"
                            aria-label="Hapus pendidikan"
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
          ))}
      </div>

      {/* ====================================================================
          VIEW EXPERIENCE DETAIL MODAL
      ==================================================================== */}
      <AdminModal
        open={Boolean(viewExp)}
        onClose={() => setViewExp(null)}
        title="Detail Pengalaman Kerja"
        subtitle={viewExp?.company_name}
        maxWidth="md"
        footer={
          viewExp && (
            <div className="flex flex-col-reverse xs:flex-row justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setViewExp(null)}
                className="min-h-[42px] w-full xs:w-auto rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => openEditExp(viewExp)}
                className="min-h-[42px] w-full xs:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white"
              >
                <Edit3 className="h-4 w-4" />
                <span>Edit Pengalaman</span>
              </button>
            </div>
          )
        }
      >
        {viewExp && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] border border-emerald-200 px-3 py-1 font-mono text-xs font-bold text-emerald-800">
                <Calendar className="h-3.5 w-3.5" />
                {viewExp.period}
              </span>
              {viewExp.employment_type && (
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                  {viewExp.employment_type}
                </span>
              )}
            </div>
            <div>
              <h4 className="text-lg font-extrabold text-slate-900">{viewExp.role_title}</h4>
              <p className="text-sm font-bold text-emerald-700">{viewExp.company_name}</p>
              {viewExp.location && (
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{viewExp.location}</span>
                </p>
              )}
            </div>
            {viewExp.description && (
              <div className="rounded-2xl border border-slate-200 bg-[#F4FAF7]/60 p-4">
                <FormattedFinanceText text={viewExp.description} compact />
              </div>
            )}
          </div>
        )}
      </AdminModal>

      {/* ====================================================================
          VIEW EDUCATION DETAIL MODAL
      ==================================================================== */}
      <AdminModal
        open={Boolean(viewEdu)}
        onClose={() => setViewEdu(null)}
        title="Detail Riwayat Pendidikan"
        subtitle={viewEdu?.institution}
        maxWidth="md"
        footer={
          viewEdu && (
            <div className="flex flex-col-reverse xs:flex-row justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setViewEdu(null)}
                className="min-h-[42px] w-full xs:w-auto rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => openEditEdu(viewEdu)}
                className="min-h-[42px] w-full xs:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white"
              >
                <Edit3 className="h-4 w-4" />
                <span>Edit Pendidikan</span>
              </button>
            </div>
          )
        }
      >
        {viewEdu && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] border border-emerald-200 px-3 py-1 font-mono text-xs font-bold text-emerald-800">
                <Calendar className="h-3.5 w-3.5" />
                {viewEdu.period}
              </span>
              {viewEdu.gpa && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                  {viewEdu.gpa}
                </span>
              )}
            </div>
            <div>
              <h4 className="text-lg font-extrabold text-slate-900">{viewEdu.degree}</h4>
              <p className="text-sm font-bold text-emerald-700">{viewEdu.institution}</p>
            </div>
            {viewEdu.description && (
              <div className="rounded-2xl border border-slate-200 bg-[#F4FAF7]/60 p-4">
                <FormattedFinanceText text={viewEdu.description} compact />
              </div>
            )}
          </div>
        )}
      </AdminModal>

      {/* ====================================================================
          EXPERIENCE CREATE / EDIT FORM MODAL
      ==================================================================== */}
      <AdminModal
        open={expModalOpen}
        onClose={() => setExpModalOpen(false)}
        title={expForm.id ? 'Edit Pengalaman Kerja' : 'Tambah Pengalaman Kerja'}
        subtitle="Riwayat karier korporasi, KAP, atau magang"
        maxWidth="lg"
        footer={
          <div className="flex flex-col-reverse xs:flex-row justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setExpModalOpen(false)}
              className="min-h-[44px] sm:min-h-[40px] w-full xs:w-auto rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600"
            >
              Batal
            </button>
            <button
              type="submit"
              form="exp-crud-form"
              disabled={savingExp}
              className="min-h-[44px] sm:min-h-[40px] w-full xs:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {savingExp ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Simpan Pengalaman</span>
            </button>
          </div>
        }
      >
        <form id="exp-crud-form" onSubmit={handleSaveExp} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Jabatan / Posisi *</label>
              <input
                type="text"
                required
                value={expForm.role_title}
                onChange={(e) => setExpForm({ ...expForm, role_title: e.target.value })}
                placeholder="Contoh: Accounting & Tax Staff"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Nama Perusahaan / KAP *</label>
              <input
                type="text"
                required
                value={expForm.company_name}
                onChange={(e) => setExpForm({ ...expForm, company_name: e.target.value })}
                placeholder="Contoh: KAP Pratama & Rekan"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Periode *</label>
              <input
                type="text"
                required
                value={expForm.period}
                onChange={(e) => setExpForm({ ...expForm, period: e.target.value })}
                placeholder="Jan 2024 – Sekarang"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Tipe Pekerjaan</label>
              <select
                value={expForm.employment_type}
                onChange={(e) => setExpForm({ ...expForm, employment_type: e.target.value })}
                className={ADMIN_SELECT_CLASS}
              >
                <option value="Full-time">Full-time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
                <option value="Freelance">Freelance</option>
              </select>
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Lokasi</label>
              <input
                type="text"
                value={expForm.location}
                onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
                placeholder="Jakarta Selatan"
                className={ADMIN_INPUT_CLASS}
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
            <label className={ADMIN_LABEL_CLASS}>Deskripsi Tugas &amp; Pencapaian</label>
            <textarea
              rows={5}
              value={expForm.description}
              onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
              placeholder="Gunakan poin • untuk daftar pencapaian utama..."
              className={ADMIN_TEXTAREA_CLASS}
            />
          </div>
        </form>
      </AdminModal>

      {/* ====================================================================
          EDUCATION CREATE / EDIT FORM MODAL
      ==================================================================== */}
      <AdminModal
        open={eduModalOpen}
        onClose={() => setEduModalOpen(false)}
        title={eduForm.id ? 'Edit Riwayat Pendidikan' : 'Tambah Riwayat Pendidikan'}
        subtitle="Kualifikasi akademik & pelatihan brevet"
        maxWidth="lg"
        footer={
          <div className="flex flex-col-reverse xs:flex-row justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEduModalOpen(false)}
              className="min-h-[44px] sm:min-h-[40px] w-full xs:w-auto rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600"
            >
              Batal
            </button>
            <button
              type="submit"
              form="edu-crud-form"
              disabled={savingEdu}
              className="min-h-[44px] sm:min-h-[40px] w-full xs:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {savingEdu ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Simpan Pendidikan</span>
            </button>
          </div>
        }
      >
        <form id="edu-crud-form" onSubmit={handleSaveEdu} className="space-y-4">
          <div>
            <label className={ADMIN_LABEL_CLASS}>Nama Kampus / Institusi *</label>
            <input
              type="text"
              required
              value={eduForm.institution}
              onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
              placeholder="Contoh: Universitas Padjadjaran"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className={ADMIN_LABEL_CLASS}>Jurusan / Gelar Akademik *</label>
            <input
              type="text"
              required
              value={eduForm.degree}
              onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
              placeholder="Contoh: Sarjana Akuntansi (S.Ak.)"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Tahun / Periode *</label>
              <input
                type="text"
                required
                value={eduForm.period}
                onChange={(e) => setEduForm({ ...eduForm, period: e.target.value })}
                placeholder="2018 – 2022"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>IPK / Predikat Kelulusan</label>
              <input
                type="text"
                value={eduForm.gpa}
                onChange={(e) => setEduForm({ ...eduForm, gpa: e.target.value })}
                placeholder="IPK 3.86 / 4.00 (Cum Laude)"
                className={ADMIN_INPUT_CLASS}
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
            <label className={ADMIN_LABEL_CLASS}>Deskripsi / Konsentrasi / Prestasi</label>
            <textarea
              rows={4}
              value={eduForm.description}
              onChange={(e) => setEduForm({ ...eduForm, description: e.target.value })}
              className={ADMIN_TEXTAREA_CLASS}
            />
          </div>
        </form>
      </AdminModal>
    </div>
  );
};
