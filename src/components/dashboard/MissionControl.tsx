import React, { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  ChevronDown,
  ChevronUp,
  Compass,
  Download,
  Flame,
  GraduationCap,
  HelpCircle,
  Minus,
  Search,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { getPhaseNodeState } from '../../lib/progression';
import { useRoadmap } from '../../store/RoadmapContext';
import { PWAInstallButton } from '../common/PWAInstallButton';
import { ByteMascot } from '../mascot/ByteMascot';
import { ActivityHeatmap } from './ActivityHeatmap';
import { FreezeBanner } from './FreezeBanner';
import { NextActionCard } from './NextActionCard';
import { RecoveryCard } from './RecoveryCard';
import { TelemetryDetailModal, type TelemetryModalKind } from './TelemetryDetailModal';
import { WeakSpotRadarCard } from './WeakSpotRadarCard';
import { WeeklyHoursRing } from './WeeklyHoursRing';
import { WeeklyPlanner } from './WeeklyPlanner';

interface MissionControlProps {
  onOpenQuickLog: () => void;
}

export const MissionControl: React.FC<MissionControlProps> = ({ onOpenQuickLog }) => {
  const {
    activeProfile,
    activeRoadmap,
    state,
    weekInfo,
    schedule,
    streak,
    levelInfo,
    earnedBadges,
    backupNeeded,
    exportBackup,
    setExamMode,
    openPhase,
    setActiveView,
    setCommandPaletteOpen,
    setHorizonOpen,
    openGuide,
  } = useRoadmap();

  const [telemetryModal, setTelemetryModal] = useState<TelemetryModalKind>(null);
  const [showAllPhases, setShowAllPhases] = useState(false);

  const totalSteps = activeRoadmap.phases.reduce((sum, p) => sum + p.steps.length, 0);
  const completedSteps = activeRoadmap.phases.reduce(
    (sum, p) => sum + p.steps.filter((s) => state.steps[s.id]?.completed).length,
    0,
  );

  const scheduleIcon =
    schedule.status === 'ahead' ? (
      <TrendingUp className="w-4 h-4 text-[var(--status-complete)]" aria-hidden="true" />
    ) : schedule.status === 'behind' ? (
      <TrendingDown className="w-4 h-4 text-[var(--status-warning)]" aria-hidden="true" />
    ) : (
      <Minus className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
    );

  const scheduleLabel =
    schedule.status === 'ahead'
      ? 'Ahead of Schedule'
      : schedule.status === 'behind'
        ? 'Behind Schedule'
        : 'On Schedule';

  const scheduleColor =
    schedule.status === 'ahead'
      ? 'text-[var(--status-complete)]'
      : schedule.status === 'behind'
        ? 'text-[var(--status-warning)]'
        : 'text-[var(--accent-primary)]';

  const visiblePhases = showAllPhases
    ? activeRoadmap.phases
    : activeRoadmap.phases.slice(
        Math.max(0, state.activePhaseId - 1),
        Math.min(activeRoadmap.phases.length, Math.max(5, state.activePhaseId + 4)),
      );

  return (
    <div className="space-y-7">
      {/* Top Hero Strip */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] font-mono-num">
            <span>{activeProfile?.name ?? activeRoadmap.meta.owner}</span>
            <span aria-hidden="true">·</span>
            <span>{activeRoadmap.meta.title}</span>
            <span aria-hidden="true">·</span>
            <span>Start {state.startDate}</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setTelemetryModal('badges')}
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              {earnedBadges.length} badges
            </button>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] [text-wrap:balance]">
            Week {weekInfo.currentWeek} of {weekInfo.totalWeeks} — {levelInfo.rankTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            title="Quick Jump & Command Search (Cmd+K)"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Cmd+K</span>
          </button>

          <button
            type="button"
            onClick={() => setHorizonOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>AI-OS Horizon</span>
          </button>

          <button
            type="button"
            onClick={() => openGuide()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Guide</span>
          </button>

          <button
            type="button"
            onClick={() => setExamMode(!state.examMode)}
            aria-pressed={state.examMode}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              state.examMode
                ? 'border-[var(--status-warning)] bg-[var(--status-warning)]/15 text-[var(--status-warning)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
            {state.examMode ? 'Exam Mode: On (5h/wk)' : 'Exam Mode: Off'}
          </button>

          <PWAInstallButton />

          <button
            type="button"
            onClick={() => setActiveView('map')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Skill Tree
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Backup reminder banner if needed */}
      {backupNeeded && (
        <div
          role="region"
          aria-label="Backup reminder"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--status-warning)]/50 bg-[var(--bg-surface)] px-5 py-3.5"
        >
          <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
            <ShieldCheck className="w-4 h-4 text-[var(--status-warning)] shrink-0" aria-hidden="true" />
            <span>
              Your progress lives in localStorage. Export a JSON backup so power cuts or browser clears never wipe your proof log.
            </span>
          </div>
          <button
            type="button"
            onClick={exportBackup}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--status-warning)] px-3 py-1.5 text-xs font-semibold text-[var(--status-warning)] hover:bg-[var(--status-warning)]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export JSON Backup
          </button>
        </div>
      )}

      {/* Slacking-behind / Day-0 reset card */}
      <RecoveryCard />

      {/* 12-Week Roadmap Freeze Banner */}
      <FreezeBanner />

      {/* 4-column Interactive KPI strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setTelemetryModal('xp')}
          className="group text-left rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4.5 hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>Level &amp; XP</span>
            <span className="font-mono-num text-[11px] text-[var(--accent-primary)] opacity-80 group-hover:opacity-100">
              Inspect
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className="font-mono-num text-2xl font-bold text-[var(--text-primary)]">
              LVL {levelInfo.level}
            </span>
            <span className="font-mono-num text-xs font-semibold text-[var(--accent-primary)]">
              {levelInfo.xp} XP
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            <div
              className="h-full bg-[var(--accent-primary)] transition-all duration-300"
              style={{ width: `${levelInfo.progressPercent}%` }}
            />
          </div>
          <p className="mt-2 font-mono-num text-[11px] text-[var(--text-muted)]">
            {levelInfo.nextLevelXp - levelInfo.xp} XP to Level {levelInfo.level + 1}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setTelemetryModal('streak')}
          className="group text-left rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4.5 hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>Active Streak</span>
            <span className="font-mono-num text-[11px] text-[var(--accent-primary)] opacity-80 group-hover:opacity-100">
              14d Log
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between">
            <span className="font-mono-num text-2xl font-bold text-[var(--text-primary)]">
              {streak} day{streak === 1 ? '' : 's'}
            </span>
            <Flame
              className={`w-5 h-5 ${streak > 0 ? 'text-[var(--status-warning)]' : 'text-[var(--text-muted)]'}`}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2.5 text-[11px] text-[var(--text-muted)]">
            {streak === 0 ? 'Log time, review cards, or prove a step today' : 'Never drop to zero (Rule 4)'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setTelemetryModal('pace')}
          className="group text-left rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4.5 hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>Schedule Pace</span>
            <span className="font-mono-num text-[11px] text-[var(--accent-primary)] opacity-80 group-hover:opacity-100">
              Adjust
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className={`font-display text-base font-bold ${scheduleColor}`}>
              {scheduleLabel}
            </span>
            {scheduleIcon}
          </div>
          <p className="mt-2.5 text-[11px] text-[var(--text-secondary)]">
            {schedule.summary}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setTelemetryModal('progress')}
          className="group text-left rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4.5 hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>Earned Progress</span>
            <span className="font-mono-num text-[11px] text-[var(--accent-primary)] opacity-80 group-hover:opacity-100">
              Matrix
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className="font-mono-num text-2xl font-bold text-[var(--text-primary)]">
              {completedSteps} / {totalSteps}
            </span>
            <span className="font-mono-num text-xs text-[var(--text-muted)]">
              {Math.round((completedSteps / Math.max(1, totalSteps)) * 100)}%
            </span>
          </div>
          <p className="mt-2.5 text-[11px] text-[var(--text-muted)]">
            Verified with one-sentence proofs
          </p>
        </button>
      </div>

      {/* Main Split: Next Action (2 cols) + Weekly Hours Ring (1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        <div className="lg:col-span-2 flex flex-col">
          <NextActionCard />
        </div>
        <WeeklyHoursRing onQuickLog={onOpenQuickLog} />
      </div>

      {/* Weak-Spot Radar & 5-Min Warm-Up */}
      <WeakSpotRadarCard />

      {/* Byte Mascot */}
      <ByteMascot />

      {/* GitHub-style Activity Heatmap */}
      <ActivityHeatmap />

      {/* Editable Mon-Sun Weekly Schedule Planner */}
      <WeeklyPlanner />

      {/* Phase Overview Matrix (cleanly scoped preview with expand toggle so Mission Control stays breathable) */}
      <section aria-label="Curriculum Phases Overview" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
          <div>
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              {activeRoadmap.phases.length}-Phase Curriculum Status ({activeRoadmap.meta.shortTitle})
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {activeRoadmap.parallelPhaseIds.length > 0
                ? 'Phases unlock sequentially after passing checkpoints. Math (2) and Security (7) run in parallel.'
                : `Phases unlock sequentially from ${activeRoadmap.phases[0]?.code ?? 'P0'} to ${activeRoadmap.phases[activeRoadmap.phases.length - 1]?.code ?? 'End'} after passing checkpoints.`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {activeRoadmap.phases.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllPhases((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
              >
                {showAllPhases ? (
                  <>
                    Show Active Window
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    Show All {activeRoadmap.phases.length} Phases
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveView('map')}
              className="text-xs font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap cursor-pointer"
            >
              View interactive skill tree
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[11px] font-display text-[var(--text-muted)]">
                <th className="py-2.5 px-4 font-medium">Phase</th>
                <th className="py-2.5 px-4 font-medium">Window</th>
                <th className="py-2.5 px-4 font-medium">Track</th>
                <th className="py-2.5 px-4 font-medium text-right">Steps</th>
                <th className="py-2.5 px-4 font-medium">Status</th>
                <th className="py-2.5 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
              {visiblePhases.map((phase) => {
                const nodeState = getPhaseNodeState(
                  phase,
                  activeRoadmap.phases,
                  state,
                  activeRoadmap.meta.id,
                );
                const doneCount = phase.steps.filter((s) => state.steps[s.id]?.completed).length;
                const meta = activeRoadmap.rankInfo[phase.id];
                const trackLabel =
                  meta?.track === 'math'
                    ? 'Parallel · Math'
                    : meta?.track === 'security'
                      ? 'Security Track'
                      : meta?.track === 'infra'
                        ? 'Platform Track'
                        : meta?.track === 'mesh'
                          ? 'Mesh / Frontier'
                          : 'Main Track';

                const statusText =
                  nodeState === 'complete'
                    ? 'Complete'
                    : nodeState === 'in-progress'
                      ? 'In Progress'
                      : nodeState === 'available'
                        ? 'Available'
                        : 'Locked';

                const statusColor =
                  nodeState === 'complete'
                    ? 'text-[var(--status-complete)]'
                    : nodeState === 'in-progress'
                      ? 'text-[var(--status-progress)]'
                      : nodeState === 'available'
                        ? 'text-[var(--accent-primary)]'
                        : 'text-[var(--text-muted)]';

                return (
                  <tr key={phase.id} className="hover:bg-[var(--bg-elevated)]/50 transition-colors">
                    <td className="py-3 px-4 font-medium text-[var(--text-primary)]">
                      {phase.title}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-[var(--text-secondary)] whitespace-nowrap">
                      {phase.weeks}
                    </td>
                    <td className="py-3 px-4 text-[var(--text-muted)] whitespace-nowrap">
                      {trackLabel}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-right text-[var(--text-secondary)] whitespace-nowrap">
                      {doneCount}/{phase.steps.length}
                    </td>
                    <td className={`py-3 px-4 font-medium whitespace-nowrap ${statusColor}`}>
                      {statusText}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openPhase(phase.id)}
                        className="font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
                      >
                        {nodeState === 'locked' ? 'Inspect' : 'Open'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <TelemetryDetailModal
        kind={telemetryModal}
        onClose={() => setTelemetryModal(null)}
        onOpenQuickLog={onOpenQuickLog}
      />
    </div>
  );
};
