import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Keyboard,
  RotateCcw,
  XCircle,
  Zap,
} from 'lucide-react';
import { getTrackQuizBundle } from '../../data/quizzes';
import { gradeRecallAnswer } from '../../lib/quiz';
import { useRoadmap } from '../../store/RoadmapContext';

export const RecallAndDsaSpeedView: React.FC = () => {
  const { activeRoadmap, state, recordRecallDrillSolved, recordDsaSpeedSolved } = useRoadmap();
  const [subTab, setSubTab] = useState<'recall' | 'dsa-speed'>('recall');

  const bundle = useMemo(
    () => getTrackQuizBundle(activeRoadmap.meta.id),
    [activeRoadmap.meta.id],
  );
  const trackRecall = bundle.recallDrills;
  const trackDsa = bundle.dsaSpeedDrills;

  // Exact Recall state
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [recIdx, setRecIdx] = useState<number>(0);
  const [userInput, setUserInput] = useState<string>('');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [recallResult, setRecallResult] = useState<'idle' | 'correct' | 'wrong' | 'revealed'>('idle');

  // DSA Speed state
  const [dsaIdx, setDsaIdx] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(45);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [dsaPicked, setDsaPicked] = useState<number | null>(null);

  const availableCategories = useMemo(() => {
    const present = new Set(trackRecall.map((r) => r.category));
    const ordered = [
      'All',
      'Platform & Go',
      'Terminal & Git',
      'C & Memory',
      'Tensor Shapes & ML',
      'Security & Networks',
    ];
    return ordered.filter((c) => c === 'All' || present.has(c as typeof trackRecall[number]['category']));
  }, [trackRecall]);

  const filteredRecall = useMemo(() => {
    if (categoryFilter === 'All') return trackRecall;
    return trackRecall.filter((r) => r.category === categoryFilter);
  }, [trackRecall, categoryFilter]);

  const safeRecIdx = Math.min(recIdx, Math.max(0, filteredRecall.length - 1));
  const recallItem = filteredRecall[safeRecIdx];
  const dsaItem = trackDsa[Math.min(dsaIdx, Math.max(0, trackDsa.length - 1))];

  useEffect(() => {
    if (subTab !== 'dsa-speed' || !timerRunning || dsaPicked !== null) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [subTab, timerRunning, secondsLeft, dsaPicked]);

  const switchRecall = (nextIdx: number) => {
    setRecIdx(nextIdx);
    setUserInput('');
    setShowHint(false);
    setRecallResult('idle');
  };

  const handleGradeRecall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recallItem) return;
    const check = gradeRecallAnswer(userInput, recallItem.acceptedAnswers);
    if (check.correct) {
      setRecallResult('correct');
      recordRecallDrillSolved(recallItem.id);
    } else {
      setRecallResult('wrong');
    }
  };

  const switchDsa = (nextIdx: number) => {
    setDsaIdx(nextIdx);
    setSecondsLeft(45);
    setTimerRunning(true);
    setDsaPicked(null);
  };

  const handlePickDsa = (optIdx: number) => {
    if (!dsaItem || dsaPicked !== null) return;
    setDsaPicked(optIdx);
    setTimerRunning(false);
    if (optIdx === dsaItem.correctIndex) {
      recordDsaSpeedSolved(dsaItem.id);
    }
  };

  return (
    <div className="space-y-4">
      {/* Sub-mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab('recall')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors ${
              subTab === 'recall'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                : 'bg-[var(--bg-inset)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
            Exact Recall ({trackRecall.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab('dsa-speed');
              if (dsaPicked === null) setTimerRunning(true);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors ${
              subTab === 'dsa-speed'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                : 'bg-[var(--bg-inset)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            45s DSA Pattern Speed ({trackDsa.length})
          </button>
        </div>

        <span className="font-mono-num text-xs text-[var(--text-muted)]">
          Recall Solved: <strong className="text-[var(--text-primary)]">{state.quizStats.solvedRecallIds.length}</strong>/{trackRecall.length} · DSA Speed:{' '}
          <strong className="text-[var(--text-primary)]">{state.quizStats.solvedDsaSpeedIds.length}</strong>/{trackDsa.length}
        </span>
      </div>

      {/* Mode A: Exact Command & Tensor-Shape Recall */}
      {subTab === 'recall' && recallItem && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(cat);
                    setRecIdx(0);
                    setUserInput('');
                    setShowHint(false);
                    setRecallResult('idle');
                  }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                      : 'bg-[var(--bg-inset)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                disabled={safeRecIdx === 0}
                onClick={() => switchRecall(safeRecIdx - 1)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-1.5 disabled:opacity-40 cursor-pointer"
                aria-label="Previous recall drill"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono-num">
                {safeRecIdx + 1} / {filteredRecall.length}
              </span>
              <button
                type="button"
                disabled={safeRecIdx + 1 >= filteredRecall.length}
                onClick={() => switchRecall(safeRecIdx + 1)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-1.5 disabled:opacity-40 cursor-pointer"
                aria-label="Next recall drill"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <span className="font-mono-num text-[11px] font-semibold text-[var(--accent-primary)]">
              Phase {recallItem.phaseId} · {recallItem.category}
            </span>
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              {recallItem.prompt}
            </h3>
          </div>

          <form onSubmit={handleGradeRecall} className="space-y-3">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Type exact command, formula, or tensor shape from memory (no hints needed)..."
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3.5 py-2.5 font-mono-num text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:opacity-90 cursor-pointer"
              >
                Check Recall
              </button>
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {showHint ? 'Hide Syntax Hint' : 'Show Syntax Hint'}
              </button>
              <button
                type="button"
                onClick={() => setRecallResult('revealed')}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                Show Answer
              </button>
            </div>
          </form>

          {showHint && (
            <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 font-mono-num text-xs text-[var(--accent-primary)]">
              Syntax Pattern: {recallItem.syntaxHint}
            </p>
          )}

          {recallResult !== 'idle' && (
            <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] p-4 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 font-display text-sm font-bold">
                {recallResult === 'correct' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[var(--status-complete)]" aria-hidden="true" />
                    <span className="text-[var(--status-complete)]">Exact Recall Verified (+15 XP)</span>
                  </>
                ) : recallResult === 'wrong' ? (
                  <>
                    <XCircle className="w-4 h-4 text-[var(--status-warning)]" aria-hidden="true" />
                    <span className="text-[var(--status-warning)]">Not exact yet — compare carefully</span>
                  </>
                ) : (
                  <span className="text-[var(--accent-primary)]">Canonical Answer &amp; Breakdown</span>
                )}
              </div>

              <p className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono-num font-semibold text-[var(--text-primary)]">
                Answer: {recallItem.canonicalAnswer}
              </p>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                <strong>Why it works:</strong> {recallItem.explanation}
              </p>
              <p className="text-[var(--status-warning)] leading-relaxed">
                <strong>Common trap:</strong> {recallItem.commonMistakes}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Mode B: 45-Second DSA Pattern Speed-Picker */}
      {subTab === 'dsa-speed' && dsaItem && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div className="flex items-center gap-2">
              <Clock
                className={`w-4 h-4 ${secondsLeft <= 10 ? 'text-[var(--status-warning)]' : 'text-[var(--accent-primary)]'}`}
                aria-hidden="true"
              />
              <span className="font-mono-num text-sm font-bold text-[var(--text-primary)]">
                {secondsLeft}s remaining
              </span>
              {secondsLeft === 0 && dsaPicked === null && (
                <span className="text-xs font-semibold text-[var(--status-warning)]">
                  Time up — pick now to inspect tradeoffs
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => switchDsa(dsaIdx)}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 py-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                Reset 45s
              </button>
              <button
                type="button"
                disabled={dsaIdx === 0}
                onClick={() => switchDsa(dsaIdx - 1)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-1.5 disabled:opacity-40 cursor-pointer"
                aria-label="Previous DSA drill"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono-num">
                {dsaIdx + 1} / {trackDsa.length}
              </span>
              <button
                type="button"
                disabled={dsaIdx + 1 >= trackDsa.length}
                onClick={() => switchDsa(dsaIdx + 1)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-1.5 disabled:opacity-40 cursor-pointer"
                aria-label="Next DSA drill"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              {dsaItem.title}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">{dsaItem.prompt}</p>
            <p className="inline-block rounded bg-[var(--bg-inset)] border border-[var(--border-subtle)] px-2.5 py-1 font-mono-num text-[11px] text-[var(--accent-primary)]">
              Constraints: {dsaItem.constraints}
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {dsaItem.options.map((opt, idx) => {
              const revealed = dsaPicked !== null;
              const isRight = idx === dsaItem.correctIndex;
              const isPicked = idx === dsaPicked;

              let cls = 'border-[var(--border-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-primary)]';
              if (revealed) {
                if (isRight) cls = 'border-[var(--status-complete)] bg-[var(--status-complete)]/10';
                else if (isPicked) cls = 'border-[var(--status-warning)] bg-[var(--status-warning)]/10';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={revealed}
                  onClick={() => handlePickDsa(idx)}
                  className={`rounded-lg border p-3.5 text-left text-xs transition-colors ${
                    revealed ? 'cursor-default' : 'cursor-pointer'
                  } ${cls}`}
                >
                  <p className="font-semibold text-[var(--text-primary)]">{opt.pattern}</p>
                  <p className="mt-1 font-mono-num text-[11px] text-[var(--text-muted)]">{opt.complexity}</p>
                </button>
              );
            })}
          </div>

          {dsaPicked !== null && (
            <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] p-4 space-y-2 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                {dsaPicked === dsaItem.correctIndex
                  ? 'Optimal Pattern Selected (+15 XP)'
                  : `Optimal Pattern: ${dsaItem.options[dsaItem.correctIndex].pattern}`}
              </p>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                <strong>Pattern Trigger:</strong> {dsaItem.explanation}
              </p>
              <p className="text-[var(--text-muted)] leading-relaxed">
                <strong>Why Alternatives Trap / TLE:</strong> {dsaItem.whyTrapsFail}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
