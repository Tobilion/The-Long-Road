import {
  CATCHUP_TARGET_HOURS,
  DSA_TARGET_COUNT,
  EXAM_MODE_TARGET_HOURS,
  EXPLAIN_OR_DELETE_CHECKLIST,
  NEETCODE_PATTERNS,
  WEEKLY_TARGET_MAX_HOURS,
  WEEKLY_TARGET_MIN_HOURS,
} from '../data/ranks';
import type {
  BlankFileAttempt,
  DsaProblem,
  UserState,
} from '../types/roadmap';
import { formatDateUTC, parseIsoDateUTC } from './dates';
import { addDaysIso } from './sm2';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface EffectiveWeeklyTarget {
  minHours: number;
  maxHours: number;
  modeLabel: 'Exam Maintenance' | 'Catch-Up Sprint' | 'Standard Pace';
}

export function computeEffectiveWeeklyTarget(
  examMode: boolean,
  catchUpMode: boolean,
): EffectiveWeeklyTarget {
  if (examMode) {
    return {
      minHours: EXAM_MODE_TARGET_HOURS,
      maxHours: 7,
      modeLabel: 'Exam Maintenance',
    };
  }
  if (catchUpMode) {
    return {
      minHours: CATCHUP_TARGET_HOURS,
      maxHours: 20,
      modeLabel: 'Catch-Up Sprint',
    };
  }
  return {
    minHours: WEEKLY_TARGET_MIN_HOURS,
    maxHours: WEEKLY_TARGET_MAX_HOURS,
    modeLabel: 'Standard Pace',
  };
}

export function computeConsecutiveBlankFilePasses(attempts: BlankFileAttempt[]): number {
  if (attempts.length === 0) return 0;
  const sorted = [...attempts].sort((a, b) => {
    const byDate = b.date.localeCompare(a.date);
    if (byDate !== 0) return byDate;
    return b.createdAt.localeCompare(a.createdAt);
  });

  let streak = 0;
  for (const item of sorted) {
    if (item.passed && item.honorPledged) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

export interface DsaPatternMetric {
  pattern: string;
  shortName: string;
  solved: number;
  unaided: number;
}

export interface DsaStats {
  totalLogged: number;
  targetCount: number;
  progressPercent: number;
  solvedUnaidedCount: number;
  reSolvedUnaidedCount: number;
  reSolveRatePercent: number;
  dueForReSolve: DsaProblem[];
  patternRadar: DsaPatternMetric[];
}

const SHORT_PATTERN_NAMES: Record<string, string> = {
  'Arrays & Hashing': 'Arrays',
  'Two Pointers': '2-Ptr',
  Stack: 'Stack',
  'Binary Search': 'BinSearch',
  'Sliding Window': 'Window',
  'Linked List': 'LinkedList',
  Trees: 'Trees',
  'Heap / Priority Queue': 'Heap',
  Backtracking: 'Backtrack',
  Graphs: 'Graphs',
  '1-D Dynamic Programming': '1D-DP',
};

export function computeDsaStats(problems: DsaProblem[], todayIso: string): DsaStats {
  const totalLogged = problems.length;
  const solvedUnaidedCount = problems.filter((p) => p.solvedUnaided).length;
  const reSolvedUnaidedCount = problems.filter((p) => p.reSolvedUnaided).length;
  const reSolveEligible = problems.filter((p) => p.reSolveDueDate <= todayIso || p.reSolvedUnaided).length;
  const reSolveRatePercent =
    reSolveEligible === 0 ? 0 : Math.round((reSolvedUnaidedCount / reSolveEligible) * 100);

  const dueForReSolve = problems
    .filter((p) => !p.reSolvedUnaided && p.reSolveDueDate <= todayIso)
    .sort((a, b) => a.reSolveDueDate.localeCompare(b.reSolveDueDate));

  const patternRadar: DsaPatternMetric[] = NEETCODE_PATTERNS.map((pattern) => {
    const matching = problems.filter((p) => p.pattern === pattern);
    return {
      pattern,
      shortName: SHORT_PATTERN_NAMES[pattern] ?? pattern,
      solved: matching.length,
      unaided: matching.filter((p) => p.solvedUnaided).length,
    };
  });

  return {
    totalLogged,
    targetCount: DSA_TARGET_COUNT,
    progressPercent: Math.min(100, Math.round((totalLogged / DSA_TARGET_COUNT) * 100)),
    solvedUnaidedCount,
    reSolvedUnaidedCount,
    reSolveRatePercent,
    dueForReSolve,
    patternRadar,
  };
}

export function computeDsaReSolveDueDate(solvedDateIso: string): string {
  return addDaysIso(solvedDateIso, 7);
}

export interface HeatmapDayCell {
  date: string;
  level: 0 | 1 | 2 | 3 | 4;
  hours: number;
  events: number;
}

export function computeActivityHeatmap(
  state: UserState,
  endDateIso: string,
  weeks: number = 20,
): HeatmapDayCell[] {
  const hoursByDay = new Map<string, number>();
  const eventsByDay = new Map<string, number>();

  const bumpEvent = (dateStr: string) => {
    eventsByDay.set(dateStr, (eventsByDay.get(dateStr) ?? 0) + 1);
  };

  for (const log of state.timeLogs) {
    if (log.hours > 0 && log.date) {
      hoursByDay.set(log.date, (hoursByDay.get(log.date) ?? 0) + log.hours);
      bumpEvent(log.date);
    }
  }
  for (const step of Object.values(state.steps)) {
    if (step.completed && step.completedAt) {
      bumpEvent(step.completedAt.slice(0, 10));
    }
  }
  for (const rev of state.flashcardReviews) {
    if (rev.date) bumpEvent(rev.date);
  }
  for (const attempt of state.blankFileAttempts) {
    if (attempt.date) bumpEvent(attempt.date);
  }
  for (const prob of state.dsaProblems) {
    if (prob.solvedDate) bumpEvent(prob.solvedDate);
  }
  for (const qDate of state.quizStats?.quizDates ?? []) {
    if (qDate) bumpEvent(qDate);
  }

  const endUtc = parseIsoDateUTC(endDateIso);
  // Align grid end to Sunday so columns represent Mon..Sun weeks cleanly
  const jsDay = endUtc.getUTCDay(); // 0=Sun..6=Sat
  const daysUntilSunday = jsDay === 0 ? 0 : 7 - jsDay;
  const gridEndMs = endUtc.getTime() + daysUntilSunday * MS_PER_DAY;
  const totalDays = weeks * 7;
  const gridStartMs = gridEndMs - (totalDays - 1) * MS_PER_DAY;

  const cells: HeatmapDayCell[] = [];
  for (let i = 0; i < totalDays; i++) {
    const iso = formatDateUTC(new Date(gridStartMs + i * MS_PER_DAY));
    const hours = Math.round((hoursByDay.get(iso) ?? 0) * 10) / 10;
    const events = eventsByDay.get(iso) ?? 0;
    const score = hours * 2 + events;

    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (score >= 7) level = 4;
    else if (score >= 4) level = 3;
    else if (score >= 2) level = 2;
    else if (score > 0) level = 1;

    cells.push({ date: iso, level, hours, events });
  }

  return cells;
}

export function isExplainOrDeleteAuditComplete(checks?: boolean[]): boolean {
  if (!Array.isArray(checks)) return false;
  if (checks.length < EXPLAIN_OR_DELETE_CHECKLIST.length) return false;
  return EXPLAIN_OR_DELETE_CHECKLIST.every((_, idx) => Boolean(checks[idx]));
}
