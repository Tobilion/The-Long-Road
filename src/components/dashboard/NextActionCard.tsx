import React from 'react';
import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useRoadmap } from '../../store/RoadmapContext';

export const NextActionCard: React.FC = () => {
  const { nextAction, state, openPhase } = useRoadmap();
  const { phase, step } = nextAction;
  const stepState = state.steps[step.id];

  return (
    <section
      aria-label="Next action"
      className="flex flex-col justify-between rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6"
    >
      <div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] font-mono-num">
          <span className="font-semibold text-[var(--accent-primary)]">Next Concrete Action</span>
          <span aria-hidden="true">·</span>
          <span>Phase {phase.id}</span>
          <span aria-hidden="true">·</span>
          <span>Step {step.id}</span>
          <span aria-hidden="true">·</span>
          <span>{phase.weeks}</span>
        </div>

        <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] [text-wrap:balance]">
          {step.title}
        </h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
            <p className="font-display text-[11px] font-semibold text-[var(--text-muted)]">
              Resource
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
              {step.resource}
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
            <p className="font-display text-[11px] font-semibold text-[var(--status-warning)]">
              Done When (Proof Required)
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
              {step.done}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          {stepState?.completed ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-[var(--status-complete)]" aria-hidden="true" />
              <span>All unlocked steps completed — verify checkpoint</span>
            </>
          ) : (
            <>
              <ShieldAlert className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                {stepState?.hoursLogged ? `${stepState.hoursLogged}h logged · ` : ''}
                One-sentence proof required to unlock Step {phase.steps[nextAction.stepIndex + 1]?.id ?? 'checkpoint'}
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => openPhase(phase.id, step.id)}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Open Step {step.id}
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
