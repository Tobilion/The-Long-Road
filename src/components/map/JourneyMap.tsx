import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Lock,
  CheckCircle2,
  PlayCircle,
  CircleDot,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import {
  getPhaseNodeState,
  getStepNodeState,
  isPhaseUnlocked,
} from '../../lib/progression';
import { useRoadmap } from '../../store/RoadmapContext';
import type { PhaseNodeState, RoadmapPhase } from '../../types/roadmap';
import { PhaseBriefModal } from './PhaseBriefModal';
import { Rule6OverrideModal } from './Rule6OverrideModal';

interface NodeLayout {
  phaseId: number;
  x: number;
  y: number;
  width: number;
  height: number;
  track: 'main' | 'math' | 'security' | 'infra' | 'mesh';
}

interface EdgeDef {
  from: number;
  to: number;
  parallel?: boolean;
  rowWrap?: boolean;
}

const CLASSIC_NODE_LAYOUTS: NodeLayout[] = [
  { phaseId: 0, x: 40, y: 220, width: 190, height: 108, track: 'main' },
  { phaseId: 1, x: 270, y: 220, width: 210, height: 108, track: 'main' },
  { phaseId: 2, x: 350, y: 40, width: 580, height: 112, track: 'math' },
  { phaseId: 3, x: 525, y: 220, width: 205, height: 108, track: 'main' },
  { phaseId: 4, x: 775, y: 220, width: 205, height: 108, track: 'main' },
  { phaseId: 5, x: 1025, y: 220, width: 205, height: 108, track: 'main' },
  { phaseId: 6, x: 1275, y: 220, width: 215, height: 108, track: 'main' },
  { phaseId: 7, x: 480, y: 396, width: 1080, height: 112, track: 'security' },
  { phaseId: 8, x: 1535, y: 220, width: 205, height: 108, track: 'main' },
  { phaseId: 9, x: 1785, y: 220, width: 210, height: 108, track: 'main' },
  { phaseId: 10, x: 2040, y: 220, width: 200, height: 108, track: 'main' },
];

const CLASSIC_EDGES: EdgeDef[] = [
  { from: 0, to: 1 },
  { from: 0, to: 2, parallel: true },
  { from: 1, to: 3 },
  { from: 1, to: 7, parallel: true },
  { from: 3, to: 4 },
  { from: 2, to: 4, parallel: true },
  { from: 4, to: 5 },
  { from: 2, to: 5, parallel: true },
  { from: 5, to: 6 },
  { from: 6, to: 8 },
  { from: 8, to: 9 },
  { from: 7, to: 9, parallel: true },
  { from: 9, to: 10 },
];

function buildSequentialGridLayout(phases: RoadmapPhase[]): {
  layouts: NodeLayout[];
  edges: EdgeDef[];
  rowHeaders: { y: number; label: string }[];
} {
  const cols = phases.length <= 14 ? 5 : 4;
  const nodeW = 216;
  const nodeH = 110;
  const gapX = 36;
  const gapY = 64;
  const startX = 36;
  const startY = 56;

  const layouts: NodeLayout[] = [];
  const edges: EdgeDef[] = [];
  const rowHeaders: { y: number; label: string }[] = [];

  phases.forEach((p, idx) => {
    const row = Math.floor(idx / cols);
    const col = idx % cols;
    const x = startX + col * (nodeW + gapX);
    const y = startY + row * (nodeH + gapY);

    if (col === 0) {
      rowHeaders.push({
        y: y - 16,
        label: p.partLabel
          ? p.partLabel.toUpperCase()
          : `STAGE ${row + 1} · PHASES ${p.code ?? `P${p.id}`} ONWARD`,
      });
    }

    layouts.push({
      phaseId: p.id,
      x,
      y,
      width: nodeW,
      height: nodeH,
      track: 'main',
    });

    if (idx > 0) {
      const prev = phases[idx - 1];
      const prevRow = Math.floor((idx - 1) / cols);
      edges.push({
        from: prev.id,
        to: p.id,
        rowWrap: prevRow !== row,
      });
    }
  });

  return { layouts, edges, rowHeaders };
}

function stateColors(nodeState: PhaseNodeState) {
  switch (nodeState) {
    case 'complete':
      return {
        stroke: 'var(--status-complete)',
        badgeText: 'Complete',
        fill: 'var(--bg-surface)',
      };
    case 'in-progress':
      return {
        stroke: 'var(--status-progress)',
        badgeText: 'In Progress',
        fill: 'var(--bg-surface)',
      };
    case 'available':
      return {
        stroke: 'var(--accent-primary)',
        badgeText: 'Available',
        fill: 'var(--bg-surface)',
      };
    case 'locked':
    default:
      return {
        stroke: 'var(--border-strong)',
        badgeText: 'Locked',
        fill: 'var(--bg-inset)',
      };
  }
}

export const JourneyMap: React.FC = () => {
  const { activeRoadmap, state, openPhase, enableManualOverride } = useRoadmap();
  const roadmapId = activeRoadmap.meta.id;
  const phases = activeRoadmap.phases;

  const [selectedId, setSelectedId] = useState<number>(state.activePhaseId);
  const [briefPhaseId, setBriefPhaseId] = useState<number | null>(null);
  const [overrideTarget, setOverrideTarget] = useState<{
    phaseId: number;
    missingPrereqIds: number[];
  } | null>(null);

  useEffect(() => {
    setSelectedId(state.activePhaseId);
  }, [roadmapId, state.activePhaseId]);

  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 12, y: 12 });
  const [zoom, setZoom] = useState<number>(roadmapId === 'long-road-156' ? 0.82 : 0.85);
  const draggingRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    moved: false,
  });

  useEffect(() => {
    setPan({ x: 12, y: 12 });
    setZoom(roadmapId === 'long-road-156' ? 0.82 : 0.85);
  }, [roadmapId]);

  const isClassic = roadmapId === 'long-road-156';

  const topology = useMemo(() => {
    if (isClassic) {
      return {
        layouts: CLASSIC_NODE_LAYOUTS,
        edges: CLASSIC_EDGES,
        rowHeaders: [] as { y: number; label: string }[],
      };
    }
    return buildSequentialGridLayout(phases);
  }, [isClassic, phases]);

  const selectedPhase = useMemo(
    () => phases.find((p) => p.id === selectedId) ?? phases[0],
    [phases, selectedId],
  );
  const selectedUnlock = useMemo(
    () => isPhaseUnlocked(selectedPhase.id, phases, state, roadmapId),
    [selectedPhase.id, phases, state, roadmapId],
  );
  const selectedState = useMemo(
    () => getPhaseNodeState(selectedPhase, phases, state, roadmapId),
    [selectedPhase, phases, state, roadmapId],
  );

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-node-interactive="true"]')) return;
    draggingRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.startX;
    const dy = e.clientY - draggingRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      draggingRef.current.moved = true;
    }
    setPan({
      x: draggingRef.current.origX + dx,
      y: draggingRef.current.origY + dy,
    });
  };

  const handlePointerUp = () => {
    draggingRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      setZoom((z) => Math.min(1.6, Math.max(0.42, Number((z + delta).toFixed(2)))));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="font-mono-num text-xs text-[var(--text-muted)]">
            {activeRoadmap.meta.shortTitle} · {phases.length} Phases · {activeRoadmap.meta.totalWeeks} Weeks ·{' '}
            {isClassic ? '2 Parallel Side Routes' : 'Sequential Gate Topology'}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
            Skill Tree &amp; Journey Map
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.42, Number((z - 0.12).toFixed(2))))}
            aria-label="Zoom out skill tree"
            className="inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="font-mono-num text-xs text-[var(--text-muted)] min-w-[3.2rem] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.12).toFixed(2))))}
            aria-label="Zoom in skill tree"
            className="inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPan({ x: 12, y: 12 });
              setZoom(isClassic ? 0.82 : 0.85);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset View
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
          Locked
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CircleDot className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          Available
        </span>
        <span className="inline-flex items-center gap-1.5">
          <PlayCircle className="w-3.5 h-3.5 text-[var(--status-progress)]" aria-hidden="true" />
          In Progress
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--status-complete)]" aria-hidden="true" />
          Complete
        </span>
        <span className="text-[var(--text-muted)]">
          Drag canvas to pan · Click any phase region to inspect or override
        </span>
      </div>

      {/* Pannable SVG Skill Tree Canvas */}
      <div className="relative overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)]">
        <svg
          data-testid="journey-map-svg"
          role="img"
          aria-label={`Interactive ${phases.length}-phase roadmap skill tree for ${activeRoadmap.meta.shortTitle}`}
          className="h-[480px] w-full cursor-grab active:cursor-grabbing select-none touch-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
        >
          <defs>
            <pattern id="map-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="0.6"
                opacity="0.45"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#map-grid)" />

          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {isClassic ? (
              <>
                <text
                  x="40"
                  y="24"
                  fill="var(--text-muted)"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  PARALLEL SIDE ROUTE A · MATHEMATICS FOR AI (WEEKS 9-44)
                </text>
                <text
                  x="40"
                  y="204"
                  fill="var(--text-muted)"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  MAIN PROGRESSION SPINE (WEEKS 1-156+)
                </text>
                <text
                  x="480"
                  y="380"
                  fill="var(--text-muted)"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  PARALLEL SIDE ROUTE B · CYBERSECURITY ENGINEERING (WEEKS 25-120)
                </text>
              </>
            ) : (
              topology.rowHeaders.map((rh, i) => (
                <text
                  key={i}
                  x="44"
                  y={rh.y}
                  fill="var(--text-muted)"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {rh.label}
                </text>
              ))
            )}

            {/* Connector Edges */}
            {topology.edges.map((edge) => {
              const fromLayout = topology.layouts.find((n) => n.phaseId === edge.from);
              const toLayout = topology.layouts.find((n) => n.phaseId === edge.to);
              const fromPhase = phases.find((p) => p.id === edge.from);
              if (!fromLayout || !toLayout || !fromPhase) return null;

              const fromState = getPhaseNodeState(fromPhase, phases, state, roadmapId);
              const x1 = fromLayout.x + fromLayout.width;
              const y1 = fromLayout.y + fromLayout.height / 2;
              const x2 = toLayout.x;
              const y2 = toLayout.y + toLayout.height / 2;

              let pathD: string;
              if (edge.rowWrap) {
                const startX = fromLayout.x + fromLayout.width / 2;
                const startY = fromLayout.y + fromLayout.height;
                const endX = toLayout.x + toLayout.width / 2;
                const endY = toLayout.y;
                const midY = (startY + endY) / 2;
                pathD = `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`;
              } else {
                const startX =
                  edge.parallel && edge.from === 0
                    ? fromLayout.x + fromLayout.width * 0.7
                    : x1;
                const startY =
                  edge.parallel && edge.from === 0
                    ? fromLayout.y
                    : edge.parallel && edge.from === 1
                      ? fromLayout.y + fromLayout.height
                      : y1;
                const endX =
                  edge.parallel && edge.to === 4
                    ? toLayout.x + toLayout.width * 0.4
                    : edge.parallel && edge.to === 5
                      ? toLayout.x + toLayout.width * 0.35
                      : edge.parallel && edge.to === 9
                        ? toLayout.x + toLayout.width * 0.35
                        : x2;
                const endY =
                  edge.parallel && (edge.to === 4 || edge.to === 5)
                    ? toLayout.y
                    : edge.parallel && edge.to === 9
                      ? toLayout.y + toLayout.height
                      : y2;
                const midX = (startX + endX) / 2;
                pathD = `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;
              }

              return (
                <path
                  key={`${edge.from}-${edge.to}`}
                  d={pathD}
                  fill="none"
                  stroke={
                    fromState === 'complete'
                      ? 'var(--status-complete)'
                      : 'var(--border-strong)'
                  }
                  strokeWidth={edge.parallel ? 2 : 2.25}
                  strokeDasharray={edge.parallel || edge.rowWrap ? '6 5' : undefined}
                  opacity={fromState === 'locked' ? 0.45 : 0.9}
                />
              );
            })}

            {/* Phase Region Nodes */}
            {topology.layouts.map((layout) => {
              const phase = phases.find((p) => p.id === layout.phaseId);
              if (!phase) return null;

              const nodeState = getPhaseNodeState(phase, phases, state, roadmapId);
              const unlockInfo = isPhaseUnlocked(phase.id, phases, state, roadmapId);
              const colors = stateColors(nodeState);
              const isSelected = selectedId === phase.id;
              const doneSteps = phase.steps.filter((s) => state.steps[s.id]?.completed).length;
              const rankEntry = activeRoadmap.rankInfo[phase.id];
              const shortLabel = rankEntry?.shortLabel ?? phase.title;
              const phaseCode = phase.code ?? `${activeRoadmap.meta.phasePrefix}${phase.id}`;

              return (
                <g
                  key={phase.id}
                  data-node-interactive="true"
                  role="button"
                  tabIndex={0}
                  aria-label={`${phaseCode}: ${shortLabel}, ${colors.badgeText}, ${doneSteps} of ${phase.steps.length} steps complete`}
                  onClick={() => {
                    setSelectedId(phase.id);
                    setBriefPhaseId(phase.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(phase.id);
                      setBriefPhaseId(phase.id);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  <rect
                    x={layout.x}
                    y={layout.y}
                    width={layout.width}
                    height={layout.height}
                    rx={12}
                    fill={colors.fill}
                    stroke={isSelected ? 'var(--accent-primary)' : colors.stroke}
                    strokeWidth={isSelected ? 3 : 1.75}
                  />

                  <text
                    x={layout.x + 14}
                    y={layout.y + 24}
                    fill="var(--text-muted)"
                    fontSize="10.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {phaseCode} · {phase.weeks.toUpperCase()}
                  </text>

                  <text
                    x={layout.x + 14}
                    y={layout.y + 46}
                    fill="var(--text-primary)"
                    fontSize="13.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {shortLabel.length > 21 ? `${shortLabel.slice(0, 20)}...` : shortLabel}
                  </text>

                  <text
                    x={layout.x + 14}
                    y={layout.y + 66}
                    fill={nodeState === 'locked' ? 'var(--text-muted)' : colors.stroke}
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {colors.badgeText}
                    {unlockInfo.viaOverride ? ' (Rule 6 Override)' : ''} · {doneSteps}/
                    {phase.steps.length} steps
                  </text>

                  {/* Mini step dots inside region */}
                  {phase.steps.map((step, sIdx) => {
                    const sState = getStepNodeState(phase, sIdx, phases, state, roadmapId);
                    const dotColor =
                      sState === 'complete'
                        ? 'var(--status-complete)'
                        : sState === 'in-progress'
                          ? 'var(--status-progress)'
                          : sState === 'available'
                            ? 'var(--accent-primary)'
                            : 'var(--border-strong)';
                    const spacing = Math.min(
                      20,
                      (layout.width - 28) / Math.max(1, phase.steps.length),
                    );
                    return (
                      <circle
                        key={step.id}
                        cx={layout.x + 20 + sIdx * spacing}
                        cy={layout.y + 89}
                        r={4.5}
                        fill={sState === 'locked' ? 'transparent' : dotColor}
                        stroke={dotColor}
                        strokeWidth={1.5}
                      />
                    );
                  })}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Selected Region Inspector Panel */}
      <section
        aria-label="Selected phase inspector"
        className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num text-[var(--text-muted)]">
              <span>{selectedPhase.code ?? `Phase ${selectedPhase.id}`}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedPhase.weeks}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedPhase.calendar}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedPhase.effort}</span>
            </div>
            <h2 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
              {selectedPhase.title}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)] max-w-3xl">
              {selectedPhase.goal}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {selectedState === 'locked' && (
              <button
                type="button"
                onClick={() =>
                  setOverrideTarget({
                    phaseId: selectedPhase.id,
                    missingPrereqIds: selectedUnlock.missingPrereqIds,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--status-warning)] px-3.5 py-2 text-xs font-semibold text-[var(--status-warning)] hover:bg-[var(--status-warning)]/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                Manual Override (Rule 6)
              </button>
            )}

            <button
              type="button"
              onClick={() => setBriefPhaseId(selectedPhase.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors whitespace-nowrap cursor-pointer"
            >
              Quick Brief Popup
            </button>

            <button
              type="button"
              onClick={() => openPhase(selectedPhase.id)}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-nowrap cursor-pointer"
            >
              Open {selectedPhase.code ?? `Phase ${selectedPhase.id}`}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Accessible quick-jump phase strip */}
        <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
          <p className="text-[11px] font-display text-[var(--text-muted)] mb-2">
            Quick Jump Across All {phases.length} Regions
          </p>
          <div className="flex flex-wrap gap-1.5">
            {phases.map((p) => {
              const pState = getPhaseNodeState(p, phases, state, roadmapId);
              const isCurrent = p.id === selectedId;
              const code = p.code ?? `${activeRoadmap.meta.phasePrefix}${p.id}`;
              const label = activeRoadmap.rankInfo[p.id]?.shortLabel ?? code;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`rounded-md border px-2.5 py-1 font-mono-num text-xs transition-colors whitespace-nowrap cursor-pointer ${
                    isCurrent
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)] font-semibold'
                      : pState === 'locked'
                        ? 'border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  {label.startsWith(code) ? label : `${code}: ${label}`}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <PhaseBriefModal
        phaseId={briefPhaseId}
        onClose={() => setBriefPhaseId(null)}
        onRequestOverride={(pid, missingIds) =>
          setOverrideTarget({ phaseId: pid, missingPrereqIds: missingIds })
        }
      />

      <Rule6OverrideModal
        phaseId={overrideTarget?.phaseId ?? null}
        missingPrereqIds={overrideTarget?.missingPrereqIds ?? []}
        onConfirm={(pid) => enableManualOverride(pid)}
        onClose={() => setOverrideTarget(null)}
      />
    </div>
  );
};
