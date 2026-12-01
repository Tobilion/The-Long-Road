import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from './storage';
import {
  computeActivityHeatmap,
  computeConsecutiveBlankFilePasses,
  computeDsaReSolveDueDate,
  computeDsaStats,
  computeEffectiveWeeklyTarget,
  isExplainOrDeleteAuditComplete,
} from './study';

test('computeEffectiveWeeklyTarget switches cleanly between normal, catch-up, and exam mode', () => {
  assert.deepEqual(computeEffectiveWeeklyTarget(false, false), {
    minHours: 15,
    maxHours: 17,
    modeLabel: 'Standard Pace',
  });
  assert.deepEqual(computeEffectiveWeeklyTarget(false, true), {
    minHours: 18,
    maxHours: 20,
    modeLabel: 'Catch-Up Sprint',
  });
  assert.deepEqual(computeEffectiveWeeklyTarget(true, true), {
    minHours: 5,
    maxHours: 7,
    modeLabel: 'Exam Maintenance',
  });
});

test('computeConsecutiveBlankFilePasses counts unbroken honor-pledged pass streak from most recent', () => {
  const attempts = [
    {
      id: 'a1',
      date: '2026-11-01',
      weekNumber: 1,
      phaseId: 1,
      taskTitle: 'Array sum',
      durationMinutes: 35,
      passed: false,
      honorPledged: true,
      reflection: 'Off by one',
      createdAt: '2026-11-01T12:00:00Z',
    },
    {
      id: 'a2',
      date: '2026-11-08',
      weekNumber: 2,
      phaseId: 1,
      taskTitle: 'Linked list reverse',
      durationMinutes: 40,
      passed: true,
      honorPledged: true,
      reflection: 'Clean',
      createdAt: '2026-11-08T12:00:00Z',
    },
    {
      id: 'a3',
      date: '2026-11-15',
      weekNumber: 3,
      phaseId: 1,
      taskTitle: 'Hash table',
      durationMinutes: 45,
      passed: true,
      honorPledged: true,
      reflection: 'Clean',
      createdAt: '2026-11-15T12:00:00Z',
    },
  ];
  assert.equal(computeConsecutiveBlankFilePasses(attempts), 2);
});

test('computeDsaStats computes 7-day re-solve queue, re-solve rate, and pattern coverage', () => {
  assert.equal(computeDsaReSolveDueDate('2026-11-18'), '2026-11-25');

  const stats = computeDsaStats(
    [
      {
        id: 'd1',
        title: 'Two Sum',
        pattern: 'Arrays & Hashing',
        difficulty: 'Easy',
        link: 'https://leetcode.com/problems/two-sum/',
        solvedUnaided: true,
        solvedDate: '2026-11-16',
        reSolveDueDate: '2026-11-23',
        reSolvedUnaided: false,
        reSolvedAt: null,
        insight: 'Hash map stores complement index',
      },
      {
        id: 'd2',
        title: 'Valid Palindrome',
        pattern: 'Two Pointers',
        difficulty: 'Easy',
        link: '',
        solvedUnaided: true,
        solvedDate: '2026-11-17',
        reSolveDueDate: '2026-11-24',
        reSolvedUnaided: true,
        reSolvedAt: '2026-11-24T15:00:00Z',
        insight: 'Skip non-alnum left/right',
      },
    ],
    '2026-11-25',
  );

  assert.equal(stats.totalLogged, 2);
  assert.equal(stats.dueForReSolve.length, 1);
  assert.equal(stats.dueForReSolve[0].id, 'd1');
  assert.equal(stats.reSolveRatePercent, 50);
  const arraysMetric = stats.patternRadar.find((m) => m.pattern === 'Arrays & Hashing');
  assert.equal(arraysMetric?.solved, 1);
});

test('computeActivityHeatmap aggregates logs into non-zero levels and enforces Explain-or-Delete checklist', () => {
  const state = createInitialState();
  state.timeLogs.push({
    id: 'l1',
    stepId: '0.1',
    phaseId: 0,
    hours: 3,
    date: '2026-11-25',
    note: 'Setup',
    createdAt: '2026-11-25T10:00:00Z',
  });
  const cells = computeActivityHeatmap(state, '2026-11-25', 4);
  assert.equal(cells.length, 28);
  const todayCell = cells.find((c) => c.date === '2026-11-25');
  assert.ok(todayCell && todayCell.level >= 3);

  assert.equal(isExplainOrDeleteAuditComplete([true, true, true, false]), false);
  assert.equal(isExplainOrDeleteAuditComplete([true, true, true, true]), true);
});
