import React, { useState } from 'react';
import { Clock, FileText } from 'lucide-react';
import { SafeMarkdown } from '../common/SafeMarkdown';

interface StepNotesAndTimeProps {
  stepId: string;
  phaseId: number;
  notes: string;
  hoursLogged: number;
  isLocked: boolean;
  onUpdateNotes: (stepId: string, notes: string) => void;
  onLogTime: (
    stepId: string,
    phaseId: number,
    hours: number,
    note: string,
  ) => { ok: boolean; error?: string };
}

export const StepNotesAndTime: React.FC<StepNotesAndTimeProps> = ({
  stepId,
  phaseId,
  notes,
  hoursLogged,
  isLocked,
  onUpdateNotes,
  onLogTime,
}) => {
  const [notesMode, setNotesMode] = useState<'edit' | 'preview'>('edit');
  const [hoursInput, setHoursInput] = useState('1.0');
  const [timeNoteInput, setTimeNoteInput] = useState('');
  const [timeError, setTimeError] = useState<string | null>(null);

  const handleLogTime = (e: React.FormEvent) => {
    e.preventDefault();
    setTimeError(null);
    const res = onLogTime(stepId, phaseId, Number(hoursInput), timeNoteInput);
    if (!res.ok) {
      setTimeError(res.error ?? 'Invalid study hours.');
      return;
    }
    setTimeNoteInput('');
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <h4 className="font-display text-xs font-semibold text-[var(--text-primary)]">
              Step Notes (Markdown)
            </h4>
          </div>
          <div className="flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
            <button
              type="button"
              onClick={() => setNotesMode('edit')}
              className={`rounded px-2 py-0.5 text-[11px] font-medium cursor-pointer ${
                notesMode === 'edit'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              Write
            </button>
            <button
              type="button"
              onClick={() => setNotesMode('preview')}
              className={`rounded px-2 py-0.5 text-[11px] font-medium cursor-pointer ${
                notesMode === 'preview'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              Preview
            </button>
          </div>
        </div>

        {notesMode === 'edit' ? (
          <textarea
            aria-label={`Markdown notes for Step ${stepId}`}
            rows={4}
            value={notes}
            onChange={(e) => onUpdateNotes(stepId, e.target.value)}
            placeholder="Write commands, concepts in your own words, or bugs you fixed..."
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 font-mono-num text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        ) : (
          <div className="min-h-[92px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            {notes.trim() ? (
              <div className="space-y-1">
                <SafeMarkdown text={notes} />
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">
                No notes yet. Switch to Write to capture concepts in your own words.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <h4 className="font-display text-xs font-semibold text-[var(--text-primary)]">
                Log Time on Step {stepId}
              </h4>
            </div>
            <span className="font-mono-num text-xs font-semibold text-[var(--text-secondary)]">
              Total: {hoursLogged}h
            </span>
          </div>

          <form onSubmit={handleLogTime} className="space-y-2.5">
            <div className="flex items-center gap-2">
              <input
                aria-label={`Hours spent on Step ${stepId}`}
                type="number"
                step="0.25"
                min="0.1"
                max="24"
                disabled={isLocked}
                value={hoursInput}
                onChange={(e) => setHoursInput(e.target.value)}
                className="w-20 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-num text-xs text-[var(--text-primary)] disabled:opacity-50"
              />
              <input
                aria-label={`Session note for Step ${stepId}`}
                type="text"
                disabled={isLocked}
                value={timeNoteInput}
                onChange={(e) => setTimeNoteInput(e.target.value)}
                placeholder="Session focus (optional)"
                className="flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isLocked}
                className="rounded-lg border border-[var(--accent-primary)] bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-contrast)] disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
              >
                + Log
              </button>
            </div>
            {timeError && (
              <p role="alert" className="text-xs text-[var(--status-danger)]">
                {timeError}
              </p>
            )}
          </form>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {[0.5, 1, 1.5, 2].map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={isLocked}
              onClick={() => onLogTime(stepId, phaseId, preset, `Quick ${preset}h block`)}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono-num text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] disabled:opacity-40 cursor-pointer"
            >
              +{preset}h
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
