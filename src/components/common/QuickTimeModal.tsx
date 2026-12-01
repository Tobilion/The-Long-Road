import React, { useEffect, useMemo, useState } from 'react';
import { Clock, X } from 'lucide-react';
import { toLocalDateIso } from '../../lib/dates';
import { isPhaseUnlocked } from '../../lib/progression';
import { useRoadmap } from '../../store/RoadmapContext';

interface QuickTimeModalProps {
  open: boolean;
  onClose: () => void;
  defaultStepId?: string;
}

export const QuickTimeModal: React.FC<QuickTimeModalProps> = ({
  open,
  onClose,
  defaultStepId,
}) => {
  const { state, activeRoadmap, nextAction, logStepTime } = useRoadmap();
  const [stepId, setStepId] = useState<string>(defaultStepId ?? nextAction.step.id);
  const [hours, setHours] = useState<string>('1.5');
  const [date, setDate] = useState<string>(toLocalDateIso());
  const [note, setNote] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setStepId(defaultStepId ?? nextAction.step.id);
    }
  }, [open, defaultStepId, nextAction.step.id]);

  const unlockedSteps = useMemo(() => {
    const items: { id: string; phaseId: number; label: string }[] = [];
    for (const phase of activeRoadmap.phases) {
      const { unlocked } = isPhaseUnlocked(
        phase.id,
        activeRoadmap.phases,
        state,
        activeRoadmap.meta.id,
      );
      if (!unlocked) continue;
      for (const step of phase.steps) {
        items.push({
          id: step.id,
          phaseId: phase.id,
          label: `${phase.code ?? `P${phase.id}`} · Step ${step.id}: ${step.title}`,
        });
      }
    }
    return items;
  }, [activeRoadmap, state]);

  if (!open) return null;

  const selectedEntry = unlockedSteps.find((s) => s.id === stepId) ?? unlockedSteps[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedEntry) {
      setError('Select an unlocked step first.');
      return;
    }
    const parsedHours = Number(hours);
    const res = logStepTime(selectedEntry.id, selectedEntry.phaseId, parsedHours, note, date);
    if (!res.ok) {
      setError(res.error ?? 'Invalid hours.');
      return;
    }
    setNote('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-log-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 id="quick-log-title" className="font-display text-base font-semibold text-[var(--text-primary)]">
              Log Study Time
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close time log dialog"
            className="rounded-md p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="log-step-select" className="block text-xs font-medium text-[var(--text-secondary)]">
              Step
            </label>
            <select
              id="log-step-select"
              value={selectedEntry?.id ?? ''}
              onChange={(e) => setStepId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              {unlockedSteps.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="log-hours-input" className="block text-xs font-medium text-[var(--text-secondary)]">
                Hours
              </label>
              <input
                id="log-hours-input"
                type="number"
                step="0.25"
                min="0.1"
                max="24"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                required
                className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 font-mono-num text-sm text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label htmlFor="log-date-input" className="block text-xs font-medium text-[var(--text-secondary)]">
                Date
              </label>
              <input
                id="log-date-input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 font-mono-num text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="log-note-input" className="block text-xs font-medium text-[var(--text-secondary)]">
              What did you build or prove? (optional)
            </label>
            <input
              id="log-note-input"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Solved Bandit levels 0-6 from terminal"
              className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[var(--status-danger)]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[var(--border-strong)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)]"
            >
              Save Time Log
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
