import React, { useMemo } from 'react';
import { ArrowRight, CheckCircle2, Clock, Hammer, Layers } from 'lucide-react';
import { useRoadmap } from '../../store/RoadmapContext';

export const MasterArtifactShelf: React.FC = () => {
  const { activeRoadmap, state, openPhase } = useRoadmap();

  const artifacts = useMemo(() => {
    return activeRoadmap.phases.flatMap((phase) =>
      phase.projects.map((proj) => {
        const key = `${phase.id}::${proj.name}`;
        const saved = state.projects[key];
        const status = saved?.status ?? 'not-started';
        return {
          key,
          phaseId: phase.id,
          phaseCode: phase.code ?? `P${phase.id}`,
          weeks: phase.weeks,
          projectName: proj.name,
          build: proj.build,
          deliver: proj.deliver,
          status,
          githubUrl: saved?.githubUrl ?? '',
        };
      }),
    );
  }, [activeRoadmap.phases, state.projects]);

  const shippedCount = artifacts.filter((a) => a.status === 'shipped').length;
  const buildingCount = artifacts.filter((a) => a.status === 'building').length;

  return (
    <section
      aria-label="Flagship build artifact shelf"
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
              {activeRoadmap.meta.shortTitle} · Flagship Artifact Shelf
            </h2>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Track every milestone project across {activeRoadmap.phases.length} phases under the{' '}
            <strong className="text-[var(--text-primary)]">Explain-or-Delete Rule</strong>. Click any artifact to log GitHub links and pass its audit inside the phase view.
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono-num text-xs">
          <span className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-1.5 text-[var(--status-complete)] font-semibold">
            {shippedCount} / {artifacts.length} Shipped
          </span>
          <span className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-1.5 text-[var(--status-progress)] font-semibold">
            {buildingCount} Building
          </span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {artifacts.map((art) => (
          <div
            key={art.key}
            className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 space-y-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 font-mono-num text-[11px]">
                <span className="font-semibold text-[var(--accent-primary)]">
                  {art.phaseCode} · {art.weeks}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    art.status === 'shipped'
                      ? 'text-[var(--status-complete)]'
                      : art.status === 'building'
                        ? 'text-[var(--status-progress)]'
                        : 'text-[var(--text-muted)]'
                  }`}
                >
                  {art.status === 'shipped' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : art.status === 'building' ? (
                    <Hammer className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {art.status === 'shipped'
                    ? 'Shipped'
                    : art.status === 'building'
                      ? 'Building'
                      : 'Queued'}
                </span>
              </div>
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                {art.projectName}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{art.build}</p>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
              <span className="text-[11px] text-[var(--text-muted)] truncate">
                {art.githubUrl ? art.githubUrl : art.deliver}
              </span>
              <button
                type="button"
                onClick={() => openPhase(art.phaseId)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline shrink-0 cursor-pointer"
              >
                Open {art.phaseCode}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
