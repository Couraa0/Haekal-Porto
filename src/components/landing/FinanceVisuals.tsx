import React from 'react';
import {
  BadgeCheck,
  BookOpenCheck,
  Calculator,
  CandlestickChart,
  ClipboardCheck,
  FileSpreadsheet,
  Landmark,
  LineChart,
  PieChart,
  ReceiptText,
  Scale,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

export type LucideIconComp = React.FC<{ className?: string }>;

/**
 * Minimalist Finance & Accounting Brand Emblem
 */
export const FinanceBrandMark: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ size = 'md', className = '' }) => {
  const dim =
    size === 'sm'
      ? 'h-9 w-9 rounded-xl'
      : size === 'lg'
        ? 'h-12 w-12 rounded-2xl'
        : 'h-10 w-10 rounded-xl';
  const svgDim = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-xs ${dim} ${className}`}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={svgDim}
        aria-hidden="true"
      >
        <rect x="6" y="18" width="4.2" height="8" rx="1.6" fill="white" fillOpacity="0.72" />
        <rect x="13.9" y="13.5" width="4.2" height="12.5" rx="1.6" fill="white" fillOpacity="0.88" />
        <rect x="21.8" y="8.5" width="4.2" height="17.5" rx="1.6" fill="white" />
        <path
          d="M7 13L13.5 8.8L17.8 10.5L24.5 5"
          stroke="#ECFDF5"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/**
 * Smart Finance Icon Resolver for Metric Items
 */
export function getMetricFinanceIcon(label: string, index: number): LucideIconComp {
  const lower = label.toLowerCase();
  if (/pajak|tax|brevet|fiskal|ppn|pph/.test(lower)) return ReceiptText;
  if (/lisensi|sertifikat|cert|kredensial/.test(lower)) return BadgeCheck;
  if (/audit|akurasi|rekonsiliasi|selisih|psak|kepatuhan|%/.test(lower)) return Scale;
  if (/laporan|report|closing|jurnal|buku/.test(lower)) return FileSpreadsheet;
  if (/model|irr|proyek|valuasi|budget|arus kas/.test(lower)) return CandlestickChart;
  if (/tahun|pengalaman|experience|karier|klien/.test(lower)) return Landmark;

  const fallbacks: LucideIconComp[] = [Landmark, FileSpreadsheet, BadgeCheck, Scale];
  return fallbacks[index % fallbacks.length];
}

/**
 * Smart Finance Metadata for About Section Pillars
 */
export function getHighlightFinanceMeta(
  title: string,
  index: number
): {
  Icon: LucideIconComp;
  domainTag: string;
  code: string;
} {
  const lower = title.toLowerCase();
  const num = String(index + 1).padStart(2, '0');

  if (/pajak|tax|fiskal|ppn|pph|brevet|faktur|coretax/.test(lower)) {
    return { Icon: ReceiptText, domainTag: 'Tax & Fiscal', code: num };
  }
  if (/audit|kontrol|opname|internal|sop|vouching/.test(lower)) {
    return { Icon: ClipboardCheck, domainTag: 'Audit & Control', code: num };
  }
  if (/budget|anggaran|cost|variance|biaya/.test(lower)) {
    return { Icon: PieChart, domainTag: 'Budgeting', code: num };
  }
  if (/erp|excel|otomasi|sap|accurate|spreadsheet|power bi|vba|jurnal\.id/.test(lower)) {
    return { Icon: Calculator, domainTag: 'ERP & Automation', code: num };
  }
  if (/model|dcf|valuasi|cash flow|arus kas|proyeksi/.test(lower)) {
    return { Icon: CandlestickChart, domainTag: 'Financial Modeling', code: num };
  }
  if (/laporan|reporting|psak|ifrs|jurnal|buku besar|closing|akuntansi/.test(lower)) {
    return { Icon: FileSpreadsheet, domainTag: 'Financial Reporting', code: num };
  }

  const fallbacks = [
    { Icon: FileSpreadsheet, domainTag: 'Financial Reporting' },
    { Icon: ReceiptText, domainTag: 'Taxation' },
    { Icon: ClipboardCheck, domainTag: 'Audit & Control' },
    { Icon: Calculator, domainTag: 'ERP & Analytics' },
  ];
  const picked = fallbacks[index % fallbacks.length];
  return { ...picked, code: num };
}

/**
 * Smart Finance Metadata for Skills & Software Categories
 */
export function getSkillCategoryFinanceMeta(
  category: string,
  index: number
): {
  Icon: LucideIconComp;
  ledgerCode: string;
  accentLabel: string;
} {
  const lower = category.toLowerCase();
  const idxCode = String(index + 1).padStart(2, '0');

  if (/tax|pajak|brevet|fiskal/.test(lower)) {
    return {
      Icon: ReceiptText,
      ledgerCode: `0${index + 1}`,
      accentLabel: 'Tax & Compliance',
    };
  }
  if (/audit|budget|kontrol|assurance|internal/.test(lower)) {
    return {
      Icon: ShieldCheck,
      ledgerCode: `0${index + 1}`,
      accentLabel: 'Audit & Budgeting',
    };
  }
  if (/tool|erp|software|excel|sap|accurate|sistem/.test(lower)) {
    return {
      Icon: Calculator,
      ledgerCode: `0${index + 1}`,
      accentLabel: 'Tools & ERP',
    };
  }
  if (/model|analis|valuasi|dcf|forecast/.test(lower)) {
    return {
      Icon: LineChart,
      ledgerCode: `0${index + 1}`,
      accentLabel: 'Modeling & Valuation',
    };
  }
  if (/psak|ifrs|reporting|laporan|accounting|akuntansi/.test(lower)) {
    return {
      Icon: BookOpenCheck,
      ledgerCode: `0${index + 1}`,
      accentLabel: 'Accounting & PSAK',
    };
  }

  const icons: LucideIconComp[] = [FileSpreadsheet, ReceiptText, ShieldCheck, Calculator];
  return {
    Icon: icons[index % icons.length],
    ledgerCode: idxCode,
    accentLabel: 'Core Competency',
  };
}

/**
 * Proficiency Meta for Skill Level Badges
 */
export function getSkillLevelMeta(levelBadge: string): {
  bars: number;
  pillClass: string;
  dotClass: string;
} {
  const lower = (levelBadge || '').toLowerCase();
  if (/certified|sertifikasi|licensed|brevet/.test(lower)) {
    return {
      bars: 4,
      pillClass: 'border-amber-200/80 bg-amber-50 text-amber-700',
      dotClass: 'bg-amber-500',
    };
  }
  if (/expert|mahir|master/.test(lower)) {
    return {
      bars: 4,
      pillClass: 'border-emerald-200/80 bg-emerald-50 text-emerald-700',
      dotClass: 'bg-emerald-500',
    };
  }
  if (/advanced|lanjut/.test(lower)) {
    return {
      bars: 3,
      pillClass: 'border-teal-200/80 bg-teal-50/70 text-teal-700',
      dotClass: 'bg-teal-500',
    };
  }
  return {
    bars: 2,
    pillClass: 'border-slate-200 bg-slate-100/80 text-slate-600',
    dotClass: 'bg-slate-400',
  };
}

/**
 * Smart Finance Icon Resolver for Project Categories
 */
export function getProjectCategoryFinanceIcon(categoryName?: string): LucideIconComp {
  const lower = (categoryName || '').toLowerCase();
  if (/tax|pajak|fiskal|ppn|pph/.test(lower)) return ReceiptText;
  if (/audit|kontrol|assurance/.test(lower)) return ClipboardCheck;
  if (/model|valuasi|dcf|analis|budget/.test(lower)) return CandlestickChart;
  if (/account|akuntansi|closing|psak|laporan/.test(lower)) return FileSpreadsheet;
  return Landmark;
}

/**
 * Soft, Light, Airy Minimalist SVG Cover Illustration for Case Studies without uploaded covers
 */
export const ProjectFinanceCoverSvg: React.FC<{
  categoryName?: string;
  title: string;
}> = ({ categoryName, title }) => {
  const lower = `${categoryName || ''} ${title}`.toLowerCase();
  const isTax = /tax|pajak|fiskal|ppn|pph|faktur/.test(lower);
  const isAudit = /audit|opname|kontrol|procure|persediaan/.test(lower);
  const isModel = /model|dcf|irr|proyeksi|arus kas|budget/.test(lower);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#F3FAF6] via-[#ECFDF5] to-[#E6F7F0] p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-emerald-300/20 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 -bottom-8 h-28 w-28 rounded-full bg-teal-300/20 blur-2xl"
      />

      {isTax ? (
        <svg viewBox="0 0 240 120" fill="none" className="relative h-24 w-auto">
          <rect
            x="24"
            y="14"
            width="192"
            height="92"
            rx="18"
            fill="white"
            fillOpacity="0.92"
            stroke="#A7F3D0"
            strokeWidth="1.5"
          />
          <rect x="44" y="32" width="64" height="8" rx="4" fill="#10B981" fillOpacity="0.25" />
          <rect x="44" y="52" width="152" height="16" rx="8" fill="#F8FAFC" />
          <rect x="52" y="58" width="76" height="4" rx="2" fill="#94A3B8" />
          <rect x="156" y="56" width="30" height="8" rx="4" fill="#10B981" fillOpacity="0.8" />
          <rect x="44" y="74" width="152" height="16" rx="8" fill="#F8FAFC" />
          <rect x="52" y="80" width="90" height="4" rx="2" fill="#94A3B8" />
          <rect x="156" y="78" width="30" height="8" rx="4" fill="#34D399" />
        </svg>
      ) : isAudit ? (
        <svg viewBox="0 0 240 120" fill="none" className="relative h-24 w-auto">
          <rect
            x="28"
            y="14"
            width="184"
            height="92"
            rx="18"
            fill="white"
            fillOpacity="0.92"
            stroke="#A7F3D0"
            strokeWidth="1.5"
          />
          <circle cx="72" cy="60" r="22" fill="#ECFDF5" stroke="#34D399" strokeWidth="1.8" />
          <path
            d="M63 60L69.5 66.5L82 54"
            stroke="#059669"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="108" y="42" width="80" height="8" rx="4" fill="#0F172A" fillOpacity="0.75" />
          <rect x="108" y="58" width="62" height="6" rx="3" fill="#94A3B8" />
          <rect x="108" y="72" width="72" height="6" rx="3" fill="#34D399" fillOpacity="0.6" />
        </svg>
      ) : isModel ? (
        <svg viewBox="0 0 240 120" fill="none" className="relative h-24 w-auto">
          <rect
            x="24"
            y="14"
            width="192"
            height="92"
            rx="18"
            fill="white"
            fillOpacity="0.92"
            stroke="#A7F3D0"
            strokeWidth="1.5"
          />
          <rect x="50" y="70" width="18" height="20" rx="5" fill="#A7F3D0" />
          <rect x="80" y="58" width="18" height="32" rx="5" fill="#6EE7B7" />
          <rect x="110" y="46" width="18" height="44" rx="5" fill="#34D399" />
          <rect x="140" y="32" width="18" height="58" rx="5" fill="#059669" />
          <path
            d="M56 58L88 46L118 36L150 24L186 22"
            stroke="#047857"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="186" cy="22" r="4" fill="#10B981" />
        </svg>
      ) : (
        <svg viewBox="0 0 240 120" fill="none" className="relative h-24 w-auto">
          <rect
            x="24"
            y="14"
            width="192"
            height="92"
            rx="18"
            fill="white"
            fillOpacity="0.92"
            stroke="#A7F3D0"
            strokeWidth="1.5"
          />
          <path
            d="M46 80L82 62L116 68L156 42L194 32"
            stroke="#059669"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="194" cy="32" r="4.5" fill="#10B981" />
          <rect x="46" y="30" width="56" height="7" rx="3.5" fill="#A7F3D0" />
          <rect x="46" y="90" width="148" height="3" rx="1.5" fill="#E2E8F0" />
        </svg>
      )}
    </div>
  );
};

/**
 * Minimalist Multi-Line Text Formatter (Clean soft dots, zero stiff icons)
 */
export const FormattedFinanceText: React.FC<{
  text: string;
  compact?: boolean;
}> = ({ text, compact = false }) => {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) return null;

  return (
    <div className={compact ? 'space-y-2' : 'space-y-2.5'}>
      {lines.map((line, idx) => {
        if (/^[A-Z0-9\s&/()-]{5,}:$/.test(line)) {
          return (
            <p
              key={idx}
              className="pt-2.5 first:pt-0 text-[11px] font-bold uppercase tracking-wider text-emerald-700"
            >
              {line.replace(/:$/, '')}
            </p>
          );
        }

        const bulletMatch = line.match(/^[•\-*]\s*(.+)$/);
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
              <p
                className={`${
                  compact ? 'text-xs sm:text-[13.5px]' : 'text-sm sm:text-[15px]'
                } text-slate-600 leading-relaxed`}
              >
                {bulletMatch[1]}
              </p>
            </div>
          );
        }

        const numMatch = line.match(/^(\d+)\.\s+(.+)$/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2.5">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[11px] font-bold text-emerald-700">
                {numMatch[1]}
              </span>
              <p
                className={`${
                  compact ? 'text-xs sm:text-[13.5px]' : 'text-sm sm:text-[15px]'
                } text-slate-600 leading-relaxed`}
              >
                {numMatch[2]}
              </p>
            </div>
          );
        }

        return (
          <p
            key={idx}
            className={`${
              compact ? 'text-xs sm:text-[13.5px]' : 'text-sm sm:text-[15px]'
            } text-slate-600 leading-relaxed`}
          >
            {line}
          </p>
        );
      })}
    </div>
  );
};

export { TrendingUp };
