export interface EasterEggDefinition {
  id: string;
  title: string;
  clue: string;
  rewardText: string;
}

export const EASTER_EGGS: EasterEggDefinition[] = [
  {
    id: 'logo-7-gcc',
    title: 'Tap-Happy Compiler',
    clue: 'Tap the THE LONG ROAD wordmark repeatedly.',
    rewardText: 'Compiled curiosity! 7 taps on the header emblem.',
  },
  {
    id: 'step-01-gcc',
    title: 'Hello, gcc',
    clue: 'Prove Step 0.1 with your environment setup.',
    rewardText: 'Step 0.1 verified — your C/Python toolchain is live.',
  },
  {
    id: 'byte-jarvis',
    title: 'Workshop Assistant Online',
    clue: 'Chat with Byte field unit multiple times in one sitting.',
    rewardText: 'Byte calibrated: "Sometimes you gotta run before you can walk."',
  },
  {
    id: 'konami-sentinel',
    title: 'Classic Konami Sequence',
    clue: 'An old-school gamer key sequence works anywhere outside inputs.',
    rewardText: 'Up, Up, Down, Down... SENTINEL override aesthetics unlocked in spirit.',
  },
  {
    id: 'chameleon-triad',
    title: 'Tri-Surface Chameleon',
    clue: 'Experience Cream Mode, Matte Black, and Deep Blue.',
    rewardText: 'Every lighting condition from Lagos afternoon sun to 2 AM midnight covered.',
  },
  {
    id: 'lab-rat-5',
    title: 'First-Principles Explorer',
    clue: 'Mark 5 different Interactive Concept Labs as explored.',
    rewardText: 'Intuition before syntax — 5 simulations explored.',
  },
  {
    id: 'lab-rat-11',
    title: 'Full Simulator Clear',
    clue: 'Mark all 11 Interactive Concept Labs as explored.',
    rewardText: 'All 11 CS, ML, and Security labs cleared without black-box guessing.',
  },
  {
    id: 'ctf-flag-hunter',
    title: 'Sanitized & Exploited',
    clue: 'Capture an exploit flag in the Security Sandbox.',
    rewardText: 'You saw firsthand why parameterized queries & escaping stop injections.',
  },
  {
    id: 'blank-slate-ninja',
    title: 'No-Docs Survivor',
    clue: 'Pass at least one honor-pledged Blank-File Test.',
    rewardText: 'Zero AI, zero tabs, pure memory recall.',
  },
  {
    id: 'three-pass-scholar',
    title: 'Paper Dissector',
    clue: 'Complete all 3 reading passes on a research paper.',
    rewardText: 'Pass 1, Pass 2, Pass 3 complete — research fluency unlocked.',
  },
  {
    id: 'hint-seeker',
    title: 'Socratic Discipline',
    clue: 'Ask the Hint-Only Mentor after writing your own attempt.',
    rewardText: 'Nudges over answer dumps — true engineering growth.',
  },
  {
    id: 'tour-navigator',
    title: 'System Cartographer',
    clue: 'Complete any Interactive Guided Tour flow.',
    rewardText: 'You mapped the entire cockpit and daily execution loop.',
  },
];
