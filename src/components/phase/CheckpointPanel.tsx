import React from 'react';
import { AlertTriangle, CheckSquare, FileCode2, Square, Target } from 'lucide-react';
import { getQuestionsForPhase } from '../../data/quizzes';
import { isPhaseCheckpointPassed } from '../../lib/progression';
import { useRoadmap } from '../../store/RoadmapContext';
import type { RoadmapPhase } from '../../types/roadmap';

interface CheckpointPanelProps {
  phase: RoadmapPhase;
  phaseLocked: boolean;
}

export const CheckpointPanel: React.FC<CheckpointPanelProps> = ({ phase, phaseLocked }) => {
  const {
    state,
    blankFileStreak,
    toggleCheckpointItem,
    setActiveView,
    setStudyTab,
    launchQuizArena,
  } = useRoadmap();
  const passed = isPhaseCheckpointPassed(phase, state.checkpoints);
  const checkedCount = phase.checkpoint.filter(
    (_, idx) => Boolean(state.checkpoints[`${phase.id}:${idx}`]),
  ).length;
  const bossBest = state.quizStats.phaseBestScores[phase.id];
  const phaseQuizCount = getQuestionsForPhase(phase.id).length;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Checkpoint Checklist */}
      <section
        aria-label="Phase checkpoint checklist"
        className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Checkpoint (You may move on when you can do all of these)
          </h2>
          <span
            className={`font-mono-num text-xs font-semibold whitespace-nowrap ${
              passed ? 'text-[var(--status-complete)]' : 'text-[var(--text-muted)]'
            }`}
          >
            {checkedCount}/{phase.checkpoint.length}
          </span>
        </div>

        {/* Phase Boss Diagnostic Quiz Card */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3.5 py-2.5 text-xs">
          <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
            <Target className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
            Boss Quiz ({phaseQuizCount} Qs):{' '}
            <strong
              className={`font-mono-num ${
                bossBest?.passed ? 'text-[var(--status-complete)]' : 'text-[var(--text-primary)]'
              }`}
            >
              {bossBest
                ? `${bossBest.score}/${bossBest.total} (${bossBest.passed ? 'Passed' : 'Retry >=75%'})`
                : 'Not attempted'}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => launchQuizArena('boss', phase.id)}
            className="font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
          >
            Take Phase {phase.id} Boss Quiz
          </button>
        </div>

        {phase.id === 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3.5 py-2.5 text-xs">
            <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
              <FileCode2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
              Blank-File Test Streak:{' '}
              <strong className="font-mono-num text-[var(--text-primary)]">
                {blankFileStreak} / 4 consecutive passes
              </strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setStudyTab('blank-file');
                setActiveView('study');
              }}
              className="font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              Open Blank-File Lab
            </button>
          </div>
        )}

        <ul className="space-y-2.5">
          {phase.checkpoint.map((item, idx) => {
            const checked = Boolean(state.checkpoints[`${phase.id}:${idx}`]);
            return (
              <li key={idx}>
                <button
                  type="button"
                  disabled={phaseLocked}
                  onClick={() => toggleCheckpointItem(phase.id, idx)}
                  aria-pressed={checked}
                  className="flex w-full items-start gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-left text-xs text-[var(--text-secondary)] hover:border-[var(--accent-primary)] disabled:opacity-45 cursor-pointer transition-colors"
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-[var(--status-complete)] shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <Square className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <span className={checked ? 'text-[var(--text-primary)] font-medium' : ''}>
                    {item}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Common Traps */}
      <section
        aria-label="Common traps in this phase"
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[var(--status-warning)] shrink-0" aria-hidden="true" />
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Common Traps in This Phase
          </h2>
        </div>

        <ul className="mt-4 space-y-2.5">
          {phase.pitfalls.map((trap, idx) => (
            <li
              key={idx}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-xs text-[var(--text-secondary)] leading-relaxed"
            >
              {trap}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
