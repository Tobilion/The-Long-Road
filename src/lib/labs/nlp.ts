/* ---------------- Scaled Dot-Product Self-Attention ---------------- */

export interface AttentionResult {
  tokens: string[];
  qVectors: number[][];
  kVectors: number[][];
  vVectors: number[][];
  weights: number[][]; // N x N softmax probabilities
}

function hashTokenVector(token: string, pos: number, salt: number, dim: number = 4): number[] {
  const vec: number[] = [];
  for (let d = 0; d < dim; d++) {
    let h = (pos + 1) * 31 + salt * 97 + d * 53;
    for (let i = 0; i < token.length; i++) {
      h = (h * 33 + token.charCodeAt(i) * (d + 3)) % 997;
    }
    vec.push(Math.round(Math.sin(h) * 100) / 100);
  }
  return vec;
}

export function computeSelfAttention(
  tokens: string[],
  temperature: number = 1.0,
  causalMask: boolean = false,
): AttentionResult {
  const safeTemp = Math.max(0.15, temperature);
  const dim = 4;
  const qVectors = tokens.map((tok, i) => hashTokenVector(tok.toLowerCase(), i, 1, dim));
  const kVectors = tokens.map((tok, i) => hashTokenVector(tok.toLowerCase(), i, 2, dim));
  const vVectors = tokens.map((tok, i) => hashTokenVector(tok.toLowerCase(), i, 3, dim));

  const scale = Math.sqrt(dim) * safeTemp;
  const weights: number[][] = tokens.map((_, i) => {
    const rawLogits = tokens.map((__, j) => {
      if (causalMask && j > i) return Number.NEGATIVE_INFINITY;
      let dot = 0;
      for (let d = 0; d < dim; d++) {
        dot += qVectors[i][d] * kVectors[j][d];
      }
      return dot / scale;
    });

    const finite = rawLogits.filter((v) => Number.isFinite(v));
    const maxLogit = finite.length > 0 ? Math.max(...finite) : 0;
    const exps = rawLogits.map((v) => (Number.isFinite(v) ? Math.exp(v - maxLogit) : 0));
    const sumExp = exps.reduce((a, b) => a + b, 0) || 1;
    return exps.map((e) => Math.round((e / sumExp) * 1000) / 1000);
  });

  return { tokens, qVectors, kVectors, vVectors, weights };
}

/* ---------------- BPE Tokenizer Stepper ---------------- */

export interface BpeMergeRule {
  step: number;
  pair: [string, string];
  merged: string;
  frequency: number;
}

export interface BpeState {
  words: string[][];
  merges: BpeMergeRule[];
  nextBestPair: { pair: [string, string]; frequency: number } | null;
}

export function computeTopPair(words: string[][]): { pair: [string, string]; frequency: number } | null {
  const counts = new Map<string, { pair: [string, string]; count: number }>();
  for (const tokens of words) {
    for (let i = 0; i < tokens.length - 1; i++) {
      const a = tokens[i];
      const b = tokens[i + 1];
      const key = `${a}\u0000${b}`;
      const existing = counts.get(key);
      if (existing) existing.count += 1;
      else counts.set(key, { pair: [a, b], count: 1 });
    }
  }
  let best: { pair: [string, string]; count: number } | null = null;
  for (const item of counts.values()) {
    if (!best || item.count > best.count) best = item;
  }
  return best && best.count >= 1 ? { pair: best.pair, frequency: best.count } : null;
}

export function initBpeState(corpus: string): BpeState {
  const rawWords = corpus
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  const words = rawWords.map((w) => [...w.split(''), '</w>']);
  return {
    words,
    merges: [],
    nextBestPair: computeTopPair(words),
  };
}

export function stepBpeMerge(state: BpeState): BpeState {
  const best = computeTopPair(state.words);
  if (!best) return state;
  const [left, right] = best.pair;
  const mergedSym = `${left}${right}`;

  const nextWords = state.words.map((tokens) => {
    const out: string[] = [];
    let i = 0;
    while (i < tokens.length) {
      if (i < tokens.length - 1 && tokens[i] === left && tokens[i + 1] === right) {
        out.push(mergedSym);
        i += 2;
      } else {
        out.push(tokens[i]);
        i += 1;
      }
    }
    return out;
  });

  return {
    words: nextWords,
    merges: [
      ...state.merges,
      {
        step: state.merges.length + 1,
        pair: [left, right],
        merged: mergedSym,
        frequency: best.frequency,
      },
    ],
    nextBestPair: computeTopPair(nextWords),
  };
}

export function encodeWithBpeMerges(text: string, merges: BpeMergeRule[]): string[] {
  const words = text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => [...w.split(''), '</w>']);

  const mergedWords = words.map((initialTokens) => {
    let tokens = initialTokens;
    for (const rule of merges) {
      const next: string[] = [];
      let i = 0;
      while (i < tokens.length) {
        if (i < tokens.length - 1 && tokens[i] === rule.pair[0] && tokens[i + 1] === rule.pair[1]) {
          next.push(rule.merged);
          i += 2;
        } else {
          next.push(tokens[i]);
          i += 1;
        }
      }
      tokens = next;
    }
    return tokens;
  });

  return mergedWords.flat();
}
