import React, { useEffect, useMemo } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  GraduationCap,
  Lock,
  TrendingUp,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { BADGE_DEFINITIONS } from '../../data/ranks';
import { toLocalDateIso } from '../../lib/dates';
import { getPhaseNodeState } from '../../lib/progression';
import { computeStreakTelemetry, computeXpBreakdown } from '../../lib/telemetry';
import { useRoadmap } from '../../store/RoadmapContext';

export type TelemetryModalKind = 'xp' | 'streak' | 'pace' | 'progress' | 'badges' | null;

interface TelemetryDetailModalProps {
  kind: TelemetryModalKind;
  onClose: () => void;
  onOpenQuickLog: () => void;
}

export const TelemetryDetailModal: React.FC<TelemetryDetailModalProps> = ({
  kind,
  onClose,
  onOpenQuickLog,
}) => {
  const {
    activeRoadmap,
    state,
    levelInfo,
    schedule,
    weekInfo,
    hoursThisWeek,
    weeklyTarget,
    earnedBadges,
    nextAction,
    setExamMode,
    setCatchUpMode,
    openPhase,
    launchQuizArena,
    setActiveView,
  } = useRoadmap();

  useEffect(() => {
    if (!kind) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [kind, onClose]);

  const xpBreakdown = useMemo(
    () => computeXpBreakdown(activeRoadmap.phases, state),
    [activeRoadmap.phases, state],
  );

  const streakTelemetry = useMemo(
    () => computeStreakTelemetry(state, toLocalDateIso()),
    [state],
  );

  if (!kind) return null;

  const titles: Record<Exclude<TelemetryModalKind, null>, string> = {
    xp: 'XP Ledger & Rank Trajectory',
    streak: 'Active Streak & Rule 4 Monitor',
    pace: 'Weekly Pace & Trajectory Controls',
    progress: `${activeRoadmap.meta.shortTitle} Phase-by-Phase Matrix`,
    badges: `Trophy Cabinet (${earnedBadges.length} / ${BADGE_DEFINITIONS.length})`,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="telemetry-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[86vh] overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-6 py-4">
          <h2 id="telemetry-modal-title" className="font-display text-base sm:text-lg font-bold">
            {titles[kind]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close telemetry popup"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5 text-xs">
          {/* 1. XP Breakdown */}
          {kind === 'xp' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4">
                <div>
                  <p className="text-[var(--text-muted)]">Current Standing</p>
                  <p className="mt-0.5 font-display text-xl font-bold">
                    Level {levelInfo.level} · {levelInfo.rankTitle}
                  </p>
                </div>
                <div className="text-right font-mono-num">
                  <p className="text-lg font-bold text-[var(--accent-primary)]">{xpBreakdown.totalXp} XP</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {levelInfo.nextLevelXp - levelInfo.xp} XP to Level {levelInfo.level + 1}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[
                  { label: `Steps Proved (${xpBreakdown.stepsCount})`, val: xpBreakdown.stepsXp },
                  { label: `Checkpoints (${xpBreakdown.checkpointsCount})`, val: xpBreakdown.checkpointsXp },
                  { label: `Projects (${xpBreakdown.shippedCount} shipped)`, val: xpBreakdown.projectsXp },
                  { label: `Phases Cleared (${xpBreakdown.phasesCompletedCount})`, val: xpBreakdown.phaseCompleteXp },
                  { label: `Study Hours (${xpBreakdown.totalHours}h)`, val: xpBreakdown.hoursXp },
                  { label: 'Quizzes & Drills', val: xpBreakdown.quizzesXp },
                  { label: 'Blank-File Tests', val: xpBreakdown.blankFileXp },
                  { label: 'DSA & Papers', val: xpBreakdown.dsaXp + xpBreakdown.papersXp },
                  { label: 'Flashcard Reviews', val: xpBreakdown.flashcardsXp },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 flex flex-col justify-between"
                  >
                    <span className="text-[11px] text-[var(--text-muted)]">{row.label}</span>
                    <span className="mt-1 font-mono-num text-sm font-bold text-[var(--text-primary)]">
                      +{row.val} XP
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openPhase(nextAction.phase.id, nextAction.step.id);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 font-semibold text-[var(--accent-contrast)] cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                  Prove {nextAction.step.id} (+120 XP)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    launchQuizArena('boss', nextAction.phase.id);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  Take Phase Boss Quiz
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </>
          )}

          {/* 2. Streak Monitor */}
          {kind === 'streak' && (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
                  <p className="text-[11px] text-[var(--text-muted)]">Current Streak</p>
                  <p className="mt-1 font-mono-num text-xl font-bold text-[var(--text-primary)]">
                    {streakTelemetry.currentStreak}d
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
                  <p className="text-[11px] text-[var(--text-muted)]">Longest Run</p>
                  <p className="mt-1 font-mono-num text-xl font-bold text-[var(--accent-primary)]">
                    {streakTelemetry.longestStreak}d
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
                  <p className="text-[11px] text-[var(--text-muted)]">Today Status</p>
                  <p
                    className={`mt-1 font-mono-num text-sm font-bold ${
                      streakTelemetry.todayProtected
                        ? 'text-[var(--status-complete)]'
                        : 'text-[var(--status-warning)]'
                    }`}
                  >
                    {streakTelemetry.todayProtected ? 'Protected' : 'At Risk Today'}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-[var(--text-primary)]">Last 14 Days Activity</p>
                <div className="grid grid-cols-7 gap-2">
                  {streakTelemetry.last14Days.map((day) => (
                    <div
                      key={day.dateIso}
                      title={`${day.dateIso}: ${day.hours}h · ${day.activityCount} activities`}
                      className={`rounded-lg border p-2 text-center ${
                        day.active
                          ? 'border-[var(--status-complete)]/60 bg-[var(--status-complete)]/15'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] opacity-75'
                      }`}
                    >
                      <p className="font-mono-num text-[10px] text-[var(--text-muted)]">
                        {day.dayShort}
                      </p>
                      <p className="mt-0.5 font-mono-num text-xs font-bold text-[var(--text-primary)]">
                        {day.dateIso.slice(8)}
                      </p>
                      <p className="mt-0.5 font-mono-num text-[10px] text-[var(--text-secondary)]">
                        {day.active ? (day.hours > 0 ? `${day.hours}h` : `${day.activityCount}x`) : '—'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenQuickLog();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 font-semibold text-[var(--accent-contrast)] cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  Log Study Time Now
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    launchQuizArena('warmup');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5 text-[var(--status-warning)]" aria-hidden="true" />
                  Run 5-Min Warm-Up
                </button>
              </div>
            </>
          )}

          {/* 3. Schedule Pace */}
          {kind === 'pace' && (
            <>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4">
                  <p className="text-[11px] text-[var(--text-muted)]">Curriculum Step Pace</p>
                  <p className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
                    {schedule.completedStepsCount} / {schedule.expectedStepsCount} expected
                  </p>
                  <p className="mt-1 text-[var(--text-secondary)]">{schedule.summary}</p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4">
                  <p className="text-[11px] text-[var(--text-muted)]">Weekly Hour Target ({weeklyTarget.modeLabel})</p>
                  <p className="mt-1 font-mono-num text-lg font-bold text-[var(--accent-primary)]">
                    {hoursThisWeek}h / {weeklyTarget.minHours}–{weeklyTarget.maxHours}h
                  </p>
                  <p className="mt-1 text-[var(--text-secondary)]">
                    Week {weekInfo.currentWeek} of {weekInfo.totalWeeks} · Day {weekInfo.dayOfWeekInProgram}/7
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 space-y-3">
                <p className="font-semibold text-[var(--text-primary)]">Adjust Execution Mode Instantly</p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setExamMode(!state.examMode)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-semibold cursor-pointer ${
                      state.examMode
                        ? 'border-[var(--status-warning)] bg-[var(--status-warning)]/15 text-[var(--status-warning)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                    {state.examMode ? 'Exam Mode Active (5h/wk)' : 'Enable Exam Mode (5h/wk)'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setCatchUpMode(!state.catchUpMode)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-semibold cursor-pointer ${
                      state.catchUpMode
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                    }`}
                  >
                    <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                    {state.catchUpMode ? 'Catch-Up Sprint Active (18h/wk)' : 'Enable Catch-Up Sprint (18h/wk)'}
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setActiveView('profile');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  Re-anchor Day 1 Start Date in Profile
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </>
          )}

          {/* 4. Roadmap Phase Progress */}
          {kind === 'progress' && (
            <div className="grid sm:grid-cols-2 gap-2.5">
              {activeRoadmap.phases.map((phase) => {
                const nodeState = getPhaseNodeState(
                  phase,
                  activeRoadmap.phases,
                  state,
                  activeRoadmap.meta.id,
                );
                const done = phase.steps.filter((s) => state.steps[s.id]?.completed).length;
                const boss = state.quizStats?.phaseBestScores?.[phase.id];
                const code = phase.code ?? `${activeRoadmap.meta.phasePrefix}${phase.id}`;
                return (
                  <button
                    key={phase.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      openPhase(phase.id);
                    }}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-left hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="font-mono-num text-[11px] font-semibold text-[var(--accent-primary)]">
                        {code} · {phase.weeks}
                      </p>
                      <p className="mt-0.5 font-medium text-[var(--text-primary)] truncate">
                        {phase.title}
                      </p>
                    </div>
                    <div className="text-right font-mono-num shrink-0">
                      <p className="font-bold text-[var(--text-primary)]">
                        {done}/{phase.steps.length}
                      </p>
                      <p
                        className={`text-[10px] ${
                          nodeState === 'complete'
                            ? 'text-[var(--status-complete)]'
                            : boss?.passed
                              ? 'text-[var(--accent-primary)]'
                              : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {nodeState === 'complete' ? 'Done' : boss?.passed ? 'Boss OK' : nodeState}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* 5. Badges Trophy Modal */}
          {kind === 'badges' && (
            <>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {BADGE_DEFINITIONS.map((b) => {
                  const earned = earnedBadges.includes(b.id);
                  return (
                    <div
                      key={b.id}
                      className={`rounded-xl border p-3.5 ${
                        earned
                          ? 'border-[var(--status-complete)]/50 bg-[var(--bg-inset)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] opacity-65'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-display font-bold text-[var(--text-primary)]">
                          {earned ? (
                            <Trophy className="w-3.5 h-3.5 text-[var(--status-complete)]" aria-hidden="true" />
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                          )}
                          {b.name}
                        </span>
                        <span
                          className={`font-mono-num text-[11px] font-semibold ${
                            earned ? 'text-[var(--status-complete)]' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {earned ? 'Earned' : 'Locked'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{b.description}</p>
                      <p className="mt-1.5 font-mono-num text-[10px] text-[var(--text-muted)]">
                        {b.criteria}
                      </p>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setActiveView('profile');
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5" aria-hidden="true" />
                  Open Rank Ladder in Profile
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
