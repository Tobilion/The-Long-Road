import React, { useMemo, useState } from 'react';
import { CheckCircle2, Code2, ExternalLink, Search, Trash2 } from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { DSA_TARGET_COUNT, NEETCODE_PATTERNS } from '../../data/ranks';
import { toLocalDateIso } from '../../lib/dates';
import { computeDsaStats } from '../../lib/study';
import { useRoadmap } from '../../store/RoadmapContext';
import { DsaLogForm } from './DsaLogForm';

export const DsaTrackerPanel: React.FC = () => {
  const { state, markDsaReSolved, deleteDsaProblem } = useRoadmap();
  const todayIso = toLocalDateIso();
  const stats = useMemo(
    () => computeDsaStats(state.dsaProblems, todayIso),
    [state.dsaProblems, todayIso],
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [patternFilter, setPatternFilter] = useState<string>('all');

  const filteredProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.dsaProblems.filter((p) => {
      if (patternFilter !== 'all' && p.pattern !== patternFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.pattern.toLowerCase().includes(q) ||
        p.insight.toLowerCase().includes(q)
      );
    });
  }, [state.dsaProblems, searchQuery, patternFilter]);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
              DSA Tracker &amp; 7-Day Re-Solve Engine
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-mono-num text-xs">
            <span className="font-bold text-[var(--accent-primary)]">
              {stats.totalLogged} / {DSA_TARGET_COUNT} solved
            </span>
            <span className="text-[var(--text-secondary)]">
              First-pass unaided: {stats.solvedUnaidedCount}
            </span>
            <span
              className={`font-semibold ${
                stats.reSolveRatePercent >= 60
                  ? 'text-[var(--status-complete)]'
                  : 'text-[var(--status-warning)]'
              }`}
            >
              7-day re-solve: {stats.reSolveRatePercent}% (goal 60%)
            </span>
          </div>
        </div>

        <div className="h-2.5 w-full rounded-full bg-[var(--bg-inset)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
            style={{ width: `${stats.progressPercent}%` }}
          />
        </div>
      </div>

      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Due For 7-Day Blank-File Re-Solve ({stats.dueForReSolve.length})
          </h3>
          <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
            Verify unaided without looking at old code
          </span>
        </div>

        {stats.dueForReSolve.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            No overdue re-solves right now. Logged problems automatically appear here 7 days after solving.
          </p>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {stats.dueForReSolve.map((prob) => (
              <div
                key={prob.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-[var(--status-warning)]/40 bg-[var(--bg-inset)] p-3"
              >
                <div className="min-w-0">
                  <p className="font-mono-num text-[10px] text-[var(--status-warning)]">
                    Due {prob.reSolveDueDate} · {prob.pattern} · {prob.difficulty}
                  </p>
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {prob.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => markDsaReSolved(prob.id)}
                  className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-[var(--status-complete)] px-3 py-1.5 text-[11px] font-semibold text-slate-950 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Re-solved
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="lg:col-span-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <DsaLogForm todayIso={todayIso} />
        </section>

        <section className="lg:col-span-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
              NeetCode 11-Pattern Coverage Radar
            </h3>
            <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
              Solved vs Unaided
            </span>
          </div>

          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart
                data={stats.patternRadar}
                outerRadius="64%"
                margin={{ top: 18, right: 28, bottom: 18, left: 28 }}
              >
                <PolarGrid stroke="var(--border-strong)" />
                <PolarAngleAxis
                  dataKey="shortName"
                  tick={{ fill: 'var(--text-secondary)', fontSize: 10 }}
                />
                <PolarRadiusAxis
                  allowDecimals={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--text-primary)',
                  }}
                />
                <Radar
                  name="Total Solved"
                  dataKey="solved"
                  stroke="var(--accent-primary)"
                  fill="var(--accent-primary)"
                  fillOpacity={0.28}
                />
                <Radar
                  name="Solved Unaided"
                  dataKey="unaided"
                  stroke="var(--status-complete)"
                  fill="var(--status-complete)"
                  fillOpacity={0.22}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Logged Problems ({filteredProblems.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-2.5" aria-hidden="true" />
              <input
                type="text"
                aria-label="Search DSA problems"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter title or insight..."
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] pl-8 pr-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>
            <select
              aria-label="Filter by DSA pattern"
              value={patternFilter}
              onChange={(e) => setPatternFilter(e.target.value)}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="all">All Patterns</option>
              {NEETCODE_PATTERNS.map((pat) => (
                <option key={pat} value={pat}>
                  {pat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredProblems.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">No matching DSA problems logged yet.</p>
        ) : (
          <div className="space-y-2">
            {filteredProblems.map((p) => (
              <div
                key={p.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3.5 py-2.5"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-num">
                    <span className="font-semibold text-[var(--accent-primary)]">{p.pattern}</span>
                    <span className="text-[var(--text-muted)]">· {p.difficulty}</span>
                    <span className="text-[var(--text-muted)]">· Solved {p.solvedDate}</span>
                    <span
                      className={
                        p.reSolvedUnaided
                          ? 'text-[var(--status-complete)] font-semibold'
                          : 'text-[var(--text-muted)]'
                      }
                    >
                      · {p.reSolvedUnaided ? `Re-solved ${p.reSolvedAt}` : `Re-solve due ${p.reSolveDueDate}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">{p.title}</span>
                    {p.link && (
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${p.title}`}
                        className="text-[var(--accent-primary)] hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{p.insight}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!p.reSolvedUnaided && (
                    <button
                      type="button"
                      onClick={() => markDsaReSolved(p.id)}
                      className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--status-complete)] cursor-pointer"
                    >
                      Mark Re-solved
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Delete ${p.title}`}
                    onClick={() => deleteDsaProblem(p.id)}
                    className="p-1 text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
