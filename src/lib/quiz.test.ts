import assert from 'node:assert/strict';
import test from 'node:test';
import { ROADMAP_DATA } from '../data/roadmap';
import { ALL_PHASE_QUESTIONS } from '../data/quizzes';
import {
  buildDailyWarmupQuiz,
  buildPhaseBossQuiz,
  computeWeakSpotRadar,
  gradeRecallAnswer,
  mutateFinishPhaseBossQuiz,
  mutateRecordQuizOutcome,
} from './quiz';
import { createInitialState } from './storage';

test('buildPhaseBossQuiz prioritizes missed then unseen before mastered questions', () => {
  const phase1Qs = ALL_PHASE_QUESTIONS.filter((q) => q.phaseId === 1);
  assert.ok(phase1Qs.length >= 6);
  const missedId = phase1Qs[phase1Qs.length - 1].id;
  const masteredId = phase1Qs[0].id;

  const built = buildPhaseBossQuiz(1, ALL_PHASE_QUESTIONS, [missedId], [masteredId], 6);
  assert.equal(built.length, 6);
  assert.equal(built[0].id, missedId);
  assert.ok(!built.slice(0, 5).some((q) => q.id === masteredId));
});

test('buildDailyWarmupQuiz fills exact count prioritizing missed concepts across unlocked phases', () => {
  const qMiss = ALL_PHASE_QUESTIONS.find((q) => q.phaseId === 4)!;
  const warmup = buildDailyWarmupQuiz(ALL_PHASE_QUESTIONS, [0, 1], [qMiss.id], [], 5);
  assert.equal(warmup.length, 5);
  assert.equal(warmup[0].id, qMiss.id);
});

test('gradeRecallAnswer normalizes whitespace, quotes, and tensor brackets cleanly', () => {
  assert.equal(
    gradeRecallAnswer('(b, h, t, t)', ['(B, H, T, T)']).correct,
    true,
  );
  assert.equal(
    gradeRecallAnswer('[B,H,T,T]', ['(B, H, T, T)']).correct,
    true,
  );
  assert.equal(
    gradeRecallAnswer("grep -rn 'TODO:' src/", ['grep -rn "TODO:" src/']).correct,
    true,
  );
  assert.equal(gradeRecallAnswer('   ', ['git reflog']).correct, false);
});

test('mutateRecordQuizOutcome logs miss, generates deduplicated flashcard, and clears miss on mastery', () => {
  const initial = createInitialState();
  const sampleQ = ALL_PHASE_QUESTIONS[0];

  // Miss once -> missedQueue grows + flashcard created
  const miss1 = mutateRecordQuizOutcome(initial, sampleQ, false, true, '2026-11-25');
  assert.equal(miss1.flashcardAdded, true);
  assert.equal(miss1.nextState.flashcards.length, 1);
  assert.ok(miss1.nextState.quizStats.missedQuestionIds.includes(sampleQ.id));
  assert.equal(miss1.nextState.quizStats.totalAnswered, 1);
  assert.equal(miss1.nextState.quizStats.totalCorrect, 0);

  // Miss same question again -> flashcard deduplicated (still 1)
  const miss2 = mutateRecordQuizOutcome(miss1.nextState, sampleQ, false, true, '2026-11-25');
  assert.equal(miss2.flashcardAdded, false);
  assert.equal(miss2.nextState.flashcards.length, 1);

  // Answer correctly -> leaves missedQuestionIds, joins masteredQuestionIds
  const pass = mutateRecordQuizOutcome(miss2.nextState, sampleQ, true, true, '2026-11-25');
  assert.ok(!pass.nextState.quizStats.missedQuestionIds.includes(sampleQ.id));
  assert.ok(pass.nextState.quizStats.masteredQuestionIds.includes(sampleQ.id));
  assert.equal(pass.nextState.quizStats.totalCorrect, 1);
});

test('mutateFinishPhaseBossQuiz enforces 75% threshold and tracks best score', () => {
  const initial = createInitialState();
  const failRun = mutateFinishPhaseBossQuiz(initial, 0, 5, 8, '2026-11-25'); // 62.5%
  assert.equal(failRun.passed, false);
  assert.equal(failRun.nextState.quizStats.phaseBestScores[0].passed, false);

  const passRun = mutateFinishPhaseBossQuiz(failRun.nextState, 0, 6, 8, '2026-11-25'); // 75%
  assert.equal(passRun.passed, true);
  assert.equal(passRun.nextState.quizStats.phaseBestScores[0].passed, true);
  assert.equal(passRun.nextState.quizStats.phaseBestScores[0].score, 6);
});

test('computeWeakSpotRadar aggregates quiz misses, due flashcards, overdue DSA, and failed blank-file tests', () => {
  let state = createInitialState();
  const q = ALL_PHASE_QUESTIONS[0];
  state = mutateRecordQuizOutcome(state, q, false, true, '2026-11-25').nextState;
  state = {
    ...state,
    dsaProblems: [
      {
        id: 'd1',
        title: 'Valid Anagram',
        pattern: 'Arrays & Hashing',
        difficulty: 'Easy',
        link: '',
        solvedUnaided: true,
        solvedDate: '2026-11-10',
        reSolveDueDate: '2026-11-17',
        reSolvedUnaided: false,
        reSolvedAt: null,
        insight: '',
      },
    ],
    blankFileAttempts: [
      {
        id: 'bf1',
        date: '2026-11-24',
        weekNumber: 2,
        phaseId: 1,
        taskTitle: 'Implement dynamic array',
        durationMinutes: 35,
        honorPledged: true,
        passed: false,
        reflection: 'Forgot realloc check',
        createdAt: '2026-11-24T12:00:00.000Z',
      },
    ],
  };

  const radar = computeWeakSpotRadar(state, ALL_PHASE_QUESTIONS, ROADMAP_DATA.phases, '2026-11-25');
  assert.equal(radar.missedQuizCount, 1);
  assert.equal(radar.dueCardsCount, 1);
  assert.equal(radar.overdueDsaCount, 1);
  assert.equal(radar.failedBlankFileCount, 1);
  assert.equal(radar.items.length, 4);
});
