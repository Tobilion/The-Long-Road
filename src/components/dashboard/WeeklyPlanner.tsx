import React from 'react';
import { CalendarCheck2, RotateCcw } from 'lucide-react';
import { useRoadmap } from '../../store/RoadmapContext';

export const WeeklyPlanner: React.FC = () => {
  const { state, weeklyTarget, updateScheduleSlot, resetWeeklyScheduleChecks } = useRoadmap();

  const totalPlanned = state.weeklySchedule.reduce((s, slot) => s + slot.plannedHours, 0);
  const doneCount = state.weeklySchedule.filter((s) => s.completedThisWeek).length;

  return (
    <section
      aria-label="Weekly schedule planner"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
        <div className="flex items-center gap-2">
          <CalendarCheck2 className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              Weekly Schedule Planner (Part A.2 Rhythm)
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Planned: <strong className="font-mono-num text-[var(--text-primary)]">{totalPlanned.toFixed(1)}h</strong>{' '}
              ({doneCount}/7 blocks checked · Mode: {weeklyTarget.modeLabel})
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={resetWeeklyScheduleChecks}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          New Week Checks
        </button>
      </div>

      <div className="divide-y divide-[var(--border-subtle)]">
        {state.weeklySchedule.map((slot) => (
          <div
            key={slot.dayIndex}
            className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-3 text-xs"
          >
            <label className="flex items-center gap-2.5 sm:w-36 shrink-0 cursor-pointer">
              <input
                type="checkbox"
                checked={slot.completedThisWeek}
                onChange={(e) =>
                  updateScheduleSlot(slot.dayIndex, { completedThisWeek: e.target.checked })
                }
                className="h-4 w-4 rounded accent-[var(--accent-primary)]"
              />
              <span
                className={`font-display font-semibold ${
                  slot.completedThisWeek
                    ? 'text-[var(--status-complete)] line-through'
                    : 'text-[var(--text-primary)]'
                }`}
              >
                {slot.dayLabel}
              </span>
            </label>

            <div className="flex items-center gap-1.5 sm:w-28 shrink-0">
              <label htmlFor={`sched-hrs-${slot.dayIndex}`} className="sr-only">
                Hours for {slot.dayLabel}
              </label>
              <input
                id={`sched-hrs-${slot.dayIndex}`}
                type="number"
                step="0.5"
                min="0"
                max="12"
                value={slot.plannedHours}
                onChange={(e) =>
                  updateScheduleSlot(slot.dayIndex, {
                    plannedHours: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-16 rounded-md border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2 py-1 font-mono-num text-xs text-[var(--text-primary)]"
              />
              <span className="font-mono-num text-[var(--text-muted)]">hrs</span>
            </div>

            <div className="flex-1 min-w-0">
              <label htmlFor={`sched-focus-${slot.dayIndex}`} className="sr-only">
                Focus block plan for {slot.dayLabel}
              </label>
              <input
                id={`sched-focus-${slot.dayIndex}`}
                type="text"
                value={slot.focusBlock}
                onChange={(e) =>
                  updateScheduleSlot(slot.dayIndex, { focusBlock: e.target.value })
                }
                className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-1.5 text-xs text-[var(--text-secondary)] focus:border-[var(--accent-primary)]"
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
