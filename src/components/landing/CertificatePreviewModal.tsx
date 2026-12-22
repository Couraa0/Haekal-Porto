import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Award, BadgeCheck, Calendar, ShieldCheck, X } from 'lucide-react';
import { CertificationItem } from '../../types/database';

interface CertificatePreviewModalProps {
  certification: CertificationItem | null;
  onClose: () => void;
}

export const CertificatePreviewModal: React.FC<CertificatePreviewModalProps> = ({
  certification,
  onClose,
}) => {
  useEffect(() => {
    if (!certification) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [certification, onClose]);

  return (
    <AnimatePresence>
      {certification && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 18 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[92dvh] sm:max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] border border-slate-200/80 bg-white shadow-[0_24px_60px_-15px_rgba(15,23,42,0.18)]"
          >
            {/* Mobile Drag Handle */}
            <div className="sm:hidden flex justify-center bg-white pt-2.5">
              <span className="h-1.5 w-11 rounded-full bg-slate-200" />
            </div>

            <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-5 sm:px-7 py-3.5 sm:py-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <BadgeCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-sm sm:text-base font-bold text-slate-900">
                    {certification.name}
                  </h3>
                  <p className="truncate text-xs font-medium text-emerald-600">
                    {certification.issuer}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                aria-label="Tutup preview sertifikat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto px-5 sm:px-7 py-5 sm:py-6 pb-safe space-y-4">
              {certification.image_url ? (
                <div className="overflow-hidden rounded-[20px] border border-slate-200/70 bg-[#FAFAFA] flex items-center justify-center p-2">
                  <img
                    src={certification.image_url}
                    alt={certification.name}
                    className="max-h-[54dvh] sm:max-h-[58dvh] w-full object-contain rounded-2xl"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-slate-200 bg-[#F8FAF9] py-14 px-6 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <Award className="h-6 w-6" />
                  </div>
                  <p className="text-base font-bold text-slate-900">{certification.name}</p>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">{certification.issuer}</p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 rounded-2xl border border-slate-200/70 bg-[#F8FAF9] p-4">
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200/70 px-3 py-1 font-semibold text-slate-700">
                    <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Terbit {certification.issue_year}</span>
                  </span>
                  {certification.credential_id && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] rounded-full bg-white border border-slate-200/70 px-3 py-1 font-medium text-slate-600 break-all">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{certification.credential_id}</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-col xs:flex-row gap-2">
                  {certification.credential_url && (
                    <a
                      href={certification.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 transition-colors"
                    >
                      <span>Verifikasi</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="sm:hidden inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
