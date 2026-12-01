import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createDefaultWeeklySchedule } from '../data/ranks';
import { getRoadmapDef } from '../data/roadmaps';
import type { GuideFlowId } from '../data/guideFlows';
import {
  computeCurrentStreak,
  computeHoursThisWeek,
  computeScheduleStatus,
  computeWeekInfo,
  toLocalDateIso,
  type ScheduleAssessment,
  type WeekInfo,
} from '../lib/dates';
import {
  collectExtraActivityDates,
  computeEarnedBadges,
  computeLevelInfo,
  findNextActionStep,
  validateStepProof,
  type LevelInfo,
} from '../lib/progression';
import {
  createOperatorProfile,
  createInitialStore,
  deleteOperatorProfile,
  exportProfileJson,
  importProfileJson,
  loadProfileStore,
  renameOperatorProfile,
  saveProfileStore,
  switchActiveProfile,
  updateProfileUserState,
  type CreateProfileInput,
} from '../lib/profiles';
import {
  mutateAddDsaProblem,
  mutateAddFlashcards,
  mutateGradeFlashcard,
  mutateLogStepTime,
  mutateMarkDsaReSolved,
  mutateRecordBlankFileAttempt,
  mutateSaveMonthlyReview,
  mutateSavePhaseLetter,
  mutateSaveWeeklyLog,
  mutateUpdateProject,
  mutateUpdateScheduleSlot,
  mutateUpsertPaper,
} from '../lib/stateMutations';
import {
  createInitialState,
  exportUserStateJson,
  shouldShowBackupReminder,
} from '../lib/storage';
import {
  computeConsecutiveBlankFilePasses,
  computeEffectiveWeeklyTarget,
  type EffectiveWeeklyTarget,
} from '../lib/study';
import {
  buildFlashcardFromQuizQuestion,
  mutateFinishPhaseBossQuiz,
  mutateRecordQuizOutcome,
} from '../lib/quiz';
import { playCockpitSound } from '../lib/sound';
import type {
  AccentId,
  BlankFileAttempt,
  DsaProblem,
  FrontierScoreEntry,
  IncidentLogEntry,
  MonthlyReviewEntry,
  MultiProfileStore,
  OperatorProfile,
  OperatorSigilId,
  PaperEntry,
  PhaseLetterEntry,
  ProjectStatus,
  QuizQuestion,
  RoadmapDefinition,
  RoadmapPhase,
  RoadmapStep,
  ThemeId,
  ToastMessage,
  UserState,
  WeeklyLogEntry,
  WeeklyScheduleSlot,
} from '../types/roadmap';

export type AppView = 'dashboard' | 'map' | 'study' | 'labs' | 'phase' | 'profile';
export type StudyTab = 'timer' | 'quizzes' | 'flashcards' | 'blank-file' | 'dsa' | 'papers' | 'templates';
export type QuizArenaMode = 'boss' | 'warmup' | 'spot-bug' | 'recall-dsa' | 'bank';

interface RoadmapContextValue {
  store: MultiProfileStore;
  profiles: OperatorProfile[];
  activeProfile: OperatorProfile | null;
  activeRoadmap: RoadmapDefinition;
  state: UserState;
  showLaunchpad: boolean;
  setShowLaunchpad: (show: boolean) => void;
  bootDismissed: boolean;
  dismissBoot: () => void;
  setSkipBootAnimation: (skip: boolean) => void;
  horizonOpen: boolean;
  setHorizonOpen: (open: boolean) => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  createAndOpenProfile: (input: CreateProfileInput) => void;
  switchProfile: (profileId: string) => void;
  renameProfile: (profileId: string, name: string, sigilId?: OperatorSigilId) => void;
  deleteProfile: (profileId: string) => void;
  activeView: AppView;
  studyTab: StudyTab;
  timerPresetRequest: { minutes: number; stepId?: string; nonce: number } | null;
  quizLaunchRequest: { mode: QuizArenaMode; phaseId?: number; nonce: number } | null;
  selectedPhaseId: number;
  focusedStepId: string | null;
  storageError: string | null;
  toasts: ToastMessage[];
  weekInfo: WeekInfo;
  schedule: ScheduleAssessment;
  weeklyTarget: EffectiveWeeklyTarget;
  hoursThisWeek: number;
  streak: number;
  blankFileStreak: number;
  levelInfo: LevelInfo;
  earnedBadges: string[];
  nextAction: { phase: RoadmapPhase; step: RoadmapStep; stepIndex: number };
  backupNeeded: boolean;
  setActiveView: (view: AppView) => void;
  setStudyTab: (tab: StudyTab) => void;
  launchStudyTimer: (minutes: number, stepId?: string) => void;
  launchQuizArena: (mode: QuizArenaMode, phaseId?: number) => void;
  openPhase: (phaseId: number, stepId?: string) => void;
  setTheme: (theme: ThemeId) => void;
  setAccent: (accent: AccentId) => void;
  setSoundEnabled: (enabled: boolean) => void;
  toggleLabCompleted: (labId: string) => void;
  reanchorStartDate: (newStartDate: string) => void;
  setExamMode: (enabled: boolean) => void;
  setCatchUpMode: (enabled: boolean) => void;
  completeStepWithProof: (stepId: string, proof: string, evidenceUrl: string) => { ok: boolean; error?: string };
  reopenStep: (stepId: string) => void;
  updateStepNotes: (stepId: string, notes: string) => void;
  logStepTime: (stepId: string, phaseId: number, hours: number, note: string, date?: string) => { ok: boolean; error?: string };
  updateProject: (
    phaseId: number,
    projectName: string,
    status: ProjectStatus,
    githubUrl: string,
    auditChecks?: boolean[],
  ) => void;
  toggleCheckpointItem: (phaseId: number, index: number) => void;
  enableManualOverride: (phaseId: number) => void;
  addFlashcards: (cards: { phaseId: number; stepId: string; front: string; back: string }[]) => void;
  gradeFlashcard: (cardId: string, quality: number) => void;
  deleteFlashcard: (cardId: string) => void;
  recordBlankFileAttempt: (attempt: Omit<BlankFileAttempt, 'id' | 'createdAt'>) => void;
  addDsaProblem: (prob: Omit<DsaProblem, 'id' | 'reSolveDueDate' | 'reSolvedUnaided' | 'reSolvedAt'>) => void;
  markDsaReSolved: (problemId: string) => void;
  deleteDsaProblem: (problemId: string) => void;
  upsertPaper: (paper: PaperEntry) => void;
  deletePaper: (paperId: string) => void;
  saveWeeklyLog: (entry: WeeklyLogEntry) => void;
  saveMonthlyReview: (entry: MonthlyReviewEntry) => void;
  savePhaseLetter: (letter: PhaseLetterEntry) => void;
  updateScheduleSlot: (dayIndex: number, patch: Partial<WeeklyScheduleSlot>) => void;
  resetWeeklyScheduleChecks: () => void;
  addIncidentLog: (entry: Omit<IncidentLogEntry, 'id'>) => void;
  deleteIncidentLog: (id: string) => void;
  setContractStatus: (contractId: string, status: 'pending' | 'agreed' | 'verified') => void;
  updateFrontierScore: (frontierNumber: number, patch: Partial<FrontierScoreEntry>) => void;
  toggleLabKitItem: (itemId: string) => void;
  signEthicsCharter: () => void;
  exportBackup: () => void;
  importBackup: (jsonText: string) => { ok: boolean; error?: string };
  resetAllProgress: () => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  unlockEasterEgg: (eggId: string, toastTitle?: string) => void;
  logoClickCount: number;
  registerLogoClick: () => void;
  guideOpen: boolean;
  guideFlowId: GuideFlowId;
  openGuide: (flowId?: GuideFlowId) => void;
  closeGuide: () => void;
  markTourCompleted: () => void;
  mentorStep: RoadmapStep | null;
  openMentor: (step: RoadmapStep) => void;
  closeMentor: () => void;
  recordMentorHintRequested: () => void;
  recordQuizQuestionOutcome: (question: QuizQuestion, correct: boolean, autoSeedFlashcard?: boolean) => { flashcardAdded: boolean };
  finishPhaseBossQuiz: (phaseId: number, score: number, total: number) => void;
  completeDailyWarmup: () => void;
  recordBugDrillSolved: (bugId: string) => void;
  recordRecallDrillSolved: (recallId: string) => void;
  recordDsaSpeedSolved: (dsaId: string) => void;
  createFlashcardFromQuestion: (question: QuizQuestion) => void;
}

const RoadmapContext = createContext<RoadmapContextValue | null>(null);

function isAutostartQuery(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  } catch {
    return false;
  }
}

export const RoadmapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialSetup = useMemo(() => {
    const autostart = isAutostartQuery();
    const loaded = loadProfileStore();
    let store = loaded.store;

    if (autostart && store.profiles.length === 0) {
      const seeded = createOperatorProfile(store, {
        name: 'Operator One',
        roadmapId: 'master-v2',
        sigilId: 'compass',
        theme: 'deep-blue',
        accent: 'default',
      });
      store = seeded.store;
      saveProfileStore(store);
    }

    const active =
      store.profiles.find((p) => p.id === store.activeProfileId) ??
      store.profiles[0] ??
      null;

    return {
      store,
      error: loaded.error,
      autostart,
      hasProfile: Boolean(active),
      initialPhaseId: active?.userState.activePhaseId ?? 0,
      initialTheme: active?.userState.theme ?? 'deep-blue',
    };
  }, []);

  const [store, setStore] = useState<MultiProfileStore>(initialSetup.store);
  const [draftState, setDraftState] = useState<UserState>(() => createInitialState());
  const [storageError, setStorageError] = useState<string | null>(initialSetup.error);
  const [showLaunchpad, setShowLaunchpad] = useState<boolean>(!initialSetup.hasProfile);
  const [bootDismissed, setBootDismissed] = useState<boolean>(
    initialSetup.autostart || initialSetup.store.skipBootAnimation,
  );
  const [horizonOpen, setHorizonOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [studyTab, setStudyTab] = useState<StudyTab>('timer');
  const [timerPresetRequest, setTimerPresetRequest] = useState<{
    minutes: number;
    stepId?: string;
    nonce: number;
  } | null>(null);
  const [quizLaunchRequest, setQuizLaunchRequest] = useState<{
    mode: QuizArenaMode;
    phaseId?: number;
    nonce: number;
  } | null>(null);
  const [selectedPhaseId, setSelectedPhaseId] = useState<number>(initialSetup.initialPhaseId);
  const [focusedStepId, setFocusedStepId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [logoClickCount, setLogoClickCount] = useState(0);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideFlowId, setGuideFlowId] = useState<GuideFlowId>('full-tour');
  const [mentorStep, setMentorStep] = useState<RoadmapStep | null>(null);
  const [seenThemes, setSeenThemes] = useState<Set<ThemeId>>(() => new Set([initialSetup.initialTheme]));

  const activeProfile = useMemo<OperatorProfile | null>(() => {
    if (store.profiles.length === 0) return null;
    return (
      store.profiles.find((p) => p.id === store.activeProfileId) ??
      store.profiles[0] ??
      null
    );
  }, [store.profiles, store.activeProfileId]);

  const activeRoadmap = useMemo<RoadmapDefinition>(
    () => getRoadmapDef(activeProfile?.roadmapId ?? 'master-v2'),
    [activeProfile?.roadmapId],
  );

  const state: UserState = activeProfile ? activeProfile.userState : draftState;

  const setState = useCallback(
    (updater: UserState | ((prev: UserState) => UserState)) => {
      const resolve = (prev: UserState): UserState =>
        typeof updater === 'function' ? updater(prev) : updater;

      if (!activeProfile) {
        setDraftState((prev) => resolve(prev));
        return;
      }

      setStore((prevStore) => {
        const targetId = prevStore.activeProfileId ?? prevStore.profiles[0]?.id;
        if (!targetId) return prevStore;
        return updateProfileUserState(prevStore, targetId, resolve);
      });
    },
    [activeProfile],
  );

  // Sync theme, accent, and dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', state.theme);
    root.setAttribute('data-accent', state.accent);
    if (state.theme === 'cream') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
  }, [state.theme, state.accent]);

  // Persist multi-profile registry safely
  useEffect(() => {
    const res = saveProfileStore(store);
    setStorageError(res.ok ? null : res.error);
  }, [store]);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const dismissBoot = useCallback(() => {
    setBootDismissed(true);
  }, []);

  const setSkipBootAnimation = useCallback((skip: boolean) => {
    setStore((prev) => ({ ...prev, skipBootAnimation: skip }));
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-1), { ...toast, id }]);
      setTimeout(() => dismissToast(id), 3200);
    },
    [dismissToast],
  );

  const createAndOpenProfile = useCallback(
    (input: CreateProfileInput) => {
      const mergedInput: CreateProfileInput = {
        ...input,
        theme: input.theme ?? draftState.theme,
        accent: input.accent ?? draftState.accent,
      };
      const created = createOperatorProfile(store, mergedInput);
      setStore(created.store);
      setSelectedPhaseId(0);
      setFocusedStepId(null);
      setActiveView('dashboard');
      setShowLaunchpad(false);
      setBootDismissed(true);
      const roadmapTitle = getRoadmapDef(created.profile.roadmapId).meta.shortTitle;
      pushToast({
        title: `Welcome, ${created.profile.name}`,
        detail: `${roadmapTitle} cockpit provisioned cleanly.`,
        variant: 'success',
      });
    },
    [store, draftState.theme, draftState.accent, pushToast],
  );

  const switchProfile = useCallback(
    (profileId: string) => {
      const target = store.profiles.find((p) => p.id === profileId);
      if (!target) return;
      setStore((prev) => switchActiveProfile(prev, profileId));
      setSelectedPhaseId(target.userState.activePhaseId);
      setFocusedStepId(null);
      setActiveView('dashboard');
      setShowLaunchpad(false);
      setCommandPaletteOpen(false);
      const roadmapTitle = getRoadmapDef(target.roadmapId).meta.shortTitle;
      pushToast({
        title: `Switched to ${target.name}`,
        detail: `Active workspace: ${roadmapTitle}`,
        variant: 'info',
      });
    },
    [store.profiles, pushToast],
  );

  const renameProfile = useCallback(
    (profileId: string, name: string, sigilId?: OperatorSigilId) => {
      setStore((prev) => renameOperatorProfile(prev, profileId, name, sigilId));
      pushToast({ title: 'Operator identity updated', variant: 'success' });
    },
    [pushToast],
  );

  const deleteProfile = useCallback(
    (profileId: string) => {
      setStore((prev) => {
        const next = deleteOperatorProfile(prev, profileId);
        if (next.profiles.length === 0) {
          setShowLaunchpad(true);
          return createInitialStore();
        }
        const nextActive = next.profiles.find((p) => p.id === next.activeProfileId);
        if (nextActive) {
          setSelectedPhaseId(nextActive.userState.activePhaseId);
        }
        return next;
      });
      pushToast({ title: 'Operator profile removed', variant: 'info' });
    },
    [pushToast],
  );

  const openPhase = useCallback(
    (phaseId: number, stepId?: string) => {
      const clampedPhase = activeRoadmap.phases.some((p) => p.id === phaseId) ? phaseId : 0;
      setSelectedPhaseId(clampedPhase);
      setFocusedStepId(stepId ?? null);
      setActiveView('phase');
      setShowLaunchpad(false);
      setState((prev) => ({
        ...prev,
        activePhaseId: clampedPhase,
        updatedAt: new Date().toISOString(),
      }));
    },
    [activeRoadmap.phases, setState],
  );

  const launchStudyTimer = useCallback((minutes: number, stepId?: string) => {
    setStudyTab('timer');
    setTimerPresetRequest({ minutes, stepId, nonce: Date.now() });
    setActiveView('study');
  }, []);

  const launchQuizArena = useCallback((mode: QuizArenaMode, phaseId?: number) => {
    setStudyTab('quizzes');
    setQuizLaunchRequest({ mode, phaseId, nonce: Date.now() });
    setActiveView('study');
  }, []);

  const unlockEasterEgg = useCallback(
    (eggId: string, toastTitle?: string) => {
      setState((prev) => {
        if (prev.unlockedEasterEggs.includes(eggId)) return prev;
        return {
          ...prev,
          unlockedEasterEggs: [...prev.unlockedEasterEggs, eggId],
          updatedAt: new Date().toISOString(),
        };
      });
      if (toastTitle) {
        pushToast({ title: `Secret Found: ${toastTitle}`, variant: 'info' });
      }
    },
    [pushToast, setState],
  );

  const setTheme = useCallback(
    (theme: ThemeId) => {
      setState((prev) => ({ ...prev, theme, updatedAt: new Date().toISOString() }));
      setSeenThemes((prev) => {
        const next = new Set(prev);
        next.add(theme);
        if (next.size >= 3 && activeProfile) {
          unlockEasterEgg('chameleon-triad', 'Tri-Surface Chameleon');
        }
        return next;
      });
    },
    [unlockEasterEgg, setState, activeProfile],
  );

  const setAccent = useCallback(
    (accent: AccentId) => {
      setState((prev) => ({ ...prev, accent, updatedAt: new Date().toISOString() }));
    },
    [setState],
  );

  const setSoundEnabled = useCallback(
    (enabled: boolean) => {
      setState((prev) => ({ ...prev, soundEnabled: enabled, updatedAt: new Date().toISOString() }));
      if (enabled) {
        playCockpitSound('click', true);
      }
    },
    [setState],
  );

  const toggleLabCompleted = useCallback(
    (labId: string) => {
      setState((prev) => {
        const exists = prev.completedLabs.includes(labId);
        const nextLabs = exists
          ? prev.completedLabs.filter((id) => id !== labId)
          : [...prev.completedLabs, labId];
        const nextEggs = [...prev.unlockedEasterEggs];
        if (nextLabs.length >= 5 && !nextEggs.includes('lab-rat-5')) {
          nextEggs.push('lab-rat-5');
        }
        if (nextLabs.length >= 11 && !nextEggs.includes('lab-rat-11')) {
          nextEggs.push('lab-rat-11');
        }
        return {
          ...prev,
          completedLabs: nextLabs,
          unlockedEasterEggs: nextEggs,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [setState],
  );

  const openGuide = useCallback((flowId?: GuideFlowId) => {
    if (flowId) setGuideFlowId(flowId);
    setGuideOpen(true);
  }, []);

  const closeGuide = useCallback(() => {
    setGuideOpen(false);
  }, []);

  const markTourCompleted = useCallback(() => {
    setState((prev) => ({
      ...prev,
      tourCompleted: true,
      unlockedEasterEggs: prev.unlockedEasterEggs.includes('tour-navigator')
        ? prev.unlockedEasterEggs
        : [...prev.unlockedEasterEggs, 'tour-navigator'],
      updatedAt: new Date().toISOString(),
    }));
  }, [setState]);

  const openMentor = useCallback((step: RoadmapStep) => {
    setMentorStep(step);
  }, []);

  const closeMentor = useCallback(() => {
    setMentorStep(null);
  }, []);

  const recordMentorHintRequested = useCallback(() => {
    setState((prev) => ({
      ...prev,
      mentorHintsRequested: prev.mentorHintsRequested + 1,
      unlockedEasterEggs: prev.unlockedEasterEggs.includes('hint-seeker')
        ? prev.unlockedEasterEggs
        : [...prev.unlockedEasterEggs, 'hint-seeker'],
      updatedAt: new Date().toISOString(),
    }));
  }, [setState]);

  const recordQuizQuestionOutcome = useCallback(
    (question: QuizQuestion, correct: boolean, autoSeedFlashcard: boolean = true) => {
      let added = false;
      setState((prev) => {
        const res = mutateRecordQuizOutcome(prev, question, correct, autoSeedFlashcard);
        added = res.flashcardAdded;
        return res.nextState;
      });
      return { flashcardAdded: added };
    },
    [setState],
  );

  const finishPhaseBossQuiz = useCallback(
    (phaseId: number, score: number, total: number) => {
      const ratio = total > 0 ? score / total : 0;
      const passed = ratio >= 0.75;
      const code = activeRoadmap.phases.find((p) => p.id === phaseId)?.code ?? `Phase ${phaseId}`;
      setState((prev) => mutateFinishPhaseBossQuiz(prev, phaseId, score, total).nextState);
      if (passed) {
        playCockpitSound('levelup', state.soundEnabled !== false);
      }
      pushToast({
        title: passed
          ? `${code} Boss Quiz PASSED (${score}/${total})`
          : `${code} Boss Quiz Completed (${score}/${total})`,
        detail: passed
          ? '+60 Boss XP earned. Missed concepts queued in Flashcards.'
          : 'Need 75%+ to pass. Missed questions auto-queued in Flashcards for review.',
        variant: passed ? 'success' : 'info',
      });
    },
    [pushToast, setState, activeRoadmap.phases, state.soundEnabled],
  );

  const completeDailyWarmup = useCallback(() => {
    const today = toLocalDateIso();
    setState((prev) => ({
      ...prev,
      lastActiveDate: today,
      updatedAt: new Date().toISOString(),
      quizStats: {
        ...prev.quizStats,
        dailyWarmupsCompleted: prev.quizStats.dailyWarmupsCompleted + 1,
        quizDates: prev.quizStats.quizDates.includes(today)
          ? prev.quizStats.quizDates
          : [today, ...prev.quizStats.quizDates].slice(0, 365),
      },
    }));
    pushToast({
      title: '5-Minute Daily Warm-Up complete',
      detail: 'Streak protected and weak spots drilled.',
      variant: 'success',
    });
  }, [pushToast, setState]);

  const recordBugDrillSolved = useCallback(
    (bugId: string) => {
      const today = toLocalDateIso();
      setState((prev) => {
        if (prev.quizStats.solvedBugIds.includes(bugId)) return prev;
        return {
          ...prev,
          lastActiveDate: today,
          updatedAt: new Date().toISOString(),
          quizStats: {
            ...prev.quizStats,
            solvedBugIds: [...prev.quizStats.solvedBugIds, bugId],
            quizDates: prev.quizStats.quizDates.includes(today)
              ? prev.quizStats.quizDates
              : [today, ...prev.quizStats.quizDates].slice(0, 365),
          },
        };
      });
    },
    [setState],
  );

  const recordRecallDrillSolved = useCallback(
    (recallId: string) => {
      const today = toLocalDateIso();
      setState((prev) => {
        if (prev.quizStats.solvedRecallIds.includes(recallId)) return prev;
        return {
          ...prev,
          lastActiveDate: today,
          updatedAt: new Date().toISOString(),
          quizStats: {
            ...prev.quizStats,
            solvedRecallIds: [...prev.quizStats.solvedRecallIds, recallId],
            quizDates: prev.quizStats.quizDates.includes(today)
              ? prev.quizStats.quizDates
              : [today, ...prev.quizStats.quizDates].slice(0, 365),
          },
        };
      });
    },
    [setState],
  );

  const recordDsaSpeedSolved = useCallback(
    (dsaId: string) => {
      const today = toLocalDateIso();
      setState((prev) => {
        if (prev.quizStats.solvedDsaSpeedIds.includes(dsaId)) return prev;
        return {
          ...prev,
          lastActiveDate: today,
          updatedAt: new Date().toISOString(),
          quizStats: {
            ...prev.quizStats,
            solvedDsaSpeedIds: [...prev.quizStats.solvedDsaSpeedIds, dsaId],
            quizDates: prev.quizStats.quizDates.includes(today)
              ? prev.quizStats.quizDates
              : [today, ...prev.quizStats.quizDates].slice(0, 365),
          },
        };
      });
    },
    [setState],
  );

  const createFlashcardFromQuestion = useCallback(
    (question: QuizQuestion) => {
      const today = toLocalDateIso();
      let added = false;
      setState((prev) => {
        const card = buildFlashcardFromQuizQuestion(question, today);
        const exists = prev.flashcards.some(
          (c) => c.front.trim().toLowerCase() === card.front.trim().toLowerCase(),
        );
        if (exists) return prev;
        added = true;
        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          flashcards: [card, ...prev.flashcards],
        };
      });
      pushToast({
        title: added ? 'Added to SM-2 Flashcards' : 'Already in your Flashcards deck',
        detail: question.topic,
        variant: 'info',
      });
    },
    [pushToast, setState],
  );

  const reanchorStartDate = useCallback(
    (newStartDate: string) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(newStartDate)) return;
      setState((prev) => ({
        ...prev,
        startDate: newStartDate,
        catchUpMode: false,
        updatedAt: new Date().toISOString(),
      }));
      pushToast({
        title: `Roadmap start re-anchored to ${newStartDate}`,
        detail: `Week 1 and ${activeRoadmap.meta.freezeWeeks}-week Freeze recalibrated. Execute today cleanly.`,
        variant: 'success',
      });
    },
    [pushToast, setState, activeRoadmap.meta.freezeWeeks],
  );

  const setExamMode = useCallback(
    (enabled: boolean) => {
      setState((prev) => ({ ...prev, examMode: enabled, updatedAt: new Date().toISOString() }));
      pushToast({
        title: enabled ? 'Exam Maintenance Mode enabled' : 'Standard roadmap schedule restored',
        detail: enabled
          ? 'Weekly target lowered to 5h (flashcards + 3 practice problems/day). Never drop to zero.'
          : 'Weekly target restored to 15-17h.',
        variant: 'info',
      });
    },
    [pushToast, setState],
  );

  const setCatchUpMode = useCallback(
    (enabled: boolean) => {
      setState((prev) => ({ ...prev, catchUpMode: enabled, updatedAt: new Date().toISOString() }));
      pushToast({
        title: enabled ? 'Catch-Up Sprint activated' : 'Catch-Up Sprint turned off',
        detail: enabled
          ? 'Target adjusted to 18h/week to close schedule drift without skipping steps.'
          : 'Back to regular pacing.',
        variant: 'info',
      });
    },
    [pushToast, setState],
  );

  const registerLogoClick = useCallback(() => {
    setLogoClickCount((prev) => {
      const next = prev + 1;
      if (next === 7) {
        pushToast({
          title: 'gcc main.c -Wall -Wextra -o hello && ./hello',
          detail: 'Hello, World! Exit code 0. Keep shipping.',
          variant: 'success',
        });
        if (activeProfile) unlockEasterEgg('logo-7-gcc');
        return 0;
      }
      return next;
    });
  }, [pushToast, unlockEasterEgg, activeProfile]);

  const completeStepWithProof = useCallback(
    (stepId: string, proof: string, evidenceUrl: string): { ok: boolean; error?: string } => {
      const check = validateStepProof(proof, evidenceUrl);
      if (!check.valid) return { ok: false, error: check.error };
      const nowIso = new Date().toISOString();
      const today = toLocalDateIso();

      setState((prev) => {
        const existing = prev.steps[stepId] ?? {
          completed: false,
          proof: '',
          evidenceUrl: '',
          completedAt: null,
          notes: '',
          hoursLogged: 0,
        };
        return {
          ...prev,
          lastActiveDate: today,
          updatedAt: nowIso,
          steps: {
            ...prev.steps,
            [stepId]: {
              ...existing,
              completed: true,
              proof: proof.trim(),
              evidenceUrl: evidenceUrl.trim(),
              completedAt: nowIso,
            },
          },
        };
      });

      playCockpitSound('success', state.soundEnabled !== false);
      if (stepId === '0.1') {
        unlockEasterEgg('step-01-gcc');
        pushToast({
          title: 'Step 0.1 environment verified',
          detail: 'First milestone locked cleanly. +120 XP earned.',
          variant: 'success',
        });
      } else {
        pushToast({
          title: `Step ${stepId} proof accepted`,
          detail: '+120 XP earned. Next step unlocked.',
          variant: 'success',
        });
      }
      return { ok: true };
    },
    [pushToast, unlockEasterEgg, setState, state.soundEnabled],
  );

  const reopenStep = useCallback(
    (stepId: string) => {
      setState((prev) => {
        const existing = prev.steps[stepId];
        if (!existing) return prev;
        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          steps: {
            ...prev.steps,
            [stepId]: { ...existing, completed: false, completedAt: null },
          },
        };
      });
    },
    [setState],
  );

  const updateStepNotes = useCallback(
    (stepId: string, notes: string) => {
      setState((prev) => {
        const existing = prev.steps[stepId] ?? {
          completed: false,
          proof: '',
          evidenceUrl: '',
          completedAt: null,
          notes: '',
          hoursLogged: 0,
        };
        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          steps: { ...prev.steps, [stepId]: { ...existing, notes } },
        };
      });
    },
    [setState],
  );

  const logStepTime = useCallback(
    (stepId: string, phaseId: number, hours: number, note: string, date?: string) => {
      if (!Number.isFinite(hours) || hours <= 0 || hours > 24) {
        return { ok: false, error: 'Enter study hours between 0.1 and 24.' };
      }
      const rounded = Math.round(hours * 100) / 100;
      const logDate = date ?? toLocalDateIso();
      setState((prev) => mutateLogStepTime(prev, stepId, phaseId, rounded, note, logDate));
      pushToast({
        title: `Logged ${rounded}h on Step ${stepId}`,
        detail: `+${Math.round(rounded * 15)} XP added to your weekly total.`,
        variant: 'info',
      });
      return { ok: true };
    },
    [pushToast, setState],
  );

  const updateProject = useCallback(
    (phaseId: number, projectName: string, status: ProjectStatus, githubUrl: string, auditChecks?: boolean[]) => {
      setState((prev) => mutateUpdateProject(prev, phaseId, projectName, status, githubUrl, auditChecks));
    },
    [setState],
  );

  const toggleCheckpointItem = useCallback(
    (phaseId: number, index: number) => {
      const key = `${phaseId}:${index}`;
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        checkpoints: { ...prev.checkpoints, [key]: !prev.checkpoints[key] },
      }));
    },
    [setState],
  );

  const enableManualOverride = useCallback(
    (phaseId: number) => {
      const code = activeRoadmap.phases.find((p) => p.id === phaseId)?.code ?? `Phase ${phaseId}`;
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        manualOverrides: { ...prev.manualOverrides, [phaseId]: true },
      }));
      pushToast({
        title: `${code} unlocked via Rule 6 override`,
        detail: 'Remember: do not skip earned checkpoints.',
        variant: 'warning',
      });
    },
    [pushToast, setState, activeRoadmap.phases],
  );

  const addFlashcards = useCallback(
    (cards: { phaseId: number; stepId: string; front: string; back: string }[]) => {
      setState((prev) => mutateAddFlashcards(prev, cards));
    },
    [setState],
  );

  const gradeFlashcard = useCallback(
    (cardId: string, quality: number) => {
      setState((prev) => mutateGradeFlashcard(prev, cardId, quality));
    },
    [setState],
  );

  const deleteFlashcard = useCallback(
    (cardId: string) => {
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        flashcards: prev.flashcards.filter((c) => c.id !== cardId),
      }));
    },
    [setState],
  );

  const recordBlankFileAttempt = useCallback(
    (attempt: Omit<BlankFileAttempt, 'id' | 'createdAt'>) => {
      setState((prev) => {
        const next = mutateRecordBlankFileAttempt(prev, attempt);
        if (attempt.passed && !next.unlockedEasterEggs.includes('blank-slate-ninja')) {
          return {
            ...next,
            unlockedEasterEggs: [...next.unlockedEasterEggs, 'blank-slate-ninja'],
          };
        }
        return next;
      });
      pushToast({
        title: attempt.passed ? 'Blank-File Test PASSED' : 'Blank-File Gap Logged',
        detail: attempt.passed
          ? '+80 XP earned. Consecutive pass counter updated.'
          : '+25 XP for honest testing. Review that gap before Sunday.',
        variant: attempt.passed ? 'success' : 'info',
      });
    },
    [pushToast, setState],
  );

  const addDsaProblem = useCallback(
    (prob: Omit<DsaProblem, 'id' | 'reSolveDueDate' | 'reSolvedUnaided' | 'reSolvedAt'>) => {
      setState((prev) => mutateAddDsaProblem(prev, prob));
      pushToast({
        title: `Logged DSA: ${prob.title}`,
        detail: '7-day blank-file re-solve automatically scheduled.',
        variant: 'success',
      });
    },
    [pushToast, setState],
  );

  const markDsaReSolved = useCallback(
    (problemId: string) => {
      setState((prev) => mutateMarkDsaReSolved(prev, problemId));
      pushToast({
        title: '7-day re-solve verified unaided',
        detail: '+30 XP earned. This problem now counts cleanly.',
        variant: 'success',
      });
    },
    [pushToast, setState],
  );

  const deleteDsaProblem = useCallback(
    (problemId: string) => {
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        dsaProblems: prev.dsaProblems.filter((p) => p.id !== problemId),
      }));
    },
    [setState],
  );

  const upsertPaper = useCallback(
    (paper: PaperEntry) => {
      setState((prev) => {
        const next = mutateUpsertPaper(prev, paper);
        const allThree = paper.pass1Skim && paper.pass2Understand && paper.pass3Reproduce;
        if (allThree && !next.unlockedEasterEggs.includes('three-pass-scholar')) {
          return {
            ...next,
            unlockedEasterEggs: [...next.unlockedEasterEggs, 'three-pass-scholar'],
          };
        }
        return next;
      });
      pushToast({ title: 'Paper teardown saved', detail: paper.title, variant: 'success' });
    },
    [pushToast, setState],
  );

  const deletePaper = useCallback(
    (paperId: string) => {
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        papers: prev.papers.filter((p) => p.id !== paperId),
      }));
    },
    [setState],
  );

  const saveWeeklyLog = useCallback(
    (entry: WeeklyLogEntry) => {
      setState((prev) => mutateSaveWeeklyLog(prev, entry));
      pushToast({ title: `Week ${entry.weekNumber} log saved`, variant: 'success' });
    },
    [pushToast, setState],
  );

  const saveMonthlyReview = useCallback(
    (entry: MonthlyReviewEntry) => {
      setState((prev) => mutateSaveMonthlyReview(prev, entry));
      pushToast({ title: `Monthly review saved (${entry.monthLabel})`, variant: 'success' });
    },
    [pushToast, setState],
  );

  const savePhaseLetter = useCallback(
    (letter: PhaseLetterEntry) => {
      setState((prev) => mutateSavePhaseLetter(prev, letter));
      pushToast({ title: `Phase ${letter.phaseId} completion letter saved`, variant: 'success' });
    },
    [pushToast, setState],
  );

  const updateScheduleSlot = useCallback(
    (dayIndex: number, patch: Partial<WeeklyScheduleSlot>) => {
      setState((prev) => mutateUpdateScheduleSlot(prev, dayIndex, patch));
    },
    [setState],
  );

  const resetWeeklyScheduleChecks = useCallback(() => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      weeklySchedule:
        prev.weeklySchedule.length === 7
          ? prev.weeklySchedule.map((s) => ({ ...s, completedThisWeek: false }))
          : createDefaultWeeklySchedule(),
    }));
  }, [setState]);

  // Track-native workbench mutators
  const addIncidentLog = useCallback(
    (entry: Omit<IncidentLogEntry, 'id'>) => {
      const id = `inc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        incidentLogs: [{ ...entry, id }, ...(prev.incidentLogs ?? [])],
      }));
      pushToast({
        title: `Logged ${entry.severity} Postmortem`,
        detail: 'System guard captured in Blameless Incident Log.',
        variant: 'info',
      });
    },
    [pushToast, setState],
  );

  const deleteIncidentLog = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        incidentLogs: (prev.incidentLogs ?? []).filter((item) => item.id !== id),
      }));
    },
    [setState],
  );

  const setContractStatus = useCallback(
    (contractId: string, status: 'pending' | 'agreed' | 'verified') => {
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        contractStatuses: {
          ...(prev.contractStatuses ?? {}),
          [contractId]: status,
        },
      }));
    },
    [setState],
  );

  const updateFrontierScore = useCallback(
    (frontierNumber: number, patch: Partial<FrontierScoreEntry>) => {
      setState((prev) => {
        const current = prev.frontierScores?.[frontierNumber] ?? {
          impact: 3,
          feasibility: 3,
          interest: 3,
          partners: 3,
          thesis: '',
          killCriteria: '',
        };
        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          frontierScores: {
            ...(prev.frontierScores ?? {}),
            [frontierNumber]: {
              ...current,
              ...patch,
            },
          },
        };
      });
    },
    [setState],
  );

  const toggleLabKitItem = useCallback(
    (itemId: string) => {
      setState((prev) => {
        const list = prev.labKitOwned ?? [];
        const exists = list.includes(itemId);
        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          labKitOwned: exists ? list.filter((i) => i !== itemId) : [...list, itemId],
        };
      });
    },
    [setState],
  );

  const signEthicsCharter = useCallback(() => {
    setState((prev) => ({
      ...prev,
      ethicsCharterSigned: true,
      updatedAt: new Date().toISOString(),
    }));
    pushToast({
      title: 'Section 0.8 Law & Ethics Charter signed',
      detail: 'Authorized-scope engineering commitment recorded.',
      variant: 'success',
    });
  }, [pushToast, setState]);

  const exportBackup = useCallback(() => {
    const nowIso = new Date().toISOString();
    const updatedState = { ...state, lastBackupAt: nowIso };
    setState(updatedState);
    const json = activeProfile
      ? exportProfileJson({ ...activeProfile, userState: updatedState })
      : exportUserStateJson(updatedState);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeSlug = (activeProfile?.name || 'cockpit').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.href = url;
    a.download = `${safeSlug}-${activeRoadmap.meta.id}-${toLocalDateIso()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pushToast({
      title: 'Backup exported',
      detail: 'Saved isolated operator JSON snapshot.',
      variant: 'success',
    });
  }, [pushToast, state, activeProfile, activeRoadmap.meta.id, setState]);

  const importBackup = useCallback(
    (jsonText: string): { ok: boolean; error?: string } => {
      const res = importProfileJson(jsonText, activeRoadmap.meta.id);
      if (!res.ok) return { ok: false, error: res.error };

      if (res.importedAsFullProfile && activeProfile) {
        // If imported profile targets a different roadmap, spawn a dedicated profile cleanly so tracks never mix!
        if (res.roadmapId !== activeProfile.roadmapId) {
          const created = createOperatorProfile(store, {
            name: res.profileName,
            roadmapId: res.roadmapId,
            sigilId: res.sigilId,
            theme: res.state.theme,
            accent: res.state.accent,
            startDate: res.state.startDate,
          });
          const nextStore = updateProfileUserState(created.store, created.profile.id, () => res.state);
          setStore(nextStore);
          setSelectedPhaseId(res.state.activePhaseId);
          setShowLaunchpad(false);
          pushToast({
            title: `Imported ${res.profileName}`,
            detail: `Opened in its matching ${getRoadmapDef(res.roadmapId).meta.shortTitle} workspace.`,
            variant: 'success',
          });
          return { ok: true };
        }
      }

      if (!activeProfile) {
        const created = createOperatorProfile(store, {
          name: res.profileName,
          roadmapId: res.roadmapId,
          sigilId: res.sigilId,
          theme: res.state.theme,
          accent: res.state.accent,
          startDate: res.state.startDate,
        });
        const nextStore = updateProfileUserState(created.store, created.profile.id, () => res.state);
        setStore(nextStore);
        setSelectedPhaseId(res.state.activePhaseId);
        setShowLaunchpad(false);
      } else {
        setState(res.state);
        setSelectedPhaseId(res.state.activePhaseId);
      }

      pushToast({
        title: 'Backup restored',
        detail: 'Progress, flashcards, proofs, and notes loaded cleanly.',
        variant: 'success',
      });
      return { ok: true };
    },
    [activeProfile, activeRoadmap.meta.id, pushToast, setState, store],
  );

  const resetAllProgress = useCallback(() => {
    const fresh = createInitialState(activeRoadmap.meta.startDate);
    fresh.theme = state.theme;
    fresh.accent = state.accent;
    setState(fresh);
    setSelectedPhaseId(0);
    setActiveView('dashboard');
    pushToast({
      title: 'Progress reset',
      detail: `Started clean on ${activeRoadmap.meta.shortTitle} from ${activeRoadmap.phases[0]?.code ?? 'Phase 0'}.`,
      variant: 'info',
    });
  }, [activeRoadmap, state.theme, state.accent, setState, pushToast]);

  const weekInfo = useMemo(
    () =>
      computeWeekInfo(
        state.startDate,
        activeRoadmap.meta.totalWeeks,
        new Date(),
        activeRoadmap.meta.freezeWeeks,
      ),
    [state.startDate, activeRoadmap.meta.totalWeeks, activeRoadmap.meta.freezeWeeks],
  );

  const schedule = useMemo(
    () =>
      computeScheduleStatus(
        weekInfo.currentWeek,
        activeRoadmap.phases,
        state.steps,
        activeRoadmap.meta.id === 'long-road-156' ? 10 : null,
      ),
    [weekInfo.currentWeek, activeRoadmap.phases, activeRoadmap.meta.id, state.steps],
  );

  const weeklyTarget = useMemo(
    () => computeEffectiveWeeklyTarget(state.examMode, state.catchUpMode),
    [state.examMode, state.catchUpMode],
  );

  const hoursThisWeek = useMemo(
    () => computeHoursThisWeek(state.timeLogs, weekInfo.weekStartIso, weekInfo.weekEndIso),
    [state.timeLogs, weekInfo.weekStartIso, weekInfo.weekEndIso],
  );

  const streak = useMemo(
    () =>
      computeCurrentStreak(
        state.timeLogs,
        state.steps,
        toLocalDateIso(),
        collectExtraActivityDates(state),
      ),
    [state],
  );

  const blankFileStreak = useMemo(
    () => computeConsecutiveBlankFilePasses(state.blankFileAttempts),
    [state.blankFileAttempts],
  );

  const levelInfo = useMemo(
    () => computeLevelInfo(activeRoadmap.phases, state, activeRoadmap.meta.id),
    [activeRoadmap.phases, activeRoadmap.meta.id, state],
  );

  const prevLevelTrackRef = useRef<{ profileId: string | null; level: number }>({
    profileId: activeProfile?.id ?? null,
    level: levelInfo.level,
  });

  useEffect(() => {
    const curId = activeProfile?.id ?? null;
    if (prevLevelTrackRef.current.profileId === curId && levelInfo.level > prevLevelTrackRef.current.level) {
      playCockpitSound('levelup', state.soundEnabled !== false);
      pushToast({
        title: `Level ${levelInfo.level} Reached — ${levelInfo.rankTitle}`,
        detail: `${levelInfo.xp} total XP earned on ${activeRoadmap.meta.shortTitle}.`,
        variant: 'success',
      });
    }
    prevLevelTrackRef.current = { profileId: curId, level: levelInfo.level };
  }, [activeProfile?.id, levelInfo.level, levelInfo.rankTitle, levelInfo.xp, activeRoadmap.meta.shortTitle, state.soundEnabled, pushToast]);

  const nextAction = useMemo(
    () => findNextActionStep(activeRoadmap.phases, state, activeRoadmap.meta.id),
    [activeRoadmap.phases, activeRoadmap.meta.id, state],
  );

  const earnedBadges = useMemo(
    () =>
      computeEarnedBadges(
        activeRoadmap.phases,
        state,
        weekInfo.weekStartIso,
        weekInfo.weekEndIso,
        toLocalDateIso(),
        activeRoadmap.meta.id,
      ),
    [activeRoadmap.phases, activeRoadmap.meta.id, state, weekInfo.weekStartIso, weekInfo.weekEndIso],
  );

  const backupNeeded = useMemo(() => shouldShowBackupReminder(state), [state]);

  const value: RoadmapContextValue = {
    store,
    profiles: store.profiles,
    activeProfile,
    activeRoadmap,
    state,
    showLaunchpad,
    setShowLaunchpad,
    bootDismissed,
    dismissBoot,
    setSkipBootAnimation,
    horizonOpen,
    setHorizonOpen,
    commandPaletteOpen,
    setCommandPaletteOpen,
    createAndOpenProfile,
    switchProfile,
    renameProfile,
    deleteProfile,
    activeView,
    studyTab,
    timerPresetRequest,
    quizLaunchRequest,
    selectedPhaseId,
    focusedStepId,
    storageError,
    toasts,
    weekInfo,
    schedule,
    weeklyTarget,
    hoursThisWeek,
    streak,
    blankFileStreak,
    levelInfo,
    earnedBadges,
    nextAction,
    backupNeeded,
    setActiveView,
    setStudyTab,
    launchStudyTimer,
    launchQuizArena,
    openPhase,
    setTheme,
    setAccent,
    setSoundEnabled,
    toggleLabCompleted,
    reanchorStartDate,
    setExamMode,
    setCatchUpMode,
    completeStepWithProof,
    reopenStep,
    updateStepNotes,
    logStepTime,
    updateProject,
    toggleCheckpointItem,
    enableManualOverride,
    addFlashcards,
    gradeFlashcard,
    deleteFlashcard,
    recordBlankFileAttempt,
    addDsaProblem,
    markDsaReSolved,
    deleteDsaProblem,
    upsertPaper,
    deletePaper,
    saveWeeklyLog,
    saveMonthlyReview,
    savePhaseLetter,
    updateScheduleSlot,
    resetWeeklyScheduleChecks,
    addIncidentLog,
    deleteIncidentLog,
    setContractStatus,
    updateFrontierScore,
    toggleLabKitItem,
    signEthicsCharter,
    exportBackup,
    importBackup,
    resetAllProgress,
    pushToast,
    dismissToast,
    unlockEasterEgg,
    logoClickCount,
    registerLogoClick,
    guideOpen,
    guideFlowId,
    openGuide,
    closeGuide,
    markTourCompleted,
    mentorStep,
    openMentor,
    closeMentor,
    recordMentorHintRequested,
    recordQuizQuestionOutcome,
    finishPhaseBossQuiz,
    completeDailyWarmup,
    recordBugDrillSolved,
    recordRecallDrillSolved,
    recordDsaSpeedSolved,
    createFlashcardFromQuestion,
  };

  return <RoadmapContext.Provider value={value}>{children}</RoadmapContext.Provider>;
};

export function useRoadmap(): RoadmapContextValue {
  const ctx = useContext(RoadmapContext);
  if (!ctx) throw new Error('useRoadmap must be used inside RoadmapProvider');
  return ctx;
}
