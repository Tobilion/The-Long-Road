import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Flame, X, XCircle } from 'lucide-react';
import { getTrackQuizBundle } from '../../data/quizzes';
import { isPhaseUnlocked } from '../../lib/progression';
import { buildDailyWarmupQuiz } from '../../lib/quiz';
import { playCockpitSound } from '../../lib/sound';
import { useRoadmap } from '../../store/RoadmapContext';

interface WeakSpotRetestModalProps {
  open: boolean;
  targetPhaseId: number | null;
  title: string;
  onClose: () => void;
}

export const WeakSpotRetestModal: React.FC<WeakSpotRetestModalProps> = ({
  open,
  targetPhaseId,
  title,
  onClose,
}) => {
  const {
    activeRoadmap,
    state,
    recordQuizQuestionOutcome,
    completeDailyWarmup,
    launchQuizArena,
  } = useRoadmap();

  const [idx, setIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const questions = useMemo(() => {
    if (!open) return [];
    const bundle = getTrackQuizBundle(activeRoadmap.meta.id);
    if (targetPhaseId !== null) {
      const missed = bundle.mcqQuestions.filter(
        (q) =>
          q.phaseId === targetPhaseId &&
          state.quizStats.missedQuestionIds.includes(q.id),
      );
      const rest = bundle.mcqQuestions.filter(
        (q) =>
          q.phaseId === targetPhaseId &&
          !state.quizStats.missedQuestionIds.includes(q.id),
      );
      const combined = [...missed, ...rest].slice(0, 3);
      if (combined.length > 0) return combined;
    }
    const unlockedIds = activeRoadmap.phases
      .filter((p) => isPhaseUnlocked(p.id, activeRoadmap.phases, state, activeRoadmap.meta.id).unlocked)
      .map((p) => p.id);
    return buildDailyWarmupQuiz(
      bundle.mcqQuestions,
      unlockedIds,
      state.quizStats.missedQuestionIds,
      state.quizStats.masteredQuestionIds,
      3,
    );
  }, [open, targetPhaseId, activeRoadmap, state]);

  useEffect(() => {
    if (open) {
      setIdx(0);
      setSelectedChoice(null);
      setScore(0);
      setFinished(false);
    }
  }, [open, targetPhaseId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || questions.length === 0) return null;

  const current = questions[Math.min(idx, questions.length - 1)];

  const handleSelect = (choiceIdx: number) => {
    if (selectedChoice !== null) return;
    setSelectedChoice(choiceIdx);
    const correct = choiceIdx === current.correctIndex;
    if (correct) {
      setScore((s) => s + 1);
      playCockpitSound('success', state.soundEnabled !== false);
    }
    recordQuizQuestionOutcome(current, correct, true);
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      setFinished(true);
      completeDailyWarmup();
    } else {
      setIdx((i) => i + 1);
      setSelectedChoice(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="weakspot-retest-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl max-h-[86vh] overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-6 py-4">
          <div className="min-w-0">
            <p className="font-mono-num text-[11px] font-semibold text-[var(--accent-primary)]">
              Targeted 3-Question Micro-Retest
            </p>
            <h2 id="weakspot-retest-title" className="font-display text-sm sm:text-base font-bold truncate">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close micro-retest"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4 text-xs">
          {finished ? (
            <div className="space-y-4 text-center py-4">
              <Flame className="w-8 h-8 mx-auto text-[var(--status-complete)]" aria-hidden="true" />
              <div>
                <h3 className="font-display text-lg font-bold">
                  Micro-Retest Complete: {score} / {questions.length}
                </h3>
                <p className="mt-1 text-[var(--text-secondary)]">
                  Cleared concepts updated in your queue. Any misses were saved to SM-2 Flashcards.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    launchQuizArena('warmup', targetPhaseId ?? undefined);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  Open Full Quiz Arena
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 font-semibold text-[var(--accent-contrast)] cursor-pointer"
                >
                  Back to Mission Control
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between font-mono-num text-[11px] text-[var(--text-muted)]">
                <span>
                  Question {idx + 1} of {questions.length} · Step {current.stepId}
                </span>
                <span>{current.topic}</span>
              </div>

              <p className="text-sm font-medium text-[var(--text-primary)] leading-relaxed">
                {current.question}
              </p>

              {current.codeSnippet && (
                <pre className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 font-mono-num text-[11px] text-[var(--text-primary)]">
                  <code>{current.codeSnippet}</code>
                </pre>
              )}

              <div className="space-y-2">
                {current.options.map((opt, optIdx) => {
                  const answered = selectedChoice !== null;
                  const isCorrect = optIdx === current.correctIndex;
                  const isPicked = optIdx === selectedChoice;
                  let borderCls = 'border-[var(--border-subtle)] bg-[var(--bg-inset)] hover:border-[var(--border-strong)]';
                  if (answered) {
                    if (isCorrect) {
                      borderCls = 'border-[var(--status-complete)] bg-[var(--status-complete)]/10';
                    } else if (isPicked) {
                      borderCls = 'border-[var(--status-danger)] bg-[var(--status-danger)]/10';
                    }
                  }
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={answered}
                      onClick={() => handleSelect(optIdx)}
                      className={`w-full flex items-start justify-between gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer disabled:cursor-default ${borderCls}`}
                    >
                      <span>
                        <strong className="font-mono-num text-[var(--accent-primary)] mr-2">
                          {String.fromCharCode(65 + optIdx)}.
                        </strong>
                        {opt}
                      </span>
                      {answered && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-[var(--status-complete)] shrink-0 mt-0.5" />
                      )}
                      {answered && isPicked && !isCorrect && (
                        <XCircle className="w-4 h-4 text-[var(--status-danger)] shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedChoice !== null && (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 space-y-2">
                  <p className="text-[var(--text-primary)] leading-relaxed">{current.explanation}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    <strong className="text-[var(--text-secondary)]">Check:</strong> {current.verifyCheck}
                  </p>
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 font-semibold text-[var(--accent-contrast)] cursor-pointer"
                    >
                      {idx + 1 >= questions.length ? 'Finish Retest' : 'Next Question'}
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
