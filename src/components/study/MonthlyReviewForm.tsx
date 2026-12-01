import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { PART_D_MONTHLY_QUESTIONS } from '../../data/ranks';
import { toLocalDateIso } from '../../lib/dates';
import { useRoadmap } from '../../store/RoadmapContext';

export const MonthlyReviewForm: React.FC = () => {
  const { state, saveMonthlyReview } = useRoadmap();
  const todayIso = toLocalDateIso();

  const [monthLabel, setMonthLabel] = useState<string>(todayIso.slice(0, 7));
  const [monthlyChecks, setMonthlyChecks] = useState<boolean[]>(
    PART_D_MONTHLY_QUESTIONS.map(() => false),
  );
  const [monthlyNotes, setMonthlyNotes] = useState<string>('');

  const handleSaveMonthly = (e: React.FormEvent) => {
    e.preventDefault();
    saveMonthlyReview({
      id: `mrev-${monthLabel}`,
      monthLabel: monthLabel.trim() || todayIso.slice(0, 7),
      checks: monthlyChecks,
      notes: monthlyNotes.trim(),
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <form
        onSubmit={handleSaveMonthly}
        className="lg:col-span-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Part D.2 Monthly Review Checklist
          </h3>
          <input
            aria-label="Review month"
            type="month"
            value={monthLabel}
            onChange={(e) => setMonthLabel(e.target.value)}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1 font-mono-num text-xs text-[var(--text-primary)]"
          />
        </div>

        <div className="space-y-2">
          {PART_D_MONTHLY_QUESTIONS.map((q, idx) => (
            <label
              key={idx}
              className="flex items-start gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-xs text-[var(--text-secondary)] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={Boolean(monthlyChecks[idx])}
                onChange={() =>
                  setMonthlyChecks((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                }
                className="mt-0.5 h-4 w-4 accent-[var(--accent-primary)] shrink-0"
              />
              <span>{q}</span>
            </label>
          ))}
        </div>

        <div>
          <label htmlFor="monthly-notes" className="block text-[11px] text-[var(--text-muted)] mb-1">
            Honest Audit Notes (schedule fixes, weakest 3 topics, sleep &amp; health check)
          </label>
          <textarea
            id="monthly-notes"
            rows={4}
            value={monthlyNotes}
            onChange={(e) => setMonthlyNotes(e.target.value)}
            placeholder="Write your honest monthly answers here..."
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Save {monthLabel} Review
        </button>
      </form>

      <aside className="lg:col-span-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
          Saved Monthly Reviews ({state.monthlyReviews.length})
        </h3>
        {state.monthlyReviews.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">No monthly reviews saved yet.</p>
        ) : (
          <div className="space-y-2">
            {state.monthlyReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-xs space-y-1"
              >
                <p className="font-mono-num font-bold text-[var(--accent-primary)]">
                  {rev.monthLabel} · {rev.checks.filter(Boolean).length}/5 audited
                </p>
                <p className="text-[var(--text-secondary)]">{rev.notes || 'Checklist verified.'}</p>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
};
