import { createFlashcard, reviewFlashcard } from './sm2';
import { computeDsaReSolveDueDate } from './study';
import { toLocalDateIso } from './dates';
import type {
  BlankFileAttempt,
  DsaProblem,
  MonthlyReviewEntry,
  PaperEntry,
  PhaseLetterEntry,
  ProjectStatus,
  UserState,
  WeeklyLogEntry,
  WeeklyScheduleSlot,
} from '../types/roadmap';

export function mutateLogStepTime(
  prev: UserState,
  stepId: string,
  phaseId: number,
  roundedHours: number,
  note: string,
  logDate: string,
): UserState {
  const nowIso = new Date().toISOString();
  const entryId = `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const existing = prev.steps[stepId] ?? {
    completed: false,
    proof: '',
    evidenceUrl: '',
    completedAt: null,
    notes: '',
    hoursLogged: 0,
  };
  return {
    ...prev,
    lastActiveDate: logDate,
    updatedAt: nowIso,
    steps: {
      ...prev.steps,
      [stepId]: {
        ...existing,
        hoursLogged: Math.round((existing.hoursLogged + roundedHours) * 100) / 100,
      },
    },
    timeLogs: [
      {
        id: entryId,
        stepId,
        phaseId,
        hours: roundedHours,
        date: logDate,
        note: note.trim(),
        createdAt: nowIso,
      },
      ...prev.timeLogs,
    ],
  };
}

export function mutateUpdateProject(
  prev: UserState,
  phaseId: number,
  projectName: string,
  status: ProjectStatus,
  githubUrl: string,
  auditChecks?: boolean[],
): UserState {
  const key = `${phaseId}:${projectName}`;
  const existing = prev.projects[key];
  return {
    ...prev,
    updatedAt: new Date().toISOString(),
    projects: {
      ...prev.projects,
      [key]: {
        status,
        githubUrl: githubUrl.trim(),
        updatedAt: new Date().toISOString(),
        auditChecks: auditChecks ?? existing?.auditChecks,
      },
    },
  };
}

export function mutateAddFlashcards(
  prev: UserState,
  inputs: { phaseId: number; stepId: string; front: string; back: string }[],
): UserState {
  const today = toLocalDateIso();
  const created = inputs
    .filter((c) => c.front.trim() && c.back.trim())
    .map((c) => createFlashcard({ ...c, todayIso: today }));
  if (created.length === 0) return prev;
  return {
    ...prev,
    updatedAt: new Date().toISOString(),
    flashcards: [...created, ...prev.flashcards],
  };
}

export function mutateGradeFlashcard(
  prev: UserState,
  cardId: string,
  quality: number,
): UserState {
  const today = toLocalDateIso();
  return {
    ...prev,
    lastActiveDate: today,
    updatedAt: new Date().toISOString(),
    flashcards: prev.flashcards.map((c) =>
      c.id === cardId ? reviewFlashcard(c, quality, today) : c,
    ),
    flashcardReviews: [
      { date: today, cardId, quality },
      ...prev.flashcardReviews.slice(0, 499),
    ],
  };
}

export function mutateRecordBlankFileAttempt(
  prev: UserState,
  attempt: Omit<BlankFileAttempt, 'id' | 'createdAt'>,
): UserState {
  const nowIso = new Date().toISOString();
  const entry: BlankFileAttempt = {
    ...attempt,
    id: `bf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: nowIso,
  };
  return {
    ...prev,
    lastActiveDate: attempt.date,
    updatedAt: nowIso,
    blankFileAttempts: [entry, ...prev.blankFileAttempts],
  };
}

export function mutateAddDsaProblem(
  prev: UserState,
  prob: Omit<DsaProblem, 'id' | 'reSolveDueDate' | 'reSolvedUnaided' | 'reSolvedAt'>,
): UserState {
  const entry: DsaProblem = {
    ...prob,
    id: `dsa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    reSolveDueDate: computeDsaReSolveDueDate(prob.solvedDate),
    reSolvedUnaided: false,
    reSolvedAt: null,
  };
  return {
    ...prev,
    lastActiveDate: prob.solvedDate,
    updatedAt: new Date().toISOString(),
    dsaProblems: [entry, ...prev.dsaProblems],
  };
}

export function mutateMarkDsaReSolved(prev: UserState, problemId: string): UserState {
  const today = toLocalDateIso();
  const nowIso = new Date().toISOString();
  return {
    ...prev,
    lastActiveDate: today,
    updatedAt: nowIso,
    dsaProblems: prev.dsaProblems.map((p) =>
      p.id === problemId ? { ...p, reSolvedUnaided: true, reSolvedAt: nowIso } : p,
    ),
  };
}

export function mutateUpsertPaper(prev: UserState, paper: PaperEntry): UserState {
  const exists = prev.papers.some((p) => p.id === paper.id);
  const papers = exists
    ? prev.papers.map((p) => (p.id === paper.id ? paper : p))
    : [paper, ...prev.papers];
  return {
    ...prev,
    updatedAt: new Date().toISOString(),
    papers,
  };
}

export function mutateSaveWeeklyLog(prev: UserState, entry: WeeklyLogEntry): UserState {
  const exists = prev.weeklyLogs.some((w) => w.id === entry.id);
  const weeklyLogs = exists
    ? prev.weeklyLogs.map((w) => (w.id === entry.id ? entry : w))
    : [entry, ...prev.weeklyLogs];
  return {
    ...prev,
    updatedAt: new Date().toISOString(),
    weeklyLogs,
  };
}

export function mutateSaveMonthlyReview(prev: UserState, entry: MonthlyReviewEntry): UserState {
  const exists = prev.monthlyReviews.some((m) => m.id === entry.id);
  const monthlyReviews = exists
    ? prev.monthlyReviews.map((m) => (m.id === entry.id ? entry : m))
    : [entry, ...prev.monthlyReviews];
  return {
    ...prev,
    updatedAt: new Date().toISOString(),
    monthlyReviews,
  };
}

export function mutateSavePhaseLetter(prev: UserState, letter: PhaseLetterEntry): UserState {
  return {
    ...prev,
    updatedAt: new Date().toISOString(),
    phaseLetters: {
      ...prev.phaseLetters,
      [letter.phaseId]: letter,
    },
  };
}

export function mutateUpdateScheduleSlot(
  prev: UserState,
  dayIndex: number,
  patch: Partial<WeeklyScheduleSlot>,
): UserState {
  return {
    ...prev,
    updatedAt: new Date().toISOString(),
    weeklySchedule: prev.weeklySchedule.map((slot) =>
      slot.dayIndex === dayIndex ? { ...slot, ...patch } : slot,
    ),
  };
}
