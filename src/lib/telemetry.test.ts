import test from 'node:test';
import assert from 'node:assert/strict';
import { getRoadmapDef } from '../data/roadmaps';
import { createInitialStore, createOperatorProfile } from './profiles';
import { createInitialState } from './storage';
import {
  computeHorizonTrackSummaries,
  computeStreakTelemetry,
  computeXpBreakdown,
} from './telemetry';

test('computeXpBreakdown computes exact per-source XP totals matching progression total', () => {
  const phases = getRoadmapDef('master-v2').phases;
  const state = createInitialState('2026-11-16');
  const firstStepId = phases[0].steps[0].id;
  state.steps[firstStepId] = {
    completed: true,
    proof: 'Verified local git and compiler flow cleanly.',
    evidenceUrl: '',
    completedAt: '2026-11-20T10:00:00Z',
    notes: '',
    hoursLogged: 2,
  };
  state.timeLogs.push({
    id: 'tl-1',
    stepId: firstStepId,
    phaseId: 0,
    hours: 2,
    date: '2026-11-20',
    note: 'Built tool',
    createdAt: '2026-11-20T10:00:00Z',
  });
  state.quizStats.totalCorrect = 2;

  const breakdown = computeXpBreakdown(phases, state);
  assert.equal(breakdown.stepsCount, 1);
  assert.equal(breakdown.stepsXp, 120);
  assert.equal(breakdown.hoursXp, 30);
  assert.equal(breakdown.quizzesXp, 30);
  assert.equal(breakdown.totalXp, 180);
});

test('computeStreakTelemetry detects todayProtected, longest streak, and 14-day window', () => {
  const state = createInitialState('2026-11-16');
  state.timeLogs = [
    { id: '1', stepId: '0.1', phaseId: 0, hours: 1, date: '2026-11-10', note: '', createdAt: '' },
    { id: '2', stepId: '0.1', phaseId: 0, hours: 1, date: '2026-11-11', note: '', createdAt: '' },
    { id: '3', stepId: '0.1', phaseId: 0, hours: 1, date: '2026-11-12', note: '', createdAt: '' },
    { id: '4', stepId: '0.1', phaseId: 0, hours: 1.5, date: '2026-11-25', note: '', createdAt: '' },
    { id: '5', stepId: '0.1', phaseId: 0, hours: 0.5, date: '2026-11-26', note: '', createdAt: '' },
  ];

  const t = computeStreakTelemetry(state, '2026-11-26');
  assert.equal(t.currentStreak, 2);
  assert.equal(t.longestStreak, 3);
  assert.equal(t.todayProtected, true);
  assert.equal(t.activeDaysTotal, 5);
  assert.equal(t.last14Days.length, 14);
  assert.equal(t.last14Days[13].dateIso, '2026-11-26');
  assert.equal(t.last14Days[13].active, true);
});

test('computeHorizonTrackSummaries picks highest completed profile per core track', () => {
  let store = createInitialStore();
  const master = createOperatorProfile(store, { name: 'Tobi', roadmapId: 'master-v2' });
  store = master.store;
  const masterDef = getRoadmapDef('master-v2');
  master.profile.userState.steps[masterDef.phases[0].steps[0].id] = {
    completed: true,
    proof: 'Done honestly',
    evidenceUrl: '',
    completedAt: '2026-11-26T00:00:00Z',
    notes: '',
    hoursLogged: 1,
  };

  const platform = createOperatorProfile(store, { name: 'Adeola', roadmapId: 'platform-v1' });
  store = platform.store;

  const summaries = computeHorizonTrackSummaries(store.profiles);
  assert.equal(summaries['master-v2'].hasProfile, true);
  assert.equal(summaries['master-v2'].bestProfileName, 'Tobi');
  assert.equal(summaries['master-v2'].completedSteps, 1);
  assert.equal(summaries['platform-v1'].completedSteps, 0);
  assert.equal(summaries['netsec-v2'].hasProfile, false);
});
