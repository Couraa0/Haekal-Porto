import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  FileText,
  Lock,
  Star,
  TrendingUp,
  X,
} from 'lucide-react';
import { ProjectItem } from '../../types/database';
import {
  FormattedFinanceText,
  getProjectCategoryFinanceIcon,
  ProjectFinanceCoverSvg,
} from './FinanceVisuals';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  categoryName?: string;
  onClose: () => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  categoryName,
  onClose,
}) => {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  const CatIcon = getProjectCategoryFinanceIcon(categoryName);

  return (
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[92dvh] sm:max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] border border-slate-200/80 bg-white shadow-[0_24px_60px_-15px_rgba(15,23,42,0.18)]"
          >
            {/* Mobile Drag Handle */}
            <div className="sm:hidden flex justify-center bg-white pt-2.5">
              <span className="h-1.5 w-11 rounded-full bg-slate-200" />
            </div>

            {/* Minimalist Header Bar */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-5 sm:px-7 py-3.5 sm:py-4">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                {categoryName && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    <CatIcon className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{categoryName}</span>
                  </span>
                )}
                {project.is_featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    <span>Featured</span>
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                aria-label="Tutup modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto px-5 sm:px-7 py-5 sm:py-6 space-y-5">
              <div className="overflow-hidden rounded-[20px] border border-slate-100 bg-[#F4FAF7]">
                {project.thumbnail_url ? (
                  <img
                    src={project.thumbnail_url}
                    alt={project.title}
                    className="max-h-60 sm:max-h-68 w-full object-cover"
                  />
                ) : (
                  <div className="h-44 sm:h-52">
                    <ProjectFinanceCoverSvg categoryName={categoryName} title={project.title} />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 leading-snug">
                  {project.title}
                </h3>
                <p className="text-sm sm:text-[15px] text-slate-500 leading-relaxed">
                  {project.summary}
                </p>
              </div>

              {/* Airy Minimalist Result Highlight */}
              {project.result_metric && (
                <div className="flex items-center gap-3.5 rounded-2xl border border-emerald-200/70 bg-emerald-50/70 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-xs">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                      Key Impact &amp; Pencapaian
                    </p>
                    <p className="text-sm sm:text-base font-bold text-slate-900 tabular-nums">
                      {project.result_metric}
                    </p>
                  </div>
                </div>
              )}

              {/* Tools & Standards Pill Cloud */}
              {project.tools && project.tools.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-400">
                    Tools &amp; Standar yang Digunakan
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {project.tools.map((tool, index) => (
                      <span
                        key={`${tool}-${index}`}
                        className="rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Full Case Study Narrative */}
              {project.detail_content && (
                <div className="space-y-2.5 border-t border-slate-100 pt-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Detail Studi Kasus
                  </h4>
                  <div className="rounded-2xl border border-slate-200/70 bg-[#FAFAFA] p-4 sm:p-5">
                    <FormattedFinanceText text={project.detail_content} />
                  </div>
                </div>
              )}
            </div>

            {/* Minimalist Footer Action */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 sm:px-7 py-3.5 sm:py-4 pb-safe">
              {project.attachment_url ? (
                <a
                  href={project.attachment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-emerald-600 transition-colors"
                >
                  <FileText className="h-4 w-4" />
                  <span>{project.attachment_label || 'Lihat Dokumen'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  <span>Dokumen internal / konfidensial sesuai kebijakan privasi.</span>
                </span>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto sm:ml-auto rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Tutup
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
