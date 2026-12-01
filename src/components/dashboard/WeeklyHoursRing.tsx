import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { useRoadmap } from '../../store/RoadmapContext';

interface WeeklyHoursRingProps {
  onQuickLog: () => void;
}

export const WeeklyHoursRing: React.FC<WeeklyHoursRingProps> = ({ onQuickLog }) => {
  const { hoursThisWeek, weekInfo, weeklyTarget, state } = useRoadmap();

  const progress = Math.min(1, hoursThisWeek / weeklyTarget.minHours);
  const remaining = Math.max(0, weeklyTarget.minHours - hoursThisWeek);
  const targetHit = hoursThisWeek >= weeklyTarget.minHours;

  const data = [
    { name: 'Logged', value: Math.max(0.01, Math.min(hoursThisWeek, weeklyTarget.minHours)) },
    { name: 'Remaining', value: Math.max(0, weeklyTarget.minHours - hoursThisWeek) },
  ];

  return (
    <section
      aria-label="Weekly study hours ring"
      className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            {state.examMode
              ? 'Exam Maintenance Target'
              : state.catchUpMode
                ? 'Catch-Up Sprint Target'
                : 'Weekly Output Target'}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)] font-mono-num">
            {weekInfo.weekStartIso} to {weekInfo.weekEndIso}
          </p>
        </div>
        <span
          className={`font-mono-num text-xs font-semibold ${
            targetHit ? 'text-[var(--status-complete)]' : 'text-[var(--text-secondary)]'
          }`}
        >
          {Math.round(progress * 100)}%
        </span>
      </div>

      <div className="relative mx-auto my-3 h-40 w-40">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={68}
              startAngle={90}
              endAngle={-270}
              stroke="none"
              isAnimationActive={false}
            >
              <Cell fill={targetHit ? 'var(--status-complete)' : 'var(--accent-primary)'} />
              <Cell fill="var(--bg-elevated)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono-num text-2xl font-bold text-[var(--text-primary)]">
            {hoursThisWeek}h
          </span>
          <span className="text-[11px] text-[var(--text-muted)] font-mono-num">
            / {weeklyTarget.minHours}–{weeklyTarget.maxHours}h
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
        <span className="text-xs text-[var(--text-secondary)] font-mono-num">
          {targetHit
            ? 'Weekly target met'
            : `${remaining.toFixed(1)}h left (${weeklyTarget.modeLabel})`}
        </span>
        <button
          type="button"
          onClick={onQuickLog}
          className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          + Log Time
        </button>
      </div>
    </section>
  );
};
