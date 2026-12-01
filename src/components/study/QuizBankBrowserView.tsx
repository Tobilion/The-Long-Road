import React, { useMemo, useState } from 'react';
import { BookmarkPlus, BookOpen, ChevronDown, ChevronUp, Search } from 'lucide-react';
import { getTrackQuizBundle } from '../../data/quizzes';
import { useRoadmap } from '../../store/RoadmapContext';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export const QuizBankBrowserView: React.FC = () => {
  const { activeRoadmap, state, createFlashcardFromQuestion } = useRoadmap();
  const [phaseFilter, setPhaseFilter] = useState<number>(-1);
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Core' | 'Applied' | 'Boss'>('All');
  const [search, setSearch] = useState<string>('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [expandAll, setExpandAll] = useState<boolean>(false);

  const trackQuestions = useMemo(
    () => getTrackQuizBundle(activeRoadmap.meta.id).mcqQuestions,
    [activeRoadmap.meta.id],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return trackQuestions.filter((q) => {
      if (phaseFilter !== -1 && q.phaseId !== phaseFilter) return false;
      if (difficultyFilter !== 'All' && q.difficulty !== difficultyFilter) return false;
      if (!query) return true;
      return (
        q.topic.toLowerCase().includes(query) ||
        q.question.toLowerCase().includes(query) ||
        q.explanation.toLowerCase().includes(query)
      );
    });
  }, [trackQuestions, phaseFilter, difficultyFilter, search]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search topic, concept, or explanation..."
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] pl-8 pr-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          <select
            value={phaseFilter}
            onChange={(e) => setPhaseFilter(Number(e.target.value))}
            aria-label="Filter bank by phase"
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
          >
            <option value={-1}>
              All {activeRoadmap.phases.length} Phases ({trackQuestions.length})
            </option>
            {activeRoadmap.phases.map((p) => {
              const code = p.code ?? `${activeRoadmap.meta.phasePrefix}${p.id}`;
              return (
                <option key={p.id} value={p.id}>
                  {code}: {p.title.replace(/^Phase [PDN]?\d+:\s*/, '').slice(0, 28)}
                </option>
              );
            })}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as typeof difficultyFilter)}
            aria-label="Filter bank by difficulty"
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
          >
            <option value="All">All Tiers</option>
            <option value="Core">Core</option>
            <option value="Applied">Applied</option>
            <option value="Boss">Boss</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setExpandAll((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          {expandAll ? 'Collapse All Answers' : `Expand All Answers (${filtered.length})`}
        </button>
      </div>

      {/* Question Cards */}
      <div className="space-y-2.5">
        {filtered.map((q, idx) => {
          const isOpen = expandAll || Boolean(expandedIds[q.id]);
          const isMissed = state.quizStats.missedQuestionIds.includes(q.id);
          const isMastered = state.quizStats.masteredQuestionIds.includes(q.id);

          return (
            <div
              key={q.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono-num text-[11px]">
                    <span className="font-bold text-[var(--accent-primary)]">#{idx + 1}</span>
                    <span className="rounded bg-[var(--bg-inset)] border border-[var(--border-subtle)] px-1.5 py-0.5 text-[var(--text-secondary)]">
                      {activeRoadmap.meta.phasePrefix}{q.phaseId} · {q.stepId}
                    </span>
                    <span className="font-sans font-semibold text-[var(--text-primary)]">{q.topic}</span>
                    <span className="text-[var(--text-muted)]">[{q.difficulty}]</span>
                    {isMissed && (
                      <span className="rounded bg-[var(--status-warning)]/15 px-1.5 py-0.5 text-[var(--status-warning)] font-semibold">
                        Missed
                      </span>
                    )}
                    {isMastered && (
                      <span className="rounded bg-[var(--status-complete)]/15 px-1.5 py-0.5 text-[var(--status-complete)] font-semibold">
                        Mastered
                      </span>
                    )}
                  </div>
                  <p className="font-display text-sm font-bold text-[var(--text-primary)]">{q.question}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => createFlashcardFromQuestion(q)}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                    Card
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleExpand(q.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] cursor-pointer"
                  >
                    {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    {isOpen ? 'Hide' : 'Answer'}
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5 space-y-2.5">
                  <p className="text-[var(--status-complete)] font-semibold">
                    Answer ({LETTERS[q.correctIndex]}): {q.options[q.correctIndex]}
                  </p>
                  <p className="text-[var(--text-primary)] leading-relaxed">{q.explanation}</p>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {q.distractorReasons.map((reason, rIdx) => (
                      <div
                        key={rIdx}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[var(--text-secondary)]"
                      >
                        <strong className="font-mono-num text-[var(--accent-primary)]">{LETTERS[rIdx]}:</strong>{' '}
                        {reason}
                      </div>
                    ))}
                  </div>
                  <p className="text-[var(--text-muted)]">
                    <strong>Verify:</strong> {q.verifyCheck}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
