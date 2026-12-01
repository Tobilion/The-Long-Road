import test from 'node:test';
import assert from 'node:assert/strict';
import { EASTER_EGGS } from '../data/easterEggs';
import { GUIDE_FLOWS } from '../data/guideFlows';
import { ROADMAP_DATA } from '../data/roadmap';
import {
  buildOfflineSocraticHint,
  critiqueProofLocally,
  validateAttemptBeforeHint,
} from './mentor';

test('validateAttemptBeforeHint rejects empty or lazy requests before calling mentor', () => {
  assert.equal(validateAttemptBeforeHint('').valid, false);
  assert.equal(validateAttemptBeforeHint('help me').valid, false);
  assert.equal(
    validateAttemptBeforeHint('I tried allocating an array with malloc but forgot sizeof(int)').valid,
    true,
  );
});

test('buildOfflineSocraticHint gives hint-only nudge and references step Done When check', () => {
  const step01 = ROADMAP_DATA.phases[0].steps[0];
  const hint = buildOfflineSocraticHint(
    step01,
    'My gcc command fails on WSL2 when compiling hello.c',
  );
  assert.equal(hint.source, 'offline-mentor');
  assert.ok(hint.nudge.length > 20);
  assert.ok(hint.verifyCheck.includes(step01.done));
});

test('critiqueProofLocally flags placeholder text and accepts concrete engineering proof', () => {
  const weak = critiqueProofLocally('done', 'Compile and debug a multi-file C program');
  assert.equal(weak.strong, false);

  const concrete = critiqueProofLocally(
    'Compiled two C files with gcc -Wall and inspected stack frames in gdb from memory.',
    'Compile and debug a multi-file C program',
  );
  assert.equal(concrete.strong, true);
});

test('Easter eggs and interactive guide flows have complete non-empty definitions', () => {
  assert.equal(EASTER_EGGS.length, 12);
  const eggIds = new Set(EASTER_EGGS.map((e) => e.id));
  assert.equal(eggIds.size, 12);

  assert.ok(GUIDE_FLOWS.length >= 5);
  for (const flow of GUIDE_FLOWS) {
    assert.ok(flow.stops.length >= 2);
  }
});
