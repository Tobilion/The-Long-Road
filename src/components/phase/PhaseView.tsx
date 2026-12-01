import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Layers,
  Lightbulb,
  Lock,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import {
  getStepNodeState,
  isPhaseCheckpointPassed,
  isPhaseUnlocked,
} from '../../lib/progression';
import { useRoadmap } from '../../store/RoadmapContext';
import { Rule6OverrideModal } from '../map/Rule6OverrideModal';
import { CheckpointPanel } from './CheckpointPanel';
import { ProjectCard } from './ProjectCard';
import { StepCard } from './StepCard';

export const PhaseView: React.FC = () => {
  const {
    activeRoadmap,
    state,
    selectedPhaseId,
    focusedStepId,
    openPhase,
    enableManualOverride,
  } = useRoadmap();

  const [showOverrideModal, setShowOverrideModal] = useState(false);

  const roadmapId = activeRoadmap.meta.id;
  const phases = activeRoadmap.phases;
  const phase = phases.find((p) => p.id === selectedPhaseId) ?? phases[0];
  const unlockInfo = isPhaseUnlocked(phase.id, phases, state, roadmapId);
  const phaseLocked = !unlockInfo.unlocked;
  const checkpointPassed = isPhaseCheckpointPassed(phase, state.checkpoints);
  const rankMeta = activeRoadmap.rankInfo[phase.id];
  const phaseCode = phase.code ?? `${activeRoadmap.meta.phasePrefix}${phase.id}`;

  const firstActionableIndex = phase.steps.findIndex((s) => !state.steps[s.id]?.completed);
  const currentIndex = phases.findIndex((p) => p.id === phase.id);
  const prevPhase = currentIndex > 0 ? phases[currentIndex - 1] : null;
  const nextPhase = currentIndex >= 0 && currentIndex < phases.length - 1 ? phases[currentIndex + 1] : null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '[' && prevPhase) {
        e.preventDefault();
        openPhase(prevPhase.id);
      } else if (e.key === ']' && nextPhase) {
        e.preventDefault();
        openPhase(nextPhase.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [prevPhase, nextPhase, openPhase]);

  return (
    <div className="space-y-6">
      {/* Phase Switcher Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {phases.map((p) => {
          const isCurrent = p.id === phase.id;
          const pUnlock = isPhaseUnlocked(p.id, phases, state, roadmapId);
          const pCode = p.code ?? `${activeRoadmap.meta.phasePrefix}${p.id}`;
          const shortLabel = activeRoadmap.rankInfo[p.id]?.shortLabel ?? pCode;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => openPhase(p.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono-num text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isCurrent
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)] font-semibold'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {!pUnlock.unlocked && (
                <Lock className="w-3 h-3 text-[var(--text-muted)]" aria-hidden="true" />
              )}
              {shortLabel.startsWith(pCode) ? shortLabel : `${pCode}: ${shortLabel}`}
            </button>
          );
        })}
      </div>

      {/* Phase Header */}
      <header className="border-b border-[var(--border-subtle)] pb-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num text-[var(--text-muted)]">
          <span>{phaseCode}</span>
          {phase.partLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span>{phase.partLabel}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>{phase.weeks}</span>
          <span aria-hidden="true">·</span>
          <span>{phase.calendar}</span>
          {rankMeta && (
            <>
              <span aria-hidden="true">·</span>
              <span>Rank: {rankMeta.rank}</span>
            </>
          )}
          {unlockInfo.viaOverride && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--status-warning)] font-semibold">
                Unlocked via Rule 6 Manual Override
              </span>
            </>
          )}
          {checkpointPassed && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--status-complete)] font-semibold">Checkpoint Passed</span>
            </>
          )}
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mt-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] [text-wrap:balance]">
            {phase.title}
          </h1>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={!prevPhase}
              onClick={() => prevPhase && openPhase(prevPhase.id)}
              title="Previous phase ([)"
              aria-label="Previous phase"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-mono-num text-[var(--text-secondary)] hover:border-[var(--border-strong)] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              {prevPhase?.code ?? 'Prev'}
            </button>
            <button
              type="button"
              disabled={!nextPhase}
              onClick={() => nextPhase && openPhase(nextPhase.id)}
              title="Next phase (])"
              aria-label="Next phase"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-mono-num text-[var(--text-secondary)] hover:border-[var(--border-strong)] disabled:opacity-40 cursor-pointer"
            >
              {nextPhase?.code ?? 'Next'}
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Locked Phase Banner */}
      {phaseLocked && (
        <section
          aria-label="Phase locked notice"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[var(--status-warning)]/60 bg-[var(--bg-surface)] p-5"
        >
          <div className="flex items-start gap-3">
            <Lock
              className="w-5 h-5 text-[var(--status-warning)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                {phaseCode} is Locked (Rule 6)
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                Complete the prerequisite checkpoint(s) first (Phase{' '}
                {unlockInfo.missingPrereqIds.join(' & Phase ')}). You can inspect the full plan
                below, or unlock manually after acknowledging Rule 6.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowOverrideModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--status-warning)] px-3.5 py-2 text-xs font-semibold text-[var(--status-warning)] hover:bg-[var(--status-warning)]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            Manual Override
          </button>
        </section>
      )}

      {/* Info Table + Goal / Why */}
      <section aria-label="Phase metadata and purpose" className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <tbody className="divide-y divide-[var(--border-subtle)]">
              <tr>
                <th className="py-2.5 px-4 font-display font-medium text-[var(--text-muted)] w-28">
                  Duration
                </th>
                <td className="py-2.5 px-4 font-mono-num text-[var(--text-primary)]">
                  {phase.weeks}
                </td>
              </tr>
              <tr>
                <th className="py-2.5 px-4 font-display font-medium text-[var(--text-muted)]">
                  Calendar
                </th>
                <td className="py-2.5 px-4 font-mono-num text-[var(--text-primary)]">
                  {phase.calendar}
                </td>
              </tr>
              <tr>
                <th className="py-2.5 px-4 font-display font-medium text-[var(--text-muted)]">
                  Effort
                </th>
                <td className="py-2.5 px-4 font-mono-num text-[var(--text-primary)]">
                  {phase.effort}
                </td>
              </tr>
              <tr>
                <th className="py-2.5 px-4 font-display font-medium text-[var(--text-muted)] align-top">
                  Needs first
                </th>
                <td className="py-2.5 px-4 text-[var(--text-secondary)] leading-relaxed">
                  {phase.needs}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-2 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="font-display text-xs font-semibold text-[var(--accent-primary)]">
              GOAL
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
              {phase.goal}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="font-display text-xs font-semibold text-[var(--status-progress)]">
              WHY THIS PHASE MATTERS
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
              {phase.why}
            </p>
          </div>
        </div>
      </section>

      {/* AI-OS Alliance Role + Practice Alongside + Next Phase */}
      {(phase.contributionAiOs || phase.practiceAlongside || phase.whatComesNext) && (
        <section
          aria-label="Phase mission alignment and cadence"
          className="grid gap-4 md:grid-cols-3"
        >
          {phase.contributionAiOs && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center gap-1.5 text-xs font-display font-bold text-[var(--accent-primary)]">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                AI-OS Alliance Role
              </div>
              <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                {phase.contributionAiOs}
              </p>
            </div>
          )}
          {phase.practiceAlongside && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center gap-1.5 text-xs font-display font-bold text-[var(--status-progress)]">
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                Practice Alongside
              </div>
              <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                {phase.practiceAlongside}
              </p>
            </div>
          )}
          {phase.whatComesNext && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center gap-1.5 text-xs font-display font-bold text-[var(--text-primary)]">
                What Comes Next
              </div>
              <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                {phase.whatComesNext}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Big Ideas Grid (NetSec & Rich Conceptual Phases) */}
      {phase.bigIdeas && phase.bigIdeas.length > 0 && (
        <section aria-label="Big Ideas in this phase" className="space-y-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              First-Principles Big Ideas ({phase.bigIdeas.length})
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {phase.bigIdeas.map((idea) => (
              <div
                key={idea.title}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-1.5"
              >
                <h3 className="font-display text-xs font-bold text-[var(--text-primary)]">
                  {idea.title}
                </h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{idea.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Phase Curated Resources */}
      {phase.resources && phase.resources.length > 0 && (
        <section
          aria-label="Primary study resources"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3"
        >
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Canonical Resources for {phaseCode}
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {phase.resources.map((res) =>
              res.url ? (
                <a
                  key={res.title}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-xs hover:border-[var(--accent-primary)] transition-colors"
                >
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{res.title}</p>
                    {res.category && (
                      <p className="mt-0.5 font-mono-num text-[10px] text-[var(--text-muted)]">
                        {res.category}
                      </p>
                    )}
                  </div>
                  <ExternalLink
                    className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                </a>
              ) : (
                <div
                  key={res.title}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-xs"
                >
                  <p className="font-semibold text-[var(--text-primary)]">{res.title}</p>
                  {res.note && (
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{res.note}</p>
                  )}
                </div>
              ),
            )}
          </div>
        </section>
      )}

      {/* Legal and Ethical Rule */}
      {phase.legal && (
        <section
          aria-label="Legal and ethical rule"
          className="rounded-xl border border-[var(--status-danger)]/50 bg-[var(--bg-surface)] p-5"
        >
          <div className="flex items-start gap-3">
            <Scale
              className="w-5 h-5 text-[var(--status-danger)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
              {phase.legal}
            </p>
          </div>
        </section>
      )}

      {/* Ordered Step Cards */}
      <section aria-label="Step-by-step sequence" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            Step-by-Step Sequence ({phase.steps.length} Steps)
          </h2>
          <span className="font-mono-num text-xs text-[var(--text-muted)]">
            Sequential unlock via written proof
          </span>
        </div>

        <div className="space-y-3">
          {phase.steps.map((step, idx) => {
            const stepState = getStepNodeState(phase, idx, phases, state, roadmapId);
            const shouldExpand =
              focusedStepId === step.id ||
              (focusedStepId === null &&
                idx === (firstActionableIndex === -1 ? 0 : firstActionableIndex));

            return (
              <StepCard
                key={step.id}
                phaseId={phase.id}
                step={step}
                stepIndex={idx}
                stepState={stepState}
                defaultExpanded={shouldExpand}
              />
            );
          })}
        </div>
      </section>

      {/* Projects */}
      <section aria-label="Phase projects" className="space-y-3">
        <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
          Projects for This Phase ({phase.projects.length})
        </h2>
        <div className="space-y-3">
          {phase.projects.map((project) => (
            <ProjectCard
              key={project.name}
              phaseId={phase.id}
              project={project}
              phaseLocked={phaseLocked}
            />
          ))}
        </div>
      </section>

      {/* Checkpoint & Common Traps */}
      <CheckpointPanel phase={phase} phaseLocked={phaseLocked} />

      <Rule6OverrideModal
        phaseId={showOverrideModal ? phase.id : null}
        missingPrereqIds={unlockInfo.missingPrereqIds}
        onConfirm={(pid) => enableManualOverride(pid)}
        onClose={() => setShowOverrideModal(false)}
      />
    </div>
  );
};
