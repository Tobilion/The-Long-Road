import React, { useMemo, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { toLocalDateIso } from '../../lib/dates';
import { computeActivityHeatmap, type HeatmapDayCell } from '../../lib/study';
import { useRoadmap } from '../../store/RoadmapContext';

const LEVEL_FILL: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'var(--bg-elevated)',
  1: 'color-mix(in srgb, var(--accent-primary) 28%, var(--bg-elevated))',
  2: 'color-mix(in srgb, var(--accent-primary) 52%, var(--bg-elevated))',
  3: 'color-mix(in srgb, var(--accent-primary) 78%, var(--bg-elevated))',
  4: 'var(--accent-primary)',
};

const DAY_LABELS = ['Mon', '', 'Wed', '', 'Fri', '', 'Sun'];

export const ActivityHeatmap: React.FC = () => {
  const { state, streak } = useRoadmap();
  const todayIso = toLocalDateIso();

  const cells = useMemo(() => computeActivityHeatmap(state, todayIso, 20), [state, todayIso]);
  const [selectedCell, setSelectedCell] = useState<HeatmapDayCell | null>(null);

  const activeDaysCount = useMemo(
    () => cells.filter((c) => c.events > 0 || c.hours > 0).length,
    [cells],
  );

  // Organize into 20 columns x 7 rows
  const columns: HeatmapDayCell[][] = [];
  for (let col = 0; col < 20; col++) {
    columns.push(cells.slice(col * 7, col * 7 + 7));
  }

  return (
    <section
      aria-label="Study activity heatmap"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              20-Week Consistency Heatmap
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Combines logged hours, proof submissions, flashcard reviews, blank-file tests, and DSA solves.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 font-mono-num text-xs text-[var(--text-secondary)]">
          <span>{activeDaysCount} active days</span>
          <span>{streak}d current streak</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex items-start gap-2 min-w-max">
          <div className="grid grid-rows-7 gap-1 pt-0.5 pr-1 text-[10px] font-mono-num text-[var(--text-muted)]">
            {DAY_LABELS.map((lbl, idx) => (
              <span key={idx} className="h-3.5 leading-[14px]">
                {lbl}
              </span>
            ))}
          </div>

          <div className="flex gap-1" role="grid" aria-label="20-week activity grid">
            {columns.map((week, colIdx) => (
              <div key={colIdx} className="grid grid-rows-7 gap-1" role="row">
                {week.map((cell) => {
                  const isFuture = cell.date > todayIso;
                  return (
                    <button
                      key={cell.date}
                      type="button"
                      onMouseEnter={() => setSelectedCell(cell)}
                      onFocus={() => setSelectedCell(cell)}
                      onClick={() => setSelectedCell(cell)}
                      aria-label={`${cell.date}: ${cell.hours} hours, ${cell.events} study events`}
                      className={`h-3.5 w-3.5 rounded-[3px] border border-[var(--border-subtle)]/50 transition-transform hover:scale-110 cursor-pointer ${
                        isFuture ? 'opacity-35' : ''
                      }`}
                      style={{ backgroundColor: LEVEL_FILL[cell.level] }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3 text-xs">
        <p className="font-mono-num text-[var(--text-secondary)]">
          {selectedCell
            ? `${selectedCell.date}: ${selectedCell.hours}h logged · ${selectedCell.events} action${selectedCell.events === 1 ? '' : 's'}`
            : 'Hover or tap any square to inspect daily output.'}
        </p>

        <div className="flex items-center gap-1.5 text-[11px] font-mono-num text-[var(--text-muted)]">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              className="h-3 w-3 rounded-[2px] border border-[var(--border-subtle)]/60"
              style={{ backgroundColor: LEVEL_FILL[lvl] }}
              aria-hidden="true"
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </section>
  );
};
