import React, { useEffect, useMemo } from 'react';
import { X } from 'lucide-react';
import { ALL_TRACKS_SYNERGY_STAGES, ROADMAP_REGISTRY } from '../../data/roadmaps';
import { PLATFORM_TEAMMATE_SYNC } from '../../data/roadmaps/platformRoadmap';
import { AI_OS_HORIZON_IMAGE } from '../../data/trackAssets';
import { computeHorizonTrackSummaries } from '../../lib/telemetry';
import { useRoadmap } from '../../store/RoadmapContext';

export const AllianceHorizonDrawer: React.FC = () => {
  const {
    horizonOpen,
    setHorizonOpen,
    profiles,
    activeProfile,
    activeRoadmap,
  } = useRoadmap();

  const trackSummaries = useMemo(() => computeHorizonTrackSummaries(profiles), [profiles]);

  useEffect(() => {
    if (!horizonOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHorizonOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [horizonOpen, setHorizonOpen]);

  if (!horizonOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="AI-OS Alliance Horizon"
      onClick={(e) => {
        if (e.target === e.currentTarget) setHorizonOpen(false);
      }}
    >
      <aside className="relative h-full w-full max-w-2xl overflow-y-auto border-l border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xl">
        {/* Visual Header */}
        <div className="relative h-48 sm:h-56 overflow-hidden bg-slate-950">
          <img
            src={AI_OS_HORIZON_IMAGE}
            alt="AI-OS Alliance Unified Horizon Diagram"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#050814] via-[#050814]/65 to-transparent"
          />
          <button
            type="button"
            onClick={() => setHorizonOpen(false)}
            aria-label="Close AI-OS Horizon Drawer"
            className="absolute top-4 right-4 rounded-lg border border-white/25 bg-black/50 p-2 text-white hover:bg-black/75 transition"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute bottom-4 left-5 right-5 text-white">
            <p className="font-mono-num text-[11px] uppercase tracking-widest text-cyan-300 font-semibold">
              Shared Mission Horizon · Independent Workspaces
            </p>
            <h2 className="font-display text-xl font-bold text-white">
              How the 3 Core Roadmaps Build One AI-OS
            </h2>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            <p className="font-semibold text-[var(--text-primary)] mb-1">
              {activeProfile
                ? `Active Operator: ${activeProfile.name} (${activeRoadmap.meta.shortTitle})`
                : 'Independent Tracks, One Engineering Goal'}
            </p>
            Each profile follows its own standalone roadmap cleanly without mixing steps or progress. This overview shows where Master (AI/Kernels), Platform (Cloud/Delivery), and NetSec (Wire/Mesh/Defence) snap together cleanly at integration gates.
          </div>

          {/* 3 Track Mission Roles + Live Multi-Profile Sync */}
          <div className="grid gap-3 sm:grid-cols-3">
            {(['master-v2', 'platform-v1', 'netsec-v2'] as const).map((id) => {
              const def = ROADMAP_REGISTRY[id];
              const isCurrent = activeProfile?.roadmapId === id;
              const summary = trackSummaries[id];
              return (
                <div
                  key={id}
                  className={`rounded-xl border p-3.5 space-y-2 ${
                    isCurrent
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-[11px] font-bold text-[var(--accent-primary)]">
                      {def.meta.shortTitle}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] font-mono-num font-bold uppercase text-[var(--text-primary)]">
                        You
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    {def.meta.capstoneName}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    {def.meta.roleInMission}
                  </p>

                  {/* Live Multi-Profile Sync Progress */}
                  <div className="border-t border-[var(--border-subtle)] pt-2 space-y-1">
                    <div className="flex items-center justify-between font-mono-num text-[10px] text-[var(--text-muted)]">
                      <span className="truncate">
                        {summary.hasProfile
                          ? `${summary.bestProfileName} (${summary.completedSteps}/${summary.totalSteps})`
                          : 'No local profile yet'}
                      </span>
                      <span className="font-semibold text-[var(--text-primary)] shrink-0">
                        {summary.percent}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-inset)]">
                      <div
                        className="h-full bg-[var(--accent-primary)] transition-all duration-300"
                        style={{ width: `${summary.percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 4 Synchronized Epochs */}
          <div>
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)] mb-3">
              Multi-Year Convergence Map
            </h3>
            <div className="space-y-3">
              {ALL_TRACKS_SYNERGY_STAGES.map((stage) => (
                <div
                  key={stage.horizonLabel}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-num text-xs font-bold text-[var(--accent-primary)]">
                      {stage.horizonLabel}
                    </span>
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {stage.title}
                    </span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3 text-[11px] text-[var(--text-secondary)] pt-1">
                    <div>
                      <span className="font-semibold text-[var(--text-primary)]">Master: </span>
                      {stage.masterRole}
                    </div>
                    <div>
                      <span className="font-semibold text-[var(--text-primary)]">Platform: </span>
                      {stage.platformRole}
                    </div>
                    <div>
                      <span className="font-semibold text-[var(--text-primary)]">NetSec: </span>
                      {stage.netsecRole}
                    </div>
                  </div>
                  <p className="border-t border-[var(--border-subtle)] pt-2 text-[11px] text-[var(--text-muted)]">
                    Combined Output: <span className="text-[var(--text-primary)]">{stage.sharedDeliverable}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Section 0.13 Teammate Sync Matrix */}
          <div>
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)] mb-3">
              Section 0.13 Cross-Track Handoff Matrix
            </h3>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--bg-elevated)] text-[var(--text-primary)]">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Window</th>
                    <th className="px-3 py-2 font-semibold">Track Stage</th>
                    <th className="px-3 py-2 font-semibold">Shared Handoff</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {PLATFORM_TEAMMATE_SYNC.map((row) => (
                    <tr key={row.weeks}>
                      <td className="px-3 py-2 font-mono-num text-[11px] text-[var(--accent-primary)] whitespace-nowrap">
                        {row.weeks}
                      </td>
                      <td className="px-3 py-2 text-[var(--text-primary)] font-medium">
                        {row.teammateStage}
                      </td>
                      <td className="px-3 py-2 text-[var(--text-secondary)]">
                        {row.youProvide}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
