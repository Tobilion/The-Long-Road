import React, { useMemo, useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { useRoadmap } from '../../store/RoadmapContext';

export const FlashcardCreatePanel: React.FC = () => {
  const { activeRoadmap, nextAction, addFlashcards, pushToast } = useRoadmap();

  const [newPhaseId, setNewPhaseId] = useState<number>(nextAction.phase.id);
  const [newStepId, setNewStepId] = useState<string>(nextAction.step.id);
  const [frontInput, setFrontInput] = useState('');
  const [backInput, setBackInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [seedStepId, setSeedStepId] = useState<string>(nextAction.step.id);
  const [seeding, setSeeding] = useState(false);
  const [seedError, setSeedError] = useState<string | null>(null);

  const stepOptionsForPhase = useMemo(() => {
    const phase =
      activeRoadmap.phases.find((p) => p.id === newPhaseId) ?? activeRoadmap.phases[0];
    return phase.steps;
  }, [activeRoadmap.phases, newPhaseId]);

  const allStepOptions = useMemo(
    () =>
      activeRoadmap.phases.flatMap((phase) =>
        phase.steps.map((step) => ({
          phaseId: phase.id,
          step,
          label: `${phase.code ?? `P${phase.id}`} · Step ${step.id}: ${step.title}`,
        })),
      ),
    [activeRoadmap.phases],
  );

  const handlePhaseSelect = (phaseId: number) => {
    setNewPhaseId(phaseId);
    const phase = activeRoadmap.phases.find((p) => p.id === phaseId);
    if (phase?.steps[0]) {
      setNewStepId(phase.steps[0].id);
    }
  };

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!frontInput.trim() || !backInput.trim()) {
      setFormError('Both Front (question) and Back (explanation) are required.');
      return;
    }
    addFlashcards([
      {
        phaseId: newPhaseId,
        stepId: newStepId,
        front: frontInput.trim(),
        back: backInput.trim(),
      },
    ]);
    setFrontInput('');
    setBackInput('');
    pushToast({
      title: 'Flashcard created',
      detail: `Added to Phase ${newPhaseId} (Step ${newStepId}) due today.`,
      variant: 'success',
    });
  };

  const handleSeedWithGemini = async () => {
    const match = allStepOptions.find((item) => item.step.id === seedStepId);
    if (!match) return;
    setSeedError(null);
    setSeeding(true);
    try {
      const resp = await fetch('/api/flashcards/seed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stepId: match.step.id,
          stepTitle: match.step.title,
          resource: match.step.resource,
          how: match.step.how,
          solve: match.step.solve,
          done: match.step.done,
        }),
      });
      const payload = (await resp.json()) as {
        cards?: { front: string; back: string }[];
        error?: string;
      };
      if (!resp.ok || !payload.cards) {
        setSeedError(payload.error ?? 'Gemini could not seed cards right now.');
        return;
      }
      addFlashcards(
        payload.cards.map((c) => ({
          phaseId: match.phaseId,
          stepId: match.step.id,
          front: c.front,
          back: c.back,
        })),
      );
      pushToast({
        title: `Seeded ${payload.cards.length} flashcards via Gemini`,
        detail: `Added to Phase ${match.phaseId} Step ${match.step.id}.`,
        variant: 'success',
      });
    } catch {
      setSeedError('Offline or server unreachable. Create cards manually above.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleCreateCard}
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3"
      >
        <div className="flex items-center gap-2">
          <Plus className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Add Flashcard Manually (100% Offline)
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="fc-phase" className="block text-[11px] text-[var(--text-muted)] mb-1">
              Phase
            </label>
            <select
              id="fc-phase"
              value={newPhaseId}
              onChange={(e) => handlePhaseSelect(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              {activeRoadmap.phases.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code ?? `Phase ${p.id}`}: {p.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="fc-step" className="block text-[11px] text-[var(--text-muted)] mb-1">
              Step
            </label>
            <select
              id="fc-step"
              value={newStepId}
              onChange={(e) => setNewStepId(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              {stepOptionsForPhase.map((s) => (
                <option key={s.id} value={s.id}>
                  Step {s.id}: {s.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="fc-front" className="block text-[11px] text-[var(--text-muted)] mb-1">
            Front (Question)
          </label>
          <textarea
            id="fc-front"
            rows={2}
            value={frontInput}
            onChange={(e) => setFrontInput(e.target.value)}
            placeholder="e.g. Why is a dangling pointer dangerous after free(p)?"
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        <div>
          <label htmlFor="fc-back" className="block text-[11px] text-[var(--text-muted)] mb-1">
            Back (Explanation)
          </label>
          <textarea
            id="fc-back"
            rows={3}
            value={backInput}
            onChange={(e) => setBackInput(e.target.value)}
            placeholder="p still holds the freed heap address; dereferencing causes UB. Set p = NULL."
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        {formError && (
          <p role="alert" className="text-xs text-[var(--status-danger)]">
            {formError}
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
        >
          Add Card To Queue
        </button>
      </form>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--status-warning)]" aria-hidden="true" />
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Seed From Step &ldquo;Done When&rdquo; (Gemini)
          </h3>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Generates 4 conceptual active-recall cards via server-side Gemini without spoiling exercises.
        </p>
        <select
          aria-label="Choose step to seed flashcards"
          value={seedStepId}
          onChange={(e) => setSeedStepId(e.target.value)}
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
        >
          {allStepOptions.map((item) => (
            <option key={item.step.id} value={item.step.id}>
              {item.label}
            </option>
          ))}
        </select>

        {seedError && (
          <p role="alert" className="text-xs text-[var(--status-warning)]">
            {seedError}
          </p>
        )}

        <button
          type="button"
          disabled={seeding}
          onClick={handleSeedWithGemini}
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] disabled:opacity-50 cursor-pointer"
        >
          {seeding ? 'Generating 4 cards...' : 'Seed 4 Cards with Gemini'}
        </button>
      </div>
    </div>
  );
};
