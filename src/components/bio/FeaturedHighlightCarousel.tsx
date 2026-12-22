import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wrench,
  X,
} from 'lucide-react';
import {
  CertificationItem,
  ProjectCategory,
  ProjectItem,
} from '../../types/database';

export interface BioHighlightSlide {
  id: string;
  kind: 'project' | 'certification';
  badge: string;
  title: string;
  subtitle: string;
  summary: string;
  tools: string[];
  metric?: string;
  imageUrl?: string;
  actionUrl?: string;
  actionLabel?: string;
  issuer?: string;
  issueYear?: string;
  credentialId?: string;
}

interface FeaturedHighlightCarouselProps {
  title: string;
  badge: string;
  projects: ProjectItem[];
  categories: ProjectCategory[];
  certifications: CertificationItem[];
  portfolioHomeUrl: string;
}

export const FeaturedHighlightCarousel: React.FC<FeaturedHighlightCarouselProps> = ({
  title,
  badge,
  projects,
  categories,
  certifications,
  portfolioHomeUrl,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeSlide, setActiveSlide] = useState<BioHighlightSlide | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const catMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const slides = useMemo<BioHighlightSlide[]>(() => {
    const featuredPool = projects.filter((p) => p.is_featured);
    const selectedProjects = (
      featuredPool.length > 0 ? featuredPool : projects
    ).slice(0, 4);

    const projectSlides: BioHighlightSlide[] = selectedProjects.map((proj) => {
      const catName = proj.category_id ? catMap.get(proj.category_id) : undefined;
      const baseHome = portfolioHomeUrl.endsWith('/')
        ? portfolioHomeUrl.slice(0, -1)
        : portfolioHomeUrl;
      const fallbackUrl = `${baseHome || ''}/#projects`;

      return {
        id: `proj-${proj.id}`,
        kind: 'project',
        badge: catName ? `FEATURED • ${catName.toUpperCase()}` : 'FEATURED PROJECT',
        title: proj.title,
        subtitle: proj.result_metric || 'Studi Kasus Keuangan & Akuntansi',
        summary: proj.summary,
        tools: Array.isArray(proj.tools) ? proj.tools : [],
        metric: proj.result_metric,
        imageUrl: proj.thumbnail_url,
        actionUrl: proj.attachment_url || fallbackUrl,
        actionLabel: proj.attachment_url
          ? proj.attachment_label || 'Buka Dokumen Studi Kasus'
          : 'Lihat di Portofolio Utama',
      };
    });

    const certSlides: BioHighlightSlide[] = certifications.slice(0, 4).map((cert) => ({
      id: `cert-${cert.id}`,
      kind: 'certification',
      badge: 'CERTIFICATION',
      title: cert.name,
      subtitle: `${cert.issuer} • ${cert.issue_year}`,
      summary: `Sertifikasi kompetensi resmi yang diterbitkan oleh ${cert.issuer} pada tahun ${cert.issue_year}.`,
      tools: [],
      imageUrl: cert.image_url,
      actionUrl: cert.credential_url || undefined,
      actionLabel: 'Verifikasi Kredensial',
      issuer: cert.issuer,
      issueYear: cert.issue_year,
      credentialId: cert.credential_id,
    }));

    const merged: BioHighlightSlide[] = [];
    const maxLen = Math.max(projectSlides.length, certSlides.length);
    for (let i = 0; i < maxLen; i++) {
      if (projectSlides[i]) merged.push(projectSlides[i]);
      if (certSlides[i]) merged.push(certSlides[i]);
    }
    return merged;
  }, [projects, certifications, catMap, portfolioHomeUrl]);

  useEffect(() => {
    if (!activeSlide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveSlide(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeSlide]);

  if (slides.length === 0) return null;

  const getStep = () => {
    const el = scrollRef.current;
    if (!el) return 320;
    const firstCard = el.firstElementChild as HTMLElement | null;
    return firstCard ? firstCard.offsetWidth + 14 : 320;
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const idx = Math.round(el.scrollLeft / getStep());
    setCurrentIndex(Math.max(0, Math.min(slides.length - 1, idx)));
  };

  const scrollByStep = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const nextIdx = (currentIndex + dir + slides.length) % slides.length;
    el.scrollTo({ left: nextIdx * getStep(), behavior: 'smooth' });
    setCurrentIndex(nextIdx);
  };

  return (
    <section className="rounded-3xl border border-white/80 bg-white/95 backdrop-blur-sm p-4 sm:p-6 shadow-[0_14px_38px_-14px_rgba(6,78,59,0.28)] space-y-4">
      {/* Header matching reference image */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[15px] sm:text-base font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>
            <p className="truncate text-[11.5px] sm:text-xs font-medium text-slate-500">
              {badge || 'Swipe proyek & sertifikasi · Tap untuk detail'}
            </p>
          </div>
        </div>

        {slides.length > 1 && (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              aria-label="Highlight sebelumnya"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              aria-label="Highlight berikutnya"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Swipeable Cards Row (1-up mobile, 2-up desktop) */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-1"
      >
        {slides.map((slide) => {
          const isProject = slide.kind === 'project';
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveSlide(slide)}
              className="group snap-start shrink-0 w-[88%] sm:w-[70%] md:w-[calc(50%-7px)] text-left rounded-2xl border border-slate-200/80 bg-slate-50/60 hover:bg-white p-3.5 hover:border-emerald-300 hover:shadow-md transition-all flex items-center gap-3.5"
            >
              {/* Thumbnail / Icon Square */}
              <div
                className={`h-[72px] w-[72px] sm:h-[82px] sm:w-[82px] shrink-0 overflow-hidden rounded-xl border ${
                  isProject
                    ? 'border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-teal-50'
                    : 'border-amber-200/80 bg-gradient-to-br from-amber-50 to-emerald-50'
                } flex items-center justify-center`}
              >
                {slide.imageUrl ? (
                  <img
                    src={slide.imageUrl}
                    alt={slide.title}
                    className="h-full w-full object-cover"
                  />
                ) : isProject ? (
                  <FolderKanban className="h-7 w-7 text-emerald-600" />
                ) : (
                  <Award className="h-7 w-7 text-amber-600" />
                )}
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1 space-y-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider ${
                    isProject
                      ? 'bg-emerald-100/80 text-emerald-800'
                      : 'bg-amber-100/80 text-amber-800'
                  }`}
                >
                  {isProject ? (
                    <FolderKanban className="h-2.5 w-2.5" />
                  ) : (
                    <Award className="h-2.5 w-2.5" />
                  )}
                  <span className="truncate max-w-[160px]">{slide.badge}</span>
                </span>

                <h3 className="text-[13.5px] sm:text-sm font-extrabold text-slate-900 line-clamp-1 group-hover:text-emerald-700 transition-colors">
                  {slide.title}
                </h3>

                <p className="truncate text-[11.5px] font-medium text-slate-500">
                  {slide.subtitle}
                </p>

                {slide.tools.length > 0 && (
                  <div className="flex items-center gap-1 overflow-hidden pt-0.5">
                    {slide.tools.slice(0, 3).map((tool, i) => (
                      <span
                        key={`${tool}-${i}`}
                        className="shrink-0 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Arrow */}
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 group-hover:border-emerald-300 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Pagination Dots */}
      {slides.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 pt-0.5">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => {
                const el = scrollRef.current;
                if (!el) return;
                el.scrollTo({ left: idx * getStep(), behavior: 'smooth' });
                setCurrentIndex(idx);
              }}
              className={`h-1.5 rounded-full transition-all ${
                idx === currentIndex
                  ? 'w-5 bg-emerald-600'
                  : 'w-1.5 bg-emerald-200 hover:bg-emerald-300'
              }`}
            />
          ))}
        </div>
      )}

      {/* Detail Modal for Case Study OR Certification */}
      <AnimatePresence>
        {activeSlide && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveSlide(null)}
              className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 16 }}
              transition={{ duration: 0.18 }}
              className="relative z-10 flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-emerald-200 bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-emerald-100 bg-[#F4FAF7] px-5 py-3.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-bold text-emerald-800">
                  {activeSlide.kind === 'project' ? (
                    <FolderKanban className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Award className="h-3.5 w-3.5 text-emerald-600" />
                  )}
                  {activeSlide.badge}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveSlide(null)}
                  className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-slate-800"
                  aria-label="Tutup detail highlight"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="overflow-y-auto p-5 space-y-4">
                {activeSlide.imageUrl && (
                  <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-[#F4FAF7]">
                    <img
                      src={activeSlide.imageUrl}
                      alt={activeSlide.title}
                      className="max-h-52 w-full object-cover"
                    />
                  </div>
                )}

                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                  {activeSlide.title}
                </h3>

                {activeSlide.kind === 'project' ? (
                  <>
                    {activeSlide.metric && (
                      <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3.5 py-2.5">
                        <TrendingUp className="h-4 w-4 shrink-0 text-emerald-700" />
                        <span className="text-xs sm:text-sm font-extrabold text-emerald-900">
                          {activeSlide.metric}
                        </span>
                      </div>
                    )}

                    <p className="text-sm text-slate-600 leading-relaxed">
                      {activeSlide.summary}
                    </p>

                    {activeSlide.tools.length > 0 && (
                      <div className="space-y-2 pt-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <Wrench className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Tools &amp; Software</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {activeSlide.tools.map((tool, i) => (
                            <span
                              key={`${tool}-${i}`}
                              className="rounded-lg border border-emerald-200 bg-[#F4FAF7] px-2.5 py-1 text-xs font-semibold text-emerald-800"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="space-y-3 rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-4">
                    <div className="flex items-start gap-3">
                      <Building2 className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Penerbit / Pemberi Sertifikat
                        </p>
                        <p className="text-sm font-bold text-slate-900">
                          {activeSlide.issuer}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Calendar className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Tahun / Tanggal Terbit
                        </p>
                        <p className="text-sm font-bold text-slate-900 tabular-nums">
                          {activeSlide.issueYear}
                        </p>
                      </div>
                    </div>

                    {activeSlide.credentialId && (
                      <div className="flex items-start gap-3">
                        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Credential ID
                          </p>
                          <p className="font-mono text-xs font-semibold text-emerald-800">
                            {activeSlide.credentialId}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2.5 border-t border-slate-100 bg-slate-50 px-5 py-3.5 pb-safe">
                {activeSlide.actionUrl ? (
                  <a
                    href={activeSlide.actionUrl}
                    target={activeSlide.actionUrl.startsWith('http') ? '_blank' : undefined}
                    rel={
                      activeSlide.actionUrl.startsWith('http')
                        ? 'noopener noreferrer'
                        : undefined
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
                  >
                    <span>{activeSlide.actionLabel || 'Buka Link'}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => setActiveSlide(null)}
                  className="ml-auto rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
