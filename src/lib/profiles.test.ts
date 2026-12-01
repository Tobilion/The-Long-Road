import assert from 'node:assert/strict';
import test from 'node:test';
import { getTrackQuizBundle } from '../data/quizzes';
import {
  getPrereqPhaseIdsForRoadmap,
  getRoadmapDef,
  ROADMAP_ORDER,
} from '../data/roadmaps';
import { NETSEC_20_FRONTIERS } from '../data/roadmaps/netsecRoadmap';
import {
  computeFrontierScore,
  computeProfileCompletionStats,
  createInitialStore,
  createOperatorProfile,
  deleteOperatorProfile,
  exportProfileJson,
  getTopScoredFrontiers,
  importProfileJson,
  renameOperatorProfile,
  sanitizeProfileStore,
  switchActiveProfile,
  updateProfileUserState,
} from './profiles';
import { isPhaseUnlocked } from './progression';

test('ROADMAP_REGISTRY exposes all 4 distinct roadmaps with authentic phase counts', () => {
  assert.deepEqual(ROADMAP_ORDER, [
    'master-v2',
    'platform-v1',
    'netsec-v2',
    'long-road-156',
  ]);
  assert.equal(getRoadmapDef('master-v2').phases.length, 14);
  assert.equal(getRoadmapDef('platform-v1').phases.length, 16);
  assert.equal(getRoadmapDef('netsec-v2').phases.length, 13);
  assert.equal(getRoadmapDef('long-road-156').phases.length, 11);

  assert.equal(getRoadmapDef('master-v2').meta.totalWeeks, 193);
  assert.equal(getRoadmapDef('platform-v1').meta.totalWeeks, 196);
  assert.equal(getRoadmapDef('netsec-v2').meta.totalWeeks, 166);
  assert.equal(getRoadmapDef('long-road-156').meta.totalWeeks, 156);
});

test('multi-profile CRUD maintains strict track & progress isolation per profile', () => {
  let store = createInitialStore();

  const createdPlatform = createOperatorProfile(store, {
    name: 'Adeola',
    roadmapId: 'platform-v1',
    sigilId: 'anvil',
    theme: 'cream',
    accent: 'amber',
  });
  store = createdPlatform.store;
  const adeolaId = createdPlatform.profile.id;

  const createdNetsec = createOperatorProfile(store, {
    name: 'Chidi',
    roadmapId: 'netsec-v2',
    sigilId: 'shield',
    theme: 'matte-black',
    accent: 'crimson',
  });
  store = createdNetsec.store;
  const chidiId = createdNetsec.profile.id;

  assert.equal(store.profiles.length, 2);
  assert.equal(store.activeProfileId, chidiId);

  // Mutate Adeola's state only
  store = updateProfileUserState(store, adeolaId, (prev) => ({
    ...prev,
    steps: {
      ...prev.steps,
      '0.1': {
        completed: true,
        proof: 'Provisioned Ubuntu VM and generated SSH ed25519 keys cleanly.',
        evidenceUrl: '',
        completedAt: '2026-11-18T10:00:00Z',
        notes: '',
        hoursLogged: 2,
      },
    },
    incidentLogs: [
      {
        id: 'inc-1',
        date: '2026-11-18',
        severity: 'SEV-2',
        whatBroke: 'SSH firewall locked port 22 on test namespace',
        why: 'Missing established rule in nftables chain',
        howFound: 'Console attach',
        prevention: 'Pre-flight nft check before reload',
      },
    ],
  }));

  const adeola = store.profiles.find((p) => p.id === adeolaId)!;
  const chidi = store.profiles.find((p) => p.id === chidiId)!;
  assert.equal(Boolean(adeola.userState.steps['0.1']?.completed), true);
  assert.equal(Boolean(chidi.userState.steps['0.1']?.completed), false);
  assert.equal(adeola.userState.incidentLogs.length, 1);
  assert.equal(chidi.userState.incidentLogs.length, 0);

  store = switchActiveProfile(store, adeolaId);
  assert.equal(store.activeProfileId, adeolaId);

  store = renameOperatorProfile(store, chidiId, 'Chidi N.');
  assert.equal(store.profiles.find((p) => p.id === chidiId)?.name, 'Chidi N.');

  store = deleteOperatorProfile(store, adeolaId);
  assert.equal(store.profiles.length, 1);
  assert.equal(store.activeProfileId, chidiId);
});

test('profile JSON export/import roundtrip preserves track binding and active phase 13..15', () => {
  let store = createInitialStore();
  const created = createOperatorProfile(store, {
    name: 'MasterTester',
    roadmapId: 'master-v2',
    sigilId: 'prism',
  });
  store = updateProfileUserState(created.store, created.profile.id, (prev) => ({
    ...prev,
    activePhaseId: 13,
  }));

  const exportedProfile = store.profiles[0];
  const json = exportProfileJson(exportedProfile);
  const parsed = importProfileJson(json);

  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.roadmapId, 'master-v2');
    assert.equal(parsed.profileName, 'MasterTester');
    assert.equal(parsed.state.activePhaseId, 13);
  }

  const rehydrated = sanitizeProfileStore(JSON.parse(JSON.stringify(store)));
  assert.equal(rehydrated.profiles[0]?.userState.activePhaseId, 13);
  assert.ok(computeProfileCompletionStats(rehydrated.profiles[0]).totalSteps > 100);
});

test('sequential gating for Master/Platform/NetSec vs parallel P2/P7 gating for Original Long Road', () => {
  assert.deepEqual(getPrereqPhaseIdsForRoadmap('long-road-156', 2), [1]);
  assert.deepEqual(getPrereqPhaseIdsForRoadmap('long-road-156', 3), [1]);
  assert.deepEqual(getPrereqPhaseIdsForRoadmap('long-road-156', 7), [3]);

  assert.deepEqual(getPrereqPhaseIdsForRoadmap('platform-v1', 2), [1]);
  assert.deepEqual(getPrereqPhaseIdsForRoadmap('platform-v1', 15), [14]);
  assert.deepEqual(getPrereqPhaseIdsForRoadmap('netsec-v2', 12), [11]);

  const masterDef = getRoadmapDef('master-v2');
  const { store } = createOperatorProfile(createInitialStore(), {
    name: 'M1',
    roadmapId: 'master-v2',
  });
  const state = store.profiles[0].userState;
  const p1Status = isPhaseUnlocked(1, masterDef.phases, state, 'master-v2');
  assert.equal(p1Status.unlocked, false);
  assert.deepEqual(p1Status.missingPrereqIds, [0]);
});

test('NetSec 20 Frontiers multiplicative scorer ranks balanced top-rated candidates highest', () => {
  assert.equal(NETSEC_20_FRONTIERS.length, 20);
  const scoreMax = computeFrontierScore({ impact: 5, feasibility: 5, interest: 5, partners: 5 });
  assert.equal(scoreMax, 625);

  const scoreBalanced = computeFrontierScore({ impact: 5, feasibility: 4, interest: 5, partners: 4 });
  const scoreMoonshotFail = computeFrontierScore({ impact: 5, feasibility: 1, interest: 5, partners: 1 });
  assert.ok(scoreBalanced > scoreMoonshotFail);

  const ranked = getTopScoredFrontiers(NETSEC_20_FRONTIERS, {
    4: { impact: 5, feasibility: 5, interest: 4, partners: 5 },
    20: { impact: 5, feasibility: 1, interest: 5, partners: 2 },
  });
  assert.equal(ranked[0].frontier.number, 4);
  assert.equal(ranked[0].score, 500);
});

test('track-tailored quiz bundles expose questions & drills for all 4 roadmaps', () => {
  for (const id of ROADMAP_ORDER) {
    const bundle = getTrackQuizBundle(id);
    assert.ok(bundle.mcqQuestions.length >= 15, `${id} should have >=15 MCQs`);
    assert.ok(bundle.spotBugDrills.length >= 4, `${id} should have >=4 spot-bug drills`);
    assert.ok(bundle.recallDrills.length >= 5, `${id} should have >=5 recall drills`);
    assert.ok(bundle.dsaSpeedDrills.length >= 5, `${id} should have >=5 dsa speed drills`);
  }
});
