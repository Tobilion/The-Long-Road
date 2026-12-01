import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ACCENT_OPTIONS, THEMES } from '../../data/ranks';
import { getRoadmapDef } from '../../data/roadmaps';
import { computeProfileCompletionStats } from '../../lib/profiles';
import { toLocalDateIso } from '../../lib/dates';
import { useRoadmap } from '../../store/RoadmapContext';
import type { OperatorSigilId } from '../../types/roadmap';
import { OperatorSigilIcon, SIGIL_OPTIONS } from '../common/OperatorSigilIcon';

interface OperatorFoundryCardProps {
  operatorName: string;
  onChangeName: (name: string) => void;
  sigilId: OperatorSigilId;
  onChangeSigil: (sigil: OperatorSigilId) => void;
  startDate: string;
  onChangeStartDate: (date: string) => void;
}

export const OperatorFoundryCard: React.FC<OperatorFoundryCardProps> = ({
  operatorName,
  onChangeName,
  sigilId,
  onChangeSigil,
  startDate,
  onChangeStartDate,
}) => {
  const {
    state,
    profiles,
    activeProfile,
    setTheme,
    setAccent,
    switchProfile,
    deleteProfile,
    setShowLaunchpad,
  } = useRoadmap();

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const currentThemeObj = THEMES.find((t) => t.id === state.theme);
  const isDark = currentThemeObj?.isDark ?? true;

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-mono-num uppercase tracking-wider text-[var(--accent-primary)] font-semibold">
            Step 1 · Operator Identity
          </p>
          <h2 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
            Create Your Local Workspace
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Each profile tracks exactly one roadmap cleanly on your device. Create separate profiles whenever you want to train another track.
          </p>
        </div>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--accent-primary)]">
          <OperatorSigilIcon sigilId={sigilId} className="h-6 w-6" />
        </div>
      </div>

      {/* Name + Start Date */}
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="operator-name-input"
            className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5"
          >
            Operator Name
          </label>
          <input
            id="operator-name-input"
            type="text"
            value={operatorName}
            onChange={(e) => onChangeName(e.target.value)}
            placeholder="e.g. Tobi, Adeola, Chidi..."
            maxLength={32}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="operator-start-date"
              className="text-xs font-semibold text-[var(--text-primary)]"
            >
              Day 1 Start Date
            </label>
            <button
              type="button"
              onClick={() => onChangeStartDate(toLocalDateIso())}
              className="text-[11px] font-medium text-[var(--accent-primary)] hover:underline"
            >
              Use Today
            </button>
          </div>
          <input
            id="operator-start-date"
            type="date"
            value={startDate}
            onChange={(e) => onChangeStartDate(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-sm font-mono-num text-[var(--text-primary)]"
          />
        </div>
      </div>

      {/* Sigil Selector */}
      <div>
        <span className="block text-xs font-semibold text-[var(--text-primary)] mb-2">
          Choose Operator Emblem
        </span>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {SIGIL_OPTIONS.map((opt) => {
            const active = opt.id === sigilId;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeSigil(opt.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2 text-xs transition ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <OperatorSigilIcon sigilId={opt.id} className="h-4 w-4" />
                <span className="text-[11px]">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Surface Theme & Accent Controls */}
      <div className="border-t border-[var(--border-subtle)] pt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            Surface Mode
          </span>
          <div className="flex flex-wrap gap-1.5">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTheme(t.id)}
                className={`rounded-md border px-2.5 py-1 text-xs transition ${
                  state.theme === t.id
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            Accent Color
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {ACCENT_OPTIONS.map((acc) => {
              const color = isDark ? acc.swatchDark : acc.swatchLight;
              const selected = state.accent === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => setAccent(acc.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition ${
                    selected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)] font-semibold'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span>{acc.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Saved Returning Profiles Dock */}
      {profiles.length > 0 && (
        <div className="border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Saved Local Profiles ({profiles.length})
            </span>
            {activeProfile && (
              <button
                type="button"
                onClick={() => setShowLaunchpad(false)}
                className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
              >
                Return to {activeProfile.name}
              </button>
            )}
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {profiles.map((prof) => {
              const def = getRoadmapDef(prof.roadmapId);
              const stats = computeProfileCompletionStats(prof);
              const isCurrent = activeProfile?.id === prof.id;
              const confirming = confirmDeleteId === prof.id;
              return (
                <div
                  key={prof.id}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 transition ${
                    isCurrent
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => switchProfile(prof.id)}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent-primary)]">
                      <OperatorSigilIcon sigilId={prof.sigilId} className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {prof.name}
                      </p>
                      <p className="text-[11px] font-mono-num text-[var(--text-muted)] truncate">
                        {def.meta.shortTitle} · {stats.percent}%
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {!confirming ? (
                      <>
                        <button
                          type="button"
                          onClick={() => switchProfile(prof.id)}
                          className="text-[11px] font-medium text-[var(--accent-primary)] hover:underline px-1.5 py-1 cursor-pointer"
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(prof.id)}
                          aria-label={`Remove profile ${prof.name}`}
                          title={`Remove ${prof.name}`}
                          className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger)]/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            deleteProfile(prof.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded bg-[var(--status-danger)] px-2 py-1 text-[10px] font-semibold text-white cursor-pointer"
                        >
                          Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded border border-[var(--border-subtle)] px-1.5 py-1 text-[10px] text-[var(--text-secondary)] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
