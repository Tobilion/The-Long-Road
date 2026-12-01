import React, { useMemo, useState } from 'react';
import { Award, Copy } from 'lucide-react';
import { toLocalDateIso } from '../../lib/dates';
import { useRoadmap } from '../../store/RoadmapContext';

interface PhaseLetterFormProps {
  onCopyMarkdown: (title: string, text: string) => void;
}

export const PhaseLetterForm: React.FC<PhaseLetterFormProps> = ({ onCopyMarkdown }) => {
  const { activeProfile, activeRoadmap, state, nextAction, savePhaseLetter } = useRoadmap();
  const todayIso = toLocalDateIso();
  const defaultOperatorName = activeProfile?.name ?? activeRoadmap.meta.owner ?? 'Operator';

  const [letterPhaseId, setLetterPhaseId] = useState<number>(nextAction.phase.id);
  const existingLetter = state.phaseLetters[letterPhaseId];
  const [canDoNow, setCanDoNow] = useState<string>(existingLetter?.canDoNow ?? '');
  const [builtLinks, setBuiltLinks] = useState<string>(existingLetter?.builtLinks ?? '');
  const [stillHard, setStillHard] = useState<string>(existingLetter?.stillHard ?? '');
  const [nextChanges, setNextChanges] = useState<string>(existingLetter?.nextPhaseChanges ?? '');
  const [signedName, setSignedName] = useState<string>(
    existingLetter?.signedName ?? defaultOperatorName,
  );

  const selectedPhaseMeta = useMemo(
    () => activeRoadmap.phases.find((p) => p.id === letterPhaseId) ?? activeRoadmap.phases[0],
    [activeRoadmap.phases, letterPhaseId],
  );

  const handleChangeLetterPhase = (phaseId: number) => {
    setLetterPhaseId(phaseId);
    const saved = state.phaseLetters[phaseId];
    setCanDoNow(saved?.canDoNow ?? '');
    setBuiltLinks(saved?.builtLinks ?? '');
    setStillHard(saved?.stillHard ?? '');
    setNextChanges(saved?.nextPhaseChanges ?? '');
    setSignedName(saved?.signedName ?? defaultOperatorName);
  };

  const handleSaveLetter = (e: React.FormEvent) => {
    e.preventDefault();
    savePhaseLetter({
      phaseId: letterPhaseId,
      canDoNow: canDoNow.trim(),
      builtLinks: builtLinks.trim(),
      stillHard: stillHard.trim(),
      nextPhaseChanges: nextChanges.trim(),
      signedName: signedName.trim() || defaultOperatorName,
      signedDate: todayIso,
    });
  };

  const handleCopyLetterMd = () => {
    const md = [
      `# ${selectedPhaseMeta.code ?? `Phase ${letterPhaseId}`}: ${selectedPhaseMeta.title} — Completed`,
      `- **Completed on:** ${todayIso}`,
      `- **What I can do now that I could not do before:** ${canDoNow}`,
      `- **What I built (links):** ${builtLinks}`,
      `- **What is still hard and needs practice:** ${stillHard}`,
      `- **What I am changing for the next phase:** ${nextChanges}`,
      `- **Signed:** ${signedName} · ${todayIso}`,
    ].join('\n');
    onCopyMarkdown(`Phase ${letterPhaseId} Letter`, md);
  };

  return (
    <form
      onSubmit={handleSaveLetter}
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
            Phase Completion Certificate &amp; Letter
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Write one short markdown letter in your journal each time a phase is honestly cleared.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label="Phase completion letter phase"
            value={letterPhaseId}
            onChange={(e) => handleChangeLetterPhase(Number(e.target.value))}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
          >
            {activeRoadmap.phases.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code ?? `Phase ${p.id}`}: {p.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleCopyLetterMd}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-1.5 text-xs text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Letter MD
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="pl-cando" className="block text-[11px] text-[var(--text-muted)] mb-1">
            What I can do now that I could not do before
          </label>
          <textarea
            id="pl-cando"
            rows={3}
            value={canDoNow}
            onChange={(e) => setCanDoNow(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
        </div>
        <div>
          <label htmlFor="pl-built" className="block text-[11px] text-[var(--text-muted)] mb-1">
            What I built (GitHub links)
          </label>
          <textarea
            id="pl-built"
            rows={3}
            value={builtLinks}
            onChange={(e) => setBuiltLinks(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
        </div>
        <div>
          <label htmlFor="pl-hard" className="block text-[11px] text-[var(--text-muted)] mb-1">
            What is still hard and needs practice
          </label>
          <textarea
            id="pl-hard"
            rows={3}
            value={stillHard}
            onChange={(e) => setStillHard(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
        </div>
        <div>
          <label htmlFor="pl-next" className="block text-[11px] text-[var(--text-muted)] mb-1">
            What I am changing for the next phase
          </label>
          <textarea
            id="pl-next"
            rows={3}
            value={nextChanges}
            onChange={(e) => setNextChanges(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <label htmlFor="pl-sign" className="text-xs text-[var(--text-muted)]">
            Signature:
          </label>
          <input
            id="pl-sign"
            type="text"
            value={signedName}
            onChange={(e) => setSignedName(e.target.value)}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-1.5 font-display text-xs text-[var(--text-primary)]"
          />
          <span className="font-mono-num text-xs text-[var(--text-muted)]">· {todayIso}</span>
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
        >
          <Award className="w-3.5 h-3.5" />
          Save Phase {letterPhaseId} Certificate
        </button>
      </div>
    </form>
  );
};
