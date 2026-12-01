import type {
  PhaseRankInfo,
  RoadmapDefinition,
  RoadmapId,
  RoadmapMeta,
} from '../../types/roadmap';
import { PHASE_RANK_INFO, ROADMAP_FREEZE_WEEKS } from '../ranks';
import { ROADMAP_DATA } from '../roadmap';
import {
  MASTER_PHASES,
  MASTER_RANK_INFO,
  MASTER_ROADMAP_META,
} from './masterRoadmap';
import {
  PLATFORM_PHASES,
  PLATFORM_RANK_INFO,
  PLATFORM_ROADMAP_META,
} from './platformRoadmap';
import {
  NETSEC_PHASES,
  NETSEC_RANK_INFO,
  NETSEC_ROADMAP_META,
} from './netsecRoadmap';

export const LONG_ROAD_META: RoadmapMeta = {
  id: 'long-road-156',
  title: 'The Long Road (Original 11-Phase Track)',
  shortTitle: 'The Long Road',
  subtitle: '11-phase 156-week hybrid engineering curriculum with parallel Math P2 & Security P7 tracks',
  badgeLabel: 'Classic Track · P0–P10',
  owner: ROADMAP_DATA.meta.owner || 'Operator',
  startDate: ROADMAP_DATA.meta.startDate || '2026-11-16',
  totalWeeks: ROADMAP_DATA.meta.totalWeeks || 156,
  freezeWeeks: ROADMAP_FREEZE_WEEKS,
  phasePrefix: 'P',
  roleInMission: 'Compact Core AI, Systems, Security & SENTINEL Solo Track',
  capstoneName: 'Phase 9: Project SENTINEL + Phase 10 Impact',
  cadenceSummary: '15–17 hrs/week · Parallel Math (P2) & Security (P7) tracks · Exam Mode 5 hrs/wk',
  highlights: [
    '11 phases (0–10) over 156 weeks with parallel Math & Security tracks',
    'Classic Phase 0–9 progression into Phase 10 Impact & Lifelong Craft',
    'Full 130-item diagnostic quiz & drill suite tuned to every phase',
  ],
};

export const ROADMAP_REGISTRY: Record<RoadmapId, RoadmapDefinition> = {
  'master-v2': {
    meta: MASTER_ROADMAP_META,
    phases: MASTER_PHASES,
    rankInfo: MASTER_RANK_INFO,
    parallelPhaseIds: [],
  },
  'platform-v1': {
    meta: PLATFORM_ROADMAP_META,
    phases: PLATFORM_PHASES,
    rankInfo: PLATFORM_RANK_INFO,
    parallelPhaseIds: [],
  },
  'netsec-v2': {
    meta: NETSEC_ROADMAP_META,
    phases: NETSEC_PHASES,
    rankInfo: NETSEC_RANK_INFO,
    parallelPhaseIds: [],
  },
  'long-road-156': {
    meta: LONG_ROAD_META,
    phases: ROADMAP_DATA.phases.map((p) => ({
      ...p,
      code: `P${p.id}`,
      partLabel:
        p.id <= 2
          ? 'Foundations & Parallel Math'
          : p.id <= 6
          ? 'Systems, ML & Transformers'
          : 'Security, Frontier & SENTINEL',
    })),
    rankInfo: PHASE_RANK_INFO,
    parallelPhaseIds: [2, 7],
  },
};

export const ROADMAP_ORDER: RoadmapId[] = [
  'master-v2',
  'platform-v1',
  'netsec-v2',
  'long-road-156',
];

export function getRoadmapDef(roadmapId: RoadmapId): RoadmapDefinition {
  return ROADMAP_REGISTRY[roadmapId] ?? ROADMAP_REGISTRY['master-v2'];
}

export function getRoadmapRankInfo(
  roadmapId: RoadmapId,
  phaseId: number,
): PhaseRankInfo | undefined {
  const def = getRoadmapDef(roadmapId);
  return def.rankInfo[phaseId];
}

export function getPrereqPhaseIdsForRoadmap(
  roadmapId: RoadmapId,
  phaseId: number,
): number[] {
  if (phaseId <= 0) return [];
  if (roadmapId === 'long-road-156') {
    if (phaseId === 1) return [0];
    if (phaseId === 2) return [1];
    if (phaseId === 3) return [1];
    if (phaseId === 4) return [3];
    if (phaseId === 5) return [4];
    if (phaseId === 6) return [5];
    if (phaseId === 7) return [3];
    if (phaseId === 8) return [6];
    if (phaseId === 9) return [6, 7];
    if (phaseId === 10) return [9];
    return [phaseId - 1];
  }
  return [phaseId - 1];
}

export interface AllianceSynergyStage {
  horizonLabel: string;
  title: string;
  masterRole: string;
  platformRole: string;
  netsecRole: string;
  sharedDeliverable: string;
}

export const ALL_TRACKS_SYNERGY_STAGES: AllianceSynergyStage[] = [
  {
    horizonLabel: 'Weeks 1–22 · Epoch I',
    title: 'Shared Foundations & Lab Isolation',
    masterRole: 'P0–P2: Python zero-to-CLI, C memory, `libmini`',
    platformRole: 'D0–D2: Linux ops, NetLab `50kbit/s` torture tests & Org CI',
    netsecRole: 'N0–N2: Host-only VM lab, Ethics Charter, Scapy `NetKit`',
    sharedDeliverable: 'Unified Git workflow, reproducible Linux shell habits & baseline packets.',
  },
  {
    horizonLabel: 'Weeks 23–94 · Epoch II',
    title: 'Models, Infrastructure & Global Wire',
    masterRole: 'P3–P7: Math, Classical ML, DeepLab & `Model Zero`',
    platformRole: 'D3–D8: `healthd`, `minibox`, Cloud IaC, Nix QEMU CI & Cluster Lab',
    netsecRole: 'N3–N6: CCNA VLANs, BGP + RPKI `Mini-Internet` & `Home SOC`',
    sharedDeliverable: 'Reproducible training runners (`make eval`) + encrypted WireGuard control planes.',
  },
  {
    horizonLabel: 'Weeks 95–136 · Epoch III',
    title: 'Kernel, Supply Chain & Active Defense',
    masterRole: 'P8–P10: `MiniKernel` xv6 mods, `Fortress`, `Sentinel v1`',
    platformRole: 'D9–D11: `Watchtower` SRE, `Trustchain` SLSA/OPA & `ImageForge`',
    netsecRole: 'N7–N9: Purple-team pentest, `Fast Path` eBPF/XDP & `Mesh in a Box`',
    sharedDeliverable: 'Signed OS images, XDP telemetry & Sigma/Sentinel threat pipelines.',
  },
  {
    horizonLabel: 'Weeks 137–196 · Epoch IV',
    title: 'TinyInfer, Offline TrickleNet & AI-OS Capstone',
    masterRole: 'P11–P13: `TinyInfer` C++/Triton, `AI-OS v0` & Research Stack',
    platformRole: 'D12–D15: `TrickleNet` DTN, `ModelOps` sandbox & `Forge` delivery',
    netsecRole: 'N10–N12: `AFL++`/Tamarin/PQC, `Autopilot` & Field Frontier',
    sharedDeliverable: 'One attested, sandboxed, offline-capable AI-OS built & deployed safely.',
  },
];
