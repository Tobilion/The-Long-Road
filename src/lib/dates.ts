import type { RoadmapPhase, StepProgress, TimeLogEntry } from '../types/roadmap';

export interface WeekSpan {
  startWeek: number;
  endWeek: number;
  isOngoing: boolean;
}

export interface WeekInfo {
  currentWeek: number;
  totalWeeks: number;
  daysSinceStart: number;
  isBeforeStart: boolean;
  daysUntilStart: number;
  dayOfWeekInProgram: number; // 1..7
  freezeWeeksRemaining: number;
  freezeActive: boolean;
  weekStartIso: string;
  weekEndIso: string;
}

export interface ScheduleAssessment {
  status: 'ahead' | 'on-track' | 'behind';
  expectedStepsCount: number;
  completedStepsCount: number;
  deltaSteps: number;
  summary: string;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Parse a local or ISO YYYY-MM-DD string into a UTC-midnight Date to avoid
 * daylight-saving or timezone off-by-one week shifts.
 */
export function parseIsoDateUTC(dateStr: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (!match) {
    throw new Error(`Invalid ISO date string: ${dateStr}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(Date.UTC(year, month, day));
}

export function formatDateUTC(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function toLocalDateIso(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseWeekSpan(weeksLabel: string, fallbackEndWeek: number = 156): WeekSpan {
  const rangeMatch = /Weeks?\s+(\d+)\s*[-–]\s*(\d+)/i.exec(weeksLabel);
  if (rangeMatch) {
    return {
      startWeek: Number(rangeMatch[1]),
      endWeek: Number(rangeMatch[2]),
      isOngoing: false,
    };
  }
  const singleMatch = /Week\s+(\d+)/i.exec(weeksLabel);
  if (singleMatch) {
    const start = Number(singleMatch[1]);
    return {
      startWeek: start,
      endWeek: Math.max(start, fallbackEndWeek),
      isOngoing: /beyond|onward/i.test(weeksLabel),
    };
  }
  return { startWeek: 1, endWeek: fallbackEndWeek, isOngoing: true };
}

export function computeWeekInfo(
  startDateStr: string,
  totalWeeks: number = 156,
  now: Date = new Date(),
  freezeDurationWeeks: number = 12,
): WeekInfo {
  const startUtc = parseIsoDateUTC(startDateStr);
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((todayUtc - startUtc.getTime()) / MS_PER_DAY);

  if (diffDays < 0) {
    const weekStart = new Date(startUtc.getTime());
    const weekEnd = new Date(startUtc.getTime() + 6 * MS_PER_DAY);
    return {
      currentWeek: 1,
      totalWeeks,
      daysSinceStart: diffDays,
      isBeforeStart: true,
      daysUntilStart: Math.abs(diffDays),
      dayOfWeekInProgram: 1,
      freezeWeeksRemaining: freezeDurationWeeks,
      freezeActive: true,
      weekStartIso: formatDateUTC(weekStart),
      weekEndIso: formatDateUTC(weekEnd),
    };
  }

  const rawWeek = Math.floor(diffDays / 7) + 1;
  const currentWeek = Math.min(Math.max(rawWeek, 1), totalWeeks);
  const dayOfWeekInProgram = (diffDays % 7) + 1;

  const currentWeekStartMs = startUtc.getTime() + (rawWeek - 1) * 7 * MS_PER_DAY;
  const currentWeekEndMs = currentWeekStartMs + 6 * MS_PER_DAY;

  const freezeWeeksRemaining = Math.max(0, freezeDurationWeeks - (rawWeek - 1));
  const freezeActive = freezeWeeksRemaining > 0;

  return {
    currentWeek,
    totalWeeks,
    daysSinceStart: diffDays,
    isBeforeStart: false,
    daysUntilStart: 0,
    dayOfWeekInProgram,
    freezeWeeksRemaining,
    freezeActive,
    weekStartIso: formatDateUTC(new Date(currentWeekStartMs)),
    weekEndIso: formatDateUTC(new Date(currentWeekEndMs)),
  };
}

/**
 * Computes expected cumulative step progress by currentWeek across phases
 * using linear pacing across each phase's week span.
 * Pass `ongoingPhaseId = null` for tracks whose final phase (10+) is active curriculum rather than ongoing advisory.
 */
export function computeScheduleStatus(
  currentWeek: number,
  phases: RoadmapPhase[],
  stepProgress: Record<string, StepProgress>,
  ongoingPhaseId: number | null = 10,
): ScheduleAssessment {
  let expectedStepsFloat = 0;
  let completedStepsCount = 0;

  for (const phase of phases) {
    for (const step of phase.steps) {
      if (stepProgress[step.id]?.completed) {
        completedStepsCount += 1;
      }
    }

    if (ongoingPhaseId !== null && phase.id === ongoingPhaseId) continue;

    const span = parseWeekSpan(phase.weeks);
    const totalStepsInPhase = phase.steps.length;
    if (totalStepsInPhase === 0) continue;

    if (currentWeek >= span.endWeek) {
      expectedStepsFloat += totalStepsInPhase;
    } else if (currentWeek >= span.startWeek) {
      const duration = Math.max(1, span.endWeek - span.startWeek + 1);
      const elapsed = currentWeek - span.startWeek + 1;
      const ratio = Math.min(1, elapsed / duration);
      expectedStepsFloat += ratio * totalStepsInPhase;
    }
  }

  const expectedStepsCount = Math.max(1, Math.round(expectedStepsFloat));
  const deltaSteps = completedStepsCount - expectedStepsCount;

  if (deltaSteps >= 1) {
    return {
      status: 'ahead',
      expectedStepsCount,
      completedStepsCount,
      deltaSteps,
      summary: `${deltaSteps} step${deltaSteps === 1 ? '' : 's'} ahead of Week ${currentWeek} pace`,
    };
  }

  if (deltaSteps === 0) {
    return {
      status: 'on-track',
      expectedStepsCount,
      completedStepsCount,
      deltaSteps: 0,
      summary: `Right on schedule for Week ${currentWeek}`,
    };
  }

  const behindBy = Math.abs(deltaSteps);
  return {
    status: 'behind',
    expectedStepsCount,
    completedStepsCount,
    deltaSteps,
    summary: `${behindBy} step${behindBy === 1 ? '' : 's'} behind Week ${currentWeek} pace`,
  };
}

export function computeHoursThisWeek(
  timeLogs: TimeLogEntry[],
  weekStartIso: string,
  weekEndIso: string,
): number {
  let sum = 0;
  for (const entry of timeLogs) {
    if (entry.date >= weekStartIso && entry.date <= weekEndIso) {
      sum += entry.hours;
    }
  }
  return Math.round(sum * 10) / 10;
}

export function computeCurrentStreak(
  timeLogs: TimeLogEntry[],
  steps: Record<string, StepProgress>,
  referenceDateIso: string = toLocalDateIso(),
  extraActiveDates: string[] = [],
): number {
  const activeDates = new Set<string>();
  for (const entry of timeLogs) {
    if (entry.hours > 0 && entry.date) {
      activeDates.add(entry.date);
    }
  }
  for (const progress of Object.values(steps)) {
    if (progress.completed && progress.completedAt) {
      activeDates.add(progress.completedAt.slice(0, 10));
    }
  }
  for (const d of extraActiveDates) {
    if (d) activeDates.add(d.slice(0, 10));
  }

  if (activeDates.size === 0) return 0;

  let cursor = parseIsoDateUTC(referenceDateIso);
  if (!activeDates.has(formatDateUTC(cursor))) {
    const yesterday = new Date(cursor.getTime() - MS_PER_DAY);
    if (!activeDates.has(formatDateUTC(yesterday))) {
      return 0;
    }
    cursor = yesterday;
  }

  let streak = 0;
  while (activeDates.has(formatDateUTC(cursor))) {
    streak += 1;
    cursor = new Date(cursor.getTime() - MS_PER_DAY);
  }
  return streak;
}
