import React from 'react';
import { Award, CheckCircle2, Lock } from 'lucide-react';
import { BADGE_DEFINITIONS } from '../../data/ranks';
import { useRoadmap } from '../../store/RoadmapContext';

interface RankAndBadgesCardProps {
  highestUnlockedPhaseId: number;
  earnedBadges: string[];
}

export const RankAndBadgesCard: React.FC<RankAndBadgesCardProps> = ({
  highestUnlockedPhaseId,
  earnedBadges,
}) => {
  const { activeRoadmap } = useRoadmap();
  const earnedSet = new Set(earnedBadges);
  const ranks = Object.values(activeRoadmap.rankInfo).sort((a, b) => a.phaseId - b.phaseId);

  return (
    <>
      <section
        aria-label="Phase rank ladder"
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
      >
        <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
          Rank Progression · {activeRoadmap.meta.shortTitle} ({ranks.length} Phases)
        </h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {ranks.map((info) => {
            const unlocked = info.phaseId <= highestUnlockedPhaseId;
            const current = info.phaseId === highestUnlockedPhaseId;
            const phaseCode =
              activeRoadmap.phases.find((p) => p.id === info.phaseId)?.code ??
              `${activeRoadmap.meta.phasePrefix}${info.phaseId}`;
            return (
              <div
                key={info.phaseId}
                className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-xs ${
                  current
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                    : unlocked
                      ? 'border-[var(--border-strong)] bg-[var(--bg-inset)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] opacity-60'
                }`}
              >
                <div>
                  <p className="font-mono-num text-[11px] text-[var(--text-muted)]">
                    {phaseCode}
                  </p>
                  <p className="font-display font-semibold text-[var(--text-primary)]">
                    {info.rank}
                  </p>
                </div>
                {unlocked ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--status-complete)] shrink-0" aria-hidden="true" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section
        aria-label="Earned badges"
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Badges
            </h2>
          </div>
          <span className="font-mono-num text-xs text-[var(--text-muted)]">
            {earnedBadges.length} / {BADGE_DEFINITIONS.length}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BADGE_DEFINITIONS.map((badge) => {
            const isEarned = earnedSet.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-lg border p-4 ${
                  isEarned
                    ? 'border-[var(--status-complete)]/50 bg-[var(--bg-inset)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] opacity-60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xs font-bold text-[var(--text-primary)]">
                    {badge.name}
                  </h3>
                  <span
                    className={`font-mono-num text-[11px] font-semibold ${
                      isEarned ? 'text-[var(--status-complete)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {isEarned ? 'Earned' : 'Locked'}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {badge.description}
                </p>
                <p className="mt-2 font-mono-num text-[11px] text-[var(--text-muted)]">
                  {badge.criteria}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
};
