import React, { useMemo, useState } from 'react';
import { Brain, CheckCircle2, Eye, Trash2 } from 'lucide-react';
import { toLocalDateIso } from '../../lib/dates';
import { getDueCards, reviewFlashcard } from '../../lib/sm2';
import { useRoadmap } from '../../store/RoadmapContext';
import { FlashcardCreatePanel } from './FlashcardCreatePanel';

const GRADES = [
  { quality: 0, label: 'Again', tone: 'border-[var(--status-danger)] text-[var(--status-danger)]' },
  { quality: 3, label: 'Hard', tone: 'border-[var(--status-warning)] text-[var(--status-warning)]' },
  { quality: 4, label: 'Good', tone: 'border-[var(--accent-primary)] text-[var(--accent-primary)]' },
  { quality: 5, label: 'Easy', tone: 'border-[var(--status-complete)] text-[var(--status-complete)]' },
];

export const FlashcardsPanel: React.FC = () => {
  const { activeRoadmap, state, gradeFlashcard, deleteFlashcard } = useRoadmap();

  const todayIso = toLocalDateIso();
  const [phaseFilter, setPhaseFilter] = useState<number | 'all'>('all');
  const [revealed, setRevealed] = useState(false);
  const [showDeckList, setShowDeckList] = useState(false);

  const dueQueue = useMemo(
    () => getDueCards(state.flashcards, todayIso, phaseFilter === 'all' ? null : phaseFilter),
    [state.flashcards, todayIso, phaseFilter],
  );

  const currentCard = dueQueue[0] ?? null;

  const reviewedTodayCount = useMemo(
    () => state.flashcardReviews.filter((r) => r.date === todayIso).length,
    [state.flashcardReviews, todayIso],
  );

  const filteredDeck = useMemo(
    () =>
      phaseFilter === 'all'
        ? state.flashcards
        : state.flashcards.filter((c) => c.phaseId === phaseFilter),
    [state.flashcards, phaseFilter],
  );

  const handleGrade = (quality: number) => {
    if (!currentCard) return;
    gradeFlashcard(currentCard.id, quality);
    setRevealed(false);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <Brain className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span className="font-display font-bold text-[var(--text-primary)]">
              SM-2 Spaced Repetition
            </span>
          </div>
          <span className="font-mono-num text-[var(--accent-primary)] font-semibold">
            Due today: {dueQueue.length}
          </span>
          <span className="font-mono-num text-[var(--text-muted)]">
            Reviewed today: {reviewedTodayCount}
          </span>
          <span className="font-mono-num text-[var(--text-muted)]">
            Total in deck: {filteredDeck.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="fc-deck-filter" className="text-xs text-[var(--text-muted)]">
            Deck:
          </label>
          <select
            id="fc-deck-filter"
            value={phaseFilter}
            onChange={(e) => {
              const v = e.target.value;
              setPhaseFilter(v === 'all' ? 'all' : Number(v));
              setRevealed(false);
            }}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
          >
            <option value="all">All Phases</option>
            {activeRoadmap.phases.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code ?? `Phase ${p.id}`}: {p.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Daily Review Queue
            </h3>
            {currentCard && (
              <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                Phase {currentCard.phaseId} · Step {currentCard.stepId} · EF {currentCard.easeFactor.toFixed(2)}
              </span>
            )}
          </div>

          {currentCard ? (
            <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] p-5 space-y-4">
              <div>
                <span className="font-display text-[11px] font-semibold text-[var(--accent-primary)]">
                  Prompt (Recall From Memory)
                </span>
                <p className="mt-2 text-sm sm:text-base font-medium text-[var(--text-primary)] leading-relaxed">
                  {currentCard.front}
                </p>
              </div>

              {revealed ? (
                <div className="border-t border-[var(--border-subtle)] pt-4 space-y-4">
                  <div>
                    <span className="font-display text-[11px] font-semibold text-[var(--status-complete)]">
                      Answer &amp; Check
                    </span>
                    <p className="mt-1.5 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                      {currentCard.back}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {GRADES.map((g) => {
                      const preview = reviewFlashcard(currentCard, g.quality, todayIso);
                      return (
                        <button
                          key={g.quality}
                          type="button"
                          onClick={() => handleGrade(g.quality)}
                          className={`rounded-lg border bg-[var(--bg-surface)] px-3 py-2 text-center hover:bg-[var(--bg-elevated)] cursor-pointer ${g.tone}`}
                        >
                          <div className="font-display text-xs font-bold">{g.label}</div>
                          <div className="font-mono-num text-[10px] text-[var(--text-muted)]">
                            {preview.intervalDays}d
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    Show Answer
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-inset)] p-8 text-center space-y-2">
              <CheckCircle2 className="w-6 h-6 mx-auto text-[var(--status-complete)]" aria-hidden="true" />
              <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                {state.flashcards.length === 0
                  ? 'No flashcards yet'
                  : 'All due flashcards cleared for today'}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {state.flashcards.length === 0
                  ? 'Create one on the right or seed conceptual cards from a step Done When.'
                  : 'SM-2 has scheduled your remaining cards for future days.'}
              </p>
            </div>
          )}

          <div className="border-t border-[var(--border-subtle)] pt-3">
            <button
              type="button"
              onClick={() => setShowDeckList((prev) => !prev)}
              className="text-xs font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              {showDeckList ? 'Hide' : 'Manage'} cards in this deck ({filteredDeck.length})
            </button>

            {showDeckList && filteredDeck.length > 0 && (
              <div className="mt-3 max-h-64 overflow-y-auto space-y-2 pr-1">
                {filteredDeck.map((card) => (
                  <div
                    key={card.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3"
                  >
                    <div className="min-w-0">
                      <p className="font-mono-num text-[10px] text-[var(--text-muted)]">
                        P{card.phaseId} · Step {card.stepId} · Due {card.dueDate} · Rep {card.repetitions}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-[var(--text-primary)]">{card.front}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete card ${card.front}`}
                      onClick={() => deleteFlashcard(card.id)}
                      className="text-[var(--text-muted)] hover:text-[var(--status-danger)] shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-5">
          <FlashcardCreatePanel />
        </section>
      </div>
    </div>
  );
};
