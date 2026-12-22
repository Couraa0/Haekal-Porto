import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Eye,
  FolderKanban,
  GraduationCap,
  Layers,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { fetchPortfolioBundle } from '../lib/portfolioApi';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  CertificationItem,
  PortfolioBundle,
  ProjectItem,
  SkillItem,
} from '../types/database';
import { useToast } from '../contexts/ToastContext';
import { LandingSkeleton } from '../components/landing/LandingSkeleton';
import { Navbar } from '../components/landing/Navbar';
import { TypingRoles } from '../components/landing/TypingRoles';
import { ProjectDetailModal } from '../components/landing/ProjectDetailModal';
import { CertificatePreviewModal } from '../components/landing/CertificatePreviewModal';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};

export const LandingPage: React.FC = () => {
  const [bundle, setBundle] = useState<PortfolioBundle | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [timelineTab, setTimelineTab] = useState<'all' | 'experience' | 'education'>('all');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [activeCert, setActiveCert] = useState<CertificationItem | null>(null);

  // Contact form state
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [messageText, setMessageText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  const { showToast } = useToast();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const data = await fetchPortfolioBundle();
        if (mounted) {
          setBundle(data);
          setFetchError(null);
        }
      } catch (err) {
        if (mounted) {
          const msg =
            err instanceof Error ? err.message : 'Gagal memuat data portofolio dari Supabase.';
          setFetchError(msg);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  // Dynamic SEO Title from site_profile
  useEffect(() => {
    if (bundle?.profile?.seo_title) {
      document.title = bundle.profile.seo_title;
    } else if (bundle?.profile?.full_name) {
      document.title = bundle.profile.full_name;
    }
  }, [bundle?.profile?.seo_title, bundle?.profile?.full_name]);

  // Group skills by category while keeping sort_order
  const groupedSkills = useMemo(() => {
    const groups: { category: string; items: SkillItem[] }[] = [];
    const map = new Map<string, SkillItem[]>();

    for (const skill of bundle?.skills ?? []) {
      const cat = skill.category.trim();
      if (!map.has(cat)) {
        const arr: SkillItem[] = [];
        map.set(cat, arr);
        groups.push({ category: cat, items: arr });
      }
      map.get(cat)!.push(skill);
    }
    return groups;
  }, [bundle?.skills]);

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of bundle?.categories ?? []) {
      map.set(cat.id, cat.name);
    }
    return map;
  }, [bundle?.categories]);

  const filteredProjects = useMemo(() => {
    const list = bundle?.projects ?? [];
    if (selectedCategory === 'all') return list;
    return list.filter((p) => p.category_id === selectedCategory);
  }, [bundle?.projects, selectedCategory]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !subject.trim() || !messageText.trim()) {
      showToast('error', 'Form belum lengkap', 'Mohon lengkapi seluruh kolom pesan.');
      return;
    }

    try {
      setSendingMsg(true);
      const { error } = await supabase.from('messages').insert({
        sender_name: senderName.trim(),
        sender_email: senderEmail.trim(),
        subject: subject.trim(),
        message: messageText.trim(),
      });

      if (error) throw error;

      setSenderName('');
      setSenderEmail('');
      setSubject('');
      setMessageText('');
      showToast(
        'success',
        'Pesan berhasil terkirim!',
        'Terima kasih telah menghubungi. Pesan Anda telah masuk ke kotak masuk.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengirim pesan.';
      showToast('error', 'Pengiriman Gagal', msg);
    } finally {
      setSendingMsg(false);
    }
  };

  if (loading) {
    return <LandingSkeleton />;
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen bg-[#F4FAF7] flex items-center justify-center p-6">
        <div className="max-w-xl w-full rounded-3xl border border-emerald-200 bg-white p-8 shadow-card space-y-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white">
            <Database className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Konfigurasi Database Supabase Belum Diatur
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Aplikasi ini menerapkan prinsip <strong>100% Dinamis dari Supabase</strong> (Zero
            Hardcoded Content). Untuk menampilkan portofolio dan menggunakan Dashboard Admin CMS:
          </p>
          <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 bg-[#F4FAF7] border border-emerald-100 rounded-2xl p-4">
            <li>
              Salin file <code className="font-mono text-emerald-800">.env.example</code> menjadi{' '}
              <code className="font-mono text-emerald-800">.env</code>
            </li>
            <li>
              Isi <code className="font-mono text-emerald-800">VITE_SUPABASE_URL</code> dan{' '}
              <code className="font-mono text-emerald-800">VITE_SUPABASE_ANON_KEY</code>
            </li>
            <li>
              Jalankan script <code className="font-mono text-emerald-800">supabase/schema.sql</code>{' '}
              di Supabase SQL Editor
            </li>
            <li>Restart server development Vite</li>
          </ol>
        </div>
      </div>
    );
  }

  if (fetchError || !bundle?.profile) {
    return (
      <div className="min-h-screen bg-[#F4FAF7] flex items-center justify-center p-6">
        <div className="max-w-xl w-full rounded-3xl border border-emerald-200 bg-white p-8 shadow-card space-y-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white">
            <Database className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {fetchError ? 'Gagal Memuat Data Supabase' : 'Data Profil Belum Diinisialisasi'}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {fetchError
              ? `Detail: ${fetchError}. Pastikan Anda sudah menjalankan file supabase/schema.sql di Supabase SQL Editor.`
              : 'Tabel site_profile masih kosong. Jalankan supabase/schema.sql di SQL Editor atau masuk ke Dashboard Admin untuk mengisi konten awal.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Muat Ulang Halaman
            </button>
            <Link
              to="/admin"
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700 transition-colors"
            >
              Buka Admin CMS
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { profile, categories, projects, experiences, educations, certifications } = bundle;
  const cleanWhatsapp = profile.whatsapp.replace(/[^0-9]/g, '');
  const isAnchorCv = !profile.cv_file_url || profile.cv_file_url.startsWith('#');
  const cvHref = profile.cv_file_url || '#contact';

  const initials = profile.full_name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <div className="min-h-screen bg-white text-slate-600 flex flex-col">
      <Navbar
        profile={profile}
        hasSkills={groupedSkills.length > 0}
        hasExperienceOrEdu={experiences.length > 0 || educations.length > 0}
        hasProjects={projects.length > 0}
        hasCertifications={certifications.length > 0}
      />

      <main className="flex-1">
        {/* ================================================================
            1. HERO SECTION (White + Subtle Finance Grid)
        ================================================================ */}
        <section
          id="hero"
          className="relative overflow-hidden bg-white bg-finance-grid pt-12 pb-20 lg:pt-20 lg:pb-28"
        >
          {/* Soft Radial Emerald Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 right-0 h-[420px] w-[420px] rounded-full bg-emerald-100/50 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 -left-24 h-[340px] w-[340px] rounded-full bg-emerald-50/80 blur-3xl"
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
              {/* Left Column */}
              <motion.div
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                className="lg:col-span-7 space-y-6"
              >
                {profile.availability_active && profile.availability_text && (
                  <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-200 bg-[#ECFDF5] px-4 py-1.5 shadow-sm">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-emerald-800">
                      {profile.availability_text}
                    </span>
                  </div>
                )}

                <div className="space-y-3">
                  <p className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
                    {profile.full_name}
                  </p>

                  {profile.typing_roles.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-lg sm:text-xl font-semibold text-slate-600 min-h-[2rem]">
                      <TypingRoles roles={profile.typing_roles} />
                    </div>
                  )}

                  <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 leading-[1.18]">
                    {profile.hero_headline}
                  </h1>
                </div>

                {profile.hero_description && (
                  <p className="max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
                    {profile.hero_description}
                  </p>
                )}

                {/* CTAs */}
                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  {profile.primary_cta_text && (
                    <a
                      href={profile.primary_cta_link || '#projects'}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition-all"
                    >
                      <span>{profile.primary_cta_text}</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  )}

                  {profile.secondary_cta_text && (
                    <a
                      href={profile.secondary_cta_link || '#contact'}
                      className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-[#F4FAF7] px-6 py-3.5 text-sm font-bold text-emerald-800 hover:bg-emerald-100/70 transition-all"
                    >
                      <span>{profile.secondary_cta_text}</span>
                    </a>
                  )}

                  {profile.cv_button_text && (
                    <a
                      href={cvHref}
                      target={isAnchorCv ? undefined : '_blank'}
                      rel={isAnchorCv ? undefined : 'noopener noreferrer'}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700 transition-all"
                    >
                      <Download className="h-4 w-4 text-emerald-600" />
                      <span>{profile.cv_button_text}</span>
                    </a>
                  )}
                </div>
              </motion.div>

              {/* Right Column — Profile Photo */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="lg:col-span-5"
              >
                <div className="relative mx-auto max-w-md">
                  <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-emerald-100 via-emerald-50 to-transparent -z-10" />
                  <div className="overflow-hidden rounded-3xl border-2 border-emerald-100 bg-[#F4FAF7] shadow-card">
                    {profile.profile_photo_url ? (
                      <img
                        src={profile.profile_photo_url}
                        alt={profile.full_name}
                        className="aspect-[4/4.5] w-full object-cover"
                      />
                    ) : (
                      <div className="aspect-[4/4.5] w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5] p-8 text-center">
                        <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-emerald-600 text-4xl font-extrabold text-white shadow-md">
                          {initials || 'FA'}
                        </div>
                        <p className="mt-4 text-lg font-bold text-slate-900">
                          {profile.full_name}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>

            {/* 4 Highlight Metric Cards */}
            {profile.metrics && profile.metrics.length > 0 && (
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={fadeUp}
                className="mt-14 lg:mt-16 grid grid-cols-2 gap-4 lg:grid-cols-4"
              >
                {profile.metrics.map((metric, idx) => (
                  <div
                    key={`${metric.label}-${idx}`}
                    className="group rounded-2xl border border-emerald-100 bg-[#F4FAF7]/90 p-5 sm:p-6 shadow-card hover:border-emerald-300 hover:bg-white hover:shadow-card-hover transition-all"
                  >
                    <p className="text-2xl sm:text-3xl font-extrabold text-emerald-700 tabular-nums tracking-tight">
                      {metric.value}
                    </p>
                    <p className="mt-1.5 text-xs sm:text-sm font-semibold text-slate-600">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        </section>

        {/* ================================================================
            2. ABOUT SECTION (Soft Mint #F4FAF7)
        ================================================================ */}
        <section id="about" className="scroll-mt-20 bg-[#F4FAF7] py-20 lg:py-24 border-y border-emerald-100/70">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeUp}
              className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start"
            >
              <div className="lg:col-span-5 space-y-4">
                {profile.about_badge && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
                    <Sparkles className="h-3.5 w-3.5" />
                    {profile.about_badge}
                  </span>
                )}
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 leading-tight">
                  {profile.about_title}
                </h2>
                {profile.about_description && (
                  <div className="whitespace-pre-line text-base text-slate-600 leading-relaxed pt-1">
                    {profile.about_description}
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {profile.about_highlights.map((item, idx) => (
                  <div
                    key={`${item.title}-${idx}`}
                    className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-card hover:border-emerald-300 hover:shadow-card-hover transition-all"
                  >
                    <div className="mb-3.5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-emerald-600">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* ================================================================
            3. SKILLS & SOFTWARE TOOLS (Pure White #FFFFFF)
        ================================================================ */}
        {groupedSkills.length > 0 && (
          <section id="skills" className="scroll-mt-20 bg-white py-20 lg:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                variants={fadeUp}
                className="mx-auto max-w-3xl text-center space-y-3"
              >
                {profile.skills_badge && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#ECFDF5] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
                    <Layers className="h-3.5 w-3.5" />
                    {profile.skills_badge}
                  </span>
                )}
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900">
                  {profile.skills_title}
                </h2>
                {profile.skills_subtitle && (
                  <p className="text-base text-slate-600 leading-relaxed">
                    {profile.skills_subtitle}
                  </p>
                )}
              </motion.div>

              <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
                {groupedSkills.map((group) => (
                  <motion.div
                    key={group.category}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    variants={fadeUp}
                    className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-card hover:border-emerald-200 transition-all"
                  >
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-emerald-600">
                        <BarChart3 className="h-5 w-5" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">{group.category}</h3>
                    </div>

                    <div className="mt-4 space-y-2.5">
                      {group.items.map((skill) => (
                        <div
                          key={skill.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#F4FAF7]/60 px-4 py-2.5 hover:border-emerald-200 hover:bg-[#ECFDF5]/60 transition-colors"
                        >
                          <span className="text-sm font-semibold text-slate-800">
                            {skill.name}
                          </span>
                          {skill.level_badge && (
                            <span className="shrink-0 rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                              {skill.level_badge}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================
            4. EXPERIENCE & EDUCATION TIMELINE (Soft Mint #F4FAF7)
        ================================================================ */}
        {(experiences.length > 0 || educations.length > 0) && (
          <section
            id="experience"
            className="scroll-mt-20 bg-[#F4FAF7] py-20 lg:py-24 border-y border-emerald-100/70"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="max-w-2xl space-y-3">
                  {profile.experience_badge && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
                      <Briefcase className="h-3.5 w-3.5" />
                      {profile.experience_badge}
                    </span>
                  )}
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900">
                    {profile.experience_title}
                  </h2>
                  {profile.experience_subtitle && (
                    <p className="text-base text-slate-600 leading-relaxed">
                      {profile.experience_subtitle}
                    </p>
                  )}
                </div>

                {/* Filter Tabs */}
                <div className="inline-flex rounded-xl border border-emerald-200 bg-white p-1 self-start">
                  <button
                    type="button"
                    onClick={() => setTimelineTab('all')}
                    className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                      timelineTab === 'all'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-emerald-700'
                    }`}
                  >
                    Semua
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimelineTab('experience')}
                    className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                      timelineTab === 'experience'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-emerald-700'
                    }`}
                  >
                    Pengalaman ({experiences.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimelineTab('education')}
                    className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                      timelineTab === 'education'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-emerald-700'
                    }`}
                  >
                    Pendidikan ({educations.length})
                  </button>
                </div>
              </div>

              <div
                className={`mt-12 grid grid-cols-1 gap-8 ${
                  timelineTab === 'all' && experiences.length > 0 && educations.length > 0
                    ? 'lg:grid-cols-2'
                    : 'max-w-4xl'
                }`}
              >
                {/* Work Experiences Column */}
                {(timelineTab === 'all' || timelineTab === 'experience') &&
                  experiences.length > 0 && (
                    <div className="space-y-5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                          <Briefcase className="h-4 w-4" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">
                          Pengalaman Kerja & Magang
                        </h3>
                      </div>

                      <div className="relative border-l-2 border-emerald-200 pl-6 space-y-6 ml-4">
                        {experiences.map((exp) => (
                          <motion.div
                            key={exp.id}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            variants={fadeUp}
                            className="relative rounded-2xl border border-emerald-100 bg-white p-6 shadow-card hover:border-emerald-300 transition-all"
                          >
                            <span className="absolute -left-[33px] top-7 h-4 w-4 rounded-full border-4 border-[#F4FAF7] bg-emerald-600" />

                            <div className="flex items-start gap-4">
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

                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-0.5 text-xs font-bold text-emerald-700">
                                    <Calendar className="h-3 w-3" />
                                    {exp.period}
                                  </span>
                                  {exp.employment_type && (
                                    <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                                      {exp.employment_type}
                                    </span>
                                  )}
                                </div>

                                <h4 className="mt-2 text-lg font-bold text-slate-900">
                                  {exp.role_title}
                                </h4>
                                <p className="text-sm font-semibold text-emerald-700">
                                  {exp.company_name}
                                  {exp.location ? ` • ${exp.location}` : ''}
                                </p>
                              </div>
                            </div>

                            {exp.description && (
                              <div className="mt-4 whitespace-pre-line text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3.5">
                                {exp.description}
                              </div>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Educations Column */}
                {(timelineTab === 'all' || timelineTab === 'education') &&
                  educations.length > 0 && (
                    <div className="space-y-5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
                          <GraduationCap className="h-4 w-4" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">Riwayat Pendidikan</h3>
                      </div>

                      <div className="relative border-l-2 border-emerald-200 pl-6 space-y-6 ml-4">
                        {educations.map((edu) => (
                          <motion.div
                            key={edu.id}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            variants={fadeUp}
                            className="relative rounded-2xl border border-emerald-100 bg-white p-6 shadow-card hover:border-emerald-300 transition-all"
                          >
                            <span className="absolute -left-[33px] top-7 h-4 w-4 rounded-full border-4 border-[#F4FAF7] bg-emerald-700" />

                            <div className="flex items-start gap-4">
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

                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-0.5 text-xs font-bold text-emerald-700">
                                    <Calendar className="h-3 w-3" />
                                    {edu.period}
                                  </span>
                                  {edu.gpa && (
                                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 tabular-nums">
                                      {edu.gpa}
                                    </span>
                                  )}
                                </div>

                                <h4 className="mt-2 text-lg font-bold text-slate-900">
                                  {edu.degree}
                                </h4>
                                <p className="text-sm font-semibold text-emerald-700">
                                  {edu.institution}
                                </p>
                              </div>
                            </div>

                            {edu.description && (
                              <div className="mt-4 whitespace-pre-line text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3.5">
                                {edu.description}
                              </div>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================
            5. PORTFOLIO / CASE STUDIES KEUANGAN (Pure White #FFFFFF)
        ================================================================ */}
        {projects.length > 0 && (
          <section id="projects" className="scroll-mt-20 bg-white py-20 lg:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-3xl text-center space-y-3">
                {profile.projects_badge && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#ECFDF5] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
                    <FolderKanban className="h-3.5 w-3.5" />
                    {profile.projects_badge}
                  </span>
                )}
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900">
                  {profile.projects_title}
                </h2>
                {profile.projects_subtitle && (
                  <p className="text-base text-slate-600 leading-relaxed">
                    {profile.projects_subtitle}
                  </p>
                )}
              </div>

              {/* Dynamic Category Filters */}
              {categories.length > 0 && (
                <div className="mt-9 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                      selectedCategory === 'all'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:bg-[#F4FAF7] hover:text-emerald-700'
                    }`}
                  >
                    Semua ({projects.length})
                  </button>
                  {categories.map((cat) => {
                    const count = projects.filter((p) => p.category_id === cat.id).length;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                          selectedCategory === cat.id
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:bg-[#F4FAF7] hover:text-emerald-700'
                        }`}
                      >
                        {cat.name} ({count})
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Case Studies Grid */}
              {filteredProjects.length === 0 ? (
                <div className="mt-12 rounded-2xl border border-dashed border-slate-200 bg-[#F4FAF7] py-12 text-center">
                  <p className="text-sm font-medium text-slate-600">
                    Belum ada studi kasus pada kategori ini.
                  </p>
                </div>
              ) : (
                <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2">
                  {filteredProjects.map((proj) => {
                    const catName = proj.category_id
                      ? categoryNameMap.get(proj.category_id)
                      : undefined;

                    return (
                      <motion.article
                        key={proj.id}
                        layout
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        onClick={() => setActiveProject(proj)}
                        className="group cursor-pointer flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card hover:border-emerald-300 hover:shadow-card-hover transition-all"
                      >
                        {/* Thumbnail */}
                        <div className="relative aspect-[16/9.5] w-full overflow-hidden bg-[#F4FAF7] border-b border-slate-100">
                          {proj.thumbnail_url ? (
                            <img
                              src={proj.thumbnail_url}
                              alt={proj.title}
                              className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5]">
                              <BarChart3 className="h-12 w-12 text-emerald-600/70" />
                            </div>
                          )}

                          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                            {catName ? (
                              <span className="rounded-full bg-white/95 backdrop-blur-sm border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800 shadow-sm">
                                {catName}
                              </span>
                            ) : (
                              <span />
                            )}
                            {proj.is_featured && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50/95 backdrop-blur-sm border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-700 shadow-sm">
                                <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                Featured
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex flex-1 flex-col p-6">
                          {proj.result_metric && (
                            <div className="mb-3 inline-flex items-center gap-1.5 self-start rounded-lg border border-emerald-200 bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-emerald-800 tabular-nums">
                              <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
                              {proj.result_metric}
                            </div>
                          )}

                          <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug">
                            {proj.title}
                          </h3>

                          <p className="mt-2.5 text-sm text-slate-600 line-clamp-3 leading-relaxed">
                            {proj.summary}
                          </p>

                          <div className="mt-auto pt-5 space-y-4">
                            {proj.tools && proj.tools.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {proj.tools.map((tool, index) => (
                                  <span
                                    key={`${tool}-${index}`}
                                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                                  >
                                    {tool}
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-bold text-emerald-700">
                              <span>Baca Detail Studi Kasus</span>
                              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                            </div>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ================================================================
            6. CERTIFICATIONS & LICENSES (Soft Mint #F4FAF7)
        ================================================================ */}
        {certifications.length > 0 && (
          <section
            id="certifications"
            className="scroll-mt-20 bg-[#F4FAF7] py-20 lg:py-24 border-y border-emerald-100/70"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-3xl text-center space-y-3">
                {profile.certifications_badge && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
                    <Award className="h-3.5 w-3.5" />
                    {profile.certifications_badge}
                  </span>
                )}
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900">
                  {profile.certifications_title}
                </h2>
                {profile.certifications_subtitle && (
                  <p className="text-base text-slate-600 leading-relaxed">
                    {profile.certifications_subtitle}
                  </p>
                )}
              </div>

              <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {certifications.map((cert) => (
                  <motion.div
                    key={cert.id}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    variants={fadeUp}
                    onClick={() => setActiveCert(cert)}
                    className="group cursor-pointer flex flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-card hover:border-emerald-300 hover:shadow-card-hover transition-all"
                  >
                    <div className="relative aspect-[16/11] w-full overflow-hidden bg-slate-50 border-b border-slate-100">
                      {cert.image_url ? (
                        <img
                          src={cert.image_url}
                          alt={cert.name}
                          className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5]">
                          <Award className="h-12 w-12 text-emerald-600" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/25 transition-colors flex items-center justify-center">
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-900 shadow-md">
                          <Eye className="h-3.5 w-3.5 text-emerald-600" />
                          Preview Sertifikat
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-emerald-700">
                        <span className="truncate">{cert.issuer}</span>
                        <span className="shrink-0 rounded-md bg-[#ECFDF5] px-2 py-0.5 font-bold tabular-nums">
                          {cert.issue_year}
                        </span>
                      </div>

                      <h3 className="mt-2 text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug">
                        {cert.name}
                      </h3>

                      {cert.credential_id && (
                        <div className="mt-auto pt-4">
                          <p className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] text-slate-600 max-w-full truncate">
                            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span className="truncate">{cert.credential_id}</span>
                          </p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================
            7. CONTACT SECTION (Pure White #FFFFFF)
        ================================================================ */}
        <section id="contact" className="scroll-mt-20 bg-white py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              {/* Contact Info & Shortcuts */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={fadeUp}
                className="lg:col-span-5 space-y-6"
              >
                {profile.contact_badge && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#ECFDF5] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
                    <Mail className="h-3.5 w-3.5" />
                    {profile.contact_badge}
                  </span>
                )}

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 leading-tight">
                  {profile.contact_title}
                </h2>

                {profile.contact_subtitle && (
                  <p className="text-base text-slate-600 leading-relaxed">
                    {profile.contact_subtitle}
                  </p>
                )}

                {/* Direct Contact Shortcuts */}
                <div className="space-y-3 pt-2">
                  {profile.email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-[#F4FAF7]/60 p-4 hover:border-emerald-300 hover:bg-[#ECFDF5] transition-all group"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                        <Mail className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Email Resmi
                        </p>
                        <p className="truncate text-sm font-bold text-slate-900 group-hover:text-emerald-700">
                          {profile.email}
                        </p>
                      </div>
                      <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-emerald-600" />
                    </a>
                  )}

                  {cleanWhatsapp && (
                    <a
                      href={`https://wa.me/${cleanWhatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-[#F4FAF7]/60 p-4 hover:border-emerald-300 hover:bg-[#ECFDF5] transition-all group"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                        <MessageCircle className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          WhatsApp Langsung
                        </p>
                        <p className="truncate text-sm font-bold text-slate-900 group-hover:text-emerald-700 tabular-nums">
                          +{cleanWhatsapp}
                        </p>
                      </div>
                      <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-emerald-600" />
                    </a>
                  )}

                  {profile.linkedin_url && (
                    <a
                      href={profile.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-[#F4FAF7]/60 p-4 hover:border-emerald-300 hover:bg-[#ECFDF5] transition-all group"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white">
                        <Linkedin className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          LinkedIn Profesional
                        </p>
                        <p className="truncate text-sm font-bold text-slate-900 group-hover:text-emerald-700">
                          {profile.linkedin_label || profile.linkedin_url}
                        </p>
                      </div>
                      <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-emerald-600" />
                    </a>
                  )}

                  {profile.location && (
                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-emerald-700">
                        <MapPin className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Domisili
                        </p>
                        <p className="text-sm font-bold text-slate-900">{profile.location}</p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Contact Message Form */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={fadeUp}
                className="lg:col-span-7"
              >
                <form
                  onSubmit={handleContactSubmit}
                  className="rounded-3xl border border-emerald-100 bg-[#F4FAF7] p-6 sm:p-8 lg:p-10 shadow-card space-y-5"
                >
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">Kirim Pesan Langsung</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Isi formulir di bawah ini untuk undangan rekrutmen, konsultasi, atau diskusi
                      profesional.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                      >
                        Nama Lengkap *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder="Nama Anda / Perusahaan"
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                      >
                        Alamat Email *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={senderEmail}
                        onChange={(e) => setSenderEmail(e.target.value)}
                        placeholder="nama@perusahaan.com"
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                    >
                      Subjek *
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Misal: Peluang Karier Financial Analyst / Diskusi Proyek Pajak"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                    >
                      Pesan *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Tuliskan detail pesan Anda..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-y"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={sendingMsg}
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition-all"
                  >
                    {sendingMsg ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Mengirim Pesan...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Kirim Pesan Sekarang</span>
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      {/* ================================================================
          FOOTER (Dynamic Brand, Tagline & Copyright)
      ================================================================ */}
      <footer className="border-t border-emerald-100 bg-[#F4FAF7]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-emerald-200/60">
            <div className="space-y-2 max-w-md">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <BarChart3 className="h-4 w-4" />
                </div>
                <span className="text-lg font-extrabold text-slate-900">
                  {profile.navbar_brand}
                </span>
              </div>
              {profile.footer_tagline && (
                <p className="text-sm text-slate-600 leading-relaxed">{profile.footer_tagline}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-slate-600">
              <a href="#hero" className="hover:text-emerald-700 transition-colors">
                Beranda
              </a>
              <a href="#about" className="hover:text-emerald-700 transition-colors">
                Profil
              </a>
              {projects.length > 0 && (
                <a href="#projects" className="hover:text-emerald-700 transition-colors">
                  Studi Kasus
                </a>
              )}
              <a href="#contact" className="hover:text-emerald-700 transition-colors">
                Kontak
              </a>
              <Link to="/bio" className="hover:text-emerald-700 transition-colors">
                Bio Link Hub
              </Link>
              <Link to="/admin" className="text-emerald-700 hover:text-emerald-800 transition-colors">
                Dashboard Admin
              </Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>{profile.footer_copyright}</p>
            <p className="font-medium text-slate-500">{profile.full_name}</p>
          </div>
        </div>
      </footer>

      {/* Case Study Detail Modal */}
      <ProjectDetailModal
        project={activeProject}
        categoryName={
          activeProject?.category_id ? categoryNameMap.get(activeProject.category_id) : undefined
        }
        onClose={() => setActiveProject(null)}
      />

      {/* Certification Lightbox Preview Modal */}
      <CertificatePreviewModal
        certification={activeCert}
        onClose={() => setActiveCert(null)}
      />
    </div>
  );
};
