import { createDefaultWeeklySchedule } from '../data/ranks';
import type {
  AccentId,
  BlankFileAttempt,
  DsaProblem,
  Flashcard,
  FlashcardReviewLog,
  FrontierScoreEntry,
  IncidentLogEntry,
  MonthlyReviewEntry,
  PaperEntry,
  PhaseLetterEntry,
  ThemeId,
  UserState,
  WeeklyLogEntry,
  WeeklyScheduleSlot,
} from '../types/roadmap';

export const STORAGE_KEY = 'the_long_road_state_v1';
export const CURRENT_STATE_VERSION = 3;
const BACKUP_REMINDER_DAYS = 7;
const DEFAULT_START_DATE = '2026-11-16';

const VALID_THEMES: ThemeId[] = ['cream', 'matte-black', 'deep-blue'];
const VALID_ACCENTS: AccentId[] = ['default', 'emerald', 'amber', 'crimson', 'violet'];

function migrateThemeId(rawTheme: unknown): ThemeId {
  if (VALID_THEMES.includes(rawTheme as ThemeId)) {
    return rawTheme as ThemeId;
  }
  if (rawTheme === 'paper') return 'cream';
  if (rawTheme === 'terminal-green' || rawTheme === 'cyberpunk') return 'matte-black';
  return 'deep-blue';
}

function isValidIsoDate(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val.trim());
}

export function createInitialState(startDate: string = DEFAULT_START_DATE): UserState {
  const normalizedStart = isValidIsoDate(startDate) ? startDate.trim() : DEFAULT_START_DATE;
  return {
    version: CURRENT_STATE_VERSION,
    theme: 'deep-blue',
    accent: 'default',
    startDate: normalizedStart,
    examMode: false,
    catchUpMode: false,
    activePhaseId: 0,
    steps: {},
    projects: {},
    checkpoints: {},
    manualOverrides: {},
    timeLogs: [],
    flashcards: [],
    flashcardReviews: [],
    blankFileAttempts: [],
    dsaProblems: [],
    papers: [],
    weeklyLogs: [],
    monthlyReviews: [],
    phaseLetters: {},
    weeklySchedule: createDefaultWeeklySchedule(),
    completedLabs: [],
    unlockedEasterEggs: [],
    tourCompleted: false,
    mentorHintsRequested: 0,
    quizStats: {
      phaseBestScores: {},
      missedQuestionIds: [],
      masteredQuestionIds: [],
      solvedBugIds: [],
      solvedRecallIds: [],
      solvedDsaSpeedIds: [],
      totalAnswered: 0,
      totalCorrect: 0,
      dailyWarmupsCompleted: 0,
      quizDates: [],
    },
    incidentLogs: [],
    contractStatuses: {},
    frontierScores: {},
    labKitOwned: [],
    ethicsCharterSigned: false,
    soundEnabled: true,
    lastBackupAt: null,
    lastActiveDate: null,
    updatedAt: new Date().toISOString(),
  };
}

export function sanitizeUserState(raw: unknown): UserState {
  const base = createInitialState();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  const theme = migrateThemeId(obj.theme);
  const startDate = isValidIsoDate(obj.startDate) ? obj.startDate.trim() : base.startDate;
  const examMode = Boolean(obj.examMode);
  const catchUpMode = Boolean(obj.catchUpMode);

  const activePhaseId =
    typeof obj.activePhaseId === 'number' &&
    Number.isInteger(obj.activePhaseId) &&
    obj.activePhaseId >= 0 &&
    obj.activePhaseId <= 15
      ? obj.activePhaseId
      : 0;

  const steps: UserState['steps'] = {};
  if (obj.steps && typeof obj.steps === 'object') {
    for (const [k, v] of Object.entries(obj.steps as Record<string, unknown>)) {
      if (v && typeof v === 'object') {
        const s = v as Record<string, unknown>;
        steps[k] = {
          completed: Boolean(s.completed),
          proof: typeof s.proof === 'string' ? s.proof : '',
          evidenceUrl: typeof s.evidenceUrl === 'string' ? s.evidenceUrl : '',
          completedAt: typeof s.completedAt === 'string' ? s.completedAt : null,
          notes: typeof s.notes === 'string' ? s.notes : '',
          hoursLogged: typeof s.hoursLogged === 'number' && s.hoursLogged >= 0 ? s.hoursLogged : 0,
        };
      }
    }
  }

  const projects: UserState['projects'] = {};
  if (obj.projects && typeof obj.projects === 'object') {
    for (const [k, v] of Object.entries(obj.projects as Record<string, unknown>)) {
      if (v && typeof v === 'object') {
        const p = v as Record<string, unknown>;
        const status =
          p.status === 'building' || p.status === 'shipped' || p.status === 'not-started'
            ? p.status
            : 'not-started';
        projects[k] = {
          status,
          githubUrl: typeof p.githubUrl === 'string' ? p.githubUrl : '',
          updatedAt: typeof p.updatedAt === 'string' ? p.updatedAt : null,
          auditChecks: Array.isArray(p.auditChecks)
            ? p.auditChecks.map((x) => Boolean(x))
            : undefined,
        };
      }
    }
  }

  const checkpoints: Record<string, boolean> = {};
  if (obj.checkpoints && typeof obj.checkpoints === 'object') {
    for (const [k, v] of Object.entries(obj.checkpoints as Record<string, unknown>)) {
      if (typeof v === 'boolean') checkpoints[k] = v;
    }
  }

  const manualOverrides: Record<number, boolean> = {};
  if (obj.manualOverrides && typeof obj.manualOverrides === 'object') {
    for (const [k, v] of Object.entries(obj.manualOverrides as Record<string, unknown>)) {
      const pid = Number(k);
      if (!Number.isNaN(pid) && typeof v === 'boolean') manualOverrides[pid] = v;
    }
  }

  const timeLogs: UserState['timeLogs'] = [];
  if (Array.isArray(obj.timeLogs)) {
    for (const entry of obj.timeLogs) {
      if (entry && typeof entry === 'object') {
        const e = entry as Record<string, unknown>;
        if (
          typeof e.id === 'string' &&
          typeof e.stepId === 'string' &&
          typeof e.phaseId === 'number' &&
          typeof e.hours === 'number' &&
          e.hours > 0 &&
          typeof e.date === 'string'
        ) {
          timeLogs.push({
            id: e.id,
            stepId: e.stepId,
            phaseId: e.phaseId,
            hours: e.hours,
            date: e.date,
            note: typeof e.note === 'string' ? e.note : '',
            createdAt: typeof e.createdAt === 'string' ? e.createdAt : new Date().toISOString(),
          });
        }
      }
    }
  }

  const flashcards: Flashcard[] = Array.isArray(obj.flashcards)
    ? obj.flashcards.filter(
        (c): c is Flashcard =>
          Boolean(c) &&
          typeof c.id === 'string' &&
          typeof c.front === 'string' &&
          typeof c.back === 'string' &&
          typeof c.phaseId === 'number',
      )
    : [];

  const flashcardReviews: FlashcardReviewLog[] = Array.isArray(obj.flashcardReviews)
    ? obj.flashcardReviews.filter(
        (r): r is FlashcardReviewLog =>
          Boolean(r) && typeof r.date === 'string' && typeof r.cardId === 'string',
      )
    : [];

  const blankFileAttempts: BlankFileAttempt[] = Array.isArray(obj.blankFileAttempts)
    ? obj.blankFileAttempts.filter(
        (b): b is BlankFileAttempt =>
          Boolean(b) && typeof b.id === 'string' && typeof b.taskTitle === 'string',
      )
    : [];

  const dsaProblems: DsaProblem[] = Array.isArray(obj.dsaProblems)
    ? obj.dsaProblems.filter(
        (d): d is DsaProblem =>
          Boolean(d) && typeof d.id === 'string' && typeof d.title === 'string',
      )
    : [];

  const papers: PaperEntry[] = Array.isArray(obj.papers)
    ? obj.papers.filter(
        (p): p is PaperEntry =>
          Boolean(p) && typeof p.id === 'string' && typeof p.title === 'string',
      )
    : [];

  const weeklyLogs: WeeklyLogEntry[] = Array.isArray(obj.weeklyLogs)
    ? obj.weeklyLogs.filter(
        (w): w is WeeklyLogEntry => Boolean(w) && typeof w.id === 'string',
      )
    : [];

  const monthlyReviews: MonthlyReviewEntry[] = Array.isArray(obj.monthlyReviews)
    ? obj.monthlyReviews.filter(
        (m): m is MonthlyReviewEntry => Boolean(m) && typeof m.id === 'string',
      )
    : [];

  const phaseLetters: Record<number, PhaseLetterEntry> = {};
  if (obj.phaseLetters && typeof obj.phaseLetters === 'object') {
    for (const [k, v] of Object.entries(obj.phaseLetters as Record<string, unknown>)) {
      const pid = Number(k);
      if (!Number.isNaN(pid) && v && typeof v === 'object') {
        phaseLetters[pid] = v as PhaseLetterEntry;
      }
    }
  }

  const weeklySchedule: WeeklyScheduleSlot[] =
    Array.isArray(obj.weeklySchedule) && obj.weeklySchedule.length === 7
      ? (obj.weeklySchedule as WeeklyScheduleSlot[])
      : createDefaultWeeklySchedule();

  const unlockedEasterEggs = Array.isArray(obj.unlockedEasterEggs)
    ? obj.unlockedEasterEggs.filter((x): x is string => typeof x === 'string')
    : [];

  const completedLabs = Array.isArray(obj.completedLabs)
    ? obj.completedLabs.filter((x): x is string => typeof x === 'string')
    : [];

  const accent: AccentId = VALID_ACCENTS.includes(obj.accent as AccentId)
    ? (obj.accent as AccentId)
    : 'default';

  const tourCompleted = Boolean(obj.tourCompleted);
  const mentorHintsRequested =
    typeof obj.mentorHintsRequested === 'number' && obj.mentorHintsRequested >= 0
      ? Math.floor(obj.mentorHintsRequested)
      : 0;

  const rawQuiz = obj.quizStats && typeof obj.quizStats === 'object'
    ? (obj.quizStats as Record<string, unknown>)
    : {};
  const phaseBestScores: UserState['quizStats']['phaseBestScores'] = {};
  if (rawQuiz.phaseBestScores && typeof rawQuiz.phaseBestScores === 'object') {
    for (const [k, v] of Object.entries(rawQuiz.phaseBestScores as Record<string, unknown>)) {
      const pid = Number(k);
      if (!Number.isNaN(pid) && v && typeof v === 'object') {
        const rec = v as Record<string, unknown>;
        if (typeof rec.score === 'number' && typeof rec.total === 'number') {
          phaseBestScores[pid] = {
            score: rec.score,
            total: rec.total,
            passed: Boolean(rec.passed),
            date: typeof rec.date === 'string' ? rec.date : '',
          };
        }
      }
    }
  }
  const strArr = (val: unknown): string[] =>
    Array.isArray(val) ? val.filter((x): x is string => typeof x === 'string') : [];
  const quizStats: UserState['quizStats'] = {
    phaseBestScores,
    missedQuestionIds: strArr(rawQuiz.missedQuestionIds),
    masteredQuestionIds: strArr(rawQuiz.masteredQuestionIds),
    solvedBugIds: strArr(rawQuiz.solvedBugIds),
    solvedRecallIds: strArr(rawQuiz.solvedRecallIds),
    solvedDsaSpeedIds: strArr(rawQuiz.solvedDsaSpeedIds),
    totalAnswered: typeof rawQuiz.totalAnswered === 'number' ? Math.max(0, Math.floor(rawQuiz.totalAnswered)) : 0,
    totalCorrect: typeof rawQuiz.totalCorrect === 'number' ? Math.max(0, Math.floor(rawQuiz.totalCorrect)) : 0,
    dailyWarmupsCompleted:
      typeof rawQuiz.dailyWarmupsCompleted === 'number'
        ? Math.max(0, Math.floor(rawQuiz.dailyWarmupsCompleted))
        : 0,
    quizDates: strArr(rawQuiz.quizDates),
  };

  const incidentLogs: IncidentLogEntry[] = Array.isArray(obj.incidentLogs)
    ? obj.incidentLogs
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
        .filter((item) => typeof item.id === 'string' && typeof item.whatBroke === 'string')
        .map((item) => ({
          id: item.id as string,
          date: typeof item.date === 'string' ? item.date : '',
          severity:
            item.severity === 'SEV-1' || item.severity === 'SEV-2' || item.severity === 'SEV-3'
              ? item.severity
              : 'SEV-2',
          whatBroke: item.whatBroke as string,
          why: typeof item.why === 'string' ? item.why : '',
          howFound: typeof item.howFound === 'string' ? item.howFound : '',
          prevention: typeof item.prevention === 'string' ? item.prevention : '',
        }))
    : [];

  const contractStatuses: Record<string, 'pending' | 'agreed' | 'verified'> = {};
  if (obj.contractStatuses && typeof obj.contractStatuses === 'object') {
    for (const [k, v] of Object.entries(obj.contractStatuses as Record<string, unknown>)) {
      if (v === 'pending' || v === 'agreed' || v === 'verified') {
        contractStatuses[k] = v;
      }
    }
  }

  const clampRating = (val: unknown): number => {
    if (typeof val !== 'number' || Number.isNaN(val)) return 3;
    return Math.min(5, Math.max(1, Math.round(val)));
  };

  const frontierScores: Record<number, FrontierScoreEntry> = {};
  if (obj.frontierScores && typeof obj.frontierScores === 'object') {
    for (const [k, v] of Object.entries(obj.frontierScores as Record<string, unknown>)) {
      const fNum = Number(k);
      if (!Number.isNaN(fNum) && fNum >= 1 && fNum <= 20 && v && typeof v === 'object') {
        const f = v as Record<string, unknown>;
        frontierScores[fNum] = {
          impact: clampRating(f.impact),
          feasibility: clampRating(f.feasibility),
          interest: clampRating(f.interest),
          partners: clampRating(f.partners),
          thesis: typeof f.thesis === 'string' ? f.thesis : '',
          killCriteria: typeof f.killCriteria === 'string' ? f.killCriteria : '',
        };
      }
    }
  }

  const labKitOwned = strArr(obj.labKitOwned);
  const ethicsCharterSigned = Boolean(obj.ethicsCharterSigned);

  return {
    version: CURRENT_STATE_VERSION,
    theme,
    accent,
    startDate,
    examMode,
    catchUpMode,
    activePhaseId,
    steps,
    projects,
    checkpoints,
    manualOverrides,
    timeLogs,
    flashcards,
    flashcardReviews,
    blankFileAttempts,
    dsaProblems,
    papers,
    weeklyLogs,
    monthlyReviews,
    phaseLetters,
    weeklySchedule,
    completedLabs,
    unlockedEasterEggs,
    tourCompleted,
    mentorHintsRequested,
    quizStats,
    incidentLogs,
    contractStatuses,
    frontierScores,
    labKitOwned,
    ethicsCharterSigned,
    soundEnabled: typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : true,
    lastBackupAt: typeof obj.lastBackupAt === 'string' ? obj.lastBackupAt : null,
    lastActiveDate: typeof obj.lastActiveDate === 'string' ? obj.lastActiveDate : null,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
  };
}

export function loadUserState(): { state: UserState; error: string | null } {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { state: createInitialState(), error: null };
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: createInitialState(), error: null };
    const parsed: unknown = JSON.parse(raw);
    return { state: sanitizeUserState(parsed), error: null };
  } catch (err) {
    return {
      state: createInitialState(),
      error: err instanceof Error ? err.message : 'Failed to load saved progress from localStorage.',
    };
  }
}

export function saveUserState(state: UserState): { ok: boolean; error: string | null } {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: false, error: 'localStorage is unavailable.' };
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true, error: null };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to save progress to localStorage.',
    };
  }
}

export function exportUserStateJson(state: UserState): string {
  const payload = {
    app: 'AI-OS Engineering Cockpit',
    exportedAt: new Date().toISOString(),
    data: state,
  };
  return JSON.stringify(payload, null, 2);
}

export function importUserStateJson(
  jsonText: string,
): { ok: true; state: UserState } | { ok: false; error: string } {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Backup file does not contain a valid JSON object.' };
    }
    const obj = parsed as Record<string, unknown>;
    const candidate = obj.data && typeof obj.data === 'object' ? obj.data : obj;
    const rec = candidate as Record<string, unknown>;
    if (typeof rec.version !== 'number' && !rec.steps && !rec.projects) {
      return { ok: false, error: 'Backup file format is not recognized as a valid cockpit export.' };
    }
    const sanitized = sanitizeUserState(candidate);
    return { ok: true, state: sanitized };
  } catch {
    return { ok: false, error: 'Invalid JSON file. Could not parse backup.' };
  }
}

export function shouldShowBackupReminder(state: UserState, now: Date = new Date()): boolean {
  const completedCount = Object.values(state.steps).filter((s) => s.completed).length;
  const actionCount =
    completedCount +
    state.timeLogs.length +
    Object.keys(state.checkpoints).length +
    state.dsaProblems.length +
    state.blankFileAttempts.length +
    (state.incidentLogs?.length ?? 0);
  if (actionCount < 3) return false;

  if (!state.lastBackupAt) return true;
  const lastMs = Date.parse(state.lastBackupAt);
  if (Number.isNaN(lastMs)) return true;
  const daysSince = (now.getTime() - lastMs) / (1000 * 60 * 60 * 24);
  return daysSince >= BACKUP_REMINDER_DAYS;
}
