import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Flame, Radar } from 'lucide-react';
import { getTrackQuizBundle } from '../../data/quizzes';
import { toLocalDateIso } from '../../lib/dates';
import { computeWeakSpotRadar, type WeakSpotItem } from '../../lib/quiz';
import { useRoadmap } from '../../store/RoadmapContext';
import { WeakSpotRetestModal } from './WeakSpotRetestModal';

export const WeakSpotRadarCard: React.FC = () => {
  const { state, activeRoadmap, launchQuizArena, setStudyTab, setActiveView } = useRoadmap();
  const [retestTarget, setRetestTarget] = useState<{ phaseId: number | null; title: string } | null>(
    null,
  );

  const radar = useMemo(() => {
    const bundle = getTrackQuizBundle(activeRoadmap.meta.id);
    return computeWeakSpotRadar(
      state,
      bundle.mcqQuestions,
      activeRoadmap.phases,
      toLocalDateIso(),
    );
  }, [state, activeRoadmap]);

  const handleAction = (item: WeakSpotItem) => {
    if (item.category === 'quiz-miss') {
      setRetestTarget({
        phaseId: item.targetPhaseId ?? null,
        title: item.title,
      });
    } else if (item.category === 'due-cards') {
      setStudyTab('flashcards');
      setActiveView('study');
    } else if (item.category === 'overdue-dsa') {
      setStudyTab('dsa');
      setActiveView('study');
    } else {
      setStudyTab('blank-file');
      setActiveView('study');
    }
  };

  return (
    <section
      aria-label="Weak-Spot Radar and Daily Warm-Up"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Radar className="w-5 h-5 text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Weak-Spot Radar &amp; 5-Minute Daily Warm-Up
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Aggregates missed quiz concepts, due SM-2 flashcards, overdue 7-day DSA re-solves, and Blank-File gaps.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => launchQuizArena('warmup')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:opacity-90 cursor-pointer shrink-0"
        >
          <Flame className="w-3.5 h-3.5" aria-hidden="true" />
          Start 5-Min Warm-Up
        </button>
      </div>

      {radar.items.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-3 text-xs">
          <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
            <CheckCircle2 className="w-4 h-4 text-[var(--status-complete)] shrink-0" aria-hidden="true" />
            Radar clear — zero overdue re-solves or queued quiz misses. Take a Phase Boss Exam or 3-question micro-drill.
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setRetestTarget({
                  phaseId: state.activePhaseId,
                  title: `Quick 3-Question Spot Check (Phase ${state.activePhaseId})`,
                })
              }
              className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] cursor-pointer"
            >
              3-Q Quick Spot Check
            </button>
            <button
              type="button"
              onClick={() => launchQuizArena('boss', state.activePhaseId)}
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              Phase {state.activePhaseId} Boss Quiz
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {radar.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5 text-xs"
            >
              <div>
                <p className="font-display font-bold text-[var(--text-primary)]">{item.title}</p>
                <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">{item.detail}</p>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => handleAction(item)}
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  {item.category === 'quiz-miss' ? 'Quick 3-Q Retest' : item.actionLabel}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <WeakSpotRetestModal
        open={retestTarget !== null}
        targetPhaseId={retestTarget?.phaseId ?? null}
        title={retestTarget?.title ?? ''}
        onClose={() => setRetestTarget(null)}
      />
    </section>
  );
};
