import { createFlashcard, getDueCards } from './sm2';
import { computeDsaStats } from './study';
import { toLocalDateIso } from './dates';
import type {
  QuizQuestion,
  RoadmapPhase,
  UserState,
} from '../types/roadmap';

export const BOSS_QUIZ_PASS_THRESHOLD = 0.75;

/**
 * Builds a Phase Boss Quiz prioritizing previously missed and unmastered questions first,
 * followed by mastered questions up to `count` (or all questions for the phase if count <= 0).
 */
export function buildPhaseBossQuiz(
  phaseId: number,
  bank: QuizQuestion[],
  missedQuestionIds: string[],
  masteredQuestionIds: string[],
  count?: number,
): QuizQuestion[] {
  const phaseQs = bank.filter((q) => q.phaseId === phaseId);
  if (phaseQs.length === 0) return [];

  const missedSet = new Set(missedQuestionIds);
  const masteredSet = new Set(masteredQuestionIds);

  const missed = phaseQs.filter((q) => missedSet.has(q.id));
  const unseen = phaseQs.filter((q) => !missedSet.has(q.id) && !masteredSet.has(q.id));
  const mastered = phaseQs.filter((q) => !missedSet.has(q.id) && masteredSet.has(q.id));

  const ordered = [...missed, ...unseen, ...mastered];
  if (!count || count <= 0 || count >= ordered.length) {
    return ordered;
  }
  return ordered.slice(0, count);
}

/**
 * Builds a 5-question Daily Warm-Up prioritizing missed questions first, then
 * unmastered questions across unlocked phases (falling back cleanly to Phase 0-1).
 */
export function buildDailyWarmupQuiz(
  bank: QuizQuestion[],
  unlockedPhaseIds: number[],
  missedQuestionIds: string[],
  masteredQuestionIds: string[],
  count: number = 5,
): QuizQuestion[] {
  const activePhases = new Set(unlockedPhaseIds.length > 0 ? unlockedPhaseIds : [0, 1]);
  const missedSet = new Set(missedQuestionIds);
  const masteredSet = new Set(masteredQuestionIds);

  const missedFirst = bank.filter((q) => missedSet.has(q.id));
  const unlockedUnmastered = bank.filter(
    (q) => !missedSet.has(q.id) && activePhases.has(q.phaseId) && !masteredSet.has(q.id),
  );
  const unlockedMastered = bank.filter(
    (q) => !missedSet.has(q.id) && activePhases.has(q.phaseId) && masteredSet.has(q.id),
  );
  const remaining = bank.filter((q) => !missedSet.has(q.id) && !activePhases.has(q.phaseId));

  const pool = [...missedFirst, ...unlockedUnmastered, ...unlockedMastered, ...remaining];
  const seen = new Set<string>();
  const result: QuizQuestion[] = [];
  for (const q of pool) {
    if (seen.has(q.id)) continue;
    seen.add(q.id);
    result.push(q);
    if (result.length >= count) break;
  }
  return result;
}

export function normalizeRecallText(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/['"`]/g, '')
    .replace(/\[/g, '(')
    .replace(/\]/g, ')')
    .replace(/\s*,\s*/g, ',')
    .replace(/\s*\(\s*/g, '(')
    .replace(/\s*\)\s*/g, ')')
    .replace(/\s+/g, ' ');
}

export function gradeRecallAnswer(
  userInput: string,
  acceptedAnswers: string[],
): { correct: boolean; normalizedInput: string } {
  const norm = normalizeRecallText(userInput);
  if (!norm) {
    return { correct: false, normalizedInput: '' };
  }
  const matched = acceptedAnswers.some((candidate) => normalizeRecallText(candidate) === norm);
  return { correct: matched, normalizedInput: norm };
}

export interface WeakSpotItem {
  id: string;
  category: 'quiz-miss' | 'due-cards' | 'overdue-dsa' | 'blank-file-fail';
  title: string;
  detail: string;
  actionLabel: string;
  targetPhaseId?: number;
}

export interface WeakSpotRadarSummary {
  missedQuizCount: number;
  dueCardsCount: number;
  overdueDsaCount: number;
  failedBlankFileCount: number;
  totalSignals: number;
  items: WeakSpotItem[];
}

export function computeWeakSpotRadar(
  state: UserState,
  questions: QuizQuestion[],
  phases: RoadmapPhase[],
  todayIso: string,
): WeakSpotRadarSummary {
  const missedSet = new Set(state.quizStats?.missedQuestionIds ?? []);
  const missedQuestions = questions.filter((q) => missedSet.has(q.id));
  const dueCards = getDueCards(state.flashcards ?? [], todayIso);
  const dsaStats = computeDsaStats(state.dsaProblems ?? [], todayIso);
  const recentFailedBlank = (state.blankFileAttempts ?? []).filter((a) => !a.passed);

  const items: WeakSpotItem[] = [];

  if (missedQuestions.length > 0) {
    const byPhase = new Map<number, number>();
    for (const q of missedQuestions) {
      byPhase.set(q.phaseId, (byPhase.get(q.phaseId) ?? 0) + 1);
    }
    const topEntry = [...byPhase.entries()].sort((a, b) => b[1] - a[1])[0];
    const phaseTitle = phases.find((p) => p.id === topEntry[0])?.title ?? `Phase ${topEntry[0]}`;
    items.push({
      id: 'ws-quiz',
      category: 'quiz-miss',
      title: `${missedQuestions.length} Missed Quiz Concept${missedQuestions.length === 1 ? '' : 's'}`,
      detail: `Highest concentration in ${phaseTitle} (${topEntry[1]} queued). Auto-converted to flashcards and prioritized in Warm-Up.`,
      actionLabel: 'Drill Weak Spots',
      targetPhaseId: topEntry[0],
    });
  }

  if (dueCards.length > 0) {
    items.push({
      id: 'ws-cards',
      category: 'due-cards',
      title: `${dueCards.length} Flashcard${dueCards.length === 1 ? '' : 's'} Due Today`,
      detail: 'Spaced-repetition queue is ready. Clearing due cards locks concepts into long-term memory.',
      actionLabel: 'Review Cards',
    });
  }

  if (dsaStats.dueForReSolve.length > 0) {
    const first = dsaStats.dueForReSolve[0];
    items.push({
      id: 'ws-dsa',
      category: 'overdue-dsa',
      title: `${dsaStats.dueForReSolve.length} DSA 7-Day Re-Solve${dsaStats.dueForReSolve.length === 1 ? '' : 's'} Due`,
      detail: `Oldest due: "${first.title}" (${first.pattern}). A problem only counts once re-solved unaided.`,
      actionLabel: 'Open DSA Queue',
    });
  }

  if (recentFailedBlank.length > 0) {
    const latestFail = recentFailedBlank[0];
    items.push({
      id: 'ws-blank',
      category: 'blank-file-fail',
      title: `${recentFailedBlank.length} Blank-File Gap${recentFailedBlank.length === 1 ? '' : 's'} Logged`,
      detail: `Recent miss: ${latestFail.taskTitle} (${latestFail.date}). Retry clean without AI or notes.`,
      actionLabel: 'Open Blank-File Lab',
    });
  }

  return {
    missedQuizCount: missedQuestions.length,
    dueCardsCount: dueCards.length,
    overdueDsaCount: dsaStats.dueForReSolve.length,
    failedBlankFileCount: recentFailedBlank.length,
    totalSignals:
      missedQuestions.length + dueCards.length + dsaStats.dueForReSolve.length + recentFailedBlank.length,
    items,
  };
}

export function buildFlashcardFromQuizQuestion(question: QuizQuestion, todayIso: string) {
  const answer = question.options[question.correctIndex];
  const back = `${answer}\n\nWhy: ${question.explanation}\n\nVerify: ${question.verifyCheck}`;
  return createFlashcard({
    phaseId: question.phaseId,
    stepId: question.stepId,
    front: `[Quiz · ${question.topic}] ${question.question}`,
    back,
    todayIso,
  });
}

export function mutateRecordQuizOutcome(
  prev: UserState,
  question: QuizQuestion,
  correct: boolean,
  autoSeedFlashcardOnMiss: boolean = true,
  todayIso: string = toLocalDateIso(),
): { nextState: UserState; flashcardAdded: boolean } {
  const nowIso = new Date().toISOString();
  const stats = prev.quizStats;

  const missedSet = new Set(stats.missedQuestionIds);
  const masteredSet = new Set(stats.masteredQuestionIds);

  if (correct) {
    missedSet.delete(question.id);
    masteredSet.add(question.id);
  } else {
    missedSet.add(question.id);
    masteredSet.delete(question.id);
  }

  const quizDates = stats.quizDates.includes(todayIso)
    ? stats.quizDates
    : [todayIso, ...stats.quizDates].slice(0, 365);

  let nextFlashcards = prev.flashcards;
  let flashcardAdded = false;
  if (!correct && autoSeedFlashcardOnMiss) {
    const candidateFront = `[Quiz · ${question.topic}] ${question.question}`.trim().toLowerCase();
    const alreadyExists = prev.flashcards.some(
      (c) => c.front.trim().toLowerCase() === candidateFront,
    );
    if (!alreadyExists) {
      nextFlashcards = [buildFlashcardFromQuizQuestion(question, todayIso), ...prev.flashcards];
      flashcardAdded = true;
    }
  }

  const nextState: UserState = {
    ...prev,
    lastActiveDate: todayIso,
    updatedAt: nowIso,
    flashcards: nextFlashcards,
    quizStats: {
      ...stats,
      missedQuestionIds: [...missedSet],
      masteredQuestionIds: [...masteredSet],
      totalAnswered: stats.totalAnswered + 1,
      totalCorrect: stats.totalCorrect + (correct ? 1 : 0),
      quizDates,
    },
  };

  return { nextState, flashcardAdded };
}

export function mutateFinishPhaseBossQuiz(
  prev: UserState,
  phaseId: number,
  score: number,
  total: number,
  todayIso: string = toLocalDateIso(),
): { nextState: UserState; passed: boolean } {
  const ratio = total > 0 ? score / total : 0;
  const passed = ratio >= BOSS_QUIZ_PASS_THRESHOLD;
  const existing = prev.quizStats.phaseBestScores[phaseId];
  const existingRatio = existing && existing.total > 0 ? existing.score / existing.total : -1;

  const bestRecord =
    ratio >= existingRatio
      ? { score, total, passed: passed || Boolean(existing?.passed), date: todayIso }
      : { ...existing, passed: existing.passed || passed };

  return {
    passed,
    nextState: {
      ...prev,
      lastActiveDate: todayIso,
      updatedAt: new Date().toISOString(),
      quizStats: {
        ...prev.quizStats,
        phaseBestScores: {
          ...prev.quizStats.phaseBestScores,
          [phaseId]: bestRecord,
        },
        quizDates: prev.quizStats.quizDates.includes(todayIso)
          ? prev.quizStats.quizDates
          : [todayIso, ...prev.quizStats.quizDates].slice(0, 365),
      },
    },
  };
}
