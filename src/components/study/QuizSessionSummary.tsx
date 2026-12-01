import React from 'react';
import { Award } from 'lucide-react';
import { BOSS_QUIZ_PASS_THRESHOLD } from '../../lib/quiz';
import type { QuizQuestion } from '../../types/roadmap';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

interface QuizSessionSummaryProps {
  mode: 'boss' | 'warmup';
  selectedPhaseId: number;
  questions: QuizQuestion[];
  answers: Record<string, number>;
  dailyWarmupsCompleted: number;
  onRestart: () => void;
}

export const QuizSessionSummary: React.FC<QuizSessionSummaryProps> = ({
  mode,
  selectedPhaseId,
  questions,
  answers,
  dailyWarmupsCompleted,
  onRestart,
}) => {
  const scoreCount = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0,
  );
  const ratio = questions.length > 0 ? scoreCount / questions.length : 0;
  const passedBoss = ratio >= BOSS_QUIZ_PASS_THRESHOLD;

  return (
    <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-3">
          <Award
            className={`w-7 h-7 ${
              passedBoss || mode === 'warmup'
                ? 'text-[var(--status-complete)]'
                : 'text-[var(--status-warning)]'
            }`}
            aria-hidden="true"
          />
          <div>
            <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {mode === 'boss'
                ? passedBoss
                  ? `Phase ${selectedPhaseId} Boss Quiz Passed`
                  : `Phase ${selectedPhaseId} Boss Quiz: Keep Sharpening`
                : '5-Minute Daily Warm-Up Complete'}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Score: <strong className="font-mono-num">{scoreCount} / {questions.length}</strong> ({Math.round(ratio * 100)}%) ·{' '}
              {mode === 'boss' ? 'Passing bar is 75%+' : `Warm-ups logged: ${dailyWarmupsCompleted}`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRestart}
          className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:opacity-90 cursor-pointer"
        >
          Run Another Set
        </button>
      </div>

      <div className="space-y-3">
        <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Session Breakdown &amp; Key Takeaways
        </h4>
        {questions.map((q, idx) => {
          const picked = answers[q.id];
          const ok = picked === q.correctIndex;
          return (
            <div
              key={q.id}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5 text-xs space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-[var(--text-primary)]">
                  {idx + 1}. [{q.topic}] {q.question}
                </p>
                <span
                  className={`font-mono-num shrink-0 font-semibold ${
                    ok ? 'text-[var(--status-complete)]' : 'text-[var(--status-warning)]'
                  }`}
                >
                  {ok ? 'Correct' : 'Missed -> Flashcard'}
                </span>
              </div>
              <p className="text-[var(--text-secondary)]">
                <strong>Answer ({LETTERS[q.correctIndex]}):</strong> {q.options[q.correctIndex]}
              </p>
              <p className="text-[var(--text-muted)]">{q.explanation}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
