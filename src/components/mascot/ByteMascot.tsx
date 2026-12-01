import React, { useEffect, useState } from 'react';
import { useRoadmap } from '../../store/RoadmapContext';

interface ByteMascotProps {
  compact?: boolean;
}

const IDLE_MS = 30_000;

export const ByteMascot: React.FC<ByteMascotProps> = ({ compact = false }) => {
  const { weekInfo, schedule, nextAction, streak, hoursThisWeek, unlockEasterEgg } = useRoadmap();
  const [isSleeping, setIsSleeping] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const resetIdle = () => {
      setIsSleeping(false);
      clearTimeout(timer);
      timer = setTimeout(() => setIsSleeping(true), IDLE_MS);
    };
    resetIdle();

    window.addEventListener('pointerdown', resetIdle, { passive: true });
    window.addEventListener('keydown', resetIdle, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', resetIdle);
      window.removeEventListener('keydown', resetIdle);
    };
  }, []);

  const messages = [
    weekInfo.freezeActive
      ? `Freeze active (${weekInfo.freezeWeeksRemaining}w left). No new roadmaps—execute Step ${nextAction.step.id}.`
      : `Week ${weekInfo.currentWeek} of ${weekInfo.totalWeeks}. Focus target: ${nextAction.step.title}.`,
    schedule.status === 'behind'
      ? `Schedule says ${schedule.summary}. Pick one 50-minute block today and close the gap.`
      : streak > 0
        ? `${streak}-day streak active. Don't break the chain—push a small commit today.`
        : `Two-minute rule: open your terminal and write one line on Step ${nextAction.step.id}.`,
    hoursThisWeek < 15
      ? `${hoursThisWeek}h logged this week toward your 15-17h target. Saturday's 4-5h project block moves the needle.`
      : `${hoursThisWeek}h logged this week—weekly target met. Protect your sleep (Rule 7).`,
    `Anti-vibecoding rule: every "Done when" needs a proof sentence you can defend without notes.`,
  ];

  const activeMessage = isSleeping
    ? 'Zzz... Byte is in standby. Tap or move to wake.'
    : messages[quoteIdx % messages.length];

  return (
    <div className="flex items-center gap-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
      <button
        type="button"
        onClick={() => {
          setIsSleeping(false);
          setQuoteIdx((n) => {
            const next = n + 1;
            if (next >= 5) {
              unlockEasterEgg('byte-jarvis', 'Workshop Assistant Online');
            }
            return next;
          });
        }}
        aria-label={isSleeping ? 'Wake Byte mascot' : 'Cycle Byte guidance message'}
        className="relative shrink-0 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] p-1.5 hover:border-[var(--accent-primary)] transition-colors"
      >
        <svg
          width={compact ? 36 : 44}
          height={compact ? 36 : 44}
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {/* Antenna */}
          <rect x="7" y="1" width="2" height="2" fill="var(--accent-primary)" />
          <rect x="6" y="0" width="4" height="1" fill="var(--text-muted)" />
          {/* Head shell */}
          <rect x="3" y="3" width="10" height="8" fill="var(--accent-navy)" />
          <rect x="4" y="4" width="8" height="6" fill="var(--bg-surface)" />
          {/* Eyes */}
          {isSleeping ? (
            <>
              <rect x="5" y="6" width="2" height="1" fill="var(--text-muted)" />
              <rect x="9" y="6" width="2" height="1" fill="var(--text-muted)" />
            </>
          ) : (
            <>
              <rect x="5" y="5" width="2" height="2" fill="var(--accent-primary)" />
              <rect x="9" y="5" width="2" height="2" fill="var(--accent-primary)" />
            </>
          )}
          {/* Mouth */}
          <rect x="6" y="8" width="4" height="1" fill={isSleeping ? 'var(--text-muted)' : 'var(--text-secondary)'} />
          {/* Body */}
          <rect x="4" y="11" width="8" height="4" fill="var(--border-strong)" />
          <rect x="6" y="12" width="4" height="2" fill="var(--accent-primary)" />
          {/* Feet */}
          <rect x="4" y="15" width="3" height="1" fill="var(--text-muted)" />
          <rect x="9" y="15" width="3" height="1" fill="var(--text-muted)" />
        </svg>
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-xs font-semibold text-[var(--accent-primary)]">
            Byte {isSleeping ? '· Standby' : '· Field Unit'}
          </span>
          <span className="text-[11px] text-[var(--text-muted)] font-mono-num">
            {isSleeping ? 'Idle' : 'Tap to cycle'}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)] leading-relaxed">
          {activeMessage}
        </p>
      </div>
    </div>
  );
};
