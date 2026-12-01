import type { AppView, StudyTab } from '../store/RoadmapContext';

export type GuideFlowId =
  | 'full-tour'
  | 'starting-late'
  | 'daily-lockin'
  | 'exam-week'
  | 'ship-project';

export interface GuideStop {
  title: string;
  locationLabel: string;
  view: AppView;
  studyTab?: StudyTab;
  whatItDoes: string;
  actionTip: string;
}

export interface GuideFlow {
  id: GuideFlowId;
  title: string;
  needLabel: string;
  summary: string;
  stops: GuideStop[];
}

export const GUIDE_FLOWS: GuideFlow[] = [
  {
    id: 'full-tour',
    title: 'Full Platform Tour (Cockpit & Navigation)',
    needLabel: 'First time exploring the updated site',
    summary:
      'Walk through Mission Control popups, profile switching/removal, Journey Map previews, Proof Gates, Study Engine quizzes, and Track Workbenches.',
    stops: [
      {
        title: '1. Mission Control & Interactive KPI Popups',
        locationLabel: 'Mission Control',
        view: 'dashboard',
        whatItDoes:
          'Your daily launchpad. Every metric tile (Level & XP, Active Streak, Schedule Pace, Earned Progress, plus Badges) is clickable—opening instant breakdowns, 14-day streak history, and live Exam/Catch-Up toggles without leaving the screen.',
        actionTip:
          'Click any KPI card to inspect progress or click "AI-OS Horizon" to view how Master, Platform, and NetSec converge.',
      },
      {
        title: '2. Quick Profile Switcher & Account Cleanup',
        locationLabel: 'Top Navigation Bar -> Profile Pill',
        view: 'profile',
        whatItDoes:
          'Each profile runs its own isolated roadmap (Master v2.0, Platform v1.0, NetSec v2.0, or Classic Long Road). Click your name in the top bar anytime to switch tracks in 1 click, remove extra accounts, or open the Launchpad.',
        actionTip:
          'Use Cmd+K anywhere for instant search, or manage backups, themes, accents, and sound cues inside Profile.',
      },
      {
        title: '3. Journey Map & Quick Phase Brief Popup',
        locationLabel: 'Journey Map',
        view: 'map',
        whatItDoes:
          'A pannable Skill Tree spanning all phases of your active track. Clicking any node opens a Quick Brief Popup showing step readiness, deliverables, Boss Quiz score, or lock diagnostics—before opening the full phase.',
        actionTip:
          'Click any node on the map to preview steps, trigger a Rule 6 override if locked, or jump straight into its Boss Quiz.',
      },
      {
        title: '4. Phase Detail, Step Proofs & [ / ] Shortcuts',
        locationLabel: 'Phase Detail',
        view: 'phase',
        whatItDoes:
          'Holds step resources, exercises, Markdown notes, time logger, Hint-Only Socratic Mentor, and the mandatory one-sentence proof box. Step cleanly across adjacent phases using the header buttons or [ and ] keys.',
        actionTip:
          'Type what you already tried before asking the Hint-Only Mentor, and submit concrete proofs to earn +120 XP.',
      },
      {
        title: '5. Study Engine, Weak-Spot Retests & Quiz Arena',
        locationLabel: 'Study Engine -> Quiz & Drills',
        view: 'study',
        studyTab: 'quizzes',
        whatItDoes:
          'Houses 7 deep execution tools: 50/10 Pomodoro with ambient WebAudio, SM-2 Flashcards, Blank-File Lab, 150-problem DSA tracker, Paper Log, Templates, and the Track-Tailored Quiz & Drills Arena.',
        actionTip:
          'Missed quiz answers auto-create flashcards. Use Weak-Spot Radar on Mission Control for an instant 3-question micro-retest.',
      },
      {
        title: '6. Track Workbenches & 11 Concept Labs',
        locationLabel: 'Labs & Workbench',
        view: 'labs',
        whatItDoes:
          'Pairs 11 safe interactive visualizations (Big-O, memory/pointers, transformers, crypto, SQLi, FGSM) with track-native workbenches: Platform Interface Contracts & Incident Log, NetSec 20 Frontiers & Charter, or Master Artifact Shelf.',
        actionTip:
          'Toggle between Track Workbench and Concept Labs at the top of the Labs view whenever logging incidents or scoring frontiers.',
      },
    ],
  },
  {
    id: 'starting-late',
    title: 'Flow: Haven’t Started Yet / Catching Up',
    needLabel: 'Slacking behind or starting fresh today',
    summary: 'Drop fake guilt from missed calendar weeks, re-anchor Day 1 cleanly, and lock in a tiny 2-minute win.',
    stops: [
      {
        title: '1. Clean Day-1 Reset or Catch-Up Sprint',
        locationLabel: 'Mission Control (Recovery & Pace Popup)',
        view: 'dashboard',
        whatItDoes:
          'When behind or unstarted, Mission Control surfaces a 1-click "Make Today My Day 1" reset plus a Catch-Up Sprint toggle (18h/wk) inside the Schedule Pace popup.',
        actionTip: 'Click "Make Today My Day 1" or click Schedule Pace to tune your weekly hours target immediately.',
      },
      {
        title: '2. Two-Minute Friction Breaker',
        locationLabel: 'Phase Detail -> First Open Step',
        view: 'phase',
        whatItDoes:
          'Opens your next actionable step immediately so you only have to read the first line or run one terminal command.',
        actionTip: 'Log even 0.25h today to light up your 14-day streak monitor—momentum beats perfect weeks.',
      },
      {
        title: '3. Manage Calibration & Clean Up Profiles',
        locationLabel: 'Profile -> Calibration',
        view: 'profile',
        whatItDoes:
          'Fine-tune Day 1 manually, adjust audio feedback/themes, or delete unused test profiles to keep your cockpit focused.',
        actionTip: 'Respect the 12-week Roadmap Freeze: execute one step instead of hunting new PDFs.',
      },
    ],
  },
  {
    id: 'daily-lockin',
    title: 'Flow: Daily 2-Hour Lock-In Session',
    needLabel: 'Normal study day (Mon–Fri rhythm)',
    summary: 'Follow the 2-hour daily cycle: Warm-Up -> Focus Timer -> Step Exercises -> Proof.',
    stops: [
      {
        title: '1. Protect Your Streak (Rule 4)',
        locationLabel: 'Study Engine -> Quiz & Drills',
        view: 'study',
        studyTab: 'quizzes',
        whatItDoes:
          'Start with a 5-Min Daily Warm-Up or a 3-question Weak-Spot micro-retest to lock your daily habit in under 5 minutes.',
        actionTip: 'Wrong answers automatically build SM-2 flashcards with full distractor explanations.',
      },
      {
        title: '2. Launch 50/10 Focus Timer',
        locationLabel: 'Study Engine -> Focus Timer',
        view: 'study',
        studyTab: 'timer',
        whatItDoes:
          'Generates calming offline brown/pink/rain noise via WebAudio and logs 0.83h directly to your selected step upon completion.',
        actionTip: 'Pair ambient audio with full-screen focus whenever distractions hit.',
      },
      {
        title: '3. Write Notes & Submit Earned Proof',
        locationLabel: 'Phase Detail',
        view: 'phase',
        whatItDoes:
          'Markdown scratchpad holds commands and mental models; proving completion requires a concrete one-sentence summary.',
        actionTip: 'Only mark a step complete once you can explain it aloud from memory.',
      },
    ],
  },
  {
    id: 'exam-week',
    title: 'Flow: Heavy / Exam Week Maintenance Mode',
    needLabel: 'University exams or tight schedule this week',
    summary: 'Protect your real-world grades and coding streak simultaneously without burnout.',
    stops: [
      {
        title: '1. Flip Exam Maintenance Mode On',
        locationLabel: 'Mission Control -> Pace Popup / Header',
        view: 'dashboard',
        whatItDoes:
          'Drops the weekly target cleanly from 15–17h down to 5h/week (flashcards + short reviews) without penalizing pace.',
        actionTip: 'Toggle "Exam Mode" before busy academic weeks begin.',
      },
      {
        title: '2. Minimum Viable Streak',
        locationLabel: 'Study Engine -> DSA Tracker',
        view: 'study',
        studyTab: 'dsa',
        whatItDoes:
          '15 minutes of flashcards or one 7-day scheduled DSA re-solve keeps your 14-day Streak Monitor alive.',
        actionTip: 'Check the Active Streak popup on Mission Control before bed to confirm today shows "Protected".',
      },
    ],
  },
  {
    id: 'ship-project',
    title: 'Flow: Build & Ship Without Vibecoding',
    needLabel: 'Building a phase project or debugging',
    summary: 'Prove you own every line before marking any project Shipped.',
    stops: [
      {
        title: '1. Build Intuition in Track Workbench & Concept Labs',
        locationLabel: 'Labs',
        view: 'labs',
        whatItDoes:
          'Explore stack/heap frames, attention matrices, packet hops, or track-specific contracts and incident logs.',
        actionTip: 'Step through a visualizer before writing core algorithms from scratch.',
      },
      {
        title: '2. Weekly Honor-Pledged Blank-File Test',
        locationLabel: 'Study Engine -> Blank-File Lab',
        view: 'study',
        studyTab: 'blank-file',
        whatItDoes:
          'Timed 30–60 min challenge with no AI and no notes to earn the 4-consecutive-pass streak.',
        actionTip: 'Sunday review: prove from a blank file what you studied that week.',
      },
      {
        title: '3. Pass Explain-or-Delete Self-Audit',
        locationLabel: 'Phase Detail -> Projects',
        view: 'phase',
        whatItDoes:
          'Requires checking all 4 Explain-or-Delete statements and linking your repository before marking a project Shipped.',
        actionTip: 'If you cannot explain a function from memory, delete it and rewrite it cleanly.',
      },
    ],
  },
];
