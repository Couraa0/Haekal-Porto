import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, PanInfo, useMotionValue, useTransform } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowUp,
  ArrowUpRight,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  Database,
  ExternalLink,
  FileText,
  Globe,
  Link2,
  Linkedin,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  QrCode,
  RotateCw,
  Share2,
  UserPlus,
} from 'lucide-react';
import { createDefaultBioSettings, fetchBioHubBundle } from '../lib/portfolioApi';
import { downloadVCard } from '../lib/vcard';
import { resolvePortfolioHomeUrl } from '../lib/subdomain';
import { trackPageView } from '../lib/activityLogger';
import {
  BIO_SUBDOMAIN_URL,
  DEFAULT_OG_IMAGE_URL,
  SITE_URL,
  useSeo,
} from '../lib/seo';
import { BioHubBundle, BioLinkRow } from '../types/database';
import { useToast } from '../contexts/ToastContext';
import { TypingRoles } from '../components/landing/TypingRoles';
import { FinanceBrandMark } from '../components/landing/FinanceVisuals';
import { BioSkeleton } from '../components/bio/BioSkeleton';
import { BioQrModal } from '../components/bio/BioQrModal';
import { BioLinkCard } from '../components/bio/BioLinkCard';
import { FeaturedHighlightCarousel } from '../components/bio/FeaturedHighlightCarousel';

interface BioPageProps {
  isSubdomain?: boolean;
}

const STAT_DOT_COLORS = ['bg-emerald-500', 'bg-teal-500', 'bg-sky-500'];

export const BioPage: React.FC<BioPageProps> = ({ isSubdomain = false }) => {
  const { showToast } = useToast();
  const [bundle, setBundle] = useState<BioHubBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [mainSwipeReady, setMainSwipeReady] = useState(false);
  const mainSwipedRef = useRef(false);

  const mainX = useMotionValue(0);
  const mainRevealOpacity = useTransform(mainX, [-84, -36, 0, 36, 84], [1, 0.75, 0, 0.75, 1]);

  useEffect(() => {
    trackPageView(isSubdomain ? 'bio.mhaekal.my.id/' : '/bio', 'Bio Link Hub');
  }, [isSubdomain]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const data = await fetchBioHubBundle();
        if (mounted) {
          setBundle(data);
          setFetchError(null);
        }
      } catch (err) {
        if (mounted) {
          setFetchError(
            err instanceof Error ? err.message : 'Gagal memuat data Bio Link Hub.'
          );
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

  const profile = bundle?.profile ?? null;
  const settings = bundle?.settings ?? createDefaultBioSettings(profile);

  useSeo({
    title: settings?.seo_title || 'Haekal | Official Link Hub',
    description:
      profile?.hero_description ||
      'Kumpulan tautan resmi, kontak profesional, CV, dan studi kasus Muhammad Haekal Syamputra.',
    canonical: isSubdomain ? `${BIO_SUBDOMAIN_URL}/` : `${SITE_URL}/bio`,
    ogImage: DEFAULT_OG_IMAGE_URL,
    ogType: 'profile',
  });

  if (loading) {
    return <BioSkeleton />;
  }

  if (fetchError || !profile) {
    return (
      <div className="min-h-screen bg-bio-halftone flex items-center justify-center p-5">
        <div className="max-w-md w-full rounded-3xl border border-white/80 bg-white p-7 shadow-xl space-y-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white">
            <Database className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Data Bio Hub Belum Tersedia
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {fetchError ||
              'Pastikan file .env telah diisi dan script supabase/schema.sql terbaru sudah dijalankan di Supabase SQL Editor.'}
          </p>
          <div className="flex gap-2.5 pt-1">
            <Link
              to="/"
              className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Ke Halaman Utama
            </Link>
            <Link
              to="/admin"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-emerald-200"
            >
              Admin CMS
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const portfolioHomeUrl = resolvePortfolioHomeUrl(settings.main_card_url);
  const displayDomain = isSubdomain ? 'bio.mhaekal.my.id' : 'bio.mhaekal.my.id';
  const mainDisplayUrl =
    portfolioHomeUrl.startsWith('http://') || portfolioHomeUrl.startsWith('https://')
      ? portfolioHomeUrl.replace(/\/$/, '')
      : SITE_URL;

  const locationText = settings.location_override || profile.location;
  const cvHref =
    profile.cv_file_url && !profile.cv_file_url.startsWith('#')
      ? profile.cv_file_url
      : `${portfolioHomeUrl === '/' ? '' : portfolioHomeUrl.replace(/\/$/, '')}/#contact`;
  const isExternalCv = cvHref.startsWith('http://') || cvHref.startsWith('https://');
  const isMainCardExternal =
    portfolioHomeUrl.startsWith('http://') || portfolioHomeUrl.startsWith('https://');

  const initials = profile.full_name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  const topMetrics = (profile.metrics ?? []).slice(0, 3);

  const handleCopyBioLink = async () => {
    try {
      const shareUrl = window.location.href;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      showToast('success', 'Link Bio Disalin', shareUrl);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      showToast('error', 'Gagal menyalin link');
    }
  };

  const handleShareBio = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: settings.seo_title || `${profile.full_name} | Official Link Hub`,
          text: `Terhubung dengan ${profile.full_name} — Finance & Accounting`,
          url: shareUrl,
        });
        return;
      } catch {
        return;
      }
    }
    await handleCopyBioLink();
  };

  const handleSaveVCard = () => {
    downloadVCard(settings, profile);
    showToast(
      'success',
      'Kontak Disimpan (.vcf)',
      `File vCard ${profile.full_name} berhasil diunduh.`
    );
  };

  const resolveLinkUrl = (item: BioLinkRow): string => {
    if (item.use_profile_cv) return cvHref;
    if (isSubdomain && item.url.startsWith('/')) {
      const base = portfolioHomeUrl.replace(/\/$/, '');
      return `${base}${item.url}`;
    }
    return item.url;
  };

  const handleMainDrag = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setMainSwipeReady(Math.abs(info.offset.x) >= 72);
  };

  const handleMainDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setMainSwipeReady(false);
    if (Math.abs(info.offset.x) >= 72 || Math.abs(info.velocity.x) >= 420) {
      mainSwipedRef.current = true;
      if (isMainCardExternal) {
        window.open(portfolioHomeUrl, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = portfolioHomeUrl;
      }
      window.setTimeout(() => {
        mainSwipedRef.current = false;
      }, 280);
    }
  };

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProfileCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('a, button')) return;
    setIsFlipped((prev) => !prev);
  };

  // Order links so mail card spans full width at the bottom (matching Gmail in reference)
  const allLinks = bundle?.links ?? [];
  const regularLinks = allLinks.filter((l) => l.icon_key !== 'mail');
  const mailLinks = allLinks.filter((l) => l.icon_key === 'mail');
  const orderedLinks = [...regularLinks, ...mailLinks];

  const showBothIdActions = settings.show_vcard_button && settings.show_cv_button;
  const showAnyIdAction = settings.show_vcard_button || settings.show_cv_button;

  return (
    <div className="min-h-screen bg-bio-halftone text-slate-600 flex flex-col">
      {/* ====================================================================
          1. FLOATING PILL TOP NAVBAR
      ==================================================================== */}
      <header className="sticky top-0 z-30 px-3 sm:px-6 pt-3 pb-2">
        <div className="mx-auto flex h-14 max-w-[1140px] items-center justify-between gap-2 rounded-full border border-emerald-100 bg-white px-4 sm:px-5 shadow-[0_8px_30px_-10px_rgba(6,78,59,0.3)]">
          {/* Left: Brand + Subdomain Pill */}
          <div className="flex items-center gap-2.5 min-w-0">
            {isSubdomain || isMainCardExternal ? (
              <a
                href={portfolioHomeUrl}
                className="text-lg sm:text-xl font-extrabold tracking-tight text-emerald-600 hover:text-emerald-700 transition-colors shrink-0"
              >
                {profile.navbar_brand || 'Haekal'}.
              </a>
            ) : (
              <Link
                to="/"
                className="text-lg sm:text-xl font-extrabold tracking-tight text-emerald-600 hover:text-emerald-700 transition-colors shrink-0"
              >
                {profile.navbar_brand || 'Haekal'}.
              </Link>
            )}

            <span className="hidden xs:inline-flex truncate rounded-full border border-emerald-200/80 bg-emerald-50/90 px-2.5 py-0.5 font-mono text-[10.5px] sm:text-[11px] font-semibold text-emerald-800">
              {displayDomain}
            </span>
          </div>

          {/* Right: Quick Action Pills */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyBioLink}
              aria-label="Salin Link Bio"
              title="Salin Link Bio"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/90 bg-slate-50 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
            >
              {copiedLink ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>

            {settings.show_qr_button && (
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                aria-label="Tampilkan QR Code"
                title="QR Code"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/90 bg-slate-50 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
              >
                <QrCode className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={handleShareBio}
              aria-label="Bagikan Bio Hub"
              title="Bagikan Bio Hub"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald-600 px-3 sm:px-3.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>
        </div>
      </header>

      {/* ====================================================================
          2. MAIN CONTENT — 2-COLUMN DESKTOP / STACKED MOBILE
      ==================================================================== */}
      <main className="mx-auto w-full max-w-[1140px] flex-1 px-3 sm:px-6 pt-3 sm:pt-4 pb-8 space-y-5 sm:space-y-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-7 items-start">
          {/* ----------------------------------------------------------------
              LEFT COLUMN: INTERACTIVE FLIPPABLE ID CARD
          ---------------------------------------------------------------- */}
          <section
            aria-label="Kartu Identitas Profesional"
            className="lg:col-span-5 perspective-1200"
          >
            <motion.div
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative preserve-3d"
            >
              {/* ============ FRONT FACE ============ */}
              <div
                onClick={handleProfileCardClick}
                className={`backface-hidden cursor-pointer rounded-[32px] border border-emerald-100/90 bg-white p-5 sm:p-6 shadow-[0_20px_50px_-16px_rgba(6,78,59,0.34)] ${
                  isFlipped ? 'pointer-events-none' : ''
                }`}
              >
                {/* Lanyard Slot Notch */}
                <div className="mx-auto mb-4 h-2 w-14 rounded-full bg-emerald-100/90 border border-emerald-200/70" />

                {/* Status + Flip Toggle */}
                <div className="flex items-center justify-between gap-2">
                  {settings.status_active && settings.status_text ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="truncate max-w-[180px] sm:max-w-[200px]">
                        {settings.status_text}
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      <span>Available for Work</span>
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsFlipped((prev) => !prev)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                  >
                    <RotateCw className="h-3 w-3" />
                    <span>Tap / Flip</span>
                  </button>
                </div>

                {/* Identity Split: Portrait + NEVER-TRUNCATED Name + Role + Location */}
                <div className="mt-5 flex items-start gap-3.5 sm:gap-4">
                  {/* Portrait Photo Frame */}
                  <div className="relative h-[108px] w-[92px] sm:h-[124px] sm:w-[106px] shrink-0 overflow-hidden rounded-2xl border-2 border-emerald-400/90 bg-gradient-to-br from-emerald-50 to-teal-100 p-0.5 shadow-sm">
                    {profile.profile_photo_url ? (
                      <img
                        src={profile.profile_photo_url}
                        alt={profile.full_name}
                        className="h-full w-full rounded-[13px] object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center rounded-[13px] bg-emerald-600 text-2xl font-extrabold text-white">
                        {initials || 'MH'}
                      </div>
                    )}
                  </div>

                  {/* Right Info — Full Name WRAPS cleanly and NEVER truncates */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {settings.id_badge_code || 'ID · FIN-2026'}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Verified
                      </span>
                    </div>

                    <div className="flex items-start gap-1.5">
                      <h1 className="min-w-0 flex-1 whitespace-normal break-words text-[17px] sm:text-[19px] font-extrabold leading-[1.2] tracking-tight text-slate-900">
                        {profile.full_name}
                      </h1>
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 fill-emerald-50"
                        aria-label="Verified Profile"
                      />
                    </div>

                    {/* Typing Role Box */}
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Briefcase className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <div className="min-w-0 flex-1 rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-1 text-[11.5px] font-bold text-emerald-800">
                        {profile.typing_roles.length > 0 ? (
                          <TypingRoles roles={profile.typing_roles} />
                        ) : (
                          <span>Finance &amp; Accounting</span>
                        )}
                      </div>
                    </div>

                    {/* Location */}
                    {locationText && (
                      <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-slate-600">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span className="leading-snug">{locationText}</span>
                        <span className="ml-auto font-mono text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                          IDN
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* 3 Compact Stat Tiles */}
                {topMetrics.length > 0 && (
                  <div className="mt-5 grid grid-cols-3 gap-2.5">
                    {topMetrics.map((m, idx) => (
                      <div
                        key={`${m.label}-${idx}`}
                        className="rounded-2xl border border-emerald-100/90 bg-slate-50/80 px-2.5 py-2.5 text-center"
                      >
                        <div className="flex items-center justify-center gap-1">
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              STAT_DOT_COLORS[idx % STAT_DOT_COLORS.length]
                            }`}
                          />
                          <p className="text-[13.5px] sm:text-[15px] font-extrabold tracking-tight text-slate-900 leading-none">
                            {m.value.replace(/\s+(Tahun|Lisensi)$/i, '')}
                          </p>
                        </div>
                        <p className="mt-1.5 line-clamp-1 text-[9.5px] font-bold uppercase tracking-wider text-slate-500">
                          {m.label}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Primary Full-Width CTA */}
                <a
                  href={portfolioHomeUrl}
                  target={isMainCardExternal ? '_blank' : undefined}
                  rel={isMainCardExternal ? 'noopener noreferrer' : undefined}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-[0_8px_22px_-6px_rgba(5,150,105,0.55)] hover:brightness-105 transition-all"
                >
                  <span>Explore Portfolio</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                {/* Secondary Buttons: View Resume & Save Contact */}
                {showAnyIdAction && (
                  <div
                    className={`mt-2.5 grid gap-2.5 ${
                      showBothIdActions ? 'grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    {settings.show_cv_button && (
                      <a
                        href={cvHref}
                        target={isExternalCv ? '_blank' : undefined}
                        rel={isExternalCv ? 'noopener noreferrer' : undefined}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200/90 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                      >
                        <FileText className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>View Resume</span>
                      </a>
                    )}

                    {settings.show_vcard_button && (
                      <button
                        type="button"
                        onClick={handleSaveVCard}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200/90 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                      >
                        <UserPlus className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>Save Contact</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Bottom Tip Card inside ID Badge */}
                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-emerald-100 bg-[#F4FAF7] px-3.5 py-3">
                  <div className="shrink-0">
                    <FinanceBrandMark size="sm" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Portfolio
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {profile.navbar_brand || 'Haekal'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11.5px] font-semibold text-slate-700 leading-snug">
                      Explore case studies &amp; certs at mhaekal.my.id!
                    </p>
                  </div>
                </div>
              </div>

              {/* ============ BACK FACE (CONTACT & QUICK QR) ============ */}
              <div
                onClick={handleProfileCardClick}
                className={`absolute inset-0 backface-hidden rotate-y-180 cursor-pointer flex flex-col justify-between rounded-[32px] border border-white/85 bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#0F172A] p-6 text-white shadow-[0_20px_50px_-16px_rgba(6,78,59,0.45)] ${
                  !isFlipped ? 'pointer-events-none' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-emerald-300">
                      {settings.id_badge_code || 'ID · FIN-2026'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsFlipped(false)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-950/60 px-3 py-1 text-[11px] font-bold text-emerald-100 hover:bg-emerald-900 transition-colors"
                    >
                      <RotateCw className="h-3 w-3" />
                      <span>Kembali</span>
                    </button>
                  </div>

                  <h2 className="mt-5 text-lg font-extrabold leading-snug text-white whitespace-normal break-words">
                    {profile.full_name}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-emerald-200/90">
                    {settings.vcard_title || 'Finance & Accounting Specialist'}
                  </p>

                  <div className="mt-5 space-y-2.5 text-xs">
                    {profile.email && (
                      <div className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2.5">
                        <Mail className="h-4 w-4 shrink-0 text-emerald-300" />
                        <span className="truncate font-mono text-[11.5px]">{profile.email}</span>
                      </div>
                    )}
                    {profile.whatsapp && (
                      <div className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2.5">
                        <MessageCircle className="h-4 w-4 shrink-0 text-emerald-300" />
                        <span className="font-mono text-[11.5px]">+{profile.whatsapp}</span>
                      </div>
                    )}
                    {locationText && (
                      <div className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2.5">
                        <MapPin className="h-4 w-4 shrink-0 text-emerald-300" />
                        <span>{locationText}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setQrOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white px-3 py-2.5 text-xs font-extrabold text-emerald-900 hover:bg-emerald-50 transition-colors"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    <span>Show QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveVCard}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-emerald-300/40 bg-emerald-600/80 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-500 transition-colors"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>Save Contact</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </section>

          {/* ----------------------------------------------------------------
              RIGHT COLUMN: BIO LINKS (BROWSER CARD + 2-COL SWIPE CARDS)
          ---------------------------------------------------------------- */}
          <div className="lg:col-span-7 space-y-4">
            {/* Section Header Bar */}
            <div className="flex items-center gap-2.5 px-1">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/50 bg-white/20 text-white backdrop-blur-xs">
                <Link2 className="h-3.5 w-3.5" />
              </div>
              <h2 className="text-sm sm:text-[15px] font-extrabold tracking-tight text-white">
                {settings.links_section_title || 'Bio Links'}
              </h2>
              <div className="h-px flex-1 bg-white/30" />
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/40 bg-white/20 px-3 py-1 text-[10.5px] font-bold text-white backdrop-blur-xs">
                <ArrowLeftRight className="h-3 w-3" />
                <span>{settings.links_section_badge || 'Tap / Swipe to Open'}</span>
              </span>
            </div>

            {/* Browser-Mockup Main Website Card (Bidirectional Swipe!) */}
            <div className="relative overflow-hidden rounded-3xl">
              <motion.div
                style={{ opacity: mainRevealOpacity }}
                className={`pointer-events-none absolute inset-0 flex items-center justify-between rounded-3xl px-5 transition-colors ${
                  mainSwipeReady
                    ? 'bg-emerald-950 text-white'
                    : 'bg-emerald-900/90 text-emerald-50'
                }`}
              >
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
                  <ArrowUpRight className="h-4 w-4" />
                  <span>{mainSwipeReady ? 'Lepas untuk Buka' : 'Geser'}</span>
                </div>
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
                  <span>{mainSwipeReady ? 'Lepas untuk Buka' : 'Geser'}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </motion.div>

              <motion.a
                href={portfolioHomeUrl}
                target={isMainCardExternal ? '_blank' : undefined}
                rel={isMainCardExternal ? 'noopener noreferrer' : undefined}
                onClick={(e) => {
                  if (mainSwipedRef.current) e.preventDefault();
                }}
                drag="x"
                dragConstraints={{ left: -110, right: 110 }}
                dragElastic={{ left: 0.25, right: 0.25 }}
                dragSnapToOrigin
                onDrag={handleMainDrag}
                onDragEnd={handleMainDragEnd}
                whileTap={{ scale: 0.992 }}
                style={{ x: mainX, touchAction: 'pan-y' }}
                className="group relative block overflow-hidden rounded-3xl border border-emerald-100/90 bg-white shadow-[0_14px_38px_-12px_rgba(6,78,59,0.3)] select-none cursor-grab active:cursor-grabbing"
              >
                {/* Browser Chrome Bar */}
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/90 px-4 py-2.5">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </div>

                  <div className="flex items-center gap-1.5 min-w-0 rounded-full border border-slate-200/80 bg-white px-3 py-0.5 text-[10.5px] sm:text-[11px] font-mono text-slate-600">
                    <Lock className="h-2.5 w-2.5 shrink-0 text-emerald-600" />
                    <span className="truncate">{mainDisplayUrl}</span>
                  </div>

                  <span className="hidden xs:inline-flex shrink-0 items-center rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-2.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-white">
                    {settings.main_card_badge || 'MAIN WEBSITE'}
                  </span>
                </div>

                {/* Browser Body */}
                <div className="flex items-center gap-3.5 sm:gap-4 p-4 sm:p-5">
                  <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-600/30">
                    <Globe className="h-7 w-7 sm:h-8 sm:w-8" />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 group-hover:text-emerald-700 transition-colors">
                      {settings.main_card_title || 'Official Portfolio'}
                    </h3>
                    {settings.main_card_description && (
                      <p className="text-xs sm:text-[13px] font-medium text-slate-600 leading-snug line-clamp-2">
                        {settings.main_card_description}
                      </p>
                    )}
                  </div>

                  <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm group-hover:bg-emerald-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all">
                    <ArrowUpRight className="h-5 w-5" />
                  </div>
                </div>
              </motion.a>
            </div>

            {/* 2-Column App-Style Swipeable Bio Links Grid */}
            {orderedLinks.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {orderedLinks.map((linkItem, index) => {
                  const isMail = linkItem.icon_key === 'mail';
                  const isLastOddRegular =
                    !isMail &&
                    regularLinks.length % 2 === 1 &&
                    index === regularLinks.length - 1;
                  return (
                    <BioLinkCard
                      key={linkItem.id}
                      item={linkItem}
                      resolvedUrl={resolveLinkUrl(linkItem)}
                      fullWidth={isMail || isLastOddRegular}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ====================================================================
            3. FULL-WIDTH FEATURED HIGHLIGHTS CAROUSEL
        ==================================================================== */}
        {settings.show_featured_highlights && (
          <FeaturedHighlightCarousel
            title={settings.highlights_section_title || 'Featured Highlights'}
            badge={
              settings.highlights_section_badge ||
              'Swipe proyek & sertifikasi · Tap untuk detail'
            }
            projects={bundle?.projects ?? []}
            categories={bundle?.categories ?? []}
            certifications={bundle?.certifications ?? []}
            portfolioHomeUrl={portfolioHomeUrl}
          />
        )}

        {/* ====================================================================
            4. FLOATING PILL FOOTER BAR
        ==================================================================== */}
        <footer className="rounded-3xl sm:rounded-full border border-emerald-100 bg-white px-5 py-3.5 shadow-[0_8px_28px_-10px_rgba(6,78,59,0.3)]">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <FinanceBrandMark size="sm" />
              <span className="text-sm font-extrabold tracking-tight text-emerald-700">
                {profile.navbar_brand || 'Haekal'}.
              </span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                {displayDomain}
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                {profile.footer_copyright}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={portfolioHomeUrl}
                target={isMainCardExternal ? '_blank' : undefined}
                rel={isMainCardExternal ? 'noopener noreferrer' : undefined}
                aria-label="Website Utama"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
              >
                <Globe className="h-3.5 w-3.5" />
              </a>
              {profile.linkedin_url && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                >
                  <Linkedin className="h-3.5 w-3.5" />
                </a>
              )}
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  aria-label="Email"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                >
                  <Mail className="h-3.5 w-3.5" />
                </a>
              )}

              <button
                type="button"
                onClick={handleScrollTop}
                className="inline-flex h-8 items-center gap-1 rounded-full bg-emerald-600 px-3.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                <span>Top</span>
              </button>
            </div>
          </div>
        </footer>
      </main>

      {/* QR Code Modal */}
      <BioQrModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        profile={profile}
        portfolioUrl={portfolioHomeUrl}
      />
    </div>
  );
};
