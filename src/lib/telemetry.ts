import { getRoadmapDef } from '../data/roadmaps';
import type { OperatorProfile, RoadmapId, RoadmapPhase, UserState } from '../types/roadmap';
import { computeCurrentStreak, formatDateUTC, parseIsoDateUTC, toLocalDateIso } from './dates';
import {
  collectExtraActivityDates,
  computeTotalXP,
  isPhaseComplete,
  XP_PER_CHECKPOINT_ITEM,
  XP_PER_HOUR,
  XP_PER_PHASE_COMPLETE,
  XP_PER_PROJECT_BUILDING,
  XP_PER_PROJECT_SHIPPED,
  XP_PER_STEP,
} from './progression';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export interface XpBreakdown {
  stepsXp: number;
  stepsCount: number;
  checkpointsXp: number;
  checkpointsCount: number;
  projectsXp: number;
  shippedCount: number;
  buildingCount: number;
  phaseCompleteXp: number;
  phasesCompletedCount: number;
  hoursXp: number;
  totalHours: number;
  quizzesXp: number;
  flashcardsXp: number;
  blankFileXp: number;
  dsaXp: number;
  papersXp: number;
  totalXp: number;
}

export function computeXpBreakdown(phases: RoadmapPhase[], state: UserState): XpBreakdown {
  let stepsCount = 0;
  let checkpointsCount = 0;
  let shippedCount = 0;
  let buildingCount = 0;
  let phasesCompletedCount = 0;

  for (const phase of phases) {
    for (const step of phase.steps) {
      if (state.steps[step.id]?.completed) stepsCount += 1;
    }
    for (const proj of phase.projects) {
      const st = state.projects[`${phase.id}:${proj.name}`]?.status;
      if (st === 'building') buildingCount += 1;
      if (st === 'shipped') shippedCount += 1;
    }
    phase.checkpoint.forEach((_, idx) => {
      if (state.checkpoints[`${phase.id}:${idx}`]) checkpointsCount += 1;
    });
    if (isPhaseComplete(phase, state)) phasesCompletedCount += 1;
  }

  const stepsXp = stepsCount * XP_PER_STEP;
  const checkpointsXp = checkpointsCount * XP_PER_CHECKPOINT_ITEM;
  const projectsXp =
    buildingCount * XP_PER_PROJECT_BUILDING + shippedCount * XP_PER_PROJECT_SHIPPED;
  const phaseCompleteXp = phasesCompletedCount * XP_PER_PHASE_COMPLETE;

  const totalHours = Math.round(state.timeLogs.reduce((acc, t) => acc + t.hours, 0) * 10) / 10;
  const hoursXp = Math.round(state.timeLogs.reduce((acc, t) => acc + t.hours, 0) * XP_PER_HOUR);

  let blankFileXp = 0;
  for (const attempt of state.blankFileAttempts ?? []) {
    blankFileXp += attempt.passed ? 80 : 25;
  }

  let dsaXp = 0;
  for (const dsa of state.dsaProblems ?? []) {
    dsaXp += 20;
    if (dsa.reSolvedUnaided) dsaXp += 30;
  }

  let papersXp = 0;
  for (const paper of state.papers ?? []) {
    if (paper.pass1Skim && paper.pass2Understand && paper.pass3Reproduce) {
      papersXp += 60;
    }
  }

  const flashcardsXp = (state.flashcardReviews ?? []).length * 2;

  const qs = state.quizStats;
  let quizzesXp = 0;
  if (qs) {
    quizzesXp += qs.totalCorrect * 15;
    quizzesXp += Object.values(qs.phaseBestScores ?? {}).filter((b) => b.passed).length * 60;
    quizzesXp +=
      ((qs.solvedBugIds?.length ?? 0) +
        (qs.solvedRecallIds?.length ?? 0) +
        (qs.solvedDsaSpeedIds?.length ?? 0)) *
      15;
  }

  const totalXp = computeTotalXP(phases, state);

  return {
    stepsXp,
    stepsCount,
    checkpointsXp,
    checkpointsCount,
    projectsXp,
    shippedCount,
    buildingCount,
    phaseCompleteXp,
    phasesCompletedCount,
    hoursXp,
    totalHours,
    quizzesXp,
    flashcardsXp,
    blankFileXp,
    dsaXp,
    papersXp,
    totalXp,
  };
}

export interface StreakDayPoint {
  dateIso: string;
  dayShort: string;
  hours: number;
  activityCount: number;
  active: boolean;
}

export interface StreakTelemetry {
  currentStreak: number;
  longestStreak: number;
  todayProtected: boolean;
  activeDaysTotal: number;
  last14Days: StreakDayPoint[];
}

export function computeStreakTelemetry(
  state: UserState,
  todayIso: string = toLocalDateIso(),
): StreakTelemetry {
  const hoursByDate: Record<string, number> = {};
  const countByDate: Record<string, number> = {};

  const mark = (iso: string, hrs: number = 0) => {
    const day = iso.slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
    countByDate[day] = (countByDate[day] ?? 0) + 1;
    if (hrs > 0) {
      hoursByDate[day] = Math.round(((hoursByDate[day] ?? 0) + hrs) * 10) / 10;
    }
  };

  for (const log of state.timeLogs ?? []) {
    if (log.hours > 0 && log.date) mark(log.date, log.hours);
  }
  for (const step of Object.values(state.steps ?? {})) {
    if (step.completed && step.completedAt) mark(step.completedAt);
  }
  for (const extra of collectExtraActivityDates(state)) {
    mark(extra);
  }

  const sortedDays = Object.keys(countByDate).sort();
  let longestStreak = 0;
  let run = 0;
  let prevMs: number | null = null;
  for (const iso of sortedDays) {
    const ms = parseIsoDateUTC(iso).getTime();
    if (prevMs !== null && ms - prevMs === MS_PER_DAY) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevMs = ms;
  }

  const currentStreak = computeCurrentStreak(
    state.timeLogs ?? [],
    state.steps ?? {},
    todayIso,
    collectExtraActivityDates(state),
  );

  const todayMs = parseIsoDateUTC(todayIso).getTime();
  const last14Days: StreakDayPoint[] = [];
  for (let offset = 13; offset >= 0; offset -= 1) {
    const d = new Date(todayMs - offset * MS_PER_DAY);
    const iso = formatDateUTC(d);
    const activityCount = countByDate[iso] ?? 0;
    const hours = hoursByDate[iso] ?? 0;
    last14Days.push({
      dateIso: iso,
      dayShort: DAY_SHORT[d.getUTCDay()],
      hours,
      activityCount,
      active: activityCount > 0,
    });
  }

  return {
    currentStreak,
    longestStreak,
    todayProtected: (countByDate[todayIso] ?? 0) > 0,
    activeDaysTotal: sortedDays.length,
    last14Days,
  };
}

export interface TrackEpochSummary {
  roadmapId: RoadmapId;
  hasProfile: boolean;
  bestProfileName: string | null;
  percent: number;
  completedSteps: number;
  totalSteps: number;
}

export function computeHorizonTrackSummaries(
  profiles: OperatorProfile[],
): Record<'master-v2' | 'platform-v1' | 'netsec-v2', TrackEpochSummary> {
  const ids = ['master-v2', 'platform-v1', 'netsec-v2'] as const;
  const result = {} as Record<'master-v2' | 'platform-v1' | 'netsec-v2', TrackEpochSummary>;

  for (const id of ids) {
    const def = getRoadmapDef(id);
    const totalSteps = def.phases.reduce((sum, p) => sum + p.steps.length, 0);
    const matching = profiles.filter((p) => p.roadmapId === id);

    let best: { name: string; completed: number } | null = null;
    for (const prof of matching) {
      const done = def.phases.reduce(
        (sum, p) => sum + p.steps.filter((s) => prof.userState.steps[s.id]?.completed).length,
        0,
      );
      if (!best || done > best.completed) {
        best = { name: prof.name, completed: done };
      }
    }

    const completedSteps = best?.completed ?? 0;
    const percent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

    result[id] = {
      roadmapId: id,
      hasProfile: matching.length > 0,
      bestProfileName: best?.name ?? null,
      percent,
      completedSteps,
      totalSteps,
    };
  }

  return result;
}
