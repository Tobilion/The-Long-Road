import React, { useMemo, useState } from 'react';
import { AlertTriangle, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { MEMORY_SCENARIOS, type MemoryBox } from '../../lib/labs/algorithms';

export const MemoryPointersLab: React.FC = () => {
  const [scenarioId, setScenarioId] = useState(MEMORY_SCENARIOS[0].id);
  const [stepIdx, setStepIdx] = useState(0);

  const scenario = useMemo(
    () => MEMORY_SCENARIOS.find((s) => s.id === scenarioId) ?? MEMORY_SCENARIOS[0],
    [scenarioId],
  );
  const safeStepIdx = Math.min(stepIdx, scenario.steps.length - 1);
  const step = scenario.steps[safeStepIdx];

  const stackBoxes = step.boxes.filter((b) => b.kind === 'stack');
  const heapBoxes = step.boxes.filter((b) => b.kind === 'heap');

  const selectScenario = (id: string) => {
    setScenarioId(id);
    setStepIdx(0);
  };

  const renderBox = (box: MemoryBox) => {
    const borderClass = box.corrupted
      ? 'border-[var(--status-danger)] bg-[var(--status-danger)]/10'
      : box.freed
        ? 'border-dashed border-[var(--status-warning)] bg-[var(--bg-inset)] opacity-80'
        : 'border-[var(--border-strong)] bg-[var(--bg-elevated)]';

    return (
      <div
        key={box.id}
        className={`rounded-lg border p-3 transition ${borderClass}`}
      >
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-mono font-bold text-[var(--text-primary)]">{box.label}</span>
          <span className="font-mono text-[var(--text-muted)]">{box.address}</span>
        </div>
        <div
          className={`mt-1.5 rounded bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-xs font-semibold ${
            box.corrupted ? 'text-[var(--status-danger)]' : 'text-[var(--accent-primary)]'
          }`}
        >
          {box.value}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {MEMORY_SCENARIOS.map((sc) => {
          const active = sc.id === scenario.id;
          const badgeColor =
            sc.category === 'Safe'
              ? 'text-[var(--status-complete)]'
              : sc.category === 'Bug / UB'
                ? 'text-[var(--status-warning)]'
                : 'text-[var(--status-danger)]';
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => selectScenario(sc.id)}
              className={`rounded-lg border p-3 text-left transition ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className={`text-[11px] font-bold uppercase tracking-wide ${badgeColor}`}>
                {sc.category}
              </div>
              <div className="mt-0.5 text-xs font-semibold text-[var(--text-primary)]">
                {sc.title}
              </div>
            </button>
          );
        })}
      </div>

      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        {/* Stepper bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              Step {safeStepIdx + 1} of {scenario.steps.length}
            </div>
            <pre className="mt-1 rounded-md bg-[var(--bg-inset)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--accent-primary)]">
              {step.lineText}
            </pre>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safeStepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={safeStepIdx >= scenario.steps.length - 1}
              onClick={() => setStepIdx((i) => Math.min(scenario.steps.length - 1, i + 1))}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-[var(--accent-contrast)] disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setStepIdx(0)}
              aria-label="Reset scenario"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          {step.explanation}
        </p>

        {step.dangerNote && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-[var(--status-danger)] bg-[var(--status-danger)]/10 p-3 text-xs text-[var(--status-danger)]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{step.dangerNote}</span>
          </div>
        )}

        {/* Stack & Heap Columns */}
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4">
            <div className="mb-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <span>Stack Frame</span>
              <span className="font-mono text-[10px]">Automatic LIFO</span>
            </div>
            <div className="space-y-2.5">
              {stackBoxes.length > 0 ? (
                stackBoxes.map(renderBox)
              ) : (
                <div className="text-xs text-[var(--text-muted)]">No stack variables active.</div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4">
            <div className="mb-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <span>Heap Region</span>
              <span className="font-mono text-[10px]">malloc / free</span>
            </div>
            <div className="space-y-2.5">
              {heapBoxes.length > 0 ? (
                heapBoxes.map(renderBox)
              ) : (
                <div className="rounded-lg border border-dashed border-[var(--border-subtle)] p-4 text-center text-xs text-[var(--text-muted)]">
                  No heap allocations in this scenario.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Active Pointer Arrows */}
        {step.arrows.length > 0 && (
          <div className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Active Pointer Edges
            </div>
            <div className="flex flex-wrap gap-2">
              {step.arrows.map((arrow, idx) => {
                const fromBox = step.boxes.find((b) => b.id === arrow.fromId);
                const toBox = step.boxes.find((b) => b.id === arrow.toId);
                return (
                  <div
                    key={`${arrow.fromId}-${arrow.toId}-${idx}`}
                    className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-xs ${
                      arrow.dangling
                        ? 'border-[var(--status-danger)] bg-[var(--status-danger)]/10 text-[var(--status-danger)]'
                        : 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="font-bold">{fromBox?.label ?? arrow.fromId}</span>
                    <span>——[{arrow.label}]——&gt;</span>
                    <span className="font-bold">
                      {toBox?.label ?? arrow.toId} ({toBox?.address})
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
