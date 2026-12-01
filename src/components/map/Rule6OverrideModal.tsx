import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useRoadmap } from '../../store/RoadmapContext';

interface Rule6OverrideModalProps {
  phaseId: number | null;
  missingPrereqIds: number[];
  onConfirm: (phaseId: number) => void;
  onClose: () => void;
}

export const Rule6OverrideModal: React.FC<Rule6OverrideModalProps> = ({
  phaseId,
  missingPrereqIds,
  onConfirm,
  onClose,
}) => {
  const { activeRoadmap } = useRoadmap();
  const [ackChecked, setAckChecked] = useState(false);

  if (phaseId === null) return null;

  const targetPhase = activeRoadmap.phases.find((p) => p.id === phaseId);
  if (!targetPhase) return null;

  const prereqLabels = missingPrereqIds
    .map((id) => activeRoadmap.phases.find((p) => p.id === id)?.title ?? `Phase ${id}`)
    .join(', ');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rule6-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-xl border border-[var(--status-warning)] bg-[var(--bg-surface)] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-[var(--status-warning)] shrink-0" aria-hidden="true" />
            <h2 id="rule6-title" className="font-display text-base font-bold text-[var(--text-primary)]">
              Rule 6 Warning: Manual Phase Override
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Rule 6 warning"
            className="rounded-md p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>
            <strong className="text-[var(--text-primary)]">Rule 6 — Do not pass a checkpoint you have not earned.</strong>{' '}
            Each phase ends with a test. If you cannot do it, spend more time, do not skip ahead.
          </p>
          <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-xs">
            <span className="font-semibold text-[var(--text-primary)]">Target:</span> {targetPhase.title}
            <br />
            <span className="font-semibold text-[var(--status-warning)]">Pending Checkpoint(s):</span> {prereqLabels}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Only override if you have already completed the prerequisite material offline or are auditing ahead for university coursework.
          </p>
        </div>

        <label className="mt-4 flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={ackChecked}
            onChange={(e) => setAckChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--status-warning)]"
          />
          <span className="text-xs text-[var(--text-primary)]">
            I understand Rule 6 and will still earn every prerequisite checkpoint honestly.
          </span>
        </label>

        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border-strong)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
          >
            Stay Disciplined
          </button>
          <button
            type="button"
            disabled={!ackChecked}
            onClick={() => {
              onConfirm(phaseId);
              setAckChecked(false);
              onClose();
            }}
            className="rounded-lg bg-[var(--status-warning)] px-4 py-2 text-xs font-semibold text-slate-950 disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 transition"
          >
            Override &amp; Unlock Phase {phaseId}
          </button>
        </div>
      </div>
    </div>
  );
};
