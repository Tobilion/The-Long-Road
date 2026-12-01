import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  CheckCircle2,
  Flame,
  FlaskConical,
  HelpCircle,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { getTrackQuizBundle } from '../../data/quizzes';
import { buildDailyWarmupQuiz, buildPhaseBossQuiz } from '../../lib/quiz';
import { isPhaseUnlocked } from '../../lib/progression';
import { useRoadmap } from '../../store/RoadmapContext';
import type { QuizQuestion } from '../../types/roadmap';
import { QuizSessionSummary } from './QuizSessionSummary';

interface QuizQuestionRunnerProps {
  mode: 'boss' | 'warmup';
  initialPhaseId?: number;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export const QuizQuestionRunner: React.FC<QuizQuestionRunnerProps> = ({
  mode,
  initialPhaseId,
}) => {
  const {
    activeRoadmap,
    state,
    recordQuizQuestionOutcome,
    finishPhaseBossQuiz,
    completeDailyWarmup,
    createFlashcardFromQuestion,
  } = useRoadmap();

  const roadmapId = activeRoadmap.meta.id;
  const phases = activeRoadmap.phases;
  const trackQuestions = useMemo(() => getTrackQuizBundle(roadmapId).mcqQuestions, [roadmapId]);

  const [selectedPhaseId, setSelectedPhaseId] = useState<number>(
    initialPhaseId ?? state.activePhaseId ?? 0,
  );
  const [questionLimit, setQuestionLimit] = useState<number>(8);
  const [sessionSeed, setSessionSeed] = useState<number>(1);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [autoCardCreated, setAutoCardCreated] = useState<boolean>(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState<boolean>(false);

  useEffect(() => {
    setSelectedPhaseId(initialPhaseId ?? state.activePhaseId ?? 0);
    setCurrentIdx(0);
    setSelectedOption(null);
    setAutoCardCreated(false);
    setAnswers({});
    setFinished(false);
  }, [initialPhaseId, mode, roadmapId, state.activePhaseId]);

  const unlockedPhaseIds = useMemo(
    () =>
      phases
        .filter((p) => isPhaseUnlocked(p.id, phases, state, roadmapId).unlocked)
        .map((p) => p.id),
    [phases, state, roadmapId],
  );

  const questions: QuizQuestion[] = useMemo(() => {
    if (mode === 'warmup') {
      return buildDailyWarmupQuiz(
        trackQuestions,
        unlockedPhaseIds,
        state.quizStats.missedQuestionIds,
        state.quizStats.masteredQuestionIds,
        5,
      );
    }
    return buildPhaseBossQuiz(
      selectedPhaseId,
      trackQuestions,
      state.quizStats.missedQuestionIds,
      state.quizStats.masteredQuestionIds,
      questionLimit,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, selectedPhaseId, questionLimit, sessionSeed, roadmapId, trackQuestions]);

  const resetSession = (newPhaseId?: number, newLimit?: number) => {
    if (typeof newPhaseId === 'number') setSelectedPhaseId(newPhaseId);
    if (typeof newLimit === 'number') setQuestionLimit(newLimit);
    setSessionSeed((n) => n + 1);
    setCurrentIdx(0);
    setSelectedOption(null);
    setAutoCardCreated(false);
    setAnswers({});
    setFinished(false);
  };

  const currentQuestion = questions[currentIdx];

  const handleSelectOption = (optIdx: number) => {
    if (!currentQuestion || selectedOption !== null) return;
    setSelectedOption(optIdx);
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIdx }));
    const isCorrect = optIdx === currentQuestion.correctIndex;
    const res = recordQuizQuestionOutcome(currentQuestion, isCorrect, true);
    setAutoCardCreated(!isCorrect && res.flashcardAdded);
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      const score = questions.reduce(
        (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
        0,
      );
      if (mode === 'boss') {
        finishPhaseBossQuiz(selectedPhaseId, score, questions.length);
      } else {
        completeDailyWarmup();
      }
      setFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      setAutoCardCreated(false);
    }
  };

  const phaseBest = state.quizStats.phaseBestScores[selectedPhaseId];

  return (
    <div className="space-y-4">
      {/* Mode Configuration Bar */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
        {mode === 'boss' ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Phase:
              <select
                value={selectedPhaseId}
                onChange={(e) => resetSession(Number(e.target.value), questionLimit)}
                className="ml-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
              >
                {phases.map((p) => {
                  const qCount = trackQuestions.filter((q) => q.phaseId === p.id).length;
                  const code = p.code ?? `${activeRoadmap.meta.phasePrefix}${p.id}`;
                  return (
                    <option key={p.id} value={p.id}>
                      {code} ({qCount} Qs) — {p.title.replace(/^Phase [PDN]?\d+:\s*/, '').slice(0, 34)}
                    </option>
                  );
                })}
              </select>
            </label>

            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-0.5 text-xs">
              {[5, 8, 0].map((limitVal) => (
                <button
                  key={limitVal}
                  type="button"
                  onClick={() => resetSession(selectedPhaseId, limitVal)}
                  className={`rounded-md px-2.5 py-1 font-medium cursor-pointer transition-colors ${
                    questionLimit === limitVal
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {limitVal === 0 ? 'All' : `${limitVal} Qs`}
                </button>
              ))}
            </div>

            {phaseBest && (
              <span
                className={`font-mono-num text-[11px] font-semibold px-2.5 py-1 rounded-md border ${
                  phaseBest.passed
                    ? 'border-[var(--status-complete)]/40 text-[var(--status-complete)] bg-[var(--status-complete)]/10'
                    : 'border-[var(--border-subtle)] text-[var(--text-muted)] bg-[var(--bg-inset)]'
                }`}
              >
                Best: {phaseBest.score}/{phaseBest.total} ({phaseBest.passed ? 'PASSED' : 'Retry >=75%'})
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
            <Flame className="w-4 h-4 text-[var(--status-warning)] shrink-0" aria-hidden="true" />
            <span>
              <strong>5-Minute Warm-Up:</strong> Prioritizes your missed concepts first, then unlocked phases ({unlockedPhaseIds.join(', ')}). Wrong answers auto-generate SM-2 flashcards.
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => resetSession()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Restart Session
        </button>
      </div>

      {/* Empty Guard */}
      {questions.length === 0 && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--text-muted)]">
          No diagnostic questions mapped to this specific phase yet — choose another phase or run the Full Answer Bank.
        </div>
      )}

      {/* Finished Summary Screen */}
      {finished && questions.length > 0 && (
        <QuizSessionSummary
          mode={mode}
          selectedPhaseId={selectedPhaseId}
          questions={questions}
          answers={answers}
          dailyWarmupsCompleted={state.quizStats.dailyWarmupsCompleted}
          onRestart={() => resetSession()}
        />
      )}

      {/* Active Question Runner */}
      {!finished && currentQuestion && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          {/* Progress Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono-num font-bold text-[var(--accent-primary)]">
                Q {currentIdx + 1} / {questions.length}
              </span>
              <span className="rounded bg-[var(--bg-inset)] border border-[var(--border-subtle)] px-2 py-0.5 font-mono-num text-[11px] text-[var(--text-secondary)]">
                {activeRoadmap.meta.phasePrefix}{currentQuestion.phaseId} · Step {currentQuestion.stepId}
              </span>
              <span className="rounded bg-[var(--bg-inset)] border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)]">
                {currentQuestion.topic}
              </span>
              <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                [{currentQuestion.difficulty}]
              </span>
            </div>
            <button
              type="button"
              onClick={() => createFlashcardFromQuestion(currentQuestion)}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <BookmarkPlus className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              Save to Flashcards
            </button>
          </div>

          {/* Question Text + Optional Code */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-[var(--text-primary)] leading-snug">
              {currentQuestion.question}
            </h3>
            {currentQuestion.codeSnippet && (
              <pre className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5 font-mono-num text-xs text-[var(--text-primary)]">
                <code>{currentQuestion.codeSnippet}</code>
              </pre>
            )}
          </div>

          {/* 4 Options */}
          <div className="space-y-2">
            {currentQuestion.options.map((optText, idx) => {
              const revealed = selectedOption !== null;
              const isCorrectOpt = idx === currentQuestion.correctIndex;
              const isPicked = idx === selectedOption;

              let borderClass =
                'border-[var(--border-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-primary)]';
              if (revealed) {
                if (isCorrectOpt) {
                  borderClass =
                    'border-[var(--status-complete)] bg-[var(--status-complete)]/10 text-[var(--text-primary)]';
                } else if (isPicked) {
                  borderClass =
                    'border-[var(--status-warning)] bg-[var(--status-warning)]/10 text-[var(--text-primary)]';
                } else {
                  borderClass = 'border-[var(--border-subtle)] bg-[var(--bg-inset)] opacity-75';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex w-full items-start gap-3 rounded-lg border p-3.5 text-left text-xs transition-colors ${
                    revealed ? 'cursor-default' : 'cursor-pointer'
                  } ${borderClass}`}
                >
                  <span className="font-mono-num font-bold text-[var(--accent-primary)] shrink-0 mt-0.5">
                    {LETTERS[idx]}.
                  </span>
                  <span className="flex-1 text-[var(--text-primary)] leading-relaxed">{optText}</span>
                  {revealed && isCorrectOpt && (
                    <CheckCircle2 className="w-4 h-4 text-[var(--status-complete)] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  {revealed && isPicked && !isCorrectOpt && (
                    <XCircle className="w-4 h-4 text-[var(--status-warning)] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Rich Multi-Layer Explanation Panel */}
          {selectedOption !== null && (
            <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] p-4 space-y-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-sm font-bold">
                  {selectedOption === currentQuestion.correctIndex ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[var(--status-complete)]" aria-hidden="true" />
                      <span className="text-[var(--status-complete)]">Correct (+15 XP)</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-[var(--status-warning)]" aria-hidden="true" />
                      <span className="text-[var(--status-warning)]">
                        Not quite — Answer is {LETTERS[currentQuestion.correctIndex]}
                      </span>
                    </>
                  )}
                </div>
                {autoCardCreated && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-primary)]">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    Auto-added to SM-2 Flashcards
                  </span>
                )}
              </div>

              <p className="text-[var(--text-primary)] leading-relaxed">
                <strong>Deep Explanation:</strong> {currentQuestion.explanation}
              </p>

              {/* All 4 Option Analyses */}
              <div className="space-y-1.5">
                <p className="font-display text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Why Every Option Works or Traps You
                </p>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {currentQuestion.distractorReasons.map((reason, rIdx) => {
                    const isRight = rIdx === currentQuestion.correctIndex;
                    return (
                      <div
                        key={rIdx}
                        className={`rounded-lg border px-3 py-2 leading-relaxed ${
                          isRight
                            ? 'border-[var(--status-complete)]/40 bg-[var(--bg-surface)] text-[var(--text-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <strong className="font-mono-num text-[var(--accent-primary)]">{LETTERS[rIdx]}:</strong>{' '}
                        {reason}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
                <p className="inline-flex items-start gap-1.5 text-[var(--text-secondary)] flex-1 min-w-[220px]">
                  <FlaskConical className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong>Verify Yourself:</strong> {currentQuestion.verifyCheck}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:opacity-90 cursor-pointer shrink-0"
                >
                  {currentIdx + 1 >= questions.length ? 'Finish & Score' : 'Next Question'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
