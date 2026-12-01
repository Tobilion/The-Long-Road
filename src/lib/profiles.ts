import { getRoadmapDef } from '../data/roadmaps';
import type {
  AccentId,
  FrontierItem,
  FrontierScoreEntry,
  MultiProfileStore,
  OperatorProfile,
  OperatorSigilId,
  RoadmapId,
  ThemeId,
  UserState,
} from '../types/roadmap';
import {
  createInitialState,
  loadUserState,
  sanitizeUserState,
  STORAGE_KEY,
} from './storage';

export const PROFILES_STORAGE_KEY = 'ai_os_profiles_v1';
export const CURRENT_PROFILES_VERSION = 1;

const VALID_SIGILS: OperatorSigilId[] = [
  'cipher',
  'anvil',
  'prism',
  'compass',
  'vector',
  'shield',
];

const VALID_ROADMAP_IDS: RoadmapId[] = [
  'master-v2',
  'platform-v1',
  'netsec-v2',
  'long-road-156',
];

export function generateProfileId(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 18);
  const rand = Math.random().toString(36).slice(2, 7);
  return `op-${slug || 'user'}-${Date.now().toString(36)}-${rand}`;
}

export function sanitizeSigilId(raw: unknown): OperatorSigilId {
  return VALID_SIGILS.includes(raw as OperatorSigilId)
    ? (raw as OperatorSigilId)
    : 'compass';
}

export function sanitizeRoadmapId(raw: unknown): RoadmapId {
  return VALID_ROADMAP_IDS.includes(raw as RoadmapId)
    ? (raw as RoadmapId)
    : 'master-v2';
}

export function createInitialStore(): MultiProfileStore {
  return {
    version: CURRENT_PROFILES_VERSION,
    activeProfileId: null,
    profiles: [],
    skipBootAnimation: false,
  };
}

export function sanitizeProfileStore(raw: unknown): MultiProfileStore {
  const base = createInitialStore();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  const profiles: OperatorProfile[] = [];
  if (Array.isArray(obj.profiles)) {
    for (const item of obj.profiles) {
      if (!item || typeof item !== 'object') continue;
      const p = item as Record<string, unknown>;
      if (typeof p.id !== 'string' || typeof p.name !== 'string') continue;
      const roadmapId = sanitizeRoadmapId(p.roadmapId);
      profiles.push({
        id: p.id,
        name: p.name.trim() || 'Operator',
        sigilId: sanitizeSigilId(p.sigilId),
        roadmapId,
        createdAt: typeof p.createdAt === 'string' ? p.createdAt : new Date().toISOString(),
        lastOpenedAt: typeof p.lastOpenedAt === 'string' ? p.lastOpenedAt : new Date().toISOString(),
        userState: sanitizeUserState(p.userState),
      });
    }
  }

  const activeExists =
    typeof obj.activeProfileId === 'string' &&
    profiles.some((p) => p.id === obj.activeProfileId);

  return {
    version: CURRENT_PROFILES_VERSION,
    activeProfileId: activeExists
      ? (obj.activeProfileId as string)
      : profiles[0]?.id ?? null,
    profiles,
    skipBootAnimation: Boolean(obj.skipBootAnimation),
  };
}

function hasLegacyActivity(legacy: UserState): boolean {
  return (
    Object.keys(legacy.steps).length > 0 ||
    legacy.timeLogs.length > 0 ||
    legacy.dsaProblems.length > 0 ||
    legacy.flashcards.length > 0 ||
    legacy.blankFileAttempts.length > 0 ||
    Object.keys(legacy.checkpoints).length > 0
  );
}

/**
 * Loads the multi-profile registry from localStorage.
 * Automatically migrates legacy `the_long_road_state_v1` saves into a `long-road-156` profile.
 */
export function loadProfileStore(): { store: MultiProfileStore; migratedLegacy: boolean; error: string | null } {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { store: createInitialStore(), migratedLegacy: false, error: null };
    }
    const raw = window.localStorage.getItem(PROFILES_STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      return { store: sanitizeProfileStore(parsed), migratedLegacy: false, error: null };
    }

    // Check legacy v1/v2 state key
    const legacyRaw = window.localStorage.getItem(STORAGE_KEY);
    if (legacyRaw) {
      const { state: legacyState } = loadUserState();
      if (hasLegacyActivity(legacyState)) {
        const nowIso = new Date().toISOString();
        const migratedProfile: OperatorProfile = {
          id: 'op-legacy-long-road',
          name: 'Operator (Classic)',
          sigilId: 'compass',
          roadmapId: 'long-road-156',
          createdAt: nowIso,
          lastOpenedAt: nowIso,
          userState: legacyState,
        };
        const store: MultiProfileStore = {
          version: CURRENT_PROFILES_VERSION,
          activeProfileId: migratedProfile.id,
          profiles: [migratedProfile],
          skipBootAnimation: false,
        };
        saveProfileStore(store);
        return { store, migratedLegacy: true, error: null };
      }
    }

    return { store: createInitialStore(), migratedLegacy: false, error: null };
  } catch (err) {
    return {
      store: createInitialStore(),
      migratedLegacy: false,
      error: err instanceof Error ? err.message : 'Failed to load profile registry.',
    };
  }
}

export function saveProfileStore(store: MultiProfileStore): { ok: boolean; error: string | null } {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: false, error: 'localStorage is unavailable.' };
    }
    window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(store));
    return { ok: true, error: null };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to save profiles.',
    };
  }
}

export interface CreateProfileInput {
  name: string;
  roadmapId: RoadmapId;
  sigilId?: OperatorSigilId;
  theme?: ThemeId;
  accent?: AccentId;
  startDate?: string;
}

export function createOperatorProfile(
  store: MultiProfileStore,
  input: CreateProfileInput,
): { store: MultiProfileStore; profile: OperatorProfile } {
  const roadmapDef = getRoadmapDef(input.roadmapId);
  const nowIso = new Date().toISOString();
  const baseState = createInitialState(input.startDate || roadmapDef.meta.startDate);
  baseState.theme = input.theme ?? 'deep-blue';
  baseState.accent = input.accent ?? 'default';

  const cleanName = input.name.trim().slice(0, 32) || 'Operator';
  const profile: OperatorProfile = {
    id: generateProfileId(cleanName),
    name: cleanName,
    sigilId: input.sigilId ?? 'compass',
    roadmapId: input.roadmapId,
    createdAt: nowIso,
    lastOpenedAt: nowIso,
    userState: baseState,
  };

  const nextStore: MultiProfileStore = {
    ...store,
    activeProfileId: profile.id,
    profiles: [...store.profiles, profile],
  };
  return { store: nextStore, profile };
}

export function switchActiveProfile(
  store: MultiProfileStore,
  profileId: string,
): MultiProfileStore {
  const exists = store.profiles.some((p) => p.id === profileId);
  if (!exists) return store;
  const nowIso = new Date().toISOString();
  return {
    ...store,
    activeProfileId: profileId,
    profiles: store.profiles.map((p) =>
      p.id === profileId ? { ...p, lastOpenedAt: nowIso } : p,
    ),
  };
}

export function renameOperatorProfile(
  store: MultiProfileStore,
  profileId: string,
  newName: string,
  sigilId?: OperatorSigilId,
): MultiProfileStore {
  const trimmed = newName.trim().slice(0, 32);
  if (!trimmed) return store;
  return {
    ...store,
    profiles: store.profiles.map((p) =>
      p.id === profileId
        ? {
            ...p,
            name: trimmed,
            sigilId: sigilId ?? p.sigilId,
          }
        : p,
    ),
  };
}

export function deleteOperatorProfile(
  store: MultiProfileStore,
  profileId: string,
): MultiProfileStore {
  const remaining = store.profiles.filter((p) => p.id !== profileId);
  const nextActive =
    store.activeProfileId === profileId
      ? remaining[0]?.id ?? null
      : store.activeProfileId;
  return {
    ...store,
    activeProfileId: nextActive,
    profiles: remaining,
  };
}

export function updateProfileUserState(
  store: MultiProfileStore,
  profileId: string,
  updater: (prev: UserState) => UserState,
): MultiProfileStore {
  return {
    ...store,
    profiles: store.profiles.map((p) =>
      p.id === profileId
        ? {
            ...p,
            lastOpenedAt: new Date().toISOString(),
            userState: updater(p.userState),
          }
        : p,
    ),
  };
}

export function exportProfileJson(profile: OperatorProfile): string {
  const payload = {
    app: 'AI-OS Engineering Cockpit',
    format: 'operator-profile-v1',
    exportedAt: new Date().toISOString(),
    profile,
  };
  return JSON.stringify(payload, null, 2);
}

export function importProfileJson(
  jsonText: string,
  fallbackRoadmapId: RoadmapId = 'master-v2',
):
  | { ok: true; importedAsFullProfile: boolean; profileName: string; roadmapId: RoadmapId; sigilId: OperatorSigilId; state: UserState }
  | { ok: false; error: string } {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Backup file does not contain a valid JSON object.' };
    }
    const obj = parsed as Record<string, unknown>;

    if (obj.profile && typeof obj.profile === 'object') {
      const prof = obj.profile as Record<string, unknown>;
      if (prof.userState && typeof prof.userState === 'object') {
        return {
          ok: true,
          importedAsFullProfile: true,
          profileName: typeof prof.name === 'string' && prof.name.trim() ? prof.name.trim() : 'Imported Operator',
          roadmapId: sanitizeRoadmapId(prof.roadmapId),
          sigilId: sanitizeSigilId(prof.sigilId),
          state: sanitizeUserState(prof.userState),
        };
      }
    }

    const candidate = obj.data && typeof obj.data === 'object' ? obj.data : obj;
    const rec = candidate as Record<string, unknown>;
    if (typeof rec.version !== 'number' && !rec.steps && !rec.projects) {
      return { ok: false, error: 'Unrecognized cockpit backup format.' };
    }
    return {
      ok: true,
      importedAsFullProfile: false,
      profileName: 'Restored Profile',
      roadmapId: fallbackRoadmapId,
      sigilId: 'compass',
      state: sanitizeUserState(candidate),
    };
  } catch {
    return { ok: false, error: 'Invalid JSON file. Could not parse backup.' };
  }
}

export function computeProfileCompletionStats(profile: OperatorProfile): {
  completedSteps: number;
  totalSteps: number;
  percent: number;
  hoursLogged: number;
} {
  const def = getRoadmapDef(profile.roadmapId);
  let totalSteps = 0;
  let completedSteps = 0;
  for (const phase of def.phases) {
    totalSteps += phase.steps.length;
    for (const s of phase.steps) {
      if (profile.userState.steps[s.id]?.completed) completedSteps += 1;
    }
  }
  const percent = totalSteps === 0 ? 0 : Math.round((completedSteps / totalSteps) * 100);
  const hoursLogged =
    Math.round(
      profile.userState.timeLogs.reduce((acc, item) => acc + item.hours, 0) * 10,
    ) / 10;
  return { completedSteps, totalSteps, percent, hoursLogged };
}

/**
 * Computes N12 Frontier score: impact * feasibility * interest * partners (1..5 each -> max 625).
 */
export function computeFrontierScore(entry?: FrontierScoreEntry): number {
  if (!entry) return 0;
  const clamp = (n: number) => Math.min(5, Math.max(1, Math.round(n)));
  return (
    clamp(entry.impact) *
    clamp(entry.feasibility) *
    clamp(entry.interest) *
    clamp(entry.partners)
  );
}

export function getTopScoredFrontiers(
  frontiers: FrontierItem[],
  scores: Record<number, FrontierScoreEntry>,
): Array<{ frontier: FrontierItem; score: number; entry?: FrontierScoreEntry }> {
  return frontiers
    .map((f) => {
      const entry = scores[f.number];
      return {
        frontier: f,
        score: computeFrontierScore(entry),
        entry,
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.frontier.number - b.frontier.number);
}
