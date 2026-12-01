import assert from 'node:assert/strict';
import test from 'node:test';
import { COMPLEXITY_QUIZ, MEMORY_SCENARIOS, runDoublingBenchmark } from './algorithms.ts';
import {
  computeFgsmAttack,
  computeSelfAttention,
  encodeWithBpeMerges,
  generate2DDataset,
  initBpeState,
  initMlp,
  runOptimizerTrajectory,
  stepBpeMerge,
  trainMlpStep,
} from './ml.ts';
import {
  caesarTransform,
  computeHashAvalanche,
  evaluateLogDetection,
  modPow,
  simulateSqlLogin,
  simulateXssComment,
  toyRsaSetup,
  vigenereTransform,
  xorCipherHex,
  xorDecryptHex,
} from './security.ts';

test('Big-O doubling benchmark measures growth for linear vs quadratic and includes nested-loop trap', () => {
  const linearPts = runDoublingBenchmark('linear', 1000);
  assert.equal(linearPts.length, 3);
  assert.equal(linearPts[1].ratioToPrev, 2);
  assert.equal(linearPts[2].ratioToPrev, 2);

  const quadPts = runDoublingBenchmark('quadratic', 100);
  assert.ok((quadPts[1].ratioToPrev ?? 0) >= 3.8);

  const trap = COMPLEXITY_QUIZ.find((q) => q.id === 'nested-trap-const');
  assert.ok(trap);
  assert.equal(trap.answer, 'O(n)');
  assert.ok(MEMORY_SCENARIOS.length >= 6);
});

test('Optimizers reduce ravine loss monotonically when tuned cleanly', () => {
  const sgd = runOptimizerTrajectory('ravine', 'sgd', 0.05, 30);
  const adam = runOptimizerTrajectory('ravine', 'adam', 0.12, 30);
  assert.ok(sgd[sgd.length - 1].loss < sgd[0].loss);
  assert.ok(adam[adam.length - 1].loss < adam[0].loss);
});

test('Hand-coded 2-layer MLP backprop reduces XOR loss over training steps', () => {
  const data = generate2DDataset('xor', 40);
  let mlp = initMlp(6);
  const first = trainMlpStep(mlp, data, 0.35);
  mlp = first.nextMlp;
  let last = first;
  for (let i = 0; i < 60; i++) {
    last = trainMlpStep(mlp, data, 0.35);
    mlp = last.nextMlp;
  }
  assert.ok(last.loss < first.loss);
  assert.ok(last.accuracy >= 85);
});

test('Self-attention rows sum to ~1 and causal mask zeros future weights', () => {
  const res = computeSelfAttention(['Attention', 'is', 'all', 'you', 'need'], 1.0, true);
  assert.equal(res.weights.length, 5);
  for (let i = 0; i < 5; i++) {
    const sum = res.weights[i].reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - 1) < 0.02);
    for (let j = i + 1; j < 5; j++) {
      assert.equal(res.weights[i][j], 0);
    }
  }
});

test('BPE merges top frequent pairs and shrinks tokenized output', () => {
  let state = initBpeState('low low low lowest newer wider');
  const initialCount = state.words.flat().length;
  state = stepBpeMerge(state);
  state = stepBpeMerge(state);
  const mergedCount = state.words.flat().length;
  assert.equal(state.merges.length, 2);
  assert.ok(mergedCount < initialCount);
  const encoded = encodeWithBpeMerges('low lowest', state.merges);
  assert.ok(encoded.length < 'lowlowest</w></w>'.length);
});

test('FGSM adversarial step shifts sample along sign(grad) and fools classifier at sufficient epsilon', () => {
  const res = computeFgsmAttack([3.0, 2.0], 0, { x1: 0.3, x2: 0.3, label: 1 }, 0.65);
  assert.equal(res.cleanClass, 1);
  assert.equal(res.advClass, 0);
  assert.equal(res.fooled, true);
});

test('Crypto toys (Caesar, Vigenere, XOR, Toy RSA, Avalanche) roundtrip deterministically', () => {
  assert.equal(caesarTransform(caesarTransform('Sentinel!', 7), -7), 'Sentinel!');
  assert.equal(vigenereTransform(vigenereTransform('HELLO WORLD', 'TOBI', false), 'TOBI', true), 'HELLO WORLD');
  const hex = xorCipherHex('long-road', 'k3y');
  assert.equal(xorDecryptHex(hex, 'k3y'), 'long-road');

  const rsa = toyRsaSetup(17, 19);
  const msg = 42;
  const cipher = modPow(msg, rsa.e, rsa.n);
  const plain = modPow(cipher, rsa.d, rsa.n);
  assert.equal(plain, msg);

  const av = computeHashAvalanche('tobi', 'tobj');
  assert.ok(av.bitsChanged > 10);
});

test('Simulated SQLi/XSS defenses block exploits and Log Detective computes precision/recall', () => {
  const vulnSql = simulateSqlLogin("' OR '1'='1", 'x', false);
  assert.equal(vulnSql.exploited, true);
  assert.equal(vulnSql.rows.length, 3);

  const safeSql = simulateSqlLogin("' OR '1'='1", 'x', true);
  assert.equal(safeSql.exploited, false);
  assert.equal(safeSql.rows.length, 0);

  const vulnXss = simulateXssComment('<img src=x onerror=alert(1)>', false);
  assert.equal(vulnXss.triggered, true);
  const safeXss = simulateXssComment('<img src=x onerror=alert(1)>', true);
  assert.equal(safeXss.triggered, false);

  const perfect = evaluateLogDetection(['log-2', 'log-3', 'log-4', 'log-6', 'log-7', 'log-10'], 'T1110');
  assert.equal(perfect.precision, 100);
  assert.equal(perfect.recall, 100);
  assert.equal(perfect.fp, 0);
  assert.equal(perfect.mitreCorrect, true);

  const noisy = evaluateLogDetection(['log-1', 'log-2'], 'T1190');
  assert.equal(noisy.tp, 1);
  assert.equal(noisy.fp, 1);
  assert.equal(noisy.precision, 50);
  assert.equal(noisy.mitreCorrect, false);
});
