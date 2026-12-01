import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  HelpCircle,
  Lock,
  RotateCcw,
  Sparkles,
  Timer,
} from 'lucide-react';
import { critiqueProofLocally } from '../../lib/mentor';
import { useRoadmap } from '../../store/RoadmapContext';
import type { RoadmapStep, StepNodeState } from '../../types/roadmap';
import { StepNotesAndTime } from './StepNotesAndTime';

interface StepCardProps {
  phaseId: number;
  step: RoadmapStep;
  stepIndex: number;
  stepState: StepNodeState;
  defaultExpanded: boolean;
}

export const StepCard: React.FC<StepCardProps> = ({
  phaseId,
  step,
  stepIndex,
  stepState,
  defaultExpanded,
}) => {
  const {
    state,
    completeStepWithProof,
    reopenStep,
    updateStepNotes,
    logStepTime,
    addFlashcards,
    launchStudyTimer,
    openMentor,
    pushToast,
  } = useRoadmap();

  const [seedingCards, setSeedingCards] = useState(false);
  const [seedError, setSeedError] = useState<string | null>(null);

  const saved = state.steps[step.id];
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [proofInput, setProofInput] = useState(saved?.proof ?? '');
  const [evidenceInput, setEvidenceInput] = useState(saved?.evidenceUrl ?? '');
  const [proofError, setProofError] = useState<string | null>(null);

  useEffect(() => {
    if (defaultExpanded) {
      setExpanded(true);
    }
  }, [defaultExpanded]);

  const isSavedCompleted = Boolean(saved?.completed);

  useEffect(() => {
    setProofInput(saved?.proof ?? '');
    setEvidenceInput(saved?.evidenceUrl ?? '');
  }, [step.id, isSavedCompleted]);

  const isLocked = stepState === 'locked';
  const isComplete = stepState === 'complete';

  const statusText =
    stepState === 'complete'
      ? 'Complete'
      : stepState === 'in-progress'
        ? 'In Progress'
        : stepState === 'available'
          ? 'Available'
          : 'Locked';

  const statusColor =
    stepState === 'complete'
      ? 'text-[var(--status-complete)]'
      : stepState === 'in-progress'
        ? 'text-[var(--status-progress)]'
        : stepState === 'available'
          ? 'text-[var(--accent-primary)]'
          : 'text-[var(--text-muted)]';

  const handleProofSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setProofError(null);
    const res = completeStepWithProof(step.id, proofInput, evidenceInput);
    if (!res.ok) {
      setProofError(res.error ?? 'Could not validate proof.');
    }
  };

  const handleSeedFlashcards = async () => {
    setSeedError(null);
    setSeedingCards(true);
    try {
      const resp = await fetch('/api/flashcards/seed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stepId: step.id,
          stepTitle: step.title,
          resource: step.resource,
          how: step.how,
          solve: step.solve,
          done: step.done,
        }),
      });
      const payload = (await resp.json()) as {
        cards?: { front: string; back: string }[];
        error?: string;
      };
      if (!resp.ok || !payload.cards) {
        setSeedError(payload.error ?? 'Could not seed flashcards right now.');
        return;
      }
      addFlashcards(
        payload.cards.map((c) => ({
          phaseId,
          stepId: step.id,
          front: c.front,
          back: c.back,
        })),
      );
      pushToast({
        title: `Added ${payload.cards.length} flashcards for Step ${step.id}`,
        detail: 'Open Study Engine -> Flashcards to review them.',
        variant: 'success',
      });
    } catch {
      setSeedError('Offline or server unreachable. Create cards manually in Study Engine.');
    } finally {
      setSeedingCards(false);
    }
  };

  return (
    <article
      id={`step-${step.id}`}
      className={`rounded-xl border transition-colors ${
        isLocked
          ? 'border-[var(--border-subtle)] bg-[var(--bg-inset)] opacity-85'
          : isComplete
            ? 'border-[var(--status-complete)]/40 bg-[var(--bg-surface)]'
            : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
      }`}
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num">
            <span className="font-semibold text-[var(--text-muted)]">Step {step.id}</span>
            <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
            <span className={`inline-flex items-center gap-1 font-semibold ${statusColor}`}>
              {isLocked && <Lock className="w-3 h-3" aria-hidden="true" />}
              {isComplete && <CheckCircle2 className="w-3 h-3" aria-hidden="true" />}
              {statusText}
            </span>
            {saved && saved.hoursLogged > 0 && (
              <>
                <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                <span className="text-[var(--text-muted)]">{saved.hoursLogged}h logged</span>
              </>
            )}
          </div>
          <h3 className="mt-1 font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
            {step.title}
          </h3>
        </div>
        <span className="shrink-0 text-[var(--text-muted)]">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-[var(--border-subtle)] px-5 py-5 space-y-5">
          {isLocked && (
            <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Sequential Lock:</strong>{' '}
              {stepIndex === 0
                ? 'Unlock this phase first (pass prerequisite checkpoint or acknowledge Rule 6 override).'
                : `Submit your one-sentence proof for the previous step to unlock Step ${step.id}.`}
            </div>
          )}

          {/* Structured 4 sections */}
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
              <dt className="font-display text-[11px] font-semibold text-[var(--accent-primary)]">
                Resource
              </dt>
              <dd className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                {step.resource}
              </dd>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
              <dt className="font-display text-[11px] font-semibold text-[var(--status-progress)]">
                {step.learn ? 'Learn' : 'How to study it'}
              </dt>
              <dd className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                {step.learn ?? step.how}
              </dd>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
              <dt className="font-display text-[11px] font-semibold text-[var(--text-primary)]">
                {step.doTask ? 'Do (Build or Drill)' : 'What to solve or build'}
              </dt>
              <dd className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                {step.doTask ?? step.solve}
              </dd>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
              <dt className="font-display text-[11px] font-semibold text-[var(--status-warning)]">
                {step.proofOfDone ? 'Proof of Done' : 'Done when'}
              </dt>
              <dd className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                {step.proofOfDone ?? step.done}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3.5 py-2.5">
            <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
              Study Actions for Step {step.id}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isLocked}
                onClick={() => launchStudyTimer(50, step.id)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] disabled:opacity-45 cursor-pointer"
              >
                <Timer className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                50m Focus Session
              </button>
              <button
                type="button"
                disabled={isLocked || seedingCards}
                onClick={handleSeedFlashcards}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] disabled:opacity-45 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[var(--status-warning)]" aria-hidden="true" />
                {seedingCards ? 'Seeding Cards...' : 'Seed Cards (Gemini)'}
              </button>
              <button
                type="button"
                disabled={isLocked}
                onClick={() => openMentor(step)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] disabled:opacity-45 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                Hint-Only Mentor
              </button>
            </div>
          </div>
          {seedError && (
            <p role="alert" className="text-xs text-[var(--status-warning)]">
              {seedError}
            </p>
          )}

          {/* Earned Proof Submission */}
          <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-xs font-semibold text-[var(--text-primary)]">
                Earned Proof (Anti-Vibecoding Gate)
              </h4>
              {isComplete && saved?.completedAt && (
                <span className="font-mono-num text-[11px] text-[var(--status-complete)]">
                  Verified {saved.completedAt.slice(0, 10)}
                </span>
              )}
            </div>

            {isComplete ? (
              <div className="mt-3 space-y-2.5">
                <p className="text-xs text-[var(--text-secondary)] bg-[var(--bg-surface)] rounded-lg border border-[var(--border-subtle)] p-3">
                  {saved?.proof}
                </p>
                {saved?.evidenceUrl && (
                  <a
                    href={saved.evidenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    {saved.evidenceUrl}
                  </a>
                )}
                <div>
                  <button
                    type="button"
                    onClick={() => reopenStep(step.id)}
                    className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    Edit proof or reopen step
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleProofSubmit} className="mt-3 space-y-3">
                <div>
                  <label htmlFor={`proof-${step.id}`} className="block text-xs text-[var(--text-secondary)]">
                    One-sentence proof of what you built, solved, or can explain without notes
                  </label>
                  <textarea
                    id={`proof-${step.id}`}
                    rows={2}
                    disabled={isLocked}
                    value={proofInput}
                    onChange={(e) => setProofInput(e.target.value)}
                    placeholder="e.g. Compiled hello.c with gcc -Wall, ran Python venv script, and pushed learning-journal via git CLI from memory."
                    className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] disabled:opacity-50"
                  />
                  {proofInput.trim().length > 0 && (
                    <p
                      className={`mt-1 text-[11px] ${
                        critiqueProofLocally(proofInput, step.done).strong
                          ? 'text-[var(--status-complete)]'
                          : 'text-[var(--status-warning)]'
                      }`}
                    >
                      {critiqueProofLocally(proofInput, step.done).feedback}
                    </p>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1">
                    <label htmlFor={`evidence-${step.id}`} className="block text-xs text-[var(--text-muted)]">
                      Evidence URL (optional GitHub commit, repo, or write-up)
                    </label>
                    <input
                      id={`evidence-${step.id}`}
                      type="url"
                      disabled={isLocked}
                      value={evidenceInput}
                      onChange={(e) => setEvidenceInput(e.target.value)}
                      placeholder="https://github.com/Tobilion/learning-journal"
                      className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] disabled:opacity-50"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      disabled={isLocked}
                      className="w-full sm:w-auto rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Submit Proof &amp; Complete
                    </button>
                  </div>
                </div>
                {proofError && (
                  <p role="alert" className="text-xs font-medium text-[var(--status-danger)]">
                    {proofError}
                  </p>
                )}
              </form>
            )}
          </div>

          <StepNotesAndTime
            stepId={step.id}
            phaseId={phaseId}
            notes={saved?.notes ?? ''}
            hoursLogged={saved?.hoursLogged ?? 0}
            isLocked={isLocked}
            onUpdateNotes={updateStepNotes}
            onLogTime={logStepTime}
          />
        </div>
      )}
    </article>
  );
};
