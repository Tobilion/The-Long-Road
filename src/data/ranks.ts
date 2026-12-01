import type {
  AccentId,
  BadgeDefinition,
  PhaseRankInfo,
  ThemeId,
  WeeklyScheduleSlot,
} from '../types/roadmap';

export const PHASE_RANK_INFO: Record<number, PhaseRankInfo> = {
  0: { phaseId: 0, rank: 'Machine Builder', track: 'main', shortLabel: 'Learning Machine' },
  1: { phaseId: 1, rank: 'Systems Craftsperson', track: 'main', shortLabel: 'Programming Mastery' },
  2: { phaseId: 2, rank: 'Mathematical Foundations', track: 'math', shortLabel: 'Math for AI' },
  3: { phaseId: 3, rank: 'Machine Architect', track: 'main', shortLabel: 'Computer Systems' },
  4: { phaseId: 4, rank: 'Model Engineer', track: 'main', shortLabel: 'Classical ML' },
  5: { phaseId: 5, rank: 'Autograd Smith', track: 'main', shortLabel: 'Deep Learning' },
  6: { phaseId: 6, rank: 'Transformer Builder', track: 'main', shortLabel: 'Transformers & LLMs' },
  7: { phaseId: 7, rank: 'Cyber Defender', track: 'security', shortLabel: 'Cybersecurity' },
  8: { phaseId: 8, rank: 'Frontier Researcher', track: 'main', shortLabel: 'The Frontier' },
  9: { phaseId: 9, rank: 'Sentinel Architect', track: 'main', shortLabel: 'Project SENTINEL' },
  10: { phaseId: 10, rank: 'Lifelong Steward', track: 'main', shortLabel: 'Impact & Career' },
};

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'hello-gcc',
    name: 'Hello, gcc',
    description: 'Completed Step 0.1 and verified your C, Python, and Git toolchain.',
    criteria: 'Complete Step 0.1 with a written proof',
  },
  {
    id: 'first-proof',
    name: 'Proof Over Vibes',
    description: 'Submitted your first earned one-sentence proof.',
    criteria: 'Complete any roadmap step with proof',
  },
  {
    id: 'system-builder',
    name: 'Learning Machine',
    description: 'Passed Phase 0 and built the system that carries four years of work.',
    criteria: 'Complete all steps and checkpoints in Phase 0',
  },
  {
    id: 'rule-keeper',
    name: 'Rule 6 Keeper',
    description: 'Passed a phase checkpoint honestly without using a manual override.',
    criteria: 'Unlock a phase naturally via checkpoint completion',
  },
  {
    id: 'deep-focus',
    name: 'Five Hours Deep',
    description: 'Logged at least 5 hours of focused study time.',
    criteria: 'Log 5.0+ cumulative study hours',
  },
  {
    id: 'weekly-target',
    name: 'Weekly Target Hit',
    description: 'Logged 15 or more focused hours inside a single calendar week.',
    criteria: 'Reach 15+ hours in any Mon-Sun week',
  },
  {
    id: 'first-ship',
    name: 'Public Proof',
    description: 'Shipped a roadmap project after passing the Explain-or-Delete audit.',
    criteria: 'Set any project to Shipped with audit & GitHub URL',
  },
  {
    id: 'streak-3',
    name: 'Three-Day Lock-In',
    description: 'Maintained a 3-day consecutive study or proof streak.',
    criteria: 'Reach a 3-day active streak',
  },
  {
    id: 'streak-7',
    name: 'Seven-Day Streak',
    description: 'Showed up every single day for a full week.',
    criteria: 'Reach a 7-day active streak',
  },
  {
    id: 'math-parallel',
    name: 'Parallel Track: Math',
    description: 'Started the Phase 2 mathematics track alongside main systems work.',
    criteria: 'Complete at least 1 step in Phase 2',
  },
  {
    id: 'sec-parallel',
    name: 'Parallel Track: Security',
    description: 'Started the Phase 7 cybersecurity engineering track.',
    criteria: 'Complete at least 1 step in Phase 7',
  },
  {
    id: 'road-10',
    name: 'Ten Steps Earned',
    description: 'Completed 10 steps across the roadmap with written proofs.',
    criteria: 'Complete 10 roadmap steps',
  },
  {
    id: 'blank-file-streak',
    name: 'Blank-File Unbroken',
    description: 'Passed 4 weekly blank-file tests in a row with no AI and no notes.',
    criteria: 'Reach 4 consecutive Blank-File Test passes',
  },
  {
    id: 'dsa-pattern-builder',
    name: 'Pattern Recognizer',
    description: 'Logged 25+ DSA problems with 7-day re-solve tracking.',
    criteria: 'Log 25 DSA problems in the Study Engine',
  },
  {
    id: 'paper-reader',
    name: 'Three-Pass Reader',
    description: 'Completed a full 3-pass paper teardown with a half-page summary.',
    criteria: 'Finish all 3 passes on at least 1 paper',
  },
  {
    id: 'quiz-challenger',
    name: 'Boss Exam Cleared',
    description: 'Passed a Phase Boss diagnostic quiz with 75%+ accuracy without guessing.',
    criteria: 'Pass any Phase Boss Quiz in Study Engine -> Quiz & Drills',
  },
  {
    id: 'recall-sharpshooter',
    name: 'Zero-Fluff Recall',
    description: 'Completed 25+ diagnostic quiz questions and Spot-the-Bug / Recall drills.',
    criteria: 'Answer 25+ quiz questions or drills accurately',
  },
];

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  description: string;
  isDark: boolean;
  swatchPrimary: string;
  swatchBg: string;
}

export const THEMES: ThemeDefinition[] = [
  {
    id: 'cream',
    name: 'Cream Mode',
    description: 'Warm archival paper tone with espresso ink and forest teal.',
    isDark: false,
    swatchPrimary: '#0F6B5B',
    swatchBg: '#F7F3EA',
  },
  {
    id: 'matte-black',
    name: 'Matte Black',
    description: 'Low-glare obsidian matte dark surface with crisp mint highlights.',
    isDark: true,
    swatchPrimary: '#2DD4BF',
    swatchBg: '#0D0D0F',
  },
  {
    id: 'deep-blue',
    name: 'Deep Blue',
    description: 'Midnight navy command center with bright cyan-teal accents.',
    isDark: true,
    swatchPrimary: '#22D3EE',
    swatchBg: '#060E1F',
  },
];

export interface AccentDefinition {
  id: AccentId;
  name: string;
  swatchLight: string;
  swatchDark: string;
}

export const ACCENT_OPTIONS: AccentDefinition[] = [
  { id: 'default', name: 'Mode Default', swatchLight: '#0F6B5B', swatchDark: '#22D3EE' },
  { id: 'emerald', name: 'Emerald', swatchLight: '#047857', swatchDark: '#34D399' },
  { id: 'amber', name: 'Amber Gold', swatchLight: '#B45309', swatchDark: '#FBBF24' },
  { id: 'crimson', name: 'Crimson', swatchLight: '#B91C1C', swatchDark: '#F87171' },
  { id: 'violet', name: 'Cobalt Violet', swatchLight: '#4F46E5', swatchDark: '#818CF8' },
];

export const WEEKLY_TARGET_MIN_HOURS = 15;
export const WEEKLY_TARGET_MAX_HOURS = 17;
export const EXAM_MODE_TARGET_HOURS = 5;
export const CATCHUP_TARGET_HOURS = 18;
export const ROADMAP_FREEZE_WEEKS = 12;

export const DSA_TARGET_COUNT = 150;

export const NEETCODE_PATTERNS: string[] = [
  'Arrays & Hashing',
  'Two Pointers',
  'Stack',
  'Binary Search',
  'Sliding Window',
  'Linked List',
  'Trees',
  'Heap / Priority Queue',
  'Backtracking',
  'Graphs',
  '1-D Dynamic Programming',
];

export const EXPLAIN_OR_DELETE_CHECKLIST: string[] = [
  'I wrote the core algorithm and state transitions myself without AI generating them.',
  'I can trace and explain every function line-by-line from memory without opening docs.',
  'I audited AI-assisted boilerplate and deleted or rewrote any line I could not explain.',
  'Tests/linters pass locally and the GitHub repository reflects honest, reproducible work.',
];

export const PART_D_MONTHLY_QUESTIONS: string[] = [
  'Am I on schedule for this phase? If not, what is the cause and what will I cut or shift?',
  'Which three things did I understand best this month? Which three do I understand worst?',
  'Am I following the AI policy (A.6)? Is there code in my repo I cannot explain?',
  'Is my sleep, health and academic work protected?',
  'What is the single most important thing to do next month?',
];

export function createDefaultWeeklySchedule(): WeeklyScheduleSlot[] {
  return [
    { dayIndex: 0, dayLabel: 'Monday', plannedHours: 2, focusBlock: 'Hour 1 read/study step · Hour 2 exercises (50/10)', completedThisWeek: false },
    { dayIndex: 1, dayLabel: 'Tuesday', plannedHours: 2, focusBlock: 'Hour 1 read/study step · Hour 2 exercises (50/10)', completedThisWeek: false },
    { dayIndex: 2, dayLabel: 'Wednesday', plannedHours: 2, focusBlock: 'Hour 1 read/study step · Hour 2 exercises (50/10)', completedThisWeek: false },
    { dayIndex: 3, dayLabel: 'Thursday', plannedHours: 2, focusBlock: 'Hour 1 read/study step · Hour 2 exercises (50/10)', completedThisWeek: false },
    { dayIndex: 4, dayLabel: 'Friday', plannedHours: 1.5, focusBlock: 'Review: flashcards + re-solve 2 old problems from blank file', completedThisWeek: false },
    { dayIndex: 5, dayLabel: 'Saturday', plannedHours: 4.5, focusBlock: 'Project block: build current phase project', completedThisWeek: false },
    { dayIndex: 6, dayLabel: 'Sunday', plannedHours: 1, focusBlock: 'Weekly review, GitHub commit, Blank-File Test & rest', completedThisWeek: false },
  ];
}
