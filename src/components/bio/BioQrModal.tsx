import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Check,
  Copy,
  Download,
  Globe,
  Linkedin,
  Mail,
  MessageCircle,
  QrCode,
  Share2,
  X,
} from 'lucide-react';
import { SiteProfile } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';

interface BioQrModalProps {
  open: boolean;
  onClose: () => void;
  profile: SiteProfile;
  portfolioUrl: string;
}

type QrTabId = 'portfolio' | 'linkedin' | 'whatsapp' | 'email';

export const BioQrModal: React.FC<BioQrModalProps> = ({
  open,
  onClose,
  profile,
  portfolioUrl,
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<QrTabId>('portfolio');
  const [copied, setCopied] = useState(false);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const targets = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const resolvedPortfolio =
      portfolioUrl.startsWith('http')
        ? portfolioUrl
        : `${origin}${portfolioUrl.startsWith('/') ? portfolioUrl : `/${portfolioUrl}`}`;

    const cleanWa = profile.whatsapp.replace(/[^0-9]/g, '');

    const list: {
      id: QrTabId;
      label: string;
      subtitle: string;
      value: string;
      icon: React.FC<{ className?: string }>;
    }[] = [
      {
        id: 'portfolio',
        label: 'Portofolio',
        subtitle: 'Website Utama Finance & Accounting',
        value: resolvedPortfolio || origin || 'https://haekal.vercel.app',
        icon: Globe,
      },
    ];

    if (profile.linkedin_url) {
      list.push({
        id: 'linkedin',
        label: 'LinkedIn',
        subtitle: profile.linkedin_label || profile.linkedin_url,
        value: profile.linkedin_url,
        icon: Linkedin,
      });
    }

    if (cleanWa) {
      list.push({
        id: 'whatsapp',
        label: 'WhatsApp',
        subtitle: `+${cleanWa}`,
        value: `https://wa.me/${cleanWa}`,
        icon: MessageCircle,
      });
    }

    if (profile.email) {
      list.push({
        id: 'email',
        label: 'Email',
        subtitle: profile.email,
        value: `mailto:${profile.email}`,
        icon: Mail,
      });
    }

    return list;
  }, [portfolioUrl, profile]);

  const currentTarget =
    targets.find((t) => t.id === activeTab) ?? targets[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentTarget.value);
      setCopied(true);
      showToast('success', 'Link disalin', `${currentTarget.label} berhasil disalin.`);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('error', 'Gagal menyalin link');
    }
  };

  const handleDownloadQr = () => {
    const canvas = canvasWrapRef.current?.querySelector('canvas');
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `QR-${profile.navbar_brand || 'Haekal'}-${currentTarget.label}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('success', 'QR Code Diunduh', `File PNG ${currentTarget.label} tersimpan.`);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile.full_name} — ${currentTarget.label}`,
          text: `Terhubung dengan ${profile.full_name} (${currentTarget.label})`,
          url: currentTarget.value.startsWith('mailto:')
            ? window.location.href
            : currentTarget.value,
        });
        return;
      } catch {
        // User dibatalkan
        return;
      }
    }
    await handleCopy();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 max-h-[92dvh] overflow-y-auto w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl border border-emerald-200 bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-emerald-100 bg-[#F4FAF7] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <QrCode className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">QR Code Connect</h3>
                  <p className="text-[11px] text-slate-500">Pindai atau bagikan akses cepat</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-slate-800"
                aria-label="Tutup QR Modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-5 pb-safe space-y-4">
              {/* Target Tabs */}
              <div
                className="grid gap-1.5 rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-1"
                style={{
                  gridTemplateColumns: `repeat(${Math.min(targets.length, 4)}, minmax(0, 1fr))`,
                }}
              >
                {targets.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = currentTarget.id === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 px-1 text-[11px] font-bold transition-all ${
                        isActive
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-white hover:text-emerald-700'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="truncate max-w-full">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* QR Canvas Card */}
              <div className="flex flex-col items-center rounded-2xl border border-emerald-100 bg-[#F4FAF7]/60 p-5 text-center">
                <div
                  ref={canvasWrapRef}
                  className="rounded-2xl border border-emerald-200 bg-white p-3.5 shadow-xs"
                >
                  <QRCodeCanvas
                    value={currentTarget.value}
                    size={184}
                    bgColor="#FFFFFF"
                    fgColor="#064E3B"
                    level="H"
                    marginSize={1}
                  />
                </div>

                <p className="mt-3 text-sm font-extrabold text-slate-900">
                  {profile.full_name}
                </p>
                <p className="mt-0.5 max-w-[260px] truncate text-xs font-medium text-emerald-700">
                  {currentTarget.subtitle}
                </p>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-[#ECFDF5] py-2.5 px-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Unduh</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 px-2.5 text-xs font-bold text-slate-700 hover:border-emerald-200 hover:text-emerald-700 transition-colors"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copied ? 'Disalin' : 'Salin'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 px-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Bagikan</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
