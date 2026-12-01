import type { RoadmapStep } from '../types/roadmap';

export interface HintResponse {
  nudge: string;
  debugQuestion: string;
  verifyCheck: string;
  source: 'gemini' | 'offline-mentor';
  notice?: string;
}

export interface ProofCritique {
  strong: boolean;
  feedback: string;
}

const MIN_ATTEMPT_LENGTH = 12;

export function validateAttemptBeforeHint(attempt: string): { valid: boolean; error?: string } {
  const trimmed = attempt.trim();
  if (trimmed.length < MIN_ATTEMPT_LENGTH) {
    return {
      valid: false,
      error:
        'Anti-vibecoding rule: state what you already tried, read, or suspect (at least 12 characters) before asking for a hint.',
    };
  }
  return { valid: true };
}

export function buildOfflineSocraticHint(step: RoadmapStep, attempt: string): HintResponse {
  const cleanAttempt = attempt.trim();
  const hasBlankOrError = /error|bug|fail|stuck|segfault|leak|wrong|crash|slow|timeout/i.test(
    cleanAttempt,
  );

  const nudge = hasBlankOrError
    ? `Isolate the smallest failing input on "${step.title}" first. Re-read the study method: "${step.how}" — break your code/proof into 10-line verifiable invariants instead of debugging everything at once.`
    : `You started from: "${cleanAttempt.slice(0, 90)}${cleanAttempt.length > 90 ? '...' : ''}". Tie that directly back to the build/solve target: "${step.solve}". Trace the exact state transition on paper with 3 sample inputs before touching the keyboard.`;

  const debugQuestion =
    'If you closed all docs and browser tabs right now, what exact assumption in your current attempt breaks first—and how can you print or assert it?';

  const verifyCheck = `Pass check before moving on: ${step.done}`;

  return {
    nudge,
    debugQuestion,
    verifyCheck,
    source: 'offline-mentor',
  };
}

export function critiqueProofLocally(proof: string, doneCriteria: string): ProofCritique {
  const clean = proof.trim();
  if (clean.length < 18) {
    return {
      strong: false,
      feedback: 'Too short to prove understanding. Name the specific mechanism or test you verified.',
    };
  }
  const vagueOnly = /^(done|finished|completed|read it|watched it|understood|ok|yes)\.?$/i.test(clean);
  if (vagueOnly) {
    return {
      strong: false,
      feedback: 'Avoid generic completion phrases. Describe what you actually built, traced, or solved from memory.',
    };
  }

  const criteriaWords = doneCriteria
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);
  const proofLower = clean.toLowerCase();
  const overlap = criteriaWords.some((w) => proofLower.includes(w));
  const hasActionVerb = /(built|wrote|implemented|traced|solved|passed|measured|fixed|verified|tested|derived|debugged|explained)/i.test(
    clean,
  );

  if (hasActionVerb && (overlap || clean.length >= 36)) {
    return {
      strong: true,
      feedback: 'Concrete and verifiable proof. Ready to submit.',
    };
  }

  return {
    strong: true,
    feedback:
      'Acceptable proof. Tip: mention one concrete test case, command, or edge case you verified to make it bulletproof.',
  };
}
