import React from 'react';
import { CalendarSync, Play, TimerReset, Zap } from 'lucide-react';
import { toLocalDateIso } from '../../lib/dates';
import { useRoadmap } from '../../store/RoadmapContext';

export const RecoveryCard: React.FC = () => {
  const {
    state,
    schedule,
    nextAction,
    reanchorStartDate,
    setCatchUpMode,
    launchStudyTimer,
  } = useRoadmap();

  const totalHours = state.timeLogs.reduce((acc, item) => acc + item.hours, 0);
  const notStarted =
    schedule.completedStepsCount === 0 &&
    totalHours === 0 &&
    state.dsaProblems.length === 0 &&
    state.blankFileAttempts.length === 0;

  if (!notStarted && schedule.status !== 'behind') {
    return null;
  }

  const today = toLocalDateIso();
  const isDifferentFromToday = state.startDate !== today;

  return (
    <section
      aria-label="Schedule recovery and Day 1 reset"
      className="rounded-xl border border-[var(--status-warning)]/50 bg-[var(--bg-surface)] p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CalendarSync className="w-4 h-4 text-[var(--status-warning)] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
              {notStarted
                ? 'Haven\u2019t Started Yet? Lock In Clean Today'
                : 'Slacking Behind? Adjust Without Quitting (Rule A.7)'}
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-3xl">
            {notStarted
              ? `Your original plan started ${state.startDate}, and zero progress is logged yet. Don\u2019t carry fake debt from an empty calendar—either shift Day 1 to today (${today}) or spark a 2-minute session right now.`
              : `You are ${Math.abs(schedule.deltaSteps)} step${Math.abs(schedule.deltaSteps) === 1 ? '' : 's'} behind pace. Never skip checkpoints or start over with a new roadmap—re-anchor your start date, run a 2-minute micro-session, or turn on Catch-Up Pace.`}
          </p>
        </div>

        <span className="font-mono-num text-[11px] font-semibold text-[var(--status-warning)] whitespace-nowrap shrink-0">
          {notStarted ? 'Day 0 Reset Ready' : 'Recovery Active'}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => launchStudyTimer(2, nextAction.step.id)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition-colors cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" aria-hidden="true" />
          2-Minute Rule on Step {nextAction.step.id}
        </button>

        {isDifferentFromToday && (
          <button
            type="button"
            onClick={() => reanchorStartDate(today)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
          >
            <TimerReset className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            Make Today ({today}) My Day 1
          </button>
        )}

        <button
          type="button"
          onClick={() => setCatchUpMode(!state.catchUpMode)}
          aria-pressed={state.catchUpMode}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
            state.catchUpMode
              ? 'border-[var(--status-warning)] bg-[var(--status-warning)]/15 text-[var(--status-warning)]'
              : 'border-[var(--border-strong)] bg-[var(--bg-inset)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Zap className="w-3.5 h-3.5" aria-hidden="true" />
          {state.catchUpMode ? 'Catch-Up Sprint On (18h/wk)' : 'Enable Catch-Up Sprint (18h/wk)'}
        </button>
      </div>
    </section>
  );
};
