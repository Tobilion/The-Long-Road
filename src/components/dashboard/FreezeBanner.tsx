import React from 'react';
import { Lock } from 'lucide-react';
import { useRoadmap } from '../../store/RoadmapContext';

export const FreezeBanner: React.FC = () => {
  const { weekInfo, activeRoadmap } = useRoadmap();
  const freezeTotal = activeRoadmap.meta.freezeWeeks;

  if (!weekInfo.freezeActive) {
    return (
      <section
        aria-label="Roadmap Freeze completed"
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-[var(--status-complete)] shrink-0" aria-hidden="true" />
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              <strong className="font-display text-[var(--text-primary)]">{freezeTotal}-Week Roadmap Freeze Completed</strong>
              <span className="mx-2 text-[var(--text-muted)]" aria-hidden="true">·</span>
              Keep executing one phase and one resource at a time.
            </p>
          </div>
          <span className="font-mono-num text-xs font-semibold text-[var(--status-complete)]">
            {freezeTotal} / {freezeTotal} weeks
          </span>
        </div>
      </section>
    );
  }

  const elapsedWeeks = freezeTotal - weekInfo.freezeWeeksRemaining;

  return (
    <section
      aria-label="Roadmap Freeze countdown"
      className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] px-5 py-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Lock className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="font-display text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
              Roadmap Freeze Active — Execute Only, No New Roadmaps
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
              For the first {freezeTotal} weeks do NOT jump tracks or collect extra PDF lists. Execute {activeRoadmap.phases[0]?.code ?? 'Phase 0'} and {activeRoadmap.phases[1]?.code ?? 'Phase 1'} cleanly.
            </p>
          </div>
        </div>
        <div className="shrink-0 sm:text-right">
          <p className="font-mono-num text-lg font-bold text-[var(--accent-primary)]">
            {weekInfo.freezeWeeksRemaining}w left
          </p>
          <p className="font-mono-num text-[11px] text-[var(--text-muted)]">
            {elapsedWeeks} / {freezeTotal} weeks elapsed
          </p>
        </div>
      </div>
    </section>
  );
};
