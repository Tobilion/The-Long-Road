import React from 'react';
import { X, CheckCircle2, AlertTriangle, Info, AlertCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useRoadmap } from '../../store/RoadmapContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useRoadmap();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-2rem)] pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const icon =
            toast.variant === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--status-complete)]" aria-hidden="true" />
            ) : toast.variant === 'warning' ? (
              <AlertTriangle className="w-4 h-4 shrink-0 text-[var(--status-warning)]" aria-hidden="true" />
            ) : toast.variant === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-[var(--status-danger)]" aria-hidden="true" />
            ) : (
              <Info className="w-4 h-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
            );

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 shadow-lg"
            >
              <div className="mt-0.5">{icon}</div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-xs font-semibold text-[var(--text-primary)]">
                  {toast.title}
                </p>
                {toast.detail && (
                  <p className="mt-0.5 text-xs text-[var(--text-muted)] leading-snug">
                    {toast.detail}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label={`Dismiss notification: ${toast.title}`}
                className="shrink-0 rounded-md p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
