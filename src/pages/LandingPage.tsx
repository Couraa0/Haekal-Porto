import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUp,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  Check,
  Copy,
  Database,
  Download,
  GraduationCap,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { fetchPortfolioBundle } from '../lib/portfolioApi';
import { supabase } from '../lib/supabase';
import { sendContactEmailNotification } from '../lib/emailjs';
import { logWebsiteEvent, trackPageView } from '../lib/activityLogger';
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE_URL,
  SITE_URL,
  useSeo,
} from '../lib/seo';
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
import {
  FinanceBrandMark,
  FormattedFinanceText,
  getHighlightFinanceMeta,
  getSkillCategoryFinanceMeta,
  getSkillLevelMeta,
  ProjectFinanceCoverSvg,
} from '../components/landing/FinanceVisuals';

const CONTAINER = 'mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12';

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

export const LandingPage: React.FC = () => {
  const [bundle, setBundle] = useState<PortfolioBundle | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [timelineTab, setTimelineTab] = useState<'all' | 'experience' | 'education'>('all');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [activeCert, setActiveCert] = useState<CertificationItem | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Contact form state
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [messageText, setMessageText] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  const { showToast } = useToast();

  useEffect(() => {
    trackPageView('/', 'Portofolio Utama');
  }, []);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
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
            err instanceof Error ? err.message : 'Gagal memuat data portofolio.';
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

  useSeo({
    title:
      bundle?.profile?.seo_title ||
      (bundle?.profile?.full_name
        ? `${bundle.profile.full_name} | Portofolio`
        : 'Haekal | Portofolio — Muhammad Haekal Syamputra'),
    description: bundle?.profile?.hero_description || DEFAULT_DESCRIPTION,
    canonical: `${SITE_URL}/`,
    ogImage: DEFAULT_OG_IMAGE_URL,
    ogType: 'profile',
  });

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

  const handleCopyEmail = async (emailAddr: string) => {
    try {
      await navigator.clipboard.writeText(emailAddr);
      setCopiedEmail(true);
      showToast('success', 'Email disalin', emailAddr);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      showToast('error', 'Gagal menyalin email');
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Honeypot anti-spam trap: silently block bots without inserting or sending email
    if (honeypot.trim().length > 0) {
      void logWebsiteEvent({
        eventType: 'security_alert',
        severity: 'warning',
        path: '/',
        pageTitle: 'Portofolio Utama',
        summary: 'Spam bot diblokir oleh honeypot pada form kontak',
      });
      setSenderName('');
      setSenderEmail('');
      setSenderPhone('');
      setSubject('');
      setMessageText('');
      setHoneypot('');
      showToast('success', 'Pesan terkirim!', 'Terima kasih sudah menghubungi.');
      return;
    }

    if (!senderName.trim() || !senderEmail.trim() || !subject.trim() || !messageText.trim()) {
      showToast('error', 'Form belum lengkap', 'Mohon lengkapi seluruh kolom pesan.');
      return;
    }

    if (messageText.trim().length < 5) {
      showToast('error', 'Pesan terlalu singkat', 'Mohon tulis minimal 5 karakter pesan.');
      return;
    }

    // Client-side rate limit (30 seconds cooldown between submissions)
    const COOLDOWN_KEY = 'haekal_contact_last_sent_v1';
    const COOLDOWN_MS = 30 * 1000;
    try {
      const lastSent = Number(window.localStorage.getItem(COOLDOWN_KEY) || '0');
      const remaining = COOLDOWN_MS - (Date.now() - lastSent);
      if (lastSent && remaining > 0) {
        showToast(
          'info',
          'Mohon tunggu sebentar',
          `Anda baru saja mengirim pesan. Coba lagi dalam ${Math.ceil(remaining / 1000)} detik.`
        );
        return;
      }
    } catch {
      // Ignore storage errors
    }

    try {
      setSendingMsg(true);
      const cleanName = senderName.trim();
      const cleanEmail = senderEmail.trim();
      const cleanPhone = senderPhone.trim();
      const cleanSubject = subject.trim();
      const cleanMessage = messageText.trim();

      const { error } = await supabase.from('messages').insert({
        sender_name: cleanName,
        sender_email: cleanEmail,
        sender_phone: cleanPhone,
        subject: cleanSubject,
        message: cleanMessage,
      });

      if (error) throw error;

      try {
        window.localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      } catch {
        // Ignore storage errors
      }

      // Send email notification via EmailJS (non-blocking if EmailJS isn't configured yet)
      void sendContactEmailNotification({
        senderName: cleanName,
        senderEmail: cleanEmail,
        senderPhone: cleanPhone,
        subject: cleanSubject,
        message: cleanMessage,
      });

      void logWebsiteEvent({
        eventType: 'contact_submit',
        severity: 'info',
        path: '/',
        pageTitle: 'Portofolio Utama',
        summary: `Pesan masuk dari ${cleanName} (${cleanSubject})`,
        metadata: { has_phone: Boolean(cleanPhone) },
      });

      setSenderName('');
      setSenderEmail('');
      setSenderPhone('');
      setSubject('');
      setMessageText('');
      showToast(
        'success',
        'Pesan terkirim!',
        'Terima kasih sudah menghubungi, pesanmu sudah masuk.'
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

  if (fetchError || !bundle?.profile) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[28px] border border-slate-200/80 bg-white p-8 shadow-sm space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Database className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            {fetchError ? 'Gagal Memuat Portofolio' : 'Profil Belum Tersedia'}
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            {fetchError || 'Silakan muat ulang halaman beberapa saat lagi.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center justify-center rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 transition-colors"
          >
            Muat Ulang
          </button>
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
    <div className="min-h-screen bg-white text-slate-600 flex flex-col overflow-x-clip selection:bg-emerald-100 selection:text-emerald-900">
      <Navbar
        profile={profile}
        hasSkills={groupedSkills.length > 0}
        hasExperienceOrEdu={experiences.length > 0 || educations.length > 0}
        hasProjects={projects.length > 0}
        hasCertifications={certifications.length > 0}
      />

      <main className="flex-1">
        {/* ================================================================
            1. HERO SECTION — Airy, Friendly, Minimalist Gen-Z Editorial
        ================================================================ */}
        <section id="hero" className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
          {/* Whisper-soft masked grid & ambient pastel orbs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-finance-grid opacity-55"
            style={{
              maskImage:
                'radial-gradient(ellipse 80% 70% at 50% 35%, black 20%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 80% 70% at 50% 35%, black 20%, transparent 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-12 right-[12%] h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-emerald-200/30 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 left-[8%] h-64 w-64 rounded-full bg-teal-100/45 blur-[100px]"
          />

          <div className={`relative ${CONTAINER}`}>
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-center">
              {/* Left Column — Editorial Copy */}
              <motion.div
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                className="lg:col-span-7 space-y-6 text-center lg:text-left order-2 lg:order-1"
              >
                {/* Minimalist Availability Pill */}
                {profile.availability_active && profile.availability_text && (
                  <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-200/70 bg-emerald-50/70 px-3.5 py-1.5 backdrop-blur-xs">
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                    </span>
                    <span className="truncate text-xs font-medium text-emerald-800">
                      {profile.availability_text}
                    </span>
                  </div>
                )}

                {/* Friendly Greeting, Name & Dynamic Role Pill */}
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                    <p className="text-sm sm:text-base font-semibold text-slate-500">
                      Hi 👋, I&apos;m{' '}
                      <span className="font-bold text-slate-900">{profile.full_name}</span>
                    </p>
                    {profile.typing_roles.length > 0 && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/90 px-3.5 py-1 text-xs sm:text-[13px] shadow-xs">
                        <Sparkles className="h-3 w-3 text-emerald-500 shrink-0" />
                        <TypingRoles roles={profile.typing_roles} />
                      </span>
                    )}
                  </div>

                  <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-[-0.025em] text-slate-900 leading-[1.18]">
                    {profile.hero_headline}
                  </h1>
                </div>

                {profile.hero_description && (
                  <p className="mx-auto lg:mx-0 max-w-xl text-sm sm:text-[15.5px] text-slate-500 leading-relaxed">
                    {profile.hero_description}
                  </p>
                )}

                {/* Pill CTAs */}
                <div className="flex flex-col xs:flex-row flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                  {profile.primary_cta_text && (
                    <a
                      href={profile.primary_cta_link || '#projects'}
                      className="w-full xs:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-600 hover:-translate-y-0.5 transition-all duration-300"
                    >
                      <span>{profile.primary_cta_text}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}

                  {profile.secondary_cta_text && (
                    <a
                      href={profile.secondary_cta_link || '#contact'}
                      className="w-full xs:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700 transition-all"
                    >
                      <span>{profile.secondary_cta_text}</span>
                    </a>
                  )}

                  {profile.cv_button_text && (
                    <a
                      href={cvHref}
                      target={isAnchorCv ? undefined : '_blank'}
                      rel={isAnchorCv ? undefined : 'noopener noreferrer'}
                      className="w-full xs:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-slate-200/80 bg-slate-50/80 px-5 py-3 text-sm font-semibold text-slate-600 hover:border-emerald-200 hover:bg-emerald-50/60 hover:text-emerald-700 transition-all"
                    >
                      <Download className="h-4 w-4 text-emerald-600" />
                      <span>{profile.cv_button_text}</span>
                    </a>
                  )}
                </div>
              </motion.div>

              {/* Right Column — Soft Minimalist Squircle Portrait */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-5 order-1 lg:order-2"
              >
                <div className="relative mx-auto max-w-[260px] sm:max-w-[310px] lg:max-w-[340px]">
                  {/* Soft Pastel Halo */}
                  <div
                    aria-hidden="true"
                    className="absolute -inset-3 rounded-[2.4rem] bg-gradient-to-tr from-emerald-100/70 via-teal-50/50 to-transparent -z-10 blur-sm"
                  />

                  <div className="group overflow-hidden rounded-[2rem] border border-slate-200/75 bg-white p-2.5 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.08)]">
                    <div className="relative overflow-hidden rounded-[1.5rem] bg-[#F4FAF7]">
                      {profile.profile_photo_url ? (
                        <img
                          src={profile.profile_photo_url}
                          alt={profile.full_name}
                          className="aspect-[4/4.4] w-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-500"
                        />
                      ) : (
                        <div className="aspect-[4/4.4] w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#ECFDF5] to-[#E6F7F0] p-8 text-center">
                          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-600 text-2xl font-extrabold text-white shadow-sm">
                            {initials || 'MH'}
                          </div>
                          <p className="mt-3 text-sm font-bold text-slate-800">
                            {profile.full_name}
                          </p>
                        </div>
                      )}

                      {/* Floating Minimal Glass Pill inside bottom of frame */}
                      <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 rounded-2xl border border-white/80 bg-white/88 px-3.5 py-2 shadow-sm backdrop-blur-md">
                        <div className="flex items-center gap-2 min-w-0">
                          <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                          <span className="truncate text-xs font-semibold text-slate-800">
                            Finance &amp; Accounting
                          </span>
                        </div>
                        {profile.location && (
                          <span className="hidden xs:inline-flex items-center gap-1 truncate text-[11px] font-medium text-slate-500">
                            <MapPin className="h-3 w-3 text-emerald-500 shrink-0" />
                            <span className="truncate max-w-[95px]">
                              {profile.location.split(',')[0]}
                            </span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Minimalist Unified Stats Bar */}
            {profile.metrics && profile.metrics.length > 0 && (
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={fadeUp}
                className="mt-14 sm:mt-16 rounded-[28px] border border-slate-200/70 bg-[#FAFAFA]/90 p-6 sm:p-8"
              >
                <div className="grid grid-cols-2 gap-y-6 gap-x-4 lg:grid-cols-4 lg:divide-x lg:divide-slate-200/70">
                  {profile.metrics.map((metric, idx) => (
                    <div
                      key={`${metric.label}-${idx}`}
                      className="text-center lg:px-5 first:lg:pl-0 last:lg:pr-0"
                    >
                      <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                        {metric.value}
                      </p>
                      <p className="mt-1 text-xs sm:text-[13px] font-medium text-slate-500">
                        {metric.label}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </section>

        {/* ================================================================
            2. ABOUT SECTION — Clean Minimalist Bento
        ================================================================ */}
        <section id="about" className="scroll-mt-24 py-16 sm:py-24">
          <div className={CONTAINER}>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              variants={fadeUp}
              className="space-y-10 sm:space-y-12"
            >
              {/* Clean Editorial Intro */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12 items-start">
                <div className="lg:col-span-5 space-y-3">
                  {profile.about_badge && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
                      {profile.about_badge}
                    </span>
                  )}
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-slate-900 leading-snug">
                    {profile.about_title}
                  </h2>
                </div>

                {profile.about_description && (
                  <div className="lg:col-span-7 whitespace-pre-line text-sm sm:text-[15.5px] text-slate-500 leading-relaxed">
                    {profile.about_description}
                  </div>
                )}
              </div>

              {/* Soft Bento Pillars */}
              {profile.about_highlights.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {profile.about_highlights.map((item, idx) => {
                    const { Icon } = getHighlightFinanceMeta(item.title, idx);
                    return (
                      <div
                        key={`${item.title}-${idx}`}
                        className="group rounded-[26px] border border-slate-200/65 bg-[#F8FAF9] p-6 hover:border-emerald-200/90 hover:bg-white hover:shadow-[0_14px_36px_-12px_rgba(5,150,105,0.1)] transition-all duration-300"
                      >
                        <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald-100 bg-white text-emerald-600 shadow-xs group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                          <Icon className="h-4 w-4" />
                        </div>
                        <h3 className="text-[15.5px] sm:text-base font-bold text-slate-900 leading-snug">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </div>
        </section>

        {/* ================================================================
            3. SKILLS & TOOLS — Minimalist Pill Tag Cloud Bento
        ================================================================ */}
        {groupedSkills.length > 0 && (
          <section id="skills" className="scroll-mt-24 py-16 sm:py-24 bg-[#FAFAFA]/70">
            <div className={CONTAINER}>
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                variants={fadeUp}
                className="max-w-2xl space-y-3"
              >
                {profile.skills_badge && (
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
                    {profile.skills_badge}
                  </span>
                )}
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-slate-900">
                  {profile.skills_title}
                </h2>
                {profile.skills_subtitle && (
                  <p className="text-sm sm:text-[15.5px] text-slate-500 leading-relaxed">
                    {profile.skills_subtitle}
                  </p>
                )}
              </motion.div>

              <div className="mt-10 grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
                {groupedSkills.map((group, groupIdx) => {
                  const { Icon } = getSkillCategoryFinanceMeta(group.category, groupIdx);
                  return (
                    <motion.div
                      key={group.category}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, amount: 0.12 }}
                      variants={fadeUp}
                      className="rounded-[26px] border border-slate-200/70 bg-white p-6 shadow-[0_4px_24px_rgba(15,23,42,0.025)] hover:border-emerald-200/80 transition-colors"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                          <Icon className="h-4 w-4" />
                        </div>
                        <h3 className="text-[15.5px] sm:text-base font-bold text-slate-900">
                          {group.category}
                        </h3>
                      </div>

                      {/* Stylish Wrapped Pill Chips */}
                      <div className="flex flex-wrap gap-2">
                        {group.items.map((skill) => {
                          const { dotClass } = getSkillLevelMeta(skill.level_badge);
                          return (
                            <span
                              key={skill.id}
                              title={skill.level_badge || undefined}
                              className="inline-flex items-center gap-2 rounded-full border border-slate-200/75 bg-slate-50/70 px-3.5 py-1.5 text-xs sm:text-[13px] font-medium text-slate-700 hover:border-emerald-200 hover:bg-emerald-50/50 hover:text-slate-900 transition-colors"
                            >
                              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`} />
                              <span>{skill.name}</span>
                            </span>
                          );
                        })}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================
            4. EXPERIENCE & EDUCATION — Clean Editorial Journey
        ================================================================ */}
        {(experiences.length > 0 || educations.length > 0) && (
          <section id="experience" className="scroll-mt-24 py-16 sm:py-24">
            <div className={CONTAINER}>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                <div className="max-w-xl space-y-3">
                  {profile.experience_badge && (
                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
                      {profile.experience_badge}
                    </span>
                  )}
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-slate-900">
                    {profile.experience_title}
                  </h2>
                  {profile.experience_subtitle && (
                    <p className="text-sm sm:text-[15.5px] text-slate-500 leading-relaxed">
                      {profile.experience_subtitle}
                    </p>
                  )}
                </div>

                {/* Minimalist Pill Switcher */}
                <div className="inline-flex self-start rounded-full bg-slate-100 p-1">
                  {(
                    [
                      { key: 'all', label: 'Semua' },
                      { key: 'experience', label: `Karier (${experiences.length})` },
                      { key: 'education', label: `Pendidikan (${educations.length})` },
                    ] as const
                  ).map((tab) => {
                    const active = timelineTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setTimelineTab(tab.key)}
                        className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          active ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="journeySwitchPill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-white shadow-xs"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className={`mt-10 grid grid-cols-1 gap-6 ${
                  timelineTab === 'all' && experiences.length > 0 && educations.length > 0
                    ? 'lg:grid-cols-2'
                    : 'max-w-3xl'
                }`}
              >
                {/* Work Experience List */}
                {(timelineTab === 'all' || timelineTab === 'experience') &&
                  experiences.length > 0 && (
                    <div className="space-y-4">
                      {timelineTab === 'all' && (
                        <div className="flex items-center gap-2 px-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                          <Briefcase className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Pengalaman Kerja</span>
                        </div>
                      )}

                      {experiences.map((exp) => (
                        <motion.div
                          key={exp.id}
                          initial="hidden"
                          whileInView="visible"
                          viewport={{ once: true, amount: 0.12 }}
                          variants={fadeUp}
                          className="rounded-[26px] border border-slate-200/70 bg-white p-5 sm:p-6 shadow-[0_4px_24px_rgba(15,23,42,0.025)] hover:border-emerald-200/80 transition-all"
                        >
                          <div className="flex items-start gap-3.5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-[#F8FAF9]">
                              {exp.logo_url ? (
                                <img
                                  src={exp.logo_url}
                                  alt={exp.company_name}
                                  className="h-full w-full object-contain p-1.5"
                                />
                              ) : (
                                <Building2 className="h-5 w-5 text-emerald-600" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-emerald-600">
                                  {exp.period}
                                </span>
                                {exp.employment_type && (
                                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                                    {exp.employment_type}
                                  </span>
                                )}
                              </div>

                              <h3 className="mt-1 text-base font-bold text-slate-900 leading-snug">
                                {exp.role_title}
                              </h3>
                              <p className="text-xs sm:text-[13px] font-medium text-slate-500">
                                {exp.company_name}
                                {exp.location ? ` · ${exp.location}` : ''}
                              </p>
                            </div>
                          </div>

                          {exp.description && (
                            <div className="mt-4 border-t border-slate-100 pt-3.5">
                              <FormattedFinanceText text={exp.description} compact />
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  )}

                {/* Education List */}
                {(timelineTab === 'all' || timelineTab === 'education') &&
                  educations.length > 0 && (
                    <div className="space-y-4">
                      {timelineTab === 'all' && (
                        <div className="flex items-center gap-2 px-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                          <GraduationCap className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Pendidikan</span>
                        </div>
                      )}

                      {educations.map((edu) => (
                        <motion.div
                          key={edu.id}
                          initial="hidden"
                          whileInView="visible"
                          viewport={{ once: true, amount: 0.12 }}
                          variants={fadeUp}
                          className="rounded-[26px] border border-slate-200/70 bg-white p-5 sm:p-6 shadow-[0_4px_24px_rgba(15,23,42,0.025)] hover:border-emerald-200/80 transition-all"
                        >
                          <div className="flex items-start gap-3.5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-[#F8FAF9]">
                              {edu.logo_url ? (
                                <img
                                  src={edu.logo_url}
                                  alt={edu.institution}
                                  className="h-full w-full object-contain p-1.5"
                                />
                              ) : (
                                <GraduationCap className="h-5 w-5 text-emerald-600" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-emerald-600">
                                  {edu.period}
                                </span>
                                {edu.gpa && (
                                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                    {edu.gpa}
                                  </span>
                                )}
                              </div>

                              <h3 className="mt-1 text-base font-bold text-slate-900 leading-snug">
                                {edu.degree}
                              </h3>
                              <p className="text-xs sm:text-[13px] font-medium text-slate-500">
                                {edu.institution}
                              </p>
                            </div>
                          </div>

                          {edu.description && (
                            <div className="mt-4 border-t border-slate-100 pt-3.5">
                              <FormattedFinanceText text={edu.description} compact />
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  )}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================
            5. PROJECTS / CASE STUDIES — Stylish Inset Showcase Cards
        ================================================================ */}
        {projects.length > 0 && (
          <section id="projects" className="scroll-mt-24 py-16 sm:py-24 bg-[#FAFAFA]/70">
            <div className={CONTAINER}>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                <div className="max-w-xl space-y-3">
                  {profile.projects_badge && (
                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
                      {profile.projects_badge}
                    </span>
                  )}
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-slate-900">
                    {profile.projects_title}
                  </h2>
                  {profile.projects_subtitle && (
                    <p className="text-sm sm:text-[15.5px] text-slate-500 leading-relaxed">
                      {profile.projects_subtitle}
                    </p>
                  )}
                </div>
              </div>

              {/* Clean Pill Filters */}
              {categories.length > 0 && (
                <div className="mt-7 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-[13px] font-semibold transition-all ${
                      selectedCategory === 'all'
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'border border-slate-200/80 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    Semua ({projects.length})
                  </button>
                  {categories.map((cat) => {
                    const count = projects.filter((p) => p.category_id === cat.id).length;
                    const isActive = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-[13px] font-semibold transition-all ${
                          isActive
                            ? 'bg-slate-900 text-white shadow-xs'
                            : 'border border-slate-200/80 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                        }`}
                      >
                        {cat.name} ({count})
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Showcase Grid */}
              {filteredProjects.length === 0 ? (
                <div className="mt-10 rounded-[28px] border border-dashed border-slate-200 bg-white py-12 text-center">
                  <p className="text-sm text-slate-500">
                    Belum ada studi kasus pada kategori ini.
                  </p>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
                  {filteredProjects.map((proj) => {
                    const catName = proj.category_id
                      ? categoryNameMap.get(proj.category_id)
                      : undefined;

                    return (
                      <motion.article
                        key={proj.id}
                        layout
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        onClick={() => setActiveProject(proj)}
                        className="group cursor-pointer flex flex-col rounded-[28px] border border-slate-200/75 bg-white p-3 shadow-[0_6px_28px_rgba(15,23,42,0.03)] hover:border-emerald-200 hover:shadow-[0_18px_40px_-14px_rgba(5,150,105,0.13)] hover:-translate-y-1 transition-all duration-300"
                      >
                        {/* Inset Cushioned Cover */}
                        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-[#F4FAF7]">
                          {proj.thumbnail_url ? (
                            <img
                              src={proj.thumbnail_url}
                              alt={proj.title}
                              className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                            />
                          ) : (
                            <ProjectFinanceCoverSvg categoryName={catName} title={proj.title} />
                          )}

                          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                            {catName ? (
                              <span className="rounded-full bg-white/92 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-slate-800 shadow-xs">
                                {catName}
                              </span>
                            ) : (
                              <span />
                            )}

                            {proj.is_featured && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-white/92 backdrop-blur-md px-2.5 py-1 text-[11px] font-semibold text-amber-700 shadow-xs">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                <span>Featured</span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Minimalist Body */}
                        <div className="flex flex-1 flex-col px-2.5 pt-4 pb-2">
                          {proj.result_metric && (
                            <div className="mb-2.5 inline-flex items-center gap-1.5 self-start rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                              <TrendingUp className="h-3.5 w-3.5" />
                              <span>{proj.result_metric}</span>
                            </div>
                          )}

                          <div className="flex items-start justify-between gap-3">
                            <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug">
                              {proj.title}
                            </h3>
                            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                              <ArrowUpRight className="h-4 w-4" />
                            </span>
                          </div>

                          <p className="mt-2 text-xs sm:text-[13.5px] text-slate-500 line-clamp-2 leading-relaxed">
                            {proj.summary}
                          </p>

                          {proj.tools && proj.tools.length > 0 && (
                            <div className="mt-auto pt-4 flex flex-wrap gap-1.5">
                              {proj.tools.slice(0, 4).map((tool, index) => (
                                <span
                                  key={`${tool}-${index}`}
                                  className="rounded-full bg-slate-100/80 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                >
                                  {tool}
                                </span>
                              ))}
                            </div>
                          )}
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
            6. CERTIFICATIONS — Clean Minimalist 2-Column Bento
        ================================================================ */}
        {certifications.length > 0 && (
          <section id="certifications" className="scroll-mt-24 py-16 sm:py-24">
            <div className={CONTAINER}>
              <div className="max-w-xl space-y-3">
                {profile.certifications_badge && (
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
                    {profile.certifications_badge}
                  </span>
                )}
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-slate-900">
                  {profile.certifications_title}
                </h2>
                {profile.certifications_subtitle && (
                  <p className="text-sm sm:text-[15.5px] text-slate-500 leading-relaxed">
                    {profile.certifications_subtitle}
                  </p>
                )}
              </div>

              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {certifications.map((cert) => (
                  <motion.div
                    key={cert.id}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.12 }}
                    variants={fadeUp}
                    onClick={() => setActiveCert(cert)}
                    className="group cursor-pointer flex items-center gap-4 rounded-[26px] border border-slate-200/75 bg-white p-3.5 shadow-[0_4px_24px_rgba(15,23,42,0.025)] hover:border-emerald-200 hover:shadow-[0_14px_34px_-12px_rgba(5,150,105,0.12)] transition-all duration-300"
                  >
                    {/* Compact Inset Certificate Preview */}
                    <div className="h-20 w-24 sm:h-22 sm:w-28 shrink-0 overflow-hidden rounded-2xl bg-[#F4FAF7] border border-slate-100 flex items-center justify-center">
                      {cert.image_url ? (
                        <img
                          src={cert.image_url}
                          alt={cert.name}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <Award className="h-7 w-7 text-emerald-600" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 pr-1">
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                        <span className="truncate text-emerald-600 font-semibold">
                          {cert.issuer}
                        </span>
                        <span>·</span>
                        <span className="shrink-0 tabular-nums">{cert.issue_year}</span>
                      </div>

                      <h3 className="mt-1 text-sm sm:text-[15px] font-bold text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug line-clamp-2">
                        {cert.name}
                      </h3>

                      {cert.credential_id && (
                        <p className="mt-1.5 truncate font-mono text-[11px] text-slate-400">
                          {cert.credential_id}
                        </p>
                      )}
                    </div>

                    <span className="hidden xs:flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================
            7. CONTACT SECTION — Soft, Light, Friendly Minimalist Card
        ================================================================ */}
        <section id="contact" className="scroll-mt-24 py-12 sm:py-20">
          <div className={CONTAINER}>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              variants={fadeUp}
              className="rounded-[32px] border border-slate-200/70 bg-[#F8FAF9] p-6 sm:p-10 lg:p-12"
            >
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
                {/* Left Column — Friendly Intro & Direct Pills */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="space-y-3">
                    {profile.contact_badge && (
                      <span className="inline-flex items-center rounded-full bg-white border border-slate-200/70 px-3.5 py-1 text-xs font-semibold text-emerald-700">
                        {profile.contact_badge}
                      </span>
                    )}
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-slate-900 leading-snug">
                      {profile.contact_title}
                    </h2>
                    {profile.contact_subtitle && (
                      <p className="text-sm sm:text-[15px] text-slate-500 leading-relaxed">
                        {profile.contact_subtitle}
                      </p>
                    )}
                  </div>

                  {/* Minimalist Direct Channels */}
                  <div className="space-y-2.5">
                    {profile.email && (
                      <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-xs">
                        <a
                          href={`mailto:${profile.email}`}
                          className="flex items-center gap-3 min-w-0 flex-1 group"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <Mail className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-slate-400">Email</p>
                            <p className="truncate text-xs sm:text-[13.5px] font-semibold text-slate-800 group-hover:text-emerald-700">
                              {profile.email}
                            </p>
                          </div>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyEmail(profile.email)}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                          title="Salin Email"
                          aria-label="Salin alamat email"
                        >
                          {copiedEmail ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    )}

                    {cleanWhatsapp && (
                      <a
                        href={`https://wa.me/${cleanWhatsapp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-xs hover:border-emerald-200 transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <MessageCircle className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-slate-400">WhatsApp</p>
                            <p className="truncate text-xs sm:text-[13.5px] font-semibold text-slate-800 group-hover:text-emerald-700 tabular-nums">
                              +{cleanWhatsapp}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-emerald-600" />
                      </a>
                    )}

                    {profile.linkedin_url && (
                      <a
                        href={profile.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-xs hover:border-emerald-200 transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                            <Linkedin className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-slate-400">LinkedIn</p>
                            <p className="truncate text-xs sm:text-[13.5px] font-semibold text-slate-800 group-hover:text-emerald-700">
                              {profile.linkedin_label || profile.linkedin_url}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-emerald-600" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Right Column — Clean Minimal White Form */}
                <div className="lg:col-span-7">
                  <form
                    onSubmit={handleContactSubmit}
                    className="rounded-[26px] border border-slate-200/70 bg-white p-5 sm:p-8 shadow-[0_8px_30px_rgba(15,23,42,0.03)] space-y-4"
                  >
                    {/* Honeypot anti-spam field — invisible to humans, traps bots */}
                    <div className="sr-only" aria-hidden="true">
                      <label htmlFor="contact-website">Website</label>
                      <input
                        id="contact-website"
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold text-slate-600 mb-1.5"
                        >
                          Nama
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={senderName}
                          onChange={(e) => setSenderName(e.target.value)}
                          placeholder="Nama lengkap / perusahaan"
                          className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-4 py-3 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15 transition-colors"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold text-slate-600 mb-1.5"
                        >
                          Email
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={senderEmail}
                          onChange={(e) => setSenderEmail(e.target.value)}
                          placeholder="nama@email.com"
                          className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-4 py-3 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15 transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="contact-phone"
                          className="block text-xs font-semibold text-slate-600 mb-1.5"
                        >
                          No. Telepon / WhatsApp{' '}
                          <span className="font-normal text-slate-400">(Opsional)</span>
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          value={senderPhone}
                          onChange={(e) => setSenderPhone(e.target.value)}
                          placeholder="081234567890"
                          className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-4 py-3 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15 transition-colors"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-subject"
                          className="block text-xs font-semibold text-slate-600 mb-1.5"
                        >
                          Subjek
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          required
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder="Topik diskusi atau peluang kerja"
                          className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-4 py-3 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15 transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold text-slate-600 mb-1.5"
                      >
                        Pesan
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        required
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder="Tulis pesanmu di sini..."
                        className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-4 py-3 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15 transition-colors resize-y"
                      />
                    </div>

                    <div className="pt-1 flex justify-end">
                      <button
                        type="submit"
                        disabled={sendingMsg}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-7 py-3 text-sm font-semibold text-white shadow-xs hover:bg-emerald-600 disabled:opacity-60 transition-colors"
                      >
                        {sendingMsg ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Mengirim...</span>
                          </>
                        ) : (
                          <>
                            <Send className="h-3.5 w-3.5" />
                            <span>Kirim Pesan</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* ================================================================
          MINIMALIST LIGHT FOOTER (Clean, No Admin Clutter)
      ================================================================ */}
      <footer className="border-t border-slate-100 bg-white">
        <div className={`${CONTAINER} py-10`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-7 border-b border-slate-100">
            <div className="space-y-1.5 max-w-sm">
              <div className="flex items-center gap-2">
                <FinanceBrandMark size="sm" className="h-7 w-7 rounded-full" />
                <span className="text-base font-extrabold tracking-tight text-slate-900">
                  {profile.navbar_brand}
                  <span className="text-emerald-600">.</span>
                </span>
              </div>
              {profile.footer_tagline && (
                <p className="text-xs text-slate-400 leading-relaxed">{profile.footer_tagline}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs sm:text-[13px] font-medium text-slate-500">
              <a href="#about" className="hover:text-slate-900 transition-colors">
                Tentang
              </a>
              {groupedSkills.length > 0 && (
                <a href="#skills" className="hover:text-slate-900 transition-colors">
                  Skills
                </a>
              )}
              {projects.length > 0 && (
                <a href="#projects" className="hover:text-slate-900 transition-colors">
                  Karya
                </a>
              )}
              <a href="#contact" className="hover:text-slate-900 transition-colors">
                Kontak
              </a>
              <Link
                to="/bio"
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-emerald-200 hover:text-emerald-700 transition-colors"
              >
                <span>Bio Hub</span>
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="pt-6 flex items-center justify-between gap-4 text-xs text-slate-400">
            <p>{profile.footer_copyright}</p>
            <a
              href="#hero"
              aria-label="Kembali ke atas"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-900 transition-colors"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </a>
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
