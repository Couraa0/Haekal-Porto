import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Calendar, ExternalLink, ShieldCheck, X } from 'lucide-react';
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#F4FAF7] px-6 py-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <Award className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold text-slate-900">
                    {certification.name}
                  </h3>
                  <p className="truncate text-xs text-slate-600">
                    {certification.issuer}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:border-emerald-200 hover:text-slate-800 transition-colors"
                aria-label="Tutup preview sertifikat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-5">
              {certification.image_url ? (
                <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-slate-50 flex items-center justify-center">
                  <img
                    src={certification.image_url}
                    alt={certification.name}
                    className="max-h-[62vh] w-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-200 bg-[#F4FAF7] py-16 px-6 text-center">
                  <Award className="h-14 w-14 text-emerald-600 mb-3" />
                  <p className="text-lg font-bold text-slate-900">{certification.name}</p>
                  <p className="text-sm text-slate-600 mt-1">{certification.issuer}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-700">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Calendar className="h-4 w-4 text-emerald-600" />
                    Tahun: {certification.issue_year}
                  </span>
                  {certification.credential_id && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs rounded-lg bg-white border border-emerald-200 px-2.5 py-1 text-emerald-800">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      ID: {certification.credential_id}
                    </span>
                  )}
                </div>

                {certification.credential_url && (
                  <a
                    href={certification.credential_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
                  >
                    <span>Verifikasi Kredensial</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
