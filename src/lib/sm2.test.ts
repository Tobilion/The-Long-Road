import test from 'node:test';
import assert from 'node:assert/strict';
import { addDaysIso, createFlashcard, getDueCards, isCardDue, reviewFlashcard } from './sm2';

test('addDaysIso shifts UTC dates cleanly across month and year boundaries', () => {
  assert.equal(addDaysIso('2026-11-25', 7), '2026-12-02');
  assert.equal(addDaysIso('2026-12-28', 6), '2027-01-03');
});

test('SM-2 progresses intervals across Good (4) reviews: 1d -> 6d -> scaled by easeFactor', () => {
  let card = createFlashcard({
    phaseId: 0,
    stepId: '0.3',
    front: 'Difference between git merge and git rebase?',
    back: 'Merge preserves branching history with a merge commit; rebase replays commits onto a new base.',
    todayIso: '2026-11-25',
  });

  assert.equal(isCardDue(card, '2026-11-25'), true);

  // First Good review -> 1 day interval, reps = 1
  card = reviewFlashcard(card, 4, '2026-11-25');
  assert.equal(card.repetitions, 1);
  assert.equal(card.intervalDays, 1);
  assert.equal(card.dueDate, '2026-11-26');
  assert.equal(isCardDue(card, '2026-11-25'), false);

  // Second Good review -> 6 day interval, reps = 2
  card = reviewFlashcard(card, 4, '2026-11-26');
  assert.equal(card.repetitions, 2);
  assert.equal(card.intervalDays, 6);
  assert.equal(card.dueDate, '2026-12-02');

  // Third Good review -> intervalDays * easeFactor (6 * 2.5 = 15)
  card = reviewFlashcard(card, 4, '2026-12-02');
  assert.equal(card.repetitions, 3);
  assert.equal(card.intervalDays, 15);
  assert.equal(card.dueDate, '2026-12-17');
});

test('SM-2 resets repetitions on lapse (quality < 3) and clamps easeFactor >= 1.3', () => {
  let card = createFlashcard({
    phaseId: 1,
    stepId: '1.2',
    front: 'What is a dangling pointer?',
    back: 'A pointer still referencing freed memory.',
    todayIso: '2026-11-25',
  });

  card = reviewFlashcard(card, 5, '2026-11-25');
  card = reviewFlashcard(card, 5, '2026-11-26');
  assert.equal(card.repetitions, 2);

  // Lapse (Again = 0)
  card = reviewFlashcard(card, 0, '2026-12-02');
  assert.equal(card.repetitions, 0);
  assert.equal(card.intervalDays, 1);
  assert.equal(card.dueDate, '2026-12-03');

  // Repeated lapses never drop easeFactor below 1.3
  for (let i = 0; i < 6; i++) {
    card = reviewFlashcard(card, 0, '2026-12-03');
  }
  assert.ok(card.easeFactor >= 1.3);
});

test('getDueCards filters by phaseId and sorts earliest due date first', () => {
  const c1 = {
    ...createFlashcard({ phaseId: 0, stepId: '0.1', front: 'A', back: 'B', todayIso: '2026-11-25' }),
    dueDate: '2026-11-25',
  };
  const c2 = {
    ...createFlashcard({ phaseId: 1, stepId: '1.1', front: 'C', back: 'D', todayIso: '2026-11-25' }),
    dueDate: '2026-11-20',
  };
  const c3 = {
    ...createFlashcard({ phaseId: 0, stepId: '0.2', front: 'E', back: 'F', todayIso: '2026-11-25' }),
    dueDate: '2026-11-29',
  };

  const allDue = getDueCards([c1, c2, c3], '2026-11-25');
  assert.deepEqual(
    allDue.map((c) => c.front),
    ['C', 'A'],
  );

  const phase0Due = getDueCards([c1, c2, c3], '2026-11-25', 0);
  assert.deepEqual(
    phase0Due.map((c) => c.front),
    ['A'],
  );
});
