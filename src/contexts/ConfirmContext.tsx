import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, HelpCircle, Trash2, X } from 'lucide-react';

export type ConfirmVariant = 'danger' | 'warning' | 'info';

export interface ConfirmOptions {
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmVariant;
}

interface ConfirmContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const ConfirmContext = createContext<ConfirmContextValue | undefined>(undefined);

const VARIANT_META: Record<
  ConfirmVariant,
  {
    icon: React.FC<{ className?: string }>;
    iconWrap: string;
    confirmBtn: string;
  }
> = {
  danger: {
    icon: Trash2,
    iconWrap: 'bg-rose-50 text-rose-600 border-rose-200',
    confirmBtn: 'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500/30',
  },
  warning: {
    icon: AlertTriangle,
    iconWrap: 'bg-amber-50 text-amber-600 border-amber-200',
    confirmBtn: 'bg-amber-600 text-white hover:bg-amber-700 focus:ring-amber-500/30',
  },
  info: {
    icon: HelpCircle,
    iconWrap: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    confirmBtn: 'bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500/30',
  },
};

export const ConfirmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback((opts: ConfirmOptions) => {
    setOptions(opts);
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  const handleClose = useCallback((result: boolean) => {
    setOptions(null);
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
  }, []);

  const variant: ConfirmVariant = options?.variant ?? 'danger';
  const meta = VARIANT_META[variant];
  const Icon = meta.icon;

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}

      <AnimatePresence>
        {options && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => handleClose(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl"
            >
              <button
                type="button"
                onClick={() => handleClose(false)}
                aria-label="Tutup dialog konfirmasi"
                className="absolute right-4 top-4 rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="p-6 space-y-4">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${meta.iconWrap}`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <div className="space-y-1.5 pr-4">
                  <h3
                    id="confirm-dialog-title"
                    className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug"
                  >
                    {options.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {options.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/80 px-6 py-3.5">
                <button
                  type="button"
                  onClick={() => handleClose(false)}
                  className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  {options.cancelText || 'Batal'}
                </button>
                <button
                  type="button"
                  onClick={() => handleClose(true)}
                  className={`min-h-[40px] rounded-xl px-4 py-2 text-xs sm:text-sm font-bold shadow-xs focus:outline-none focus:ring-2 transition-colors ${meta.confirmBtn}`}
                >
                  {options.confirmText || 'Ya, Lanjutkan'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </ConfirmContext.Provider>
  );
};

export function useConfirm(): (options: ConfirmOptions) => Promise<boolean> {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error('useConfirm harus digunakan di dalam ConfirmProvider');
  }
  return ctx.confirm;
}
