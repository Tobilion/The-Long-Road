import React, { useEffect, useState } from 'react';
import { HelpCircle, Lightbulb, ShieldCheck, Sparkles, X } from 'lucide-react';
import {
  buildOfflineSocraticHint,
  validateAttemptBeforeHint,
  type HintResponse,
} from '../../lib/mentor';
import { useRoadmap } from '../../store/RoadmapContext';

export const MentorHintDrawer: React.FC = () => {
  const { mentorStep, closeMentor, recordMentorHintRequested } = useRoadmap();
  const [attempt, setAttempt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [hint, setHint] = useState<HintResponse | null>(null);

  useEffect(() => {
    setAttempt('');
    setError(null);
    setHint(null);
    setLoading(false);
  }, [mentorStep?.id]);

  if (!mentorStep) return null;

  const handleRequestHint = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const valid = validateAttemptBeforeHint(attempt);
    if (!valid.valid) {
      setError(valid.error ?? 'Describe what you tried first.');
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch('/api/mentor/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stepId: mentorStep.id,
          stepTitle: mentorStep.title,
          solve: mentorStep.solve,
          done: mentorStep.done,
          attempt,
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          fallback?: boolean;
          notice?: string;
          nudge?: string;
          debugQuestion?: string;
          verifyCheck?: string;
        };
        if (data.fallback || !data.nudge || !data.debugQuestion || !data.verifyCheck) {
          const offline = buildOfflineSocraticHint(mentorStep, attempt);
          setHint({
            ...offline,
            notice:
              data.notice ??
              'Gemini AI unavailable — showing deterministic Socratic offline hint.',
          });
          recordMentorHintRequested();
          return;
        }
        setHint({
          nudge: data.nudge,
          debugQuestion: data.debugQuestion,
          verifyCheck: data.verifyCheck,
          source: 'gemini',
        });
        recordMentorHintRequested();
        return;
      }
      const errJson = (await resp.json().catch(() => ({}))) as { error?: string };
      const offline = buildOfflineSocraticHint(mentorStep, attempt);
      setHint({
        ...offline,
        notice:
          errJson.error ??
          'Gemini AI unavailable — showing deterministic Socratic offline hint.',
      });
      recordMentorHintRequested();
    } catch {
      const offline = buildOfflineSocraticHint(mentorStep, attempt);
      setHint({
        ...offline,
        notice: 'Offline mode active — showing Socratic hint from step metadata.',
      });
      recordMentorHintRequested();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mentor-drawer-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-xl rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Hint-Only AI Mentor (Anti-Vibecoding)
            </div>
            <h2
              id="mentor-drawer-title"
              className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]"
            >
              Step {mentorStep.id}: {mentorStep.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeMentor}
            aria-label="Close Mentor Hint Drawer"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-xs text-[var(--text-secondary)]">
          <strong className="text-[var(--text-primary)]">Rule:</strong> No full exercise solutions or copy-paste answers. State what you tried or suspected first to unlock a directional nudge.
        </div>

        <form onSubmit={handleRequestHint} className="space-y-3">
          <div>
            <label
              htmlFor="mentor-attempt-input"
              className="block text-xs font-semibold text-[var(--text-primary)]"
            >
              What did you try, observe, or suspect?
            </label>
            <textarea
              id="mentor-attempt-input"
              rows={3}
              value={attempt}
              onChange={(e) => setAttempt(e.target.value)}
              placeholder="e.g., I tried tracing the pointer arithmetic on stack variables, but my gdb watchpoint fired on address 0x00 instead..."
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-xs text-[var(--text-primary)]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[var(--status-danger)]">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={closeMentor}
              className="rounded-lg border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
            >
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              {loading ? 'Thinking...' : 'Get Directional Hint'}
            </button>
          </div>
        </form>

        {hint && (
          <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
              <span>
                Source:{' '}
                <strong className="text-[var(--accent-primary)]">
                  {hint.source === 'gemini' ? 'Gemini Mentor (Hint-Only)' : 'Offline Socratic Engine'}
                </strong>
              </span>
            </div>

            {hint.notice && (
              <p className="rounded bg-[var(--bg-elevated)] px-3 py-1.5 text-[11px] text-[var(--text-muted)]">
                {hint.notice}
              </p>
            )}

            <div className="rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] p-3 text-xs">
              <div className="font-bold text-[var(--accent-primary)]">Directional Nudge</div>
              <p className="mt-1 text-[var(--text-primary)] leading-relaxed">{hint.nudge}</p>
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
                <HelpCircle className="h-3.5 w-3.5 text-[var(--status-warning)]" aria-hidden="true" />
                Diagnostic Question for Yourself
              </div>
              <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">{hint.debugQuestion}</p>
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-[var(--status-complete)]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Verification Bar
              </div>
              <p className="mt-1 text-[var(--text-secondary)]">{hint.verifyCheck}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
