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
        badge: catName ? `Case Study • ${catName}` : 'Case Study',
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
      badge: 'Sertifikasi & Lisensi',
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

    // Interleave Case Studies & Certifications neatly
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

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 12 : 280;
    const idx = Math.round(el.scrollLeft / step);
    setCurrentIndex(Math.max(0, Math.min(slides.length - 1, idx)));
  };

  const scrollByStep = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 12 : 280;
    const nextIdx = (currentIndex + dir + slides.length) % slides.length;
    el.scrollTo({ left: nextIdx * step, behavior: 'smooth' });
    setCurrentIndex(nextIdx);
  };

  return (
    <section className="space-y-2.5 pt-1">
      {/* Header with Left / Right Arrows */}
      <div className="flex items-center gap-2 px-0.5">
        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-[#ECFDF5] text-emerald-700">
          <Sparkles className="h-3.5 w-3.5" />
        </div>
        <h2 className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-slate-800">
          {title}
        </h2>
        <div className="h-px flex-1 bg-gradient-to-r from-emerald-200 to-transparent" />

        {badge && (
          <span className="hidden sm:inline-flex rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
            {badge}
          </span>
        )}

        {slides.length > 1 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              aria-label="Highlight sebelumnya"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-200 bg-white text-slate-700 hover:bg-[#ECFDF5] hover:text-emerald-700 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              aria-label="Highlight berikutnya"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-200 bg-white text-slate-700 hover:bg-[#ECFDF5] hover:text-emerald-700 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Swipeable Strip */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-1"
      >
        {slides.map((slide) => {
          const isProject = slide.kind === 'project';
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveSlide(slide)}
              className="group snap-start shrink-0 w-[84%] sm:w-[290px] text-left rounded-2xl border border-emerald-100 bg-white p-4 shadow-card hover:border-emerald-300 transition-all flex flex-col justify-between gap-3"
            >
              <div className="space-y-2 w-full">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                      isProject
                        ? 'bg-[#ECFDF5] text-emerald-800 border border-emerald-200'
                        : 'bg-teal-50 text-teal-800 border border-teal-200'
                    }`}
                  >
                    {isProject ? (
                      <FolderKanban className="h-3 w-3" />
                    ) : (
                      <Award className="h-3 w-3" />
                    )}
                    <span className="truncate max-w-[175px]">{slide.badge}</span>
                  </span>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F4FAF7] text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>

                <h3 className="text-sm font-extrabold text-slate-900 line-clamp-2 leading-snug group-hover:text-emerald-700 transition-colors">
                  {slide.title}
                </h3>
              </div>

              <p className="truncate text-xs font-semibold text-emerald-700 w-full border-t border-slate-100 pt-2">
                {slide.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Pagination Dots */}
      {slides.length > 1 && (
        <div className="flex items-center justify-center gap-1.5">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => {
                const el = scrollRef.current;
                if (!el) return;
                const firstCard = el.firstElementChild as HTMLElement | null;
                const step = firstCard ? firstCard.offsetWidth + 12 : 280;
                el.scrollTo({ left: idx * step, behavior: 'smooth' });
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

      {/* Detail Modal for Case Study OR Certification/Award */}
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
              {/* Modal Header */}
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

              {/* Modal Body */}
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
                          <span>Tools & Software</span>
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
                  /* Certification / Award Details */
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

              {/* Modal Footer */}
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
