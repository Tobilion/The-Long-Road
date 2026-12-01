import type { Flashcard } from '../types/roadmap';
import { formatDateUTC, parseIsoDateUTC } from './dates';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type Sm2Quality = 0 | 3 | 4 | 5;

export function addDaysIso(baseIso: string, days: number): string {
  const base = parseIsoDateUTC(baseIso);
  return formatDateUTC(new Date(base.getTime() + days * MS_PER_DAY));
}

/**
 * Standard SuperMemo-2 (SM-2) spaced repetition update.
 * Quality scale: 0 = Again (lapse), 3 = Hard, 4 = Good, 5 = Easy.
 */
export function reviewFlashcard(
  card: Flashcard,
  quality: number,
  todayIso: string,
): Flashcard {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  const prevEf = Number.isFinite(card.easeFactor) ? card.easeFactor : 2.5;

  const efDelta = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
  const nextEf = Math.round(Math.max(1.3, prevEf + efDelta) * 100) / 100;

  let nextReps: number;
  let nextInterval: number;

  if (q < 3) {
    nextReps = 0;
    nextInterval = 1;
  } else {
    if (card.repetitions === 0) {
      nextInterval = 1;
    } else if (card.repetitions === 1) {
      nextInterval = 6;
    } else {
      nextInterval = Math.max(1, Math.round(card.intervalDays * nextEf));
    }
    nextReps = card.repetitions + 1;
  }

  return {
    ...card,
    easeFactor: nextEf,
    repetitions: nextReps,
    intervalDays: nextInterval,
    dueDate: addDaysIso(todayIso, nextInterval),
    lastReviewedAt: new Date().toISOString(),
  };
}

export function isCardDue(card: Flashcard, todayIso: string): boolean {
  return card.dueDate <= todayIso;
}

export function getDueCards(
  cards: Flashcard[],
  todayIso: string,
  phaseId?: number | null,
): Flashcard[] {
  return cards
    .filter((card) => (phaseId === undefined || phaseId === null ? true : card.phaseId === phaseId))
    .filter((card) => isCardDue(card, todayIso))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function createFlashcard(params: {
  phaseId: number;
  stepId: string;
  front: string;
  back: string;
  todayIso: string;
}): Flashcard {
  const nowIso = new Date().toISOString();
  return {
    id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    phaseId: params.phaseId,
    stepId: params.stepId,
    front: params.front.trim(),
    back: params.back.trim(),
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    dueDate: params.todayIso,
    lastReviewedAt: null,
    createdAt: nowIso,
  };
}
