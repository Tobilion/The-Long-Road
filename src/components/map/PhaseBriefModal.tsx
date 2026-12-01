import React, { useEffect } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  CircleDot,
  Lock,
  PlayCircle,
  ShieldAlert,
  Swords,
  X,
} from 'lucide-react';
import {
  getPhaseNodeState,
  getStepNodeState,
  isPhaseCheckpointPassed,
  isPhaseUnlocked,
} from '../../lib/progression';
import { useRoadmap } from '../../store/RoadmapContext';

interface PhaseBriefModalProps {
  phaseId: number | null;
  onClose: () => void;
  onRequestOverride: (phaseId: number, missingPrereqIds: number[]) => void;
}

export const PhaseBriefModal: React.FC<PhaseBriefModalProps> = ({
  phaseId,
  onClose,
  onRequestOverride,
}) => {
  const {
    activeRoadmap,
    state,
    openPhase,
    launchQuizArena,
  } = useRoadmap();

  useEffect(() => {
    if (phaseId === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phaseId, onClose]);

  if (phaseId === null) return null;

  const roadmapId = activeRoadmap.meta.id;
  const phases = activeRoadmap.phases;
  const phase = phases.find((p) => p.id === phaseId);
  if (!phase) return null;

  const unlockInfo = isPhaseUnlocked(phase.id, phases, state, roadmapId);
  const nodeState = getPhaseNodeState(phase, phases, state, roadmapId);
  const checkpointPassed = isPhaseCheckpointPassed(phase, state.checkpoints);
  const phaseCode = phase.code ?? `${activeRoadmap.meta.phasePrefix}${phase.id}`;
  const completedSteps = phase.steps.filter((s) => state.steps[s.id]?.completed).length;
  const bossBest = state.quizStats?.phaseBestScores?.[phase.id];

  const statusMeta =
    nodeState === 'complete'
      ? { label: 'Complete', color: 'text-[var(--status-complete)]', Icon: CheckCircle2 }
      : nodeState === 'in-progress'
        ? { label: 'In Progress', color: 'text-[var(--status-progress)]', Icon: PlayCircle }
        : nodeState === 'available'
          ? { label: 'Available', color: 'text-[var(--accent-primary)]', Icon: CircleDot }
          : { label: 'Locked', color: 'text-[var(--text-muted)]', Icon: Lock };

  const StatusIcon = statusMeta.Icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="phase-brief-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-6 py-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num text-[var(--text-muted)]">
              <span className="font-semibold text-[var(--accent-primary)]">{phaseCode}</span>
              <span aria-hidden="true">·</span>
              <span>{phase.weeks}</span>
              <span aria-hidden="true">·</span>
              <span>{phase.effort}</span>
              <span aria-hidden="true">·</span>
              <span className={`inline-flex items-center gap-1 font-semibold ${statusMeta.color}`}>
                <StatusIcon className="w-3.5 h-3.5" aria-hidden="true" />
                {statusMeta.label}
              </span>
            </div>
            <h2
              id="phase-brief-title"
              className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] [text-wrap:balance]"
            >
              {phase.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close phase brief"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5">
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{phase.goal}</p>

          {/* Readiness Summary Row */}
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-[var(--bg-inset)] p-3 border border-[var(--border-subtle)]">
              <p className="text-[11px] text-[var(--text-muted)]">Steps Proved</p>
              <p className="mt-1 font-mono-num text-base font-bold text-[var(--text-primary)]">
                {completedSteps} / {phase.steps.length}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--bg-inset)] p-3 border border-[var(--border-subtle)]">
              <p className="text-[11px] text-[var(--text-muted)]">Checkpoint Gate</p>
              <p
                className={`mt-1 font-mono-num text-sm font-bold ${
                  checkpointPassed ? 'text-[var(--status-complete)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {checkpointPassed ? 'Cleared' : `${phase.checkpoint.length} Checks`}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--bg-inset)] p-3 border border-[var(--border-subtle)]">
              <p className="text-[11px] text-[var(--text-muted)]">Boss Exam</p>
              <p
                className={`mt-1 font-mono-num text-sm font-bold ${
                  bossBest?.passed ? 'text-[var(--status-complete)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {bossBest ? `${bossBest.score}/${bossBest.total}` : 'Unattempted'}
              </p>
            </div>
          </div>

          {/* Lock Diagnostic Notice */}
          {nodeState === 'locked' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--status-warning)]/40 bg-[var(--status-warning)]/10 px-4 py-3 text-xs">
              <div>
                <p className="font-semibold text-[var(--status-warning)]">
                  Prerequisites Incomplete
                </p>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  Clear checkpoint{unlockInfo.missingPrereqIds.length > 1 ? 's' : ''} in{' '}
                  <span className="font-mono-num font-semibold">
                    {unlockInfo.missingPrereqIds
                      .map((id) => phases.find((p) => p.id === id)?.code ?? `Phase ${id}`)
                      .join(', ')}
                  </span>{' '}
                  first, or inspect with a Rule 6 manual override.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestOverride(phase.id, unlockInfo.missingPrereqIds);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--status-warning)] px-3 py-1.5 font-semibold text-[var(--status-warning)] hover:bg-[var(--status-warning)]/15 cursor-pointer shrink-0"
              >
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                Manual Override
              </button>
            </div>
          )}

          {/* Interactive Step Readiness Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <h3 className="font-display font-bold text-[var(--text-primary)]">
                Steps in {phaseCode} (Click any step to jump straight in)
              </h3>
              <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                {phase.projects.length} Project{phase.projects.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] overflow-hidden">
              {phase.steps.map((step, idx) => {
                const sState = getStepNodeState(phase, idx, phases, state, roadmapId);
                const sDone = sState === 'complete';
                const sAvail = sState === 'available' || sState === 'in-progress';
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      openPhase(phase.id, step.id);
                    }}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-xs hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[var(--text-primary)] truncate">
                        <span className="font-mono-num text-[var(--accent-primary)] mr-2">
                          {step.id}
                        </span>
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)] truncate">
                        {step.done}
                      </p>
                    </div>
                    <span
                      className={`font-mono-num text-[11px] font-semibold shrink-0 ${
                        sDone
                          ? 'text-[var(--status-complete)]'
                          : sAvail
                            ? 'text-[var(--accent-primary)]'
                            : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {sDone ? 'Proved' : sState === 'in-progress' ? 'Active' : sAvail ? 'Open ->' : 'Queued'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {phase.projects.length > 0 && (
            <div className="text-xs text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)]">Key Projects: </span>
              {phase.projects.slice(0, 3).map((p) => p.name).join(' · ')}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-inset)] px-6 py-4 rounded-b-2xl">
          <button
            type="button"
            onClick={() => {
              onClose();
              launchQuizArena('boss', phase.id);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
          >
            <Swords className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            Take {phaseCode} Boss Quiz
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              openPhase(phase.id);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition-colors cursor-pointer"
          >
            Open Full {phaseCode} View
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
