import React from 'react';
import { Lock, Sparkles } from 'lucide-react';
import { EASTER_EGGS } from '../../data/easterEggs';
import { useRoadmap } from '../../store/RoadmapContext';

export const EasterEggsCard: React.FC = () => {
  const { state } = useRoadmap();
  const unlocked = new Set(state.unlockedEasterEggs);

  return (
    <section
      aria-label="Hidden milestones and Easter eggs"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Hidden Workshop Secrets
          </h2>
        </div>
        <span className="font-mono-num text-xs font-semibold text-[var(--accent-primary)]">
          {state.unlockedEasterEggs.length} / {EASTER_EGGS.length} found
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {EASTER_EGGS.map((egg) => {
          const found = unlocked.has(egg.id);
          return (
            <div
              key={egg.id}
              className={`rounded-lg border p-3 text-xs ${
                found
                  ? 'border-[var(--accent-primary)]/60 bg-[var(--accent-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] opacity-75'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[var(--text-primary)]">
                  {found ? egg.title : '??? Hidden Secret'}
                </span>
                {!found && <Lock className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />}
              </div>
              <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                {found ? egg.rewardText : `Hint: ${egg.clue}`}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
