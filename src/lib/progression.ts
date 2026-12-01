import { BADGE_DEFINITIONS, PHASE_RANK_INFO } from '../data/ranks';
import { getPrereqPhaseIdsForRoadmap, getRoadmapRankInfo } from '../data/roadmaps';
import type {
  PhaseNodeState,
  RoadmapId,
  RoadmapPhase,
  RoadmapStep,
  StepNodeState,
  UserState,
} from '../types/roadmap';
import { computeCurrentStreak, computeHoursThisWeek } from './dates';
import { computeConsecutiveBlankFilePasses } from './study';

export const XP_PER_STEP = 120;
export const XP_PER_PROJECT_BUILDING = 50;
export const XP_PER_PROJECT_SHIPPED = 250;
export const XP_PER_CHECKPOINT_ITEM = 60;
export const XP_PER_PHASE_COMPLETE = 400;
export const XP_PER_HOUR = 15;

export interface ProofValidationResult {
  valid: boolean;
  error?: string;
}

export function validateStepProof(proof: string, evidenceUrl: string): ProofValidationResult {
  const trimmedProof = proof.trim();
  if (trimmedProof.length < 12) {
    return {
      valid: false,
      error: 'Write at least one real sentence (12+ characters) proving what you can now do or explain.',
    };
  }
  if (/^(done|test|ok|yes|completed|asdf)+$/i.test(trimmedProof)) {
    return {
      valid: false,
      error: 'Rule 6 / Anti-Vibecoding: explain what you actually built or understood, not a placeholder.',
    };
  }
  const trimmedUrl = evidenceUrl.trim();
  if (trimmedUrl.length > 0) {
    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return { valid: false, error: 'Evidence link must start with http:// or https://' };
      }
    } catch {
      return { valid: false, error: 'Evidence link must be a valid URL (e.g. https://github.com/...)' };
    }
  }
  return { valid: true };
}

export function validateGithubUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isPhaseCheckpointPassed(phase: RoadmapPhase, checkpoints: Record<string, boolean>): boolean {
  if (phase.checkpoint.length === 0) return true;
  return phase.checkpoint.every((_, idx) => Boolean(checkpoints[`${phase.id}:${idx}`]));
}

export function isPhaseComplete(phase: RoadmapPhase, state: UserState): boolean {
  const allStepsDone = phase.steps.every((step) => Boolean(state.steps[step.id]?.completed));
  return allStepsDone && isPhaseCheckpointPassed(phase, state.checkpoints);
}

/**
 * Defines prerequisite phase IDs whose checkpoints must pass before unlocking a given phase.
 * Preserves parallel tracks (Math P2, Security P7) for `long-road-156` and strict sequential gating for Master/Platform/NetSec.
 */
export function getPhasePrerequisiteIds(
  phaseId: number,
  roadmapId: RoadmapId = 'long-road-156',
): number[] {
  return getPrereqPhaseIdsForRoadmap(roadmapId, phaseId);
}

export function isPhaseUnlocked(
  phaseId: number,
  phases: RoadmapPhase[],
  state: UserState,
  roadmapId: RoadmapId = 'long-road-156',
): { unlocked: boolean; viaOverride: boolean; missingPrereqIds: number[] } {
  if (phaseId === 0) {
    return { unlocked: true, viaOverride: false, missingPrereqIds: [] };
  }
  const prereqIds = getPhasePrerequisiteIds(phaseId, roadmapId);
  const missingPrereqIds = prereqIds.filter((pid) => {
    const prereqPhase = phases.find((p) => p.id === pid);
    if (!prereqPhase) return false;
    return !isPhaseCheckpointPassed(prereqPhase, state.checkpoints);
  });

  if (missingPrereqIds.length === 0) {
    return { unlocked: true, viaOverride: false, missingPrereqIds: [] };
  }
  if (state.manualOverrides[phaseId]) {
    return { unlocked: true, viaOverride: true, missingPrereqIds };
  }
  return { unlocked: false, viaOverride: false, missingPrereqIds };
}

export function getPhaseNodeState(
  phase: RoadmapPhase,
  phases: RoadmapPhase[],
  state: UserState,
  roadmapId: RoadmapId = 'long-road-156',
): PhaseNodeState {
  const { unlocked } = isPhaseUnlocked(phase.id, phases, state, roadmapId);
  if (!unlocked) return 'locked';
  if (isPhaseComplete(phase, state)) return 'complete';

  const hasAnyStepDone = phase.steps.some((s) => Boolean(state.steps[s.id]?.completed));
  const hasAnyNoteOrHour = phase.steps.some((s) => {
    const sp = state.steps[s.id];
    return Boolean(sp && (sp.notes.trim().length > 0 || sp.hoursLogged > 0));
  });
  const hasAnyCheckpoint = phase.checkpoint.some((_, idx) => Boolean(state.checkpoints[`${phase.id}:${idx}`]));
  const hasAnyProject = phase.projects.some((proj) => {
    const pp = state.projects[`${phase.id}:${proj.name}`];
    return Boolean(pp && pp.status !== 'not-started');
  });

  if (hasAnyStepDone || hasAnyNoteOrHour || hasAnyCheckpoint || hasAnyProject) {
    return 'in-progress';
  }
  return 'available';
}

export function getStepNodeState(
  phase: RoadmapPhase,
  stepIndex: number,
  phases: RoadmapPhase[],
  state: UserState,
  roadmapId: RoadmapId = 'long-road-156',
): StepNodeState {
  const { unlocked: phaseUnlocked } = isPhaseUnlocked(phase.id, phases, state, roadmapId);
  if (!phaseUnlocked) return 'locked';

  const step = phase.steps[stepIndex];
  if (!step) return 'locked';
  const sp = state.steps[step.id];
  if (sp?.completed) return 'complete';

  const prevDone = stepIndex === 0 || Boolean(state.steps[phase.steps[stepIndex - 1].id]?.completed);
  if (!prevDone) return 'locked';

  if (sp && (sp.hoursLogged > 0 || sp.notes.trim().length > 0)) {
    return 'in-progress';
  }
  return 'available';
}

export function collectExtraActivityDates(state: UserState): string[] {
  const dates: string[] = [];
  for (const rev of state.flashcardReviews ?? []) {
    if (rev.date) dates.push(rev.date);
  }
  for (const attempt of state.blankFileAttempts ?? []) {
    if (attempt.date) dates.push(attempt.date);
  }
  for (const dsa of state.dsaProblems ?? []) {
    if (dsa.solvedDate) dates.push(dsa.solvedDate);
    if (dsa.reSolvedAt) dates.push(dsa.reSolvedAt.slice(0, 10));
  }
  for (const qd of state.quizStats?.quizDates ?? []) {
    if (qd) dates.push(qd);
  }
  return dates;
}

export function computeTotalXP(phases: RoadmapPhase[], state: UserState): number {
  let xp = 0;

  for (const phase of phases) {
    for (const step of phase.steps) {
      const sp = state.steps[step.id];
      if (sp?.completed) xp += XP_PER_STEP;
    }
    for (const proj of phase.projects) {
      const pp = state.projects[`${phase.id}:${proj.name}`];
      if (pp?.status === 'building') xp += XP_PER_PROJECT_BUILDING;
      if (pp?.status === 'shipped') xp += XP_PER_PROJECT_SHIPPED;
    }
    phase.checkpoint.forEach((_, idx) => {
      if (state.checkpoints[`${phase.id}:${idx}`]) xp += XP_PER_CHECKPOINT_ITEM;
    });
    if (isPhaseComplete(phase, state)) {
      xp += XP_PER_PHASE_COMPLETE;
    }
  }

  const totalHours = state.timeLogs.reduce((acc, item) => acc + item.hours, 0);
  xp += Math.round(totalHours * XP_PER_HOUR);

  for (const attempt of state.blankFileAttempts ?? []) {
    xp += attempt.passed ? 80 : 25;
  }
  for (const dsa of state.dsaProblems ?? []) {
    xp += 20;
    if (dsa.reSolvedUnaided) xp += 30;
  }
  for (const paper of state.papers ?? []) {
    if (paper.pass1Skim && paper.pass2Understand && paper.pass3Reproduce) {
      xp += 60;
    }
  }
  xp += (state.flashcardReviews ?? []).length * 2;

  const qs = state.quizStats;
  if (qs) {
    xp += qs.totalCorrect * 15;
    xp += Object.values(qs.phaseBestScores ?? {}).filter((b) => b.passed).length * 60;
    xp += ((qs.solvedBugIds?.length ?? 0) + (qs.solvedRecallIds?.length ?? 0) + (qs.solvedDsaSpeedIds?.length ?? 0)) * 15;
  }

  return xp;
}

export interface LevelInfo {
  level: number;
  xp: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
  rankTitle: string;
  highestUnlockedPhaseId: number;
}

export function computeLevelInfo(
  phases: RoadmapPhase[],
  state: UserState,
  roadmapId: RoadmapId = 'long-road-156',
): LevelInfo {
  const xp = computeTotalXP(phases, state);
  const level = Math.floor(Math.sqrt(xp / 100)) + 1;
  const currentLevelXp = Math.pow(level - 1, 2) * 100;
  const nextLevelXp = Math.pow(level, 2) * 100;
  const span = Math.max(1, nextLevelXp - currentLevelXp);
  const progressPercent = Math.min(100, Math.max(0, Math.round(((xp - currentLevelXp) / span) * 100)));

  let highestPhaseId = 0;
  for (const phase of phases) {
    const nodeState = getPhaseNodeState(phase, phases, state, roadmapId);
    if (nodeState === 'complete' || nodeState === 'in-progress' || nodeState === 'available') {
      if (phase.id > highestPhaseId && !state.manualOverrides[phase.id]) {
        highestPhaseId = phase.id;
      }
    }
  }

  const rankTitle =
    getRoadmapRankInfo(roadmapId, highestPhaseId)?.rank ??
    PHASE_RANK_INFO[highestPhaseId]?.rank ??
    'Operator';
  return {
    level,
    xp,
    currentLevelXp,
    nextLevelXp,
    progressPercent,
    rankTitle,
    highestUnlockedPhaseId: highestPhaseId,
  };
}

export function findNextActionStep(
  phases: RoadmapPhase[],
  state: UserState,
  roadmapId: RoadmapId = 'long-road-156',
): { phase: RoadmapPhase; step: RoadmapStep; stepIndex: number } {
  const ordered = [
    ...phases.filter((p) => p.id === state.activePhaseId),
    ...phases.filter((p) => p.id !== state.activePhaseId),
  ];

  for (const phase of ordered) {
    const { unlocked } = isPhaseUnlocked(phase.id, phases, state, roadmapId);
    if (!unlocked) continue;
    for (let i = 0; i < phase.steps.length; i++) {
      const stepState = getStepNodeState(phase, i, phases, state, roadmapId);
      if (stepState === 'available' || stepState === 'in-progress') {
        return { phase, step: phase.steps[i], stepIndex: i };
      }
    }
  }

  const fallbackPhase = phases[0];
  return { phase: fallbackPhase, step: fallbackPhase.steps[0], stepIndex: 0 };
}

export function computeEarnedBadges(
  phases: RoadmapPhase[],
  state: UserState,
  weekStartIso: string,
  weekEndIso: string,
  todayIso: string,
  roadmapId: RoadmapId = 'long-road-156',
): string[] {
  const earned = new Set<string>();
  const completedSteps = Object.entries(state.steps).filter(([, s]) => s.completed);
  const totalHours = state.timeLogs.reduce((sum, item) => sum + item.hours, 0);
  const weekHours = computeHoursThisWeek(state.timeLogs, weekStartIso, weekEndIso);
  const streak = computeCurrentStreak(
    timeLogsOrEmpty(state),
    state.steps,
    todayIso,
    collectExtraActivityDates(state),
  );

  const firstStepId = phases[0]?.steps[0]?.id ?? '0.1';
  if (state.steps['0.1']?.completed || state.steps[firstStepId]?.completed) {
    earned.add('hello-gcc');
  }
  if (completedSteps.length >= 1) earned.add('first-proof');
  if (completedSteps.length >= 10) earned.add('road-10');

  const phase0 = phases.find((p) => p.id === 0);
  if (phase0 && isPhaseComplete(phase0, state)) earned.add('system-builder');

  const unlockedNaturally = phases.some((p) => {
    if (p.id === 0) return false;
    const status = isPhaseUnlocked(p.id, phases, state, roadmapId);
    return status.unlocked && !status.viaOverride;
  });
  if (unlockedNaturally) earned.add('rule-keeper');

  if (totalHours >= 5) earned.add('deep-focus');
  if (weekHours >= 15) earned.add('weekly-target');

  const shippedWithUrl = Object.values(state.projects).some(
    (p) => p.status === 'shipped' && p.githubUrl.trim().length > 0,
  );
  if (shippedWithUrl) earned.add('first-ship');

  if (streak >= 3) earned.add('streak-3');
  if (streak >= 7) earned.add('streak-7');

  const phase2 = phases.find((p) => p.id === 2);
  if (phase2 && phase2.steps.some((s) => state.steps[s.id]?.completed)) earned.add('math-parallel');

  const phase7 = phases.find((p) => p.id === 7);
  if (phase7 && phase7.steps.some((s) => state.steps[s.id]?.completed)) earned.add('sec-parallel');

  if (computeConsecutiveBlankFilePasses(state.blankFileAttempts ?? []) >= 4) {
    earned.add('blank-file-streak');
  }
  if ((state.dsaProblems ?? []).length >= 25) {
    earned.add('dsa-pattern-builder');
  }
  if ((state.papers ?? []).some((p) => p.pass1Skim && p.pass2Understand && p.pass3Reproduce)) {
    earned.add('paper-reader');
  }

  const qs = state.quizStats;
  if (qs && Object.values(qs.phaseBestScores ?? {}).some((b) => b.passed)) {
    earned.add('quiz-challenger');
  }
  const drillTotal =
    (qs?.totalCorrect ?? 0) +
    (qs?.solvedBugIds?.length ?? 0) +
    (qs?.solvedRecallIds?.length ?? 0) +
    (qs?.solvedDsaSpeedIds?.length ?? 0);
  if (drillTotal >= 25) {
    earned.add('recall-sharpshooter');
  }

  return BADGE_DEFINITIONS.filter((b) => earned.has(b.id)).map((b) => b.id);
}

function timeLogsOrEmpty(state: UserState) {
  return Array.isArray(state.timeLogs) ? state.timeLogs : [];
}
