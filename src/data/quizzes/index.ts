import { PHASE_0_1_QUESTIONS } from './phase01Questions';
import { PHASE_2_3_QUESTIONS } from './phase23Questions';
import { PHASE_456_QUESTIONS } from './phase456Questions';
import { PHASE_78910_QUESTIONS } from './phase78910Questions';
import { DSA_SPEED_DRILLS, RECALL_DRILLS } from './recallAndDsaDrills';
import { SPOT_BUG_DRILLS } from './spotBugDrills';
import {
  MASTER_EXTRA_QUESTIONS,
  NETSEC_QUESTIONS,
  PLATFORM_QUESTIONS,
  TRACK_RECALL_DRILLS,
  TRACK_SPOT_BUG_DRILLS,
} from './trackQuizzes';
import type {
  DsaSpeedDrill,
  QuizQuestion,
  RecallDrill,
  RoadmapId,
  SpotBugDrill,
} from '../../types/roadmap';

export const CLASSIC_PHASE_QUESTIONS: QuizQuestion[] = [
  ...PHASE_0_1_QUESTIONS,
  ...PHASE_2_3_QUESTIONS,
  ...PHASE_456_QUESTIONS,
  ...PHASE_78910_QUESTIONS,
];

export const ALL_PHASE_QUESTIONS: QuizQuestion[] = [
  ...CLASSIC_PHASE_QUESTIONS,
  ...MASTER_EXTRA_QUESTIONS,
  ...PLATFORM_QUESTIONS,
  ...NETSEC_QUESTIONS,
];

export const ALL_SPOT_BUG_DRILLS: SpotBugDrill[] = [
  ...SPOT_BUG_DRILLS,
  ...TRACK_SPOT_BUG_DRILLS,
];

export const ALL_RECALL_DRILLS: RecallDrill[] = [
  ...RECALL_DRILLS,
  ...TRACK_RECALL_DRILLS,
];

export const ALL_DSA_SPEED_DRILLS: DsaSpeedDrill[] = DSA_SPEED_DRILLS;

export interface TrackQuizBundle {
  mcqQuestions: QuizQuestion[];
  spotBugDrills: SpotBugDrill[];
  recallDrills: RecallDrill[];
  dsaSpeedDrills: DsaSpeedDrill[];
}

function remapClassicToMaster(q: QuizQuestion): QuizQuestion {
  // Align classic phases (0..9) onto Master v2 phases cleanly
  const phaseMap: Record<number, number> = {
    0: 0,
    1: 2, // C & Programming systems -> P2/P4
    2: 3, // Math -> P3
    3: 8, // Systems/OS -> P8
    4: 5, // Classical ML -> P5
    5: 6, // Deep Learning -> P6
    6: 7, // Transformers -> P7
    7: 9, // Security -> P9
    8: 11, // Frontier/Inference -> P11
    9: 10, // SENTINEL -> P10
    10: 13,
  };
  return {
    ...q,
    phaseId: phaseMap[q.phaseId] ?? q.phaseId,
  };
}

export function getTrackQuizBundle(roadmapId: RoadmapId = 'long-road-156'): TrackQuizBundle {
  if (roadmapId === 'long-road-156') {
    return {
      mcqQuestions: CLASSIC_PHASE_QUESTIONS,
      spotBugDrills: SPOT_BUG_DRILLS,
      recallDrills: RECALL_DRILLS,
      dsaSpeedDrills: DSA_SPEED_DRILLS,
    };
  }

  if (roadmapId === 'master-v2') {
    const mergedMcqs = [
      ...MASTER_EXTRA_QUESTIONS,
      ...CLASSIC_PHASE_QUESTIONS.map(remapClassicToMaster),
    ];
    return {
      mcqQuestions: mergedMcqs,
      spotBugDrills: ALL_SPOT_BUG_DRILLS,
      recallDrills: ALL_RECALL_DRILLS,
      dsaSpeedDrills: DSA_SPEED_DRILLS,
    };
  }

  if (roadmapId === 'platform-v1') {
    return {
      mcqQuestions: [
        ...PLATFORM_QUESTIONS,
        ...PHASE_0_1_QUESTIONS.filter((q) => q.phaseId === 0),
        ...PHASE_78910_QUESTIONS.filter((q) => q.phaseId === 7 || q.phaseId === 9),
      ],
      spotBugDrills: [
        ...TRACK_SPOT_BUG_DRILLS,
        ...SPOT_BUG_DRILLS.filter((d) => d.language === 'bash' || d.language === 'python'),
      ],
      recallDrills: [
        ...TRACK_RECALL_DRILLS,
        ...RECALL_DRILLS.filter(
          (r) => r.category === 'Terminal & Git' || r.category === 'Security & Networks',
        ),
      ],
      dsaSpeedDrills: DSA_SPEED_DRILLS,
    };
  }

  // netsec-v2
  return {
    mcqQuestions: [
      ...NETSEC_QUESTIONS,
      ...PHASE_0_1_QUESTIONS.filter((q) => q.phaseId === 0),
      ...PHASE_78910_QUESTIONS.filter((q) => q.phaseId === 7 || q.phaseId === 9),
    ],
    spotBugDrills: [
      ...TRACK_SPOT_BUG_DRILLS,
      ...SPOT_BUG_DRILLS.filter((d) => d.language === 'c' || d.language === 'bash' || d.language === 'python'),
    ],
    recallDrills: [
      ...TRACK_RECALL_DRILLS,
      ...RECALL_DRILLS.filter(
        (r) =>
          r.category === 'Security & Networks' ||
          r.category === 'Terminal & Git' ||
          r.category === 'C & Memory',
      ),
    ],
    dsaSpeedDrills: DSA_SPEED_DRILLS,
  };
}

export function getQuestionsForPhase(
  phaseId: number,
  roadmapId: RoadmapId = 'long-road-156',
): QuizQuestion[] {
  const bundle = getTrackQuizBundle(roadmapId);
  return bundle.mcqQuestions.filter((q) => q.phaseId === phaseId);
}

export const QUIZ_BANK_TOTALS = {
  mcqCount: ALL_PHASE_QUESTIONS.length,
  bugCount: ALL_SPOT_BUG_DRILLS.length,
  recallCount: ALL_RECALL_DRILLS.length,
  dsaSpeedCount: ALL_DSA_SPEED_DRILLS.length,
  grandTotal:
    ALL_PHASE_QUESTIONS.length +
    ALL_SPOT_BUG_DRILLS.length +
    ALL_RECALL_DRILLS.length +
    ALL_DSA_SPEED_DRILLS.length,
};
