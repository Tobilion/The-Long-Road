export type ThemeId = 'cream' | 'matte-black' | 'deep-blue';

export type AccentId = 'default' | 'emerald' | 'amber' | 'crimson' | 'violet';

export type RoadmapId = 'master-v2' | 'platform-v1' | 'netsec-v2' | 'long-road-156';

export type OperatorSigilId = 'cipher' | 'anvil' | 'prism' | 'compass' | 'vector' | 'shield';

export type ProjectStatus = 'not-started' | 'building' | 'shipped';

export type StepNodeState = 'locked' | 'available' | 'in-progress' | 'complete';

export type PhaseNodeState = 'locked' | 'available' | 'in-progress' | 'complete';

export interface ResourceLink {
  title: string;
  url?: string;
  note?: string;
  category?: string;
}

export interface BigIdeaItem {
  title: string;
  body: string;
}

export interface RoadmapStep {
  id: string;
  title: string;
  resource: string;
  how: string;
  solve: string;
  done: string;
  learn?: string;
  doTask?: string;
  proofOfDone?: string;
}

export interface RoadmapProject {
  name: string;
  build: string;
  deliver: string;
}

export interface RoadmapPhase {
  id: number;
  code?: string; // e.g. 'P0', 'D0', 'N0'
  partLabel?: string; // e.g. 'Part 1: Foundations'
  title: string;
  weeks: string;
  calendar: string;
  effort: string;
  needs: string;
  goal: string;
  why: string;
  contributionAiOs?: string;
  bigIdeas?: BigIdeaItem[];
  practiceAlongside?: string;
  whatComesNext?: string;
  resources?: ResourceLink[];
  legal?: string;
  steps: RoadmapStep[];
  projects: RoadmapProject[];
  checkpoint: string[];
  pitfalls: string[];
}

export interface RoadmapMeta {
  id: RoadmapId;
  title: string;
  shortTitle: string;
  subtitle: string;
  badgeLabel: string;
  owner: string;
  startDate: string;
  totalWeeks: number;
  freezeWeeks: number;
  phasePrefix: string; // 'P' | 'D' | 'N' | 'P'
  roleInMission: string;
  capstoneName: string;
  cadenceSummary: string;
  highlights: string[];
}

export interface RoadmapData {
  meta: Omit<RoadmapMeta, 'id' | 'shortTitle' | 'subtitle' | 'badgeLabel' | 'freezeWeeks' | 'phasePrefix' | 'roleInMission' | 'capstoneName' | 'cadenceSummary' | 'highlights'> & Partial<RoadmapMeta>;
  phases: RoadmapPhase[];
}

export interface RoadmapDefinition {
  meta: RoadmapMeta;
  phases: RoadmapPhase[];
  rankInfo: Record<number, PhaseRankInfo>;
  parallelPhaseIds: number[];
}

export interface FrontierItem {
  number: number;
  title: string;
  realism: 'Solid' | 'Hard' | 'Moonshot';
  preparedByPhases: string;
  idea: string;
  whatPeopleSay: string;
  whatIsTrue: string;
}

export interface FrontierScoreEntry {
  impact: number;
  feasibility: number;
  interest: number;
  partners: number;
  thesis?: string;
  killCriteria?: string;
}

export interface InterfaceContract {
  id: string;
  teammateArea: string;
  youReceive: string;
  youReturn: string;
  testCommand: string;
}

export interface TeammateSyncRow {
  weeks: string;
  teammateStage: string;
  theyNeed: string;
  youProvide: string;
}

export interface IncidentLogEntry {
  id: string;
  date: string;
  severity: 'SEV-1' | 'SEV-2' | 'SEV-3';
  whatBroke: string;
  why: string;
  howFound: string;
  prevention: string;
}

export interface LabKitItem {
  id: string;
  name: string;
  neededFrom: string;
  purpose: string;
}

export interface StepProgress {
  completed: boolean;
  proof: string;
  evidenceUrl: string;
  completedAt: string | null;
  notes: string;
  hoursLogged: number;
}

export interface ProjectProgress {
  status: ProjectStatus;
  githubUrl: string;
  updatedAt: string | null;
  auditChecks?: boolean[];
}

export interface TimeLogEntry {
  id: string;
  stepId: string;
  phaseId: number;
  hours: number;
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: string;
}

export interface Flashcard {
  id: string;
  phaseId: number;
  stepId: string;
  front: string;
  back: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueDate: string; // YYYY-MM-DD
  lastReviewedAt: string | null;
  createdAt: string;
}

export interface FlashcardReviewLog {
  date: string; // YYYY-MM-DD
  cardId: string;
  quality: number;
}

export interface BlankFileAttempt {
  id: string;
  date: string; // YYYY-MM-DD
  weekNumber: number;
  phaseId: number;
  taskTitle: string;
  durationMinutes: number;
  passed: boolean;
  honorPledged: boolean;
  reflection: string;
  createdAt: string;
}

export type DsaDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface DsaProblem {
  id: string;
  title: string;
  pattern: string;
  difficulty: DsaDifficulty;
  link: string;
  solvedUnaided: boolean;
  solvedDate: string; // YYYY-MM-DD
  reSolveDueDate: string; // solvedDate + 7 days
  reSolvedUnaided: boolean;
  reSolvedAt: string | null;
  insight: string;
}

export interface PaperEntry {
  id: string;
  title: string;
  url: string;
  phaseId: number;
  pass1Skim: boolean;
  pass2Understand: boolean;
  pass3Reproduce: boolean;
  problemSummary: string;
  keyIdeaSummary: string;
  evidenceSummary: string;
  limitsSummary: string;
  testIdeaSummary: string;
  updatedAt: string;
}

export interface WeeklyLogEntry {
  id: string;
  weekNumber: number;
  date: string; // Sunday YYYY-MM-DD
  phaseStep: string;
  hoursPlanned: string;
  hoursActual: string;
  readStudied: string;
  solvedBuilt: string;
  blankFileResult: string;
  confusedAndFix: string;
  ankiStats: string;
  nextWeekPlan: string;
  updatedAt: string;
}

export interface MonthlyReviewEntry {
  id: string;
  monthLabel: string;
  checks: boolean[];
  notes: string;
  updatedAt: string;
}

export interface PhaseLetterEntry {
  phaseId: number;
  canDoNow: string;
  builtLinks: string;
  stillHard: string;
  nextPhaseChanges: string;
  signedName: string;
  signedDate: string;
}

export interface WeeklyScheduleSlot {
  dayIndex: number; // 0=Mon .. 6=Sun
  dayLabel: string;
  plannedHours: number;
  focusBlock: string;
  completedThisWeek: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

export interface QuizStats {
  phaseBestScores: Record<number, { score: number; total: number; passed: boolean; date: string }>;
  missedQuestionIds: string[];
  masteredQuestionIds: string[];
  solvedBugIds: string[];
  solvedRecallIds: string[];
  solvedDsaSpeedIds: string[];
  totalAnswered: number;
  totalCorrect: number;
  dailyWarmupsCompleted: number;
  quizDates: string[];
}

export interface QuizQuestion {
  id: string;
  phaseId: number;
  stepId: string;
  topic: string;
  difficulty: 'Core' | 'Applied' | 'Boss';
  question: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  distractorReasons: [string, string, string, string];
  verifyCheck: string;
  roadmapId?: RoadmapId;
}

export interface SpotBugDrill {
  id: string;
  phaseId: number;
  language: 'c' | 'python' | 'pytorch' | 'sql' | 'bash' | 'go';
  title: string;
  prompt: string;
  codeLines: string[];
  bugLine: number; // 1-indexed
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  fixedCode: string;
  explanation: string;
  distractorReasons: [string, string, string, string];
}

export interface RecallDrill {
  id: string;
  phaseId: number;
  category:
    | 'Terminal & Git'
    | 'C & Memory'
    | 'Tensor Shapes & ML'
    | 'Security & Networks'
    | 'Platform & Go';
  prompt: string;
  acceptedAnswers: string[];
  canonicalAnswer: string;
  syntaxHint: string;
  explanation: string;
  commonMistakes: string;
}

export interface DsaSpeedDrill {
  id: string;
  title: string;
  prompt: string;
  constraints: string;
  correctIndex: 0 | 1 | 2 | 3;
  options: [
    { pattern: string; complexity: string },
    { pattern: string; complexity: string },
    { pattern: string; complexity: string },
    { pattern: string; complexity: string },
  ];
  explanation: string;
  whyTrapsFail: string;
}

export interface UserState {
  version: number;
  theme: ThemeId;
  accent: AccentId;
  startDate: string;
  examMode: boolean;
  catchUpMode: boolean;
  activePhaseId: number;
  steps: Record<string, StepProgress>;
  projects: Record<string, ProjectProgress>;
  checkpoints: Record<string, boolean>;
  manualOverrides: Record<number, boolean>;
  timeLogs: TimeLogEntry[];
  flashcards: Flashcard[];
  flashcardReviews: FlashcardReviewLog[];
  blankFileAttempts: BlankFileAttempt[];
  dsaProblems: DsaProblem[];
  papers: PaperEntry[];
  weeklyLogs: WeeklyLogEntry[];
  monthlyReviews: MonthlyReviewEntry[];
  phaseLetters: Record<number, PhaseLetterEntry>;
  weeklySchedule: WeeklyScheduleSlot[];
  completedLabs: string[];
  unlockedEasterEggs: string[];
  tourCompleted: boolean;
  mentorHintsRequested: number;
  quizStats: QuizStats;
  incidentLogs: IncidentLogEntry[];
  contractStatuses: Record<string, 'pending' | 'agreed' | 'verified'>;
  frontierScores: Record<number, FrontierScoreEntry>;
  labKitOwned: string[];
  ethicsCharterSigned: boolean;
  soundEnabled?: boolean;
  lastBackupAt: string | null;
  lastActiveDate: string | null;
  updatedAt: string;
}

export interface OperatorProfile {
  id: string;
  name: string;
  sigilId: OperatorSigilId;
  roadmapId: RoadmapId;
  createdAt: string;
  lastOpenedAt: string;
  userState: UserState;
}

export interface MultiProfileStore {
  version: number;
  activeProfileId: string | null;
  profiles: OperatorProfile[];
  skipBootAnimation: boolean;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  criteria: string;
}

export interface PhaseRankInfo {
  phaseId: number;
  rank: string;
  track: 'main' | 'math' | 'security' | 'infra' | 'mesh';
  shortLabel: string;
}
