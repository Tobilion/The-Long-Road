import React from 'react';
import { ROADMAP_REGISTRY } from '../../data/roadmaps';
import { TRACK_VISUAL_ASSETS } from '../../data/trackAssets';
import type { RoadmapId } from '../../types/roadmap';

interface MonolithSelectorProps {
  selectedRoadmapId: RoadmapId;
  onSelectRoadmap: (id: RoadmapId) => void;
}

const PRIMARY_TRACKS: RoadmapId[] = ['master-v2', 'platform-v1', 'netsec-v2'];

export const MonolithSelector: React.FC<MonolithSelectorProps> = ({
  selectedRoadmapId,
  onSelectRoadmap,
}) => {
  const classicDef = ROADMAP_REGISTRY['long-road-156'];
  const classicAsset = TRACK_VISUAL_ASSETS['long-road-156'];
  const classicSelected = selectedRoadmapId === 'long-road-156';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-mono-num uppercase tracking-wider text-[var(--accent-primary)] font-semibold">
            Step 2 · Choose Track Workspace
          </p>
          <h2 className="mt-0.5 font-display text-lg font-bold text-[var(--text-primary)]">
            Select One Roadmap for This Profile
          </h2>
        </div>
        <span className="font-mono-num text-xs text-[var(--text-muted)]">
          4 Dedicated Tracks · Full Isolation
        </span>
      </div>

      {/* 3 Primary Kinetic Vertical Monoliths */}
      <div className="grid gap-4 md:grid-cols-3">
        {PRIMARY_TRACKS.map((id) => {
          const def = ROADMAP_REGISTRY[id];
          const asset = TRACK_VISUAL_ASSETS[id];
          const isSelected = selectedRoadmapId === id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectRoadmap(id)}
              aria-pressed={isSelected}
              className={`group relative flex flex-col justify-end overflow-hidden rounded-2xl border text-left transition-all duration-200 min-h-[340px] sm:min-h-[380px] ${
                isSelected
                  ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)] shadow-xl'
                  : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:-translate-y-0.5 shadow-sm'
              }`}
              style={{ background: asset.fallbackGradient }}
            >
              <img
                src={asset.coverImage}
                alt={`${def.meta.title} artwork`}
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />

              {/* Controlled dark scrim ensuring crisp legible white typography */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#050814]/95 via-[#050814]/70 to-[#050814]/25"
              />

              {/* Top selection indicator */}
              <div className="relative z-10 flex items-center justify-between px-4 pt-4">
                <span className="font-mono-num text-[11px] font-semibold tracking-wider text-white/90 uppercase">
                  {asset.badgeTag}
                </span>
                <span
                  className={`font-mono-num text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                    isSelected
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                      : 'bg-black/45 text-white/80 border border-white/20'
                  }`}
                >
                  {isSelected ? 'Selected' : `${def.phases.length} Phases`}
                </span>
              </div>

              <div className="relative z-10 mt-auto p-4 sm:p-5 space-y-2.5 text-white">
                <p className="font-mono-num text-xs text-cyan-200/90">
                  {def.meta.badgeLabel} · {def.meta.totalWeeks} Weeks
                </p>

                <h3 className="font-display text-lg font-bold leading-snug text-white">
                  {def.meta.title}
                </h3>

                <p className="text-xs leading-relaxed text-slate-200">
                  {def.meta.roleInMission}
                </p>

                <div className="border-t border-white/15 pt-2.5 text-[11px] text-slate-300 leading-relaxed">
                  Capstone: <span className="text-white font-medium">{def.meta.capstoneName}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 4th Track: Original 11-Phase Long Road Horizontal Card */}
      <button
        type="button"
        onClick={() => onSelectRoadmap('long-road-156')}
        aria-pressed={classicSelected}
        className={`group relative w-full overflow-hidden rounded-2xl border text-left transition-all ${
          classicSelected
            ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)] shadow-lg'
            : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
        }`}
        style={{ background: classicAsset.fallbackGradient }}
      >
        <img
          src={classicAsset.coverImage}
          alt="Original Long Road 11-phase track artwork"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-50 transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070B14]/95 via-[#070B14]/82 to-[#070B14]/65"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 text-white">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 font-mono-num text-xs text-emerald-200/90">
              <span>{classicAsset.badgeTag}</span>
              <span>·</span>
              <span>{classicDef.phases.length} Phases</span>
              <span>·</span>
              <span>Parallel Math P2 & Security P7</span>
            </div>
            <h3 className="font-display text-base sm:text-lg font-bold text-white">
              {classicDef.meta.title}
            </h3>
            <p className="text-xs text-slate-200">
              {classicDef.meta.subtitle}
            </p>
          </div>

          <span
            className={`shrink-0 font-mono-num text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg self-start sm:self-center ${
              classicSelected
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                : 'bg-black/45 text-white/90 border border-white/25'
            }`}
          >
            {classicSelected ? 'Selected' : 'Select Track'}
          </span>
        </div>
      </button>
    </div>
  );
};
