import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';

/**
 * Mobile-first input classes:
 * `text-base sm:text-sm` (16px on mobile) prevents iOS Safari / Android auto-zoom on focus,
 * while `min-h-[44px] sm:min-h-[40px]` guarantees comfortable touch targets.
 */
export const ADMIN_INPUT_CLASS =
  'w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 shadow-xs transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[44px] sm:min-h-[40px]';

export const ADMIN_SELECT_CLASS =
  'w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base sm:text-sm text-slate-900 shadow-xs transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[44px] sm:min-h-[40px]';

export const ADMIN_TEXTAREA_CLASS =
  'w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 shadow-xs leading-relaxed transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20';

export const ADMIN_LABEL_CLASS =
  'block text-[11.5px] sm:text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5';

/**
 * Accessible Touch-Friendly Switch Toggle Card for Mobile & Desktop Forms
 */
interface AdminToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  className?: string;
}

export const AdminToggle: React.FC<AdminToggleProps> = ({
  checked,
  onChange,
  label,
  description,
  className = '',
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-colors ${
        checked
          ? 'border-emerald-200 bg-[#F4FAF7]'
          : 'border-slate-200 bg-slate-50/70 hover:bg-slate-50'
      } ${className}`}
    >
      <div className="min-w-0 flex-1">
        <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">{label}</p>
        {description && (
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 leading-snug">
            {description}
          </p>
        )}
      </div>

      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-emerald-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </span>
    </button>
  );
};

/**
 * Mobile Search Input for Admin Data Tables & Card Lists
 */
interface AdminSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const AdminSearchInput: React.FC<AdminSearchInputProps> = ({
  value,
  onChange,
  placeholder = 'Cari data...',
  className = '',
}) => {
  return (
    <div className={`relative min-w-0 ${className}`}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full min-w-0 rounded-xl border border-slate-200 bg-[#F4FAF7]/60 pl-10 pr-9 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[44px] sm:min-h-[40px]"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Bersihkan pencarian"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

/**
 * Mobile Bottom-Sheet & Desktop Centered Modal for Admin Forms and Detail Previews.
 * Locks background body scroll, supports Escape key, and keeps Header & Footer pinned.
 */
interface AdminModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const MAX_WIDTH_MAP: Record<NonNullable<AdminModalProps['maxWidth']>, string> = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-3xl',
};

export const AdminModal: React.FC<AdminModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 'lg',
  footer,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className={`relative z-10 flex max-h-[92dvh] sm:max-h-[90dvh] w-full ${MAX_WIDTH_MAP[maxWidth]} flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-emerald-100 bg-white shadow-2xl`}
          >
            {/* Mobile Drag Handle */}
            <div className="sm:hidden flex justify-center bg-[#F4FAF7] pt-2.5">
              <span className="h-1.5 w-12 rounded-full bg-slate-300" />
            </div>

            {/* Pinned Modal Header */}
            <div className="flex items-center justify-between gap-3 border-b border-emerald-100/80 bg-[#F4FAF7] px-4 sm:px-6 py-3.5 sm:py-4 shrink-0">
              <div className="min-w-0">
                <h3 className="truncate text-base sm:text-lg font-extrabold text-slate-900">
                  {title}
                </h3>
                {subtitle && (
                  <p className="truncate text-xs text-slate-500 mt-0.5">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:border-emerald-200 hover:text-slate-800 transition-colors"
                aria-label="Tutup modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div
              className={`flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 ${
                footer ? '' : 'pb-safe'
              }`}
            >
              {children}
            </div>

            {/* Pinned Modal Footer */}
            {footer && (
              <div className="shrink-0 border-t border-slate-100 bg-slate-50/95 px-4 sm:px-6 py-3.5 pb-safe">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
