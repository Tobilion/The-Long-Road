import test from 'node:test';
import assert from 'node:assert/strict';
import { ROADMAP_DATA } from '../data/roadmap';
import {
  computeLevelInfo,
  computeTotalXP,
  findNextActionStep,
  getPhaseNodeState,
  getStepNodeState,
  isPhaseUnlocked,
  validateStepProof,
} from './progression';
import { createInitialState, exportUserStateJson, importUserStateJson } from './storage';

test('validateStepProof rejects empty/placeholder text and invalid URLs', () => {
  assert.equal(validateStepProof('done', '').valid, false);
  assert.equal(validateStepProof('short', '').valid, false);
  assert.equal(validateStepProof('Compiled C hello world and pushed repo from terminal.', 'ftp://bad').valid, false);
  assert.equal(
    validateStepProof('Compiled C hello world and pushed repo from terminal.', 'https://github.com/Tobilion/learning-journal').valid,
    true,
  );
});

test('sequential step unlocking and phase checkpoint gating obey Rule 6', () => {
  const state = createInitialState();
  const phase0 = ROADMAP_DATA.phases[0];
  const phase1 = ROADMAP_DATA.phases[1];

  // Phase 0 unlocked, Step 0.1 available, Step 0.2 locked
  assert.equal(isPhaseUnlocked(0, ROADMAP_DATA.phases, state).unlocked, true);
  assert.equal(isPhaseUnlocked(1, ROADMAP_DATA.phases, state).unlocked, false);
  assert.equal(getStepNodeState(phase0, 0, ROADMAP_DATA.phases, state), 'available');
  assert.equal(getStepNodeState(phase0, 1, ROADMAP_DATA.phases, state), 'locked');

  // Complete Step 0.1 -> Step 0.2 unlocks
  state.steps['0.1'] = {
    completed: true,
    proof: 'Compiled C and Python scripts from memory and pushed to GitHub.',
    evidenceUrl: '',
    completedAt: '2026-11-25T09:00:00Z',
    notes: '',
    hoursLogged: 1.5,
  };
  assert.equal(getStepNodeState(phase0, 0, ROADMAP_DATA.phases, state), 'complete');
  assert.equal(getStepNodeState(phase0, 1, ROADMAP_DATA.phases, state), 'available');
  assert.equal(getPhaseNodeState(phase0, ROADMAP_DATA.phases, state), 'in-progress');

  // Phase 1 stays locked until all Phase 0 checkpoint items pass
  phase0.checkpoint.forEach((_, idx) => {
    state.checkpoints[`0:${idx}`] = idx < phase0.checkpoint.length - 1;
  });
  assert.equal(isPhaseUnlocked(1, ROADMAP_DATA.phases, state).unlocked, false);

  // Pass final checkpoint item -> Phase 1 unlocks naturally
  state.checkpoints[`0:${phase0.checkpoint.length - 1}`] = true;
  const p1Status = isPhaseUnlocked(1, ROADMAP_DATA.phases, state);
  assert.equal(p1Status.unlocked, true);
  assert.equal(p1Status.viaOverride, false);
  assert.equal(getStepNodeState(phase1, 0, ROADMAP_DATA.phases, state), 'available');
});

test('manual override unlocks a locked phase when Rule 6 warning is confirmed', () => {
  const state = createInitialState();
  assert.equal(isPhaseUnlocked(3, ROADMAP_DATA.phases, state).unlocked, false);
  state.manualOverrides[3] = true;
  const status = isPhaseUnlocked(3, ROADMAP_DATA.phases, state);
  assert.equal(status.unlocked, true);
  assert.equal(status.viaOverride, true);
});

test('XP, level, rank, and next action update monotonically', () => {
  const state = createInitialState();
  assert.equal(computeTotalXP(ROADMAP_DATA.phases, state), 0);
  assert.equal(computeLevelInfo(ROADMAP_DATA.phases, state).level, 1);
  assert.equal(findNextActionStep(ROADMAP_DATA.phases, state).step.id, '0.1');

  state.steps['0.1'] = {
    completed: true,
    proof: 'Compiled C and Python from scratch and pushed learning-journal.',
    evidenceUrl: '',
    completedAt: '2026-11-25T09:00:00Z',
    notes: 'Set up WSL2 + gcc + uv.',
    hoursLogged: 2,
  };
  state.timeLogs.push({
    id: 'log-1',
    stepId: '0.1',
    phaseId: 0,
    hours: 2,
    date: '2026-11-25',
    note: 'Toolchain setup',
    createdAt: '2026-11-25T09:00:00Z',
  });

  const xp = computeTotalXP(ROADMAP_DATA.phases, state);
  assert.equal(xp, 150); // 120 step + 30 hours
  assert.equal(computeLevelInfo(ROADMAP_DATA.phases, state).level, 2);
  assert.equal(findNextActionStep(ROADMAP_DATA.phases, state).step.id, '0.2');
});

test('JSON export and import roundtrip preserves state, migrates legacy themes, and rejects corrupt payloads', () => {
  const state = createInitialState();
  state.theme = 'cream';
  state.examMode = true;
  state.startDate = '2026-11-25';
  state.steps['0.1'] = {
    completed: true,
    proof: 'Verified gcc, Python 3.12, and git CLI workflow.',
    evidenceUrl: 'https://github.com/Tobilion/learning-journal',
    completedAt: '2026-11-25T10:00:00Z',
    notes: 'All tools installed.',
    hoursLogged: 1.5,
  };

  const json = exportUserStateJson(state);
  const imported = importUserStateJson(json);
  assert.equal(imported.ok, true);
  if (imported.ok) {
    assert.equal(imported.state.theme, 'cream');
    assert.equal(imported.state.examMode, true);
    assert.equal(imported.state.startDate, '2026-11-25');
    assert.equal(imported.state.steps['0.1']?.completed, true);
  }

  const legacyImport = importUserStateJson(JSON.stringify({ version: 1, theme: 'paper', steps: {} }));
  assert.equal(legacyImport.ok, true);
  if (legacyImport.ok) {
    assert.equal(legacyImport.state.theme, 'cream');
  }

  const bad = importUserStateJson('{not valid json');
  assert.equal(bad.ok, false);
});
