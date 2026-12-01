export type LossSurfaceId = 'ravine' | 'rosenbrock' | 'saddle';

export interface OptimizerPoint {
  step: number;
  x: number;
  y: number;
  loss: number;
}

export function evaluateSurface(
  surface: LossSurfaceId,
  x: number,
  y: number,
): { loss: number; dx: number; dy: number } {
  if (surface === 'ravine') {
    // Anisotropic quadratic bowl: steep in y (10*y^2), flat in x (0.4*x^2)
    return {
      loss: 0.4 * x * x + 8 * y * y,
      dx: 0.8 * x,
      dy: 16 * y,
    };
  }
  if (surface === 'rosenbrock') {
    const a = 1;
    const b = 12;
    const t1 = a - x;
    const t2 = y - x * x;
    return {
      loss: t1 * t1 + b * t2 * t2,
      dx: -2 * t1 - 4 * b * x * t2,
      dy: 2 * b * t2,
    };
  }
  // Saddle + gentle quartic confinement
  return {
    loss: x * x - y * y + 0.15 * y * y * y * y + 1.5,
    dx: 2 * x,
    dy: -2 * y + 0.6 * y * y * y,
  };
}

export function getSurfaceInitialPoint(surface: LossSurfaceId): { x: number; y: number } {
  if (surface === 'ravine') return { x: -1.8, y: 1.1 };
  if (surface === 'rosenbrock') return { x: -1.2, y: 1.4 };
  return { x: -1.3, y: 0.12 };
}

export function runOptimizerTrajectory(
  surface: LossSurfaceId,
  optimizer: 'sgd' | 'momentum' | 'adam',
  lr: number,
  steps: number,
): OptimizerPoint[] {
  let { x, y } = getSurfaceInitialPoint(surface);
  let vx = 0;
  let vy = 0;
  let mx = 0;
  let my = 0;
  const beta1 = 0.9;
  const beta2 = 0.999;
  const eps = 1e-8;

  const trace: OptimizerPoint[] = [];
  for (let t = 0; t <= steps; t++) {
    const ev = evaluateSurface(surface, x, y);
    trace.push({
      step: t,
      x: Math.round(x * 10000) / 10000,
      y: Math.round(y * 10000) / 10000,
      loss: Math.min(999, Math.round(ev.loss * 10000) / 10000),
    });

    if (t === steps) break;
    const gx = Math.max(-25, Math.min(25, ev.dx));
    const gy = Math.max(-25, Math.min(25, ev.dy));

    if (optimizer === 'sgd') {
      x -= lr * gx;
      y -= lr * gy;
    } else if (optimizer === 'momentum') {
      vx = 0.88 * vx + gx;
      vy = 0.88 * vy + gy;
      x -= lr * vx;
      y -= lr * vy;
    } else {
      const stepNum = t + 1;
      mx = beta1 * mx + (1 - beta1) * gx;
      my = beta1 * my + (1 - beta1) * gy;
      vx = beta2 * vx + (1 - beta2) * (gx * gx);
      vy = beta2 * vy + (1 - beta2) * (gy * gy);
      const mHatX = mx / (1 - Math.pow(beta1, stepNum));
      const mHatY = my / (1 - Math.pow(beta1, stepNum));
      const vHatX = vx / (1 - Math.pow(beta2, stepNum));
      const vHatY = vy / (1 - Math.pow(beta2, stepNum));
      x -= (lr * mHatX) / (Math.sqrt(vHatX) + eps);
      y -= (lr * mHatY) / (Math.sqrt(vHatY) + eps);
    }

    x = Math.max(-2.5, Math.min(2.5, x));
    y = Math.max(-2.5, Math.min(2.5, y));
  }
  return trace;
}

/* ---------------- Hand-Written MLP + Backprop (2D Classifier) ---------------- */

export type Dataset2DKind = 'xor' | 'circles' | 'moons';

export interface Sample2D {
  x1: number;
  x2: number;
  label: 0 | 1;
}

export interface TinyMlp {
  hiddenSize: number;
  w1: number[][]; // [hiddenSize][2]
  b1: number[];
  w2: number[]; // [hiddenSize]
  b2: number;
}

export function generate2DDataset(kind: Dataset2DKind, count: number = 64): Sample2D[] {
  const pts: Sample2D[] = [];
  for (let i = 0; i < count; i++) {
    // Deterministic stratified grid/spiral generation (no flaky random failure)
    const angle = (i / count) * Math.PI * 2;
    const jitter = Math.sin(i * 12.9898) * 0.08;
    if (kind === 'xor') {
      const q = i % 4;
      const sx = q === 0 || q === 2 ? 0.55 : -0.55;
      const sy = q === 0 || q === 1 ? 0.55 : -0.55;
      const jx = Math.sin(i * 3.1) * 0.25;
      const jy = Math.cos(i * 4.7) * 0.25;
      pts.push({ x1: sx + jx, x2: sy + jy, label: (sx * sy > 0 ? 1 : 0) as 0 | 1 });
    } else if (kind === 'circles') {
      const inner = i < count / 2;
      const r = (inner ? 0.35 : 0.85) + jitter;
      pts.push({
        x1: Math.cos(angle * 2) * r,
        x2: Math.sin(angle * 2) * r,
        label: inner ? 1 : 0,
      });
    } else {
      const top = i < count / 2;
      const t = ((i % (count / 2)) / (count / 2)) * Math.PI;
      if (top) {
        pts.push({
          x1: Math.cos(t) * 0.7 - 0.25,
          x2: Math.sin(t) * 0.7 - 0.1 + jitter,
          label: 1,
        });
      } else {
        pts.push({
          x1: 1 - Math.cos(t) * 0.7 - 0.55,
          x2: 1 - Math.sin(t) * 0.7 - 0.7 + jitter,
          label: 0,
        });
      }
    }
  }
  return pts;
}

export function initMlp(hiddenSize: number = 6): TinyMlp {
  const w1: number[][] = [];
  const b1: number[] = [];
  const w2: number[] = [];
  for (let h = 0; h < hiddenSize; h++) {
    const theta = ((h + 1) / (hiddenSize + 1)) * Math.PI;
    w1.push([Math.cos(theta) * 1.4, Math.sin(theta) * 1.4]);
    b1.push((h % 2 === 0 ? 1 : -1) * 0.25);
    w2.push((h % 2 === 0 ? 1 : -1) * 0.8);
  }
  return { hiddenSize, w1, b1, w2, b2: 0 };
}

function sigmoid(z: number): number {
  const clamped = Math.max(-20, Math.min(20, z));
  return 1 / (1 + Math.exp(-clamped));
}

export function forwardMlp(mlp: TinyMlp, x1: number, x2: number): { prob: number; hAct: number[] } {
  const hAct: number[] = [];
  let outLogit = mlp.b2;
  for (let h = 0; h < mlp.hiddenSize; h++) {
    const z = mlp.w1[h][0] * x1 + mlp.w1[h][1] * x2 + mlp.b1[h];
    const a = Math.tanh(z);
    hAct.push(a);
    outLogit += mlp.w2[h] * a;
  }
  return { prob: sigmoid(outLogit), hAct };
}

export function trainMlpStep(
  mlp: TinyMlp,
  data: Sample2D[],
  lr: number = 0.25,
): { nextMlp: TinyMlp; loss: number; accuracy: number } {
  const H = mlp.hiddenSize;
  const dw1 = Array.from({ length: H }, () => [0, 0]);
  const db1 = new Array<number>(H).fill(0);
  const dw2 = new Array<number>(H).fill(0);
  let db2 = 0;

  let lossSum = 0;
  let correct = 0;
  const n = data.length;

  for (const s of data) {
    const { prob, hAct } = forwardMlp(mlp, s.x1, s.x2);
    const pClamped = Math.max(1e-6, Math.min(1 - 1e-6, prob));
    lossSum += -(s.label * Math.log(pClamped) + (1 - s.label) * Math.log(1 - pClamped));
    if ((prob >= 0.5 ? 1 : 0) === s.label) correct += 1;

    // Backprop: dL/dOutLogit = (prob - y)
    const dOut = prob - s.label;
    db2 += dOut;
    for (let h = 0; h < H; h++) {
      dw2[h] += dOut * hAct[h];
      // tanh'(z) = 1 - a^2
      const dHidden = dOut * mlp.w2[h] * (1 - hAct[h] * hAct[h]);
      db1[h] += dHidden;
      dw1[h][0] += dHidden * s.x1;
      dw1[h][1] += dHidden * s.x2;
    }
  }

  const nextW1 = mlp.w1.map((row, h) => [
    row[0] - lr * (dw1[h][0] / n),
    row[1] - lr * (dw1[h][1] / n),
  ]);
  const nextB1 = mlp.b1.map((b, h) => b - lr * (db1[h] / n));
  const nextW2 = mlp.w2.map((w, h) => w - lr * (dw2[h] / n));
  const nextB2 = mlp.b2 - lr * (db2 / n);

  return {
    nextMlp: { hiddenSize: H, w1: nextW1, b1: nextB1, w2: nextW2, b2: nextB2 },
    loss: Math.round((lossSum / n) * 10000) / 10000,
    accuracy: Math.round((correct / n) * 100),
  };
}

export {
  computeSelfAttention,
  computeTopPair,
  encodeWithBpeMerges,
  initBpeState,
  stepBpeMerge,
  type AttentionResult,
  type BpeMergeRule,
  type BpeState,
} from './nlp';

/* ---------------- Adversarial Example Toy (FGSM) ---------------- */

export interface FgsmResult {
  cleanProb: number;
  cleanClass: 0 | 1;
  gradX1: number;
  gradX2: number;
  signX1: number;
  signX2: number;
  advX1: number;
  advX2: number;
  advProb: number;
  advClass: 0 | 1;
  fooled: boolean;
}

export function computeFgsmAttack(
  weights: [number, number],
  bias: number,
  sample: Sample2D,
  epsilon: number,
): FgsmResult {
  const zClean = weights[0] * sample.x1 + weights[1] * sample.x2 + bias;
  const cleanProb = sigmoid(zClean);
  const cleanClass: 0 | 1 = cleanProb >= 0.5 ? 1 : 0;

  // Binary Cross-Entropy L(x, y): dL/dx_i = (p - y) * w_i
  const gradX1 = (cleanProb - sample.label) * weights[0];
  const gradX2 = (cleanProb - sample.label) * weights[1];
  const signX1 = gradX1 === 0 ? (weights[0] >= 0 ? -1 : 1) : Math.sign(gradX1);
  const signX2 = gradX2 === 0 ? (weights[1] >= 0 ? -1 : 1) : Math.sign(gradX2);

  // If sample already confident in true label, p - y has tiny same sign pushing AWAY from true class!
  const advX1 = Math.max(-1.4, Math.min(1.4, sample.x1 + epsilon * signX1));
  const advX2 = Math.max(-1.4, Math.min(1.4, sample.x2 + epsilon * signX2));

  const advProb = sigmoid(weights[0] * advX1 + weights[1] * advX2 + bias);
  const advClass: 0 | 1 = advProb >= 0.5 ? 1 : 0;

  return {
    cleanProb: Math.round(cleanProb * 1000) / 1000,
    cleanClass,
    gradX1: Math.round(gradX1 * 1000) / 1000,
    gradX2: Math.round(gradX2 * 1000) / 1000,
    signX1,
    signX2,
    advX1: Math.round(advX1 * 1000) / 1000,
    advX2: Math.round(advX2 * 1000) / 1000,
    advProb: Math.round(advProb * 1000) / 1000,
    advClass,
    fooled: cleanClass === sample.label && advClass !== sample.label,
  };
}
