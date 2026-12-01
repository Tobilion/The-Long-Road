import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  RotateCcw,
  X,
} from 'lucide-react';
import { GUIDE_FLOWS, type GuideFlowId } from '../../data/guideFlows';
import { useRoadmap } from '../../store/RoadmapContext';

export const InteractiveGuideModal: React.FC = () => {
  const {
    guideOpen,
    guideFlowId,
    openGuide,
    closeGuide,
    markTourCompleted,
    setActiveView,
    setStudyTab,
  } = useRoadmap();

  const [stepIdx, setStepIdx] = useState(0);

  const flow = GUIDE_FLOWS.find((f) => f.id === guideFlowId) ?? GUIDE_FLOWS[0];
  const safeIdx = Math.min(stepIdx, flow.stops.length - 1);
  const stop = flow.stops[safeIdx];

  useEffect(() => {
    setStepIdx(0);
  }, [guideFlowId, guideOpen]);

  useEffect(() => {
    if (!guideOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeGuide();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [guideOpen, closeGuide]);

  // Live navigate underlying view to match the current tutorial stop
  useEffect(() => {
    if (!guideOpen || !stop) return;
    setActiveView(stop.view);
    if (stop.studyTab) {
      setStudyTab(stop.studyTab);
    }
  }, [guideOpen, stop, setActiveView, setStudyTab]);

  if (!guideOpen) return null;

  const isLast = safeIdx >= flow.stops.length - 1;

  const handleFinish = () => {
    markTourCompleted();
    closeGuide();
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="interactive-guide-title"
      className="fixed bottom-16 md:bottom-6 right-4 left-4 md:left-auto z-40 md:w-[470px] rounded-2xl border border-[var(--accent-primary)] bg-[var(--bg-surface)]/95 p-5 shadow-2xl backdrop-blur-md space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-semibold text-[var(--accent-primary)]">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Interactive Site Walkthrough
          </div>
          <h2
            id="interactive-guide-title"
            className="mt-1 font-display text-sm font-bold text-[var(--text-primary)]"
          >
            {flow.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={closeGuide}
          aria-label="Close Site Guide"
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Situation / Need Picker */}
      <div>
        <label htmlFor="guide-flow-select" className="block text-[11px] font-semibold text-[var(--text-muted)]">
          Pick a guide flow for what you want to do:
        </label>
        <select
          id="guide-flow-select"
          value={flow.id}
          onChange={(e) => openGuide(e.target.value as GuideFlowId)}
          className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
        >
          {GUIDE_FLOWS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.needLabel} — {item.title}
            </option>
          ))}
        </select>
      </div>

      {/* Clickable Stop Progress Segments */}
      <div className="flex items-center gap-1.5" role="tablist" aria-label="Guide stops">
        {flow.stops.map((item, i) => (
          <button
            key={item.title}
            type="button"
            onClick={() => setStepIdx(i)}
            aria-label={`Jump to ${item.title}`}
            className={`h-2 flex-1 rounded-full transition-colors cursor-pointer ${
              i === safeIdx
                ? 'bg-[var(--accent-primary)]'
                : i < safeIdx
                  ? 'bg-[var(--status-complete)]/60'
                  : 'bg-[var(--bg-elevated)] hover:bg-[var(--border-strong)]'
            }`}
          />
        ))}
      </div>

      {/* Active Stop Card */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-mono-num">
          <span className="font-bold text-[var(--accent-primary)]">{stop.locationLabel}</span>
          <span className="text-[var(--text-muted)]">
            Stop {safeIdx + 1} / {flow.stops.length}
          </span>
        </div>
        <div className="text-sm font-bold text-[var(--text-primary)]">{stop.title}</div>
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{stop.whatItDoes}</p>
        <div className="rounded-lg border border-[var(--accent-primary)]/30 bg-[var(--accent-soft)] px-3 py-2 text-xs text-[var(--text-primary)]">
          <strong className="text-[var(--accent-primary)]">Try it:</strong> {stop.actionTip}
        </div>
      </div>

      {/* Stepper Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safeIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <button
            type="button"
            onClick={() => setStepIdx(0)}
            aria-label="Restart this flow"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {!isLast ? (
          <button
            type="button"
            onClick={() => setStepIdx((i) => Math.min(flow.stops.length - 1, i + 1))}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-1.5 text-xs font-bold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
          >
            Next Stop
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleFinish}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--status-complete)] px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Finish &amp; Execute
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
