import React, { useEffect, useState } from 'react';
import { useRoadmap } from '../../store/RoadmapContext';

const BOOT_MESSAGES = [
  'INIT / WORKSPACE REGISTRY CHECK',
  'MOUNTING 4 ISOLATED CURRICULUM TRACKS',
  'VERIFYING LOCAL DETERMINISTIC TELEMETRY',
  'COCKPIT READY',
];

export const KernelBootOverlay: React.FC = () => {
  const { bootDismissed, dismissBoot } = useRoadmap();
  const [stepIdx, setStepIdx] = useState(0);
  const [progress, setProgress] = useState(18);

  useEffect(() => {
    if (bootDismissed) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      dismissBoot();
      return;
    }

    const t1 = setTimeout(() => {
      setStepIdx(1);
      setProgress(48);
    }, 240);
    const t2 = setTimeout(() => {
      setStepIdx(2);
      setProgress(79);
    }, 520);
    const t3 = setTimeout(() => {
      setStepIdx(3);
      setProgress(100);
    }, 800);
    const t4 = setTimeout(() => {
      dismissBoot();
    }, 1050);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [bootDismissed, dismissBoot]);

  if (bootDismissed) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)] px-6"
      role="status"
      aria-label="Initializing Engineering Cockpit"
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl">
        <div className="flex items-center justify-between text-xs font-mono-num text-[var(--text-muted)]">
          <span>AI-OS COCKPIT // BOOT</span>
          <button
            type="button"
            onClick={dismissBoot}
            className="text-[var(--accent-primary)] hover:underline font-medium"
          >
            Skip
          </button>
        </div>

        <div className="mt-5 flex items-center gap-4">
          <div className="relative h-12 w-12 shrink-0 flex items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] text-[var(--accent-primary)]">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-6 w-6" aria-hidden="true">
              <circle cx="12" cy="12" r="8" />
              <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
              <circle cx="12" cy="12" r="2" fill="currentColor" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-base font-bold tracking-tight text-[var(--text-primary)]">
              Engineering Training Cockpit
            </h1>
            <p className="mt-1 font-mono-num text-xs text-[var(--accent-primary)] truncate">
              {BOOT_MESSAGES[stepIdx]}
            </p>
          </div>
        </div>

        <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-inset)]">
          <div
            className="h-full bg-[var(--accent-primary)] transition-all duration-200 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between font-mono-num text-[11px] text-[var(--text-muted)]">
          <span>Master · Platform · NetSec · Classic</span>
          <span>{progress}%</span>
        </div>
      </div>
    </div>
  );
};
