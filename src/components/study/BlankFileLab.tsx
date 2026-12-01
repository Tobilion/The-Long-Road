import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  FileCode2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { toLocalDateIso } from '../../lib/dates';
import { useRoadmap } from '../../store/RoadmapContext';

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const BlankFileLab: React.FC = () => {
  const { activeRoadmap, state, weekInfo, blankFileStreak, nextAction, recordBlankFileAttempt } =
    useRoadmap();

  const [durationMinutes, setDurationMinutes] = useState<30 | 45 | 60>(45);
  const [secondsLeft, setSecondsLeft] = useState<number>(45 * 60);
  const [running, setRunning] = useState<boolean>(false);

  const [phaseId, setPhaseId] = useState<number>(nextAction.phase.id);
  const [taskTitle, setTaskTitle] = useState<string>('');
  const [honorPledged, setHonorPledged] = useState<boolean>(false);
  const [passed, setPassed] = useState<boolean>(true);
  const [reflection, setReflection] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const handleSelectDuration = (mins: 30 | 45 | 60) => {
    setRunning(false);
    setDurationMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const handleSubmitAttempt = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!honorPledged) {
      setFormError('Confirm the Honor Pledge first: no AI, no notes, blank file only.');
      return;
    }
    if (taskTitle.trim().length < 4) {
      setFormError('Name the problem or module you built from a blank file.');
      return;
    }
    if (!passed && reflection.trim().length < 10) {
      setFormError('On a Fail, write at least one sentence about the exact gap you uncovered.');
      return;
    }

    recordBlankFileAttempt({
      date: toLocalDateIso(),
      weekNumber: weekInfo.currentWeek,
      phaseId,
      taskTitle: taskTitle.trim(),
      durationMinutes,
      passed,
      honorPledged: true,
      reflection:
        reflection.trim() || 'Built and verified clean from a blank editor within the time limit.',
    });

    setTaskTitle('');
    setReflection('');
    setHonorPledged(false);
  };

  return (
    <div className="space-y-5">
      {/* Phase 1 Checkpoint Progress Banner */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileCode2 className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
              Blank-File Test Lab (Weekly 30–60 Min No-AI Drill)
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Every Friday/Sunday: close AI, notes, and tutorials. Write a clean module or problem from memory.
            Feeds Phase 1 Checkpoint (&ldquo;4 weeks in a row&rdquo;).
          </p>
        </div>

        <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-4 py-2.5 text-center shrink-0">
          <p className="font-mono-num text-[11px] text-[var(--text-muted)]">Consecutive Passes</p>
          <p className="font-mono-num text-xl font-bold text-[var(--accent-primary)]">
            {blankFileStreak} <span className="text-xs text-[var(--text-muted)]">/ 4 goal</span>
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Countdown Clock */}
        <section className="lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Exam Timer
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {([30, 45, 60] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => handleSelectDuration(m)}
                className={`rounded-lg border py-2 font-mono-num text-xs font-semibold cursor-pointer ${
                  durationMinutes === m
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-secondary)]'
                }`}
              >
                {m} min
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] p-6 text-center space-y-4">
            <p className="font-mono-num text-4xl sm:text-5xl font-bold text-[var(--text-primary)]">
              {formatClock(secondsLeft)}
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {running ? 'Pause' : 'Start Test'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(durationMinutes * 60);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
            Tip: Failing a Blank-File Test still awards +25 XP for honest self-diagnosis. A pass without the
            Honor Pledge is never accepted.
          </p>
        </section>

        {/* Submission Form */}
        <section className="lg:col-span-7 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <form onSubmit={handleSubmitAttempt} className="space-y-4">
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Record Blank-File Verdict (Week {weekInfo.currentWeek})
            </h3>

            <label className="flex items-start gap-2.5 rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] p-3 text-xs text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={honorPledged}
                onChange={(e) => setHonorPledged(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-[var(--accent-primary)] shrink-0"
              />
              <span>
                <strong className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                  Honor Pledge:
                </strong>{' '}
                I closed all AI assistants, notes, and previous code, and worked strictly in a blank file.
              </span>
            </label>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <label htmlFor="bf-phase" className="block text-[11px] text-[var(--text-muted)] mb-1">
                  Phase
                </label>
                <select
                  id="bf-phase"
                  value={phaseId}
                  onChange={(e) => setPhaseId(Number(e.target.value))}
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
                >
                  {activeRoadmap.phases.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code ?? `Phase ${p.id}`}: {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="bf-task" className="block text-[11px] text-[var(--text-muted)] mb-1">
                  Blank-file task / challenge
                </label>
                <input
                  id="bf-task"
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Implement min-heap + CLI file hash tool in Python/C"
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPassed(true)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold cursor-pointer ${
                  passed
                    ? 'border-[var(--status-complete)] bg-[var(--status-complete)]/15 text-[var(--status-complete)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-muted)]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                Passed Unaided
              </button>
              <button
                type="button"
                onClick={() => setPassed(false)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold cursor-pointer ${
                  !passed
                    ? 'border-[var(--status-danger)] bg-[var(--status-danger)]/15 text-[var(--status-danger)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-muted)]'
                }`}
              >
                <XCircle className="w-4 h-4" />
                Failed (Found A Gap)
              </button>
            </div>

            <div>
              <label htmlFor="bf-reflection" className="block text-[11px] text-[var(--text-muted)] mb-1">
                Reflection (what felt solid vs where you stalled)
              </label>
              <textarea
                id="bf-reflection"
                rows={3}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="e.g. Nailed base cases and loop invariants; stalled 8 minutes remembering malloc realloc edge cases."
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-[var(--status-danger)]">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
            >
              Submit Blank-File Result
            </button>
          </form>
        </section>
      </div>

      {/* History */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
          Attempt History ({state.blankFileAttempts.length})
        </h3>
        {state.blankFileAttempts.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            No blank-file tests recorded yet. Complete your first 30–60m drill above.
          </p>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {state.blankFileAttempts.slice(0, 8).map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-num">
                  <span className="text-[var(--text-muted)]">
                    Week {item.weekNumber} · {item.date} · {item.durationMinutes}m
                  </span>
                  <span
                    className={`font-semibold ${
                      item.passed ? 'text-[var(--status-complete)]' : 'text-[var(--status-danger)]'
                    }`}
                  >
                    {item.passed ? 'PASS' : 'FAIL'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">{item.taskTitle}</p>
                <p className="text-xs text-[var(--text-secondary)]">{item.reflection}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
