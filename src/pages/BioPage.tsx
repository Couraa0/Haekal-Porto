import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Download,
  Globe,
  Link2,
  MapPin,
  QrCode,
  Share2,
  UserPlus,
} from 'lucide-react';
import { createDefaultBioSettings, fetchBioHubBundle } from '../lib/portfolioApi';
import { isSupabaseConfigured } from '../lib/supabase';
import { downloadVCard } from '../lib/vcard';
import { resolvePortfolioHomeUrl } from '../lib/subdomain';
import { BioHubBundle, BioLinkRow } from '../types/database';
import { useToast } from '../contexts/ToastContext';
import { TypingRoles } from '../components/landing/TypingRoles';
import { BioSkeleton } from '../components/bio/BioSkeleton';
import { BioQrModal } from '../components/bio/BioQrModal';
import { BioLinkCard } from '../components/bio/BioLinkCard';
import { FeaturedHighlightCarousel } from '../components/bio/FeaturedHighlightCarousel';

interface BioPageProps {
  isSubdomain?: boolean;
}

export const BioPage: React.FC<BioPageProps> = ({ isSubdomain = false }) => {
  const { showToast } = useToast();
  const [bundle, setBundle] = useState<BioHubBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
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

  useEffect(() => {
    if (settings?.seo_title) {
      document.title = settings.seo_title;
    }
  }, [settings?.seo_title]);

  if (loading) {
    return <BioSkeleton />;
  }

  if (!isSupabaseConfigured || fetchError || !profile) {
    return (
      <div className="min-h-screen bg-bio-halftone flex items-center justify-center p-5">
        <div className="max-w-md w-full rounded-3xl border border-emerald-200 bg-white p-7 shadow-card space-y-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white">
            <Database className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">
            {!isSupabaseConfigured
              ? 'Konfigurasi Supabase Belum Diatur'
              : 'Data Bio Hub Belum Tersedia'}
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
  const locationText = settings.location_override || profile.location;
  const cvHref =
    profile.cv_file_url && !profile.cv_file_url.startsWith('#')
      ? profile.cv_file_url
      : `${portfolioHomeUrl === '/' ? '' : portfolioHomeUrl.replace(/\/$/, '')}/#contact`;
  const isExternalCv = cvHref.startsWith('http://') || cvHref.startsWith('https://');

  const initials = profile.full_name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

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

  const showBothIdActions = settings.show_vcard_button && settings.show_cv_button;
  const showAnyIdAction = settings.show_vcard_button || settings.show_cv_button;

  const isMainCardExternal =
    portfolioHomeUrl.startsWith('http://') || portfolioHomeUrl.startsWith('https://');

  return (
    <div className="min-h-screen bg-bio-halftone text-slate-600 flex flex-col">
      {/* ====================================================================
          1. STICKY COMPACT BIO NAVBAR
      ==================================================================== */}
      <header className="sticky top-0 z-30 px-3.5 pt-2.5 pb-1.5">
        <div className="mx-auto flex h-12 max-w-[540px] lg:max-w-[980px] items-center justify-between gap-2 rounded-full border border-emerald-200/90 bg-white/92 px-3.5 shadow-sm backdrop-blur-md">
          {/* Left: Back to Portfolio + Official Link Hub Badge */}
          <div className="flex items-center gap-2 min-w-0">
            {isSubdomain || isMainCardExternal ? (
              <a
                href={portfolioHomeUrl}
                className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-bold text-slate-800 hover:bg-[#ECFDF5] hover:text-emerald-700 transition-colors shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-emerald-600" />
                <span>Portofolio</span>
              </a>
            ) : (
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-bold text-slate-800 hover:bg-[#ECFDF5] hover:text-emerald-700 transition-colors shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-emerald-600" />
                <span className="hidden xs:inline">Kembali ke</span>
                <span>Portofolio</span>
              </Link>
            )}

            {settings.hub_badge_text && (
              <span className="truncate rounded-full border border-emerald-200 bg-[#ECFDF5] px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-800">
                {settings.hub_badge_text}
              </span>
            )}
          </div>

          {/* Right: Copy Link (hidden on mobile), Share, QR Modal */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyBioLink}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-emerald-200 hover:bg-[#ECFDF5] hover:text-emerald-800 transition-colors"
              title="Salin Link Bio"
            >
              {copiedLink ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedLink ? 'Tersalin' : 'Salin Link'}</span>
            </button>

            <button
              type="button"
              onClick={handleShareBio}
              aria-label="Bagikan Bio Hub"
              title="Bagikan Bio Hub"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-200 hover:bg-[#ECFDF5] hover:text-emerald-700 transition-colors"
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>

            {settings.show_qr_button && (
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                aria-label="Tampilkan QR Code"
                title="QR Code"
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-emerald-600 px-3 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors"
              >
                <QrCode className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">QR</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ====================================================================
          MAIN BIO CONTENT (Fits Navbar -> ID Card -> Main Website on Mobile Screen 1)
      ==================================================================== */}
      <main className="mx-auto w-full max-w-[540px] lg:max-w-[980px] flex-1 px-3.5 pt-2 pb-10">
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12 lg:gap-6 items-start">
          {/* ================================================================
              2. PROFILE ID CARD (Fixed Proportional Corporate Badge)
          ================================================================ */}
          <section
            aria-label="Kartu Identitas Profesional"
            className="lg:col-span-5 lg:sticky lg:top-20 rounded-3xl border border-emerald-200/90 bg-white p-4 sm:p-5 shadow-card"
          >
            {/* Lanyard Slot + Top ID Metadata */}
            <div className="mx-auto mb-2.5 h-1.5 w-12 rounded-full border border-emerald-200/80 bg-[#ECFDF5]" />

            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                {settings.id_badge_code || 'ID · FIN-2026'}
              </span>

              {settings.status_active && settings.status_text && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#ECFDF5] px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-800 truncate max-w-[220px]">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                  <span className="truncate">{settings.status_text}</span>
                </span>
              )}
            </div>

            {/* Fixed Identity Split: Portrait + 1-Line Name + Accent Line + Left-Aligned Role & Location */}
            <div className="mt-3 flex items-center gap-3.5">
              {/* Portrait Frame */}
              <div className="h-[94px] w-[78px] sm:h-[106px] sm:w-[88px] shrink-0 overflow-hidden rounded-2xl border-2 border-emerald-500/80 bg-[#ECFDF5] p-0.5 shadow-xs">
                {profile.profile_photo_url ? (
                  <img
                    src={profile.profile_photo_url}
                    alt={profile.full_name}
                    className="h-full w-full rounded-[12px] object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-[12px] bg-emerald-600 text-xl font-extrabold text-white">
                    {initials || 'MH'}
                  </div>
                )}
              </div>

              {/* Right Credentials — Flush Left, Full Width, Zero Empty Gap */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h1 className="truncate text-[15.5px] sm:text-[17px] font-extrabold tracking-tight text-slate-900">
                    {profile.full_name}
                  </h1>
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-emerald-600 fill-emerald-50"
                    aria-label="Verified Profile"
                  />
                </div>

                {/* ID Accent Line */}
                <div className="my-2 h-[2px] w-full rounded-full bg-gradient-to-r from-emerald-500 via-emerald-200 to-emerald-50" />

                {/* Role Row (Aligned Left, Fills Cleanly) */}
                <div className="flex items-center gap-1.5 min-w-0">
                  <Briefcase className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <div className="min-w-0 flex-1 truncate rounded-lg border border-emerald-200/80 bg-[#F4FAF7] px-2 py-0.5 text-[11.5px] sm:text-xs font-semibold text-emerald-800">
                    {profile.typing_roles.length > 0 ? (
                      <TypingRoles roles={profile.typing_roles} />
                    ) : (
                      <span>Finance & Accounting</span>
                    )}
                  </div>
                </div>

                {/* Location Row (Aligned Flush Left Under Role) */}
                {locationText && (
                  <div className="mt-1.5 flex items-center gap-1.5 min-w-0 text-[11.5px] sm:text-xs font-medium text-slate-600">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span className="truncate">{locationText}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Action Buttons: Save Contact (.vcf) & Download CV PDF */}
            {showAnyIdAction && (
              <div
                className={`mt-3.5 grid gap-2 ${
                  showBothIdActions ? 'grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {settings.show_vcard_button && (
                  <button
                    type="button"
                    onClick={handleSaveVCard}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors whitespace-nowrap"
                  >
                    <UserPlus className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span>Save Contact</span>
                  </button>
                )}

                {settings.show_cv_button && (
                  <a
                    href={cvHref}
                    target={isExternalCv ? '_blank' : undefined}
                    rel={isExternalCv ? 'noopener noreferrer' : undefined}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" />
                    <span>Download CV</span>
                  </a>
                )}
              </div>
            )}
          </section>

          {/* ================================================================
              RIGHT COLUMN: MAIN WEBSITE + OFFICIAL LINKS + FEATURED CAROUSEL
          ================================================================ */}
          <div className="lg:col-span-7 space-y-3.5">
            {/* 3. MAIN WEBSITE BANNER CARD (Featured Emerald CTA) */}
            <a
              href={portfolioHomeUrl}
              target={isMainCardExternal ? '_blank' : undefined}
              rel={isMainCardExternal ? 'noopener noreferrer' : undefined}
              className="group relative flex items-center justify-between gap-3.5 overflow-hidden rounded-2xl border border-emerald-700/20 bg-gradient-to-br from-[#059669] to-[#047857] p-4 sm:p-5 text-white shadow-md hover:brightness-[1.03] transition-all"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  <Globe className="h-3 w-3" />
                  {settings.main_card_badge || 'MAIN WEBSITE'}
                </span>

                <h2 className="truncate text-base sm:text-lg font-extrabold tracking-tight text-white">
                  {settings.main_card_title || 'Portofolio Finance & Accounting'}
                </h2>

                {settings.main_card_description && (
                  <p className="block w-full truncate whitespace-nowrap text-xs sm:text-[13px] font-medium text-emerald-50/95">
                    {settings.main_card_description}
                  </p>
                )}
              </div>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-xs group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
                <ArrowUpRight className="h-5 w-5" />
              </div>
            </a>

            {/* 4. OFFICIAL BIO LINKS SECTION (Tap / Swipe to Open) */}
            {(bundle?.links.length ?? 0) > 0 && (
              <section className="space-y-2.5 pt-0.5">
                <div className="flex items-center gap-2 px-0.5">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-[#ECFDF5] text-emerald-700">
                    <Link2 className="h-3.5 w-3.5" />
                  </div>
                  <h2 className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-slate-800">
                    {settings.links_section_title || 'Official Links'}
                  </h2>
                  <div className="h-px flex-1 bg-gradient-to-r from-emerald-200 to-transparent" />
                  <span className="rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    {settings.links_section_badge || 'Tap / Swipe to Open'}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {bundle!.links.map((linkItem) => (
                    <BioLinkCard
                      key={linkItem.id}
                      item={linkItem}
                      resolvedUrl={resolveLinkUrl(linkItem)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* 5. FEATURED HIGHLIGHTS CAROUSEL (Case Studies & Certifications) */}
            {settings.show_featured_highlights && (
              <FeaturedHighlightCarousel
                title={settings.highlights_section_title || 'Featured Highlights'}
                badge={settings.highlights_section_badge || 'Swipe / Arrow'}
                projects={bundle?.projects ?? []}
                categories={bundle?.categories ?? []}
                certifications={bundle?.certifications ?? []}
                portfolioHomeUrl={portfolioHomeUrl}
              />
            )}
          </div>
        </div>
      </main>

      {/* Compact Footer */}
      <footer className="py-4 text-center text-[11px] font-medium text-slate-500">
        <p>{profile.footer_copyright}</p>
      </footer>

      {/* 6. QR CODE MODAL */}
      <BioQrModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        profile={profile}
        portfolioUrl={portfolioHomeUrl}
      />
    </div>
  );
};
