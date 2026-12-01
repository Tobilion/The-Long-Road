import React, { useMemo, useState } from 'react';
import { Bug, CheckCircle2, ChevronLeft, ChevronRight, Eye, XCircle } from 'lucide-react';
import { getTrackQuizBundle } from '../../data/quizzes';
import { useRoadmap } from '../../store/RoadmapContext';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
type LangFilter = 'all' | 'c' | 'python' | 'pytorch' | 'sql' | 'bash' | 'go';

export const SpotBugDrillView: React.FC = () => {
  const { activeRoadmap, state, recordBugDrillSolved } = useRoadmap();
  const [langFilter, setLangFilter] = useState<LangFilter>('all');
  const [index, setIndex] = useState<number>(0);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [selectedReason, setSelectedReason] = useState<number | null>(null);
  const [revealed, setRevealed] = useState<boolean>(false);

  const trackDrills = useMemo(
    () => getTrackQuizBundle(activeRoadmap.meta.id).spotBugDrills,
    [activeRoadmap.meta.id],
  );

  const availableLanguages = useMemo(() => {
    const set = new Set(trackDrills.map((d) => d.language));
    const ordered: LangFilter[] = ['all', 'go', 'c', 'python', 'pytorch', 'sql', 'bash'];
    return ordered.filter((l) => l === 'all' || set.has(l));
  }, [trackDrills]);

  const filtered = useMemo(() => {
    if (langFilter === 'all') return trackDrills;
    return trackDrills.filter((d) => d.language === langFilter);
  }, [trackDrills, langFilter]);

  const safeIndex = Math.min(index, Math.max(0, filtered.length - 1));
  const drill = filtered[safeIndex];

  const switchDrill = (nextIdx: number) => {
    setIndex(nextIdx);
    setSelectedLine(null);
    setSelectedReason(null);
    setRevealed(false);
  };

  const handleFilterChange = (lang: LangFilter) => {
    setLangFilter(lang);
    setIndex(0);
    setSelectedLine(null);
    setSelectedReason(null);
    setRevealed(false);
  };

  const handleEvaluate = () => {
    if (!drill || selectedLine === null || selectedReason === null) return;
    setRevealed(true);
    if (selectedLine === drill.bugLine && selectedReason === drill.correctIndex) {
      recordBugDrillSolved(drill.id);
    }
  };

  if (!drill) return null;

  const isAlreadySolved = state.quizStats.solvedBugIds.includes(drill.id);
  const lineCorrect = selectedLine === drill.bugLine;
  const reasonCorrect = selectedReason === drill.correctIndex;
  const fullyCorrect = lineCorrect && reasonCorrect;

  return (
    <div className="space-y-4">
      {/* Filter + Navigation */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {availableLanguages.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => handleFilterChange(lang)}
              className={`rounded-md px-2.5 py-1 font-mono-num text-xs font-medium uppercase cursor-pointer transition-colors ${
                langFilter === lang
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                  : 'bg-[var(--bg-inset)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-mono-num text-[var(--text-muted)]">
            Solved: <strong className="text-[var(--text-primary)]">{state.quizStats.solvedBugIds.length}</strong> /{' '}
            {trackDrills.length}
          </span>
          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={() => switchDrill(safeIndex - 1)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-1.5 text-[var(--text-secondary)] disabled:opacity-40 cursor-pointer"
            aria-label="Previous bug drill"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-mono-num text-[var(--text-primary)]">
            {safeIndex + 1} / {filtered.length}
          </span>
          <button
            type="button"
            disabled={safeIndex + 1 >= filtered.length}
            onClick={() => switchDrill(safeIndex + 1)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-1.5 text-[var(--text-secondary)] disabled:opacity-40 cursor-pointer"
            aria-label="Next bug drill"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Code Line Card */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Bug className="w-4 h-4 text-[var(--status-warning)]" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                {drill.title}
              </h3>
              <span className="rounded bg-[var(--bg-inset)] border border-[var(--border-subtle)] px-2 py-0.5 font-mono-num text-[11px] uppercase text-[var(--text-secondary)]">
                {drill.language} · Phase {drill.phaseId}
              </span>
              {isAlreadySolved && (
                <span className="rounded bg-[var(--status-complete)]/15 px-2 py-0.5 text-[11px] font-semibold text-[var(--status-complete)]">
                  Solved
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{drill.prompt}</p>
          </div>

          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            Reveal Solution
          </button>
        </div>

        {/* Clickable Code Lines */}
        <div className="overflow-x-auto rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] p-2 font-mono-num text-xs">
          {drill.codeLines.map((lineText, lIdx) => {
            const lineNum = lIdx + 1;
            const isSelected = selectedLine === lineNum;
            const isTrueBug = lineNum === drill.bugLine;

            let rowClass = 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]';
            if (revealed && isTrueBug) {
              rowClass = 'bg-[var(--status-complete)]/15 ring-1 ring-[var(--status-complete)]/50 text-[var(--text-primary)]';
            } else if (revealed && isSelected && !isTrueBug) {
              rowClass = 'bg-[var(--status-warning)]/15 ring-1 ring-[var(--status-warning)]/50 text-[var(--text-primary)]';
            } else if (isSelected) {
              rowClass = 'bg-[var(--accent-primary)]/15 ring-1 ring-[var(--accent-primary)]/50 text-[var(--text-primary)]';
            }

            return (
              <button
                key={lineNum}
                type="button"
                disabled={revealed}
                onClick={() => setSelectedLine(lineNum)}
                className={`flex w-full items-center gap-3 rounded px-2.5 py-1.5 text-left transition-colors ${
                  revealed ? 'cursor-default' : 'cursor-pointer'
                } ${rowClass}`}
              >
                <span className="w-5 shrink-0 text-right text-[var(--text-muted)] select-none">
                  {lineNum}
                </span>
                <code className="whitespace-pre">{lineText}</code>
                {revealed && isTrueBug && (
                  <span className="ml-auto text-[11px] font-semibold text-[var(--status-complete)]">
                    Bug Line
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Step 2: Diagnose Root Cause */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            1) Click the buggy line above ({selectedLine ? `Selected Line ${selectedLine}` : 'none selected'}) · 2) Choose why it fails:
          </p>
          <div className="grid gap-2">
            {drill.options.map((opt, oIdx) => {
              const isPicked = selectedReason === oIdx;
              const isRight = oIdx === drill.correctIndex;
              let cls = 'border-[var(--border-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-primary)]';
              if (revealed) {
                if (isRight) cls = 'border-[var(--status-complete)] bg-[var(--status-complete)]/10';
                else if (isPicked) cls = 'border-[var(--status-warning)] bg-[var(--status-warning)]/10';
              } else if (isPicked) {
                cls = 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10';
              }

              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={revealed}
                  onClick={() => setSelectedReason(oIdx)}
                  className={`flex items-start gap-2.5 rounded-lg border p-3 text-left text-xs ${
                    revealed ? 'cursor-default' : 'cursor-pointer'
                  } ${cls}`}
                >
                  <span className="font-mono-num font-bold text-[var(--accent-primary)] shrink-0">
                    {LETTERS[oIdx]}.
                  </span>
                  <span className="text-[var(--text-primary)]">{opt}</span>
                </button>
              );
            })}
          </div>
        </div>

        {!revealed && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={selectedLine === null || selectedReason === null}
              onClick={handleEvaluate}
              className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] disabled:opacity-40 cursor-pointer"
            >
              Check Bug Diagnosis
            </button>
          </div>
        )}

        {/* Full Fix & Distractor Breakdown */}
        {revealed && (
          <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] p-4 space-y-3 text-xs">
            <div className="flex items-center gap-2 font-display text-sm font-bold">
              {selectedLine !== null && selectedReason !== null ? (
                fullyCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[var(--status-complete)]" aria-hidden="true" />
                    <span className="text-[var(--status-complete)]">Exact Bug &amp; Root Cause Identified (+15 XP)</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-[var(--status-warning)]" aria-hidden="true" />
                    <span className="text-[var(--status-warning)]">
                      Bug is on Line {drill.bugLine} ({LETTERS[drill.correctIndex]})
                    </span>
                  </>
                )
              ) : (
                <span className="text-[var(--accent-primary)]">
                  Solution Breakdown — Line {drill.bugLine} ({LETTERS[drill.correctIndex]})
                </span>
              )}
            </div>

            <p className="text-[var(--text-primary)] leading-relaxed">{drill.explanation}</p>

            <div>
              <p className="font-display text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Clean Fix
              </p>
              <pre className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono-num text-xs text-[var(--status-complete)]">
                <code>{drill.fixedCode}</code>
              </pre>
            </div>

            <div className="grid gap-1.5 sm:grid-cols-2">
              {drill.distractorReasons.map((reason, rIdx) => (
                <div
                  key={rIdx}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-[var(--text-secondary)]"
                >
                  <strong className="font-mono-num text-[var(--accent-primary)]">{LETTERS[rIdx]}:</strong> {reason}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
