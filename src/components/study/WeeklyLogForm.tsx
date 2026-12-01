import React, { useState } from 'react';
import { Copy, Save } from 'lucide-react';
import { toLocalDateIso } from '../../lib/dates';
import { useRoadmap } from '../../store/RoadmapContext';

interface WeeklyLogFormProps {
  onCopyMarkdown: (title: string, text: string) => void;
}

export const WeeklyLogForm: React.FC<WeeklyLogFormProps> = ({ onCopyMarkdown }) => {
  const { state, weekInfo, hoursThisWeek, weeklyTarget, nextAction, saveWeeklyLog } = useRoadmap();
  const todayIso = toLocalDateIso();

  const [wlWeek, setWlWeek] = useState<number>(weekInfo.currentWeek);
  const [wlDate, setWlDate] = useState<string>(todayIso);
  const [wlPhaseStep, setWlPhaseStep] = useState<string>(
    `Phase ${nextAction.phase.id}, Step ${nextAction.step.id}`,
  );
  const [wlPlanned, setWlPlanned] = useState<string>(`${weeklyTarget.minHours}h`);
  const [wlActual, setWlActual] = useState<string>(`${hoursThisWeek}h`);
  const [wlRead, setWlRead] = useState<string>('');
  const [wlSolved, setWlSolved] = useState<string>('');
  const [wlBlankFile, setWlBlankFile] = useState<string>(() => {
    const latest = state.blankFileAttempts[0];
    return latest ? `${latest.passed ? 'Pass' : 'Fail'} — ${latest.taskTitle}` : '';
  });
  const [wlConfused, setWlConfused] = useState<string>('');
  const [wlAnki, setWlAnki] = useState<string>(
    `${state.flashcardReviews.length} total reviews · ${state.flashcards.length} cards`,
  );
  const [wlNextWeek, setWlNextWeek] = useState<string>('');

  const handleSaveWeekly = (e: React.FormEvent) => {
    e.preventDefault();
    saveWeeklyLog({
      id: `wlog-${wlWeek}-${wlDate}`,
      weekNumber: Number(wlWeek) || weekInfo.currentWeek,
      date: wlDate,
      phaseStep: wlPhaseStep.trim(),
      hoursPlanned: wlPlanned.trim(),
      hoursActual: wlActual.trim(),
      readStudied: wlRead.trim(),
      solvedBuilt: wlSolved.trim(),
      blankFileResult: wlBlankFile.trim(),
      confusedAndFix: wlConfused.trim(),
      ankiStats: wlAnki.trim(),
      nextWeekPlan: wlNextWeek.trim(),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCopyWeeklyMd = () => {
    const md = [
      `## Week ${wlWeek} Log (Sunday ${wlDate})`,
      `- **Phase & Step:** ${wlPhaseStep}`,
      `- **Hours planned / actual:** ${wlPlanned} / ${wlActual}`,
      `- **What I read or studied:** ${wlRead}`,
      `- **What I solved or built (GitHub links):** ${wlSolved}`,
      `- **Friday blank-file test result:** ${wlBlankFile}`,
      `- **What confused me and how I fixed it:** ${wlConfused}`,
      `- **Anki cards reviewed / accuracy:** ${wlAnki}`,
      `- **Next week focus & plan:** ${wlNextWeek}`,
    ].join('\n');
    onCopyMarkdown(`Week ${wlWeek} Log`, md);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <form
        onSubmit={handleSaveWeekly}
        className="lg:col-span-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Part D.1 Weekly Log (Every Sunday, 15 Minutes)
          </h3>
          <button
            type="button"
            onClick={handleCopyWeeklyMd}
            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1 text-xs text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Markdown
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <div>
            <label htmlFor="wl-week" className="block text-[11px] text-[var(--text-muted)] mb-1">
              Week #
            </label>
            <input
              id="wl-week"
              type="number"
              min={1}
              max={weekInfo.totalWeeks}
              value={wlWeek}
              onChange={(e) => setWlWeek(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 font-mono-num text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label htmlFor="wl-date" className="block text-[11px] text-[var(--text-muted)] mb-1">
              Sunday Date
            </label>
            <input
              id="wl-date"
              type="date"
              value={wlDate}
              onChange={(e) => setWlDate(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 font-mono-num text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label htmlFor="wl-planned" className="block text-[11px] text-[var(--text-muted)] mb-1">
              Hours Planned
            </label>
            <input
              id="wl-planned"
              type="text"
              value={wlPlanned}
              onChange={(e) => setWlPlanned(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 font-mono-num text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label htmlFor="wl-actual" className="block text-[11px] text-[var(--text-muted)] mb-1">
              Hours Actual
            </label>
            <input
              id="wl-actual"
              type="text"
              value={wlActual}
              onChange={(e) => setWlActual(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 font-mono-num text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="wl-phase-step" className="block text-[11px] text-[var(--text-muted)] mb-1">
              1. Phase &amp; step
            </label>
            <input
              id="wl-phase-step"
              type="text"
              value={wlPhaseStep}
              onChange={(e) => setWlPhaseStep(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label htmlFor="wl-anki" className="block text-[11px] text-[var(--text-muted)] mb-1">
              7. Anki cards reviewed / accuracy
            </label>
            <input
              id="wl-anki"
              type="text"
              value={wlAnki}
              onChange={(e) => setWlAnki(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label htmlFor="wl-read" className="block text-[11px] text-[var(--text-muted)] mb-1">
              3. What I read or studied
            </label>
            <textarea
              id="wl-read"
              rows={2}
              value={wlRead}
              onChange={(e) => setWlRead(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label htmlFor="wl-solved" className="block text-[11px] text-[var(--text-muted)] mb-1">
              4. What I solved or built (GitHub links)
            </label>
            <textarea
              id="wl-solved"
              rows={2}
              value={wlSolved}
              onChange={(e) => setWlSolved(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label htmlFor="wl-bf" className="block text-[11px] text-[var(--text-muted)] mb-1">
              5. Friday blank-file test result
            </label>
            <input
              id="wl-bf"
              type="text"
              value={wlBlankFile}
              onChange={(e) => setWlBlankFile(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label htmlFor="wl-confused" className="block text-[11px] text-[var(--text-muted)] mb-1">
              6. What confused me &amp; how I fixed it
            </label>
            <input
              id="wl-confused"
              type="text"
              value={wlConfused}
              onChange={(e) => setWlConfused(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="wl-next" className="block text-[11px] text-[var(--text-muted)] mb-1">
            8. What I am doing next week
          </label>
          <input
            id="wl-next"
            type="text"
            value={wlNextWeek}
            onChange={(e) => setWlNextWeek(e.target.value)}
            placeholder="Concrete next step & project target"
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Save Week {wlWeek} Log
        </button>
      </form>

      <aside className="lg:col-span-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
          Saved Weekly Logs ({state.weeklyLogs.length})
        </h3>
        {state.weeklyLogs.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">No Sunday logs saved yet.</p>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {state.weeklyLogs.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 space-y-1 text-xs"
              >
                <div className="flex justify-between font-mono-num text-[11px] text-[var(--accent-primary)]">
                  <span>Week {item.weekNumber} · {item.date}</span>
                  <span>{item.hoursActual} / {item.hoursPlanned}</span>
                </div>
                <p className="font-semibold text-[var(--text-primary)]">{item.phaseStep}</p>
                {item.nextWeekPlan && (
                  <p className="text-[var(--text-secondary)]">Next: {item.nextWeekPlan}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
};
