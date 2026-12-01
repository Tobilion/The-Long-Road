import React, { useEffect, useMemo, useState } from 'react';
import { Award, BookOpen, Bug, Flame, Keyboard, Target } from 'lucide-react';
import { getTrackQuizBundle } from '../../data/quizzes';
import { useRoadmap, type QuizArenaMode } from '../../store/RoadmapContext';
import { QuizBankBrowserView } from './QuizBankBrowserView';
import { QuizQuestionRunner } from './QuizQuestionRunner';
import { RecallAndDsaSpeedView } from './RecallAndDsaSpeedView';
import { SpotBugDrillView } from './SpotBugDrillView';

export const QuizArenaPanel: React.FC = () => {
  const { activeRoadmap, state, quizLaunchRequest } = useRoadmap();
  const [mode, setMode] = useState<QuizArenaMode>('boss');
  const [requestedPhaseId, setRequestedPhaseId] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (!quizLaunchRequest) return;
    setMode(quizLaunchRequest.mode);
    setRequestedPhaseId(quizLaunchRequest.phaseId);
  }, [quizLaunchRequest]);

  const bundle = useMemo(
    () => getTrackQuizBundle(activeRoadmap.meta.id),
    [activeRoadmap.meta.id],
  );

  const phaseCount = activeRoadmap.phases.length;
  const grandTotal =
    bundle.mcqQuestions.length +
    bundle.spotBugDrills.length +
    bundle.recallDrills.length +
    bundle.dsaSpeedDrills.length;

  const submodes: {
    id: QuizArenaMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'boss', label: 'Phase Boss Exam', icon: Award },
    { id: 'warmup', label: '5-Min Daily Warm-Up', icon: Flame },
    { id: 'spot-bug', label: `Spot the Bug (${bundle.spotBugDrills.length})`, icon: Bug },
    {
      id: 'recall-dsa',
      label: `Recall & DSA Speed (${bundle.recallDrills.length + bundle.dsaSpeedDrills.length})`,
      icon: Keyboard,
    },
    { id: 'bank', label: `Full Answer Bank (${bundle.mcqQuestions.length})`, icon: BookOpen },
  ];

  const qs = state.quizStats;
  const accuracy =
    qs.totalAnswered > 0 ? Math.round((qs.totalCorrect / qs.totalAnswered) * 100) : 0;
  const passedBossCount = Object.values(qs.phaseBestScores).filter((b) => b.passed).length;

  return (
    <div className="space-y-4">
      {/* Arena Overview Header */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-primary)] flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" aria-hidden="true" />
              {activeRoadmap.meta.shortTitle} Quiz &amp; Drills Arena ({grandTotal} Items)
            </p>
            <h2 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
              Prove Comprehension Across All {phaseCount} Phases — Wrong Answers Auto-Create Flashcards
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Every MCQ includes full 4-option distractor reasoning and a verify-without-Google check.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2">
              <p className="font-mono-num text-[10px] text-[var(--text-muted)]">Bosses Passed</p>
              <p className="font-mono-num text-sm font-bold text-[var(--status-complete)]">
                {passedBossCount} / {phaseCount}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2">
              <p className="font-mono-num text-[10px] text-[var(--text-muted)]">Accuracy</p>
              <p className="font-mono-num text-sm font-bold text-[var(--text-primary)]">
                {accuracy}% ({qs.totalCorrect}/{qs.totalAnswered})
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2">
              <p className="font-mono-num text-[10px] text-[var(--text-muted)]">Missed Queue</p>
              <p className="font-mono-num text-sm font-bold text-[var(--status-warning)]">
                {qs.missedQuestionIds.length}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2">
              <p className="font-mono-num text-[10px] text-[var(--text-muted)]">Mastered Qs</p>
              <p className="font-mono-num text-sm font-bold text-[var(--accent-primary)]">
                {qs.masteredQuestionIds.length} / {bundle.mcqQuestions.length}
              </p>
            </div>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-3">
          {submodes.map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Mode Content */}
      {mode === 'boss' && <QuizQuestionRunner mode="boss" initialPhaseId={requestedPhaseId} />}
      {mode === 'warmup' && <QuizQuestionRunner mode="warmup" />}
      {mode === 'spot-bug' && <SpotBugDrillView />}
      {mode === 'recall-dsa' && <RecallAndDsaSpeedView />}
      {mode === 'bank' && <QuizBankBrowserView />}
    </div>
  );
};
