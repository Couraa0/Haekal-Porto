import React, { useRef, useState } from 'react';
import { motion, PanInfo, useMotionValue, useTransform } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Calculator,
  Check,
  Copy,
  FileText,
  Globe,
  Linkedin,
  Mail,
  MessageCircle,
} from 'lucide-react';
import { BioAccentColor, BioIconKey, BioLinkRow } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';

interface BioLinkCardProps {
  item: BioLinkRow;
  resolvedUrl: string;
  fullWidth?: boolean;
}

const ICON_MAP: Record<BioIconKey, React.FC<{ className?: string }>> = {
  linkedin: Linkedin,
  mail: Mail,
  whatsapp: MessageCircle,
  'file-text': FileText,
  globe: Globe,
  calculator: Calculator,
  award: Award,
  briefcase: Briefcase,
};

const ICON_APP_STYLES: Record<BioIconKey, string> = {
  linkedin: 'bg-gradient-to-br from-[#0A66C2] to-[#004182] text-white shadow-[#0A66C2]/25',
  whatsapp: 'bg-gradient-to-br from-[#22C55E] to-[#15803D] text-white shadow-emerald-600/25',
  mail: 'bg-gradient-to-br from-[#10B981] to-[#047857] text-white shadow-emerald-600/25',
  'file-text': 'bg-gradient-to-br from-[#0D9488] to-[#0F766E] text-white shadow-teal-600/25',
  globe: 'bg-gradient-to-br from-[#10B981] to-[#0D9488] text-white shadow-emerald-600/25',
  calculator: 'bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white shadow-amber-500/25',
  award: 'bg-gradient-to-br from-[#059669] to-[#065F46] text-white shadow-emerald-700/25',
  briefcase: 'bg-gradient-to-br from-[#334155] to-[#0F172A] text-white shadow-slate-700/25',
};

const BADGE_META: Record<BioIconKey, { label: string; className: string; dot?: boolean }> = {
  linkedin: {
    label: 'PRO NETWORK',
    className: 'bg-sky-50 text-sky-700 border-sky-200/80',
  },
  whatsapp: {
    label: 'Online',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    dot: true,
  },
  mail: {
    label: 'DIRECT MAIL',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
  },
  'file-text': {
    label: 'RESUME PDF',
    className: 'bg-teal-50 text-teal-800 border-teal-200/80',
  },
  globe: {
    label: 'OFFICIAL',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  },
  calculator: {
    label: 'CASE STUDY',
    className: 'bg-amber-50 text-amber-800 border-amber-200/80',
  },
  award: {
    label: 'CREDENTIAL',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
  },
  briefcase: {
    label: 'PORTFOLIO',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

const ACCENT_HOVER: Record<BioAccentColor, string> = {
  emerald: 'hover:border-emerald-300',
  forest: 'hover:border-emerald-400',
  teal: 'hover:border-teal-300',
  blue: 'hover:border-sky-300',
  amber: 'hover:border-amber-300',
  slate: 'hover:border-slate-300',
};

function formatHandleText(item: BioLinkRow, resolvedUrl: string): string {
  const sub = item.subtitle.trim();
  if (sub.includes('@') || sub.includes('linkedin.com') || sub.includes('+62')) {
    return sub.split('•')[0].trim();
  }
  if (resolvedUrl.startsWith('mailto:')) {
    return resolvedUrl.replace('mailto:', '');
  }
  if (resolvedUrl.includes('wa.me/')) {
    const num = resolvedUrl.split('wa.me/')[1]?.split('?')[0];
    if (num) return `+${num}`;
  }
  if (resolvedUrl.includes('linkedin.com/in/')) {
    return `/in/${resolvedUrl.split('linkedin.com/in/')[1]?.replace(/\/$/, '')}`;
  }
  return item.title.toLowerCase().replace(/\s+/g, '');
}

function formatFooterDescription(item: BioLinkRow): string {
  const sub = item.subtitle.trim();
  if (item.icon_key === 'linkedin') {
    return 'Perjalanan karier, pengalaman & jaringan profesional';
  }
  if (item.icon_key === 'whatsapp') {
    return sub.includes('•') ? sub.split('•')[1].trim() : 'Fast response untuk kolaborasi & rekrutmen';
  }
  if (item.icon_key === 'mail') {
    return 'Email langsung untuk rekrutmen, audit & konsultasi bisnis';
  }
  return sub;
}

export const BioLinkCard: React.FC<BioLinkCardProps> = ({
  item,
  resolvedUrl,
  fullWidth = false,
}) => {
  const { showToast } = useToast();
  const swipedRef = useRef(false);
  const [copied, setCopied] = useState(false);
  const [readyToOpen, setReadyToOpen] = useState(false);

  const x = useMotionValue(0);
  const revealOpacity = useTransform(x, [-84, -36, 0, 36, 84], [1, 0.75, 0, 0.75, 1]);

  const Icon = ICON_MAP[item.icon_key] ?? Globe;
  const iconStyle = ICON_APP_STYLES[item.icon_key] ?? ICON_APP_STYLES.globe;
  const badge = BADGE_META[item.icon_key] ?? BADGE_META.globe;
  const hoverBorder = ACCENT_HOVER[item.accent_color] ?? ACCENT_HOVER.emerald;

  const isMail = item.icon_key === 'mail' || resolvedUrl.startsWith('mailto:');
  const isExternal =
    resolvedUrl.startsWith('http://') || resolvedUrl.startsWith('https://');
  const handleText = formatHandleText(item, resolvedUrl);
  const footerDesc = formatFooterDescription(item);

  const openDestination = () => {
    if (!resolvedUrl) return;
    if (resolvedUrl.startsWith('mailto:') || resolvedUrl.startsWith('tel:')) {
      window.location.href = resolvedUrl;
      return;
    }
    if (resolvedUrl.startsWith('/') && !resolvedUrl.startsWith('//')) {
      window.location.href = resolvedUrl;
      return;
    }
    window.open(resolvedUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const textToCopy = resolvedUrl.startsWith('mailto:')
      ? resolvedUrl.replace('mailto:', '')
      : resolvedUrl;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      showToast('success', 'Disalin ke Clipboard', textToCopy);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('error', 'Gagal menyalin');
    }
  };

  const handleDrag = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setReadyToOpen(Math.abs(info.offset.x) >= 68);
  };

  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setReadyToOpen(false);
    if (Math.abs(info.offset.x) >= 68 || Math.abs(info.velocity.x) >= 420) {
      swipedRef.current = true;
      openDestination();
      window.setTimeout(() => {
        swipedRef.current = false;
      }, 280);
    }
  };

  return (
    <div
      className={`relative overflow-hidden rounded-3xl ${
        fullWidth ? 'sm:col-span-2' : ''
      }`}
    >
      {/* Underlying Bidirectional Swipe-to-Open Track */}
      <motion.div
        style={{ opacity: revealOpacity }}
        className={`pointer-events-none absolute inset-0 flex items-center justify-between rounded-3xl px-5 transition-colors ${
          readyToOpen
            ? 'bg-emerald-900 text-white'
            : 'bg-emerald-800/90 text-emerald-50'
        }`}
      >
        <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
          <ArrowUpRight className="h-4 w-4" />
          <span>{readyToOpen ? 'Lepas untuk Buka' : 'Geser'}</span>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
          <span>{readyToOpen ? 'Lepas untuk Buka' : 'Geser'}</span>
          <ArrowUpRight className="h-4 w-4" />
        </div>
      </motion.div>

      {/* Foreground Draggable Card */}
      <motion.a
        href={resolvedUrl || '#'}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        onClick={(e) => {
          if (swipedRef.current) {
            e.preventDefault();
            return;
          }
          if (!resolvedUrl) e.preventDefault();
        }}
        drag="x"
        dragConstraints={{ left: -110, right: 110 }}
        dragElastic={{ left: 0.25, right: 0.25 }}
        dragSnapToOrigin
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        whileTap={{ scale: 0.992 }}
        style={{ x, touchAction: 'pan-y' }}
        className={`group relative flex flex-col justify-between gap-3.5 overflow-hidden rounded-3xl border border-emerald-100/90 bg-white p-4 sm:p-[18px] shadow-[0_10px_30px_-10px_rgba(6,78,59,0.22)] transition-colors select-none cursor-grab active:cursor-grabbing ${hoverBorder}`}
      >
        {/* Optional diagonal emerald stripe across top for Email wide card */}
        {isMail && fullWidth && (
          <div className="bio-mail-stripe pointer-events-none absolute inset-x-0 top-0 h-[5px] opacity-85" />
        )}

        {/* Top Row: App Icon + Title/Badge/Handle + Actions */}
        <div className={`flex items-start gap-3 ${isMail && fullWidth ? 'pt-1' : ''}`}>
          <div
            className={`flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl shadow-md ${iconStyle}`}
          >
            <Icon className="h-5 w-5 sm:h-[22px] sm:w-[22px]" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="text-[15px] font-extrabold tracking-tight text-slate-900 leading-tight">
                {item.title}
              </p>
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider leading-none ${badge.className}`}
              >
                {badge.dot && (
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                )}
                {badge.label}
              </span>
            </div>

            <p className="mt-1 truncate font-mono text-[11px] font-medium text-slate-500">
              {handleText}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isMail && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-8 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-[11px] font-bold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                aria-label="Salin alamat email"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="hidden xs:inline">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span className="hidden xs:inline">Copy</span>
                  </>
                )}
              </button>
            )}

            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/90 bg-slate-50 text-slate-500 group-hover:border-emerald-300 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </div>

        {/* Bottom Description Row */}
        <p className="text-[12.5px] font-medium text-slate-600 leading-snug line-clamp-1">
          {footerDesc}
        </p>
      </motion.a>
    </div>
  );
};
