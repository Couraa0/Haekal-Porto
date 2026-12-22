import React, { useRef } from 'react';
import { motion, PanInfo } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Calculator,
  FileText,
  Globe,
  Linkedin,
  Mail,
  MessageCircle,
} from 'lucide-react';
import { BioAccentColor, BioIconKey, BioLinkRow } from '../../types/database';

interface BioLinkCardProps {
  item: BioLinkRow;
  resolvedUrl: string;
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

const ACCENT_STYLES: Record<
  BioAccentColor,
  { iconBox: string; hoverBorder: string; arrowHover: string }
> = {
  emerald: {
    iconBox: 'bg-[#ECFDF5] text-emerald-600 border-emerald-200',
    hoverBorder: 'hover:border-emerald-300',
    arrowHover: 'group-hover:bg-emerald-600 group-hover:text-white',
  },
  forest: {
    iconBox: 'bg-emerald-700 text-white border-emerald-700',
    hoverBorder: 'hover:border-emerald-400',
    arrowHover: 'group-hover:bg-emerald-700 group-hover:text-white',
  },
  teal: {
    iconBox: 'bg-teal-50 text-teal-700 border-teal-200',
    hoverBorder: 'hover:border-teal-300',
    arrowHover: 'group-hover:bg-teal-600 group-hover:text-white',
  },
  blue: {
    iconBox: 'bg-sky-50 text-sky-700 border-sky-200',
    hoverBorder: 'hover:border-sky-300',
    arrowHover: 'group-hover:bg-sky-600 group-hover:text-white',
  },
  amber: {
    iconBox: 'bg-amber-50 text-amber-700 border-amber-200',
    hoverBorder: 'hover:border-amber-300',
    arrowHover: 'group-hover:bg-amber-600 group-hover:text-white',
  },
  slate: {
    iconBox: 'bg-slate-100 text-slate-700 border-slate-200',
    hoverBorder: 'hover:border-slate-300',
    arrowHover: 'group-hover:bg-slate-800 group-hover:text-white',
  },
};

export const BioLinkCard: React.FC<BioLinkCardProps> = ({ item, resolvedUrl }) => {
  const swipedRef = useRef(false);
  const Icon = ICON_MAP[item.icon_key] ?? Globe;
  const accent = ACCENT_STYLES[item.accent_color] ?? ACCENT_STYLES.emerald;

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

  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x >= 52 || info.velocity.x >= 380) {
      swipedRef.current = true;
      openDestination();
      window.setTimeout(() => {
        swipedRef.current = false;
      }, 250);
    }
  };

  const isExternal =
    resolvedUrl.startsWith('http://') || resolvedUrl.startsWith('https://');

  return (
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
      dragConstraints={{ left: 0, right: 64 }}
      dragElastic={0.18}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 0.99 }}
      style={{ touchAction: 'pan-y' }}
      className={`group flex items-center gap-3 rounded-2xl border border-emerald-100/90 bg-white px-3.5 py-3 shadow-card transition-colors select-none ${accent.hoverBorder}`}
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${accent.iconBox}`}
      >
        <Icon className="h-[18px] w-[18px]" />
      </div>

      {/* Strictly 1-line Title & 1-line Full Description (never wraps to 2 lines) */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] sm:text-sm font-bold text-slate-900 leading-snug">
          {item.title}
        </p>
        <p className="mt-0.5 block w-full truncate whitespace-nowrap text-[11.5px] sm:text-xs font-medium text-slate-500 leading-snug">
          {item.subtitle}
        </p>
      </div>

      <div
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-[#F4FAF7] text-emerald-700 transition-colors ${accent.arrowHover}`}
      >
        <ArrowUpRight className="h-3.5 w-3.5" />
      </div>
    </motion.a>
  );
};
