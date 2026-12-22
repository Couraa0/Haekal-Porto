import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  TrendingUp,
  ExternalLink,
  FileText,
  Wrench,
  Star,
  FolderKanban,
} from 'lucide-react';
import { ProjectItem } from '../../types/database';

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

  return (
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-2xl"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-[#F4FAF7]">
              <div className="flex flex-wrap items-center gap-2">
                {categoryName && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    <FolderKanban className="h-3.5 w-3.5" />
                    {categoryName}
                  </span>
                )}
                {project.is_featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-700">
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                    Featured Case Study
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:border-emerald-200 hover:text-slate-800 transition-colors"
                aria-label="Tutup modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto p-6 sm:p-8 space-y-6">
              {project.thumbnail_url && (
                <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-[#F4FAF7]">
                  <img
                    src={project.thumbnail_url}
                    alt={project.title}
                    className="max-h-72 w-full object-cover"
                  />
                </div>
              )}

              <div className="space-y-3">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                  {project.title}
                </h3>
                <p className="text-base text-slate-600 leading-relaxed">
                  {project.summary}
                </p>
              </div>

              {/* Key Result Metric Highlight */}
              {project.result_metric && (
                <div className="flex items-center gap-3.5 rounded-2xl border border-emerald-200 bg-[#ECFDF5] p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                      Key Impact & Pencapaian
                    </p>
                    <p className="text-lg font-extrabold text-slate-900 tabular-nums">
                      {project.result_metric}
                    </p>
                  </div>
                </div>
              )}

              {/* Software & Standards Used */}
              {project.tools && project.tools.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Wrench className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Software, Standar & Instrumen</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {project.tools.map((tool, index) => (
                      <span
                        key={`${tool}-${index}`}
                        className="rounded-lg border border-emerald-200 bg-[#F4FAF7] px-3 py-1.5 text-xs font-semibold text-emerald-800"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Full Case Study Narrative */}
              {project.detail_content && (
                <div className="space-y-3 border-t border-slate-100 pt-5">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                    Uraian Lengkap Studi Kasus
                  </h4>
                  <div className="whitespace-pre-line text-sm sm:text-base text-slate-600 leading-relaxed">
                    {project.detail_content}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Action */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-6 py-4">
              {project.attachment_url ? (
                <a
                  href={project.attachment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
                >
                  <FileText className="h-4 w-4" />
                  <span>{project.attachment_label || 'Lihat Dokumen Lampiran'}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="text-xs text-slate-500">
                  Dokumen internal / konfidensial sesuai kebijakan privasi klien.
                </span>
              )}

              <button
                type="button"
                onClick={onClose}
                className="ml-auto rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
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
