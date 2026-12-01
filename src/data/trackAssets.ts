import type { RoadmapId } from '../types/roadmap';
import masterCover from '../assets/images/track_master_ai_1795688510469.jpg';
import platformCover from '../assets/images/track_platform_ops_1795688510714.jpg';
import netsecCover from '../assets/images/track_netsec_shield_1795688511301.jpg';
import longRoadCover from '../assets/images/track_longroad_classic_1795688512678.jpg';
import horizonBanner from '../assets/images/portal_aios_horizon_1795688512606.jpg';

export interface TrackVisualAsset {
  coverImage: string;
  fallbackGradient: string;
  badgeTag: string;
}

export const TRACK_VISUAL_ASSETS: Record<RoadmapId, TrackVisualAsset> = {
  'master-v2': {
    coverImage: masterCover,
    fallbackGradient: 'linear-gradient(155deg, #09192F 0%, #0D3B4C 55%, #121728 100%)',
    badgeTag: 'AI & SYSTEMS · 193W',
  },
  'platform-v1': {
    coverImage: platformCover,
    fallbackGradient: 'linear-gradient(155deg, #10192D 0%, #3E2A14 55%, #0F1422 100%)',
    badgeTag: 'CLOUD & DELIVERY · 196W',
  },
  'netsec-v2': {
    coverImage: netsecCover,
    fallbackGradient: 'linear-gradient(155deg, #1B0E18 0%, #3F1622 55%, #0D111C 100%)',
    badgeTag: 'NETSEC & MESH · 166W',
  },
  'long-road-156': {
    coverImage: longRoadCover,
    fallbackGradient: 'linear-gradient(155deg, #1C1A15 0%, #103A33 55%, #121418 100%)',
    badgeTag: 'CLASSIC TRACK · 156W',
  },
};

export const AI_OS_HORIZON_IMAGE = horizonBanner;
