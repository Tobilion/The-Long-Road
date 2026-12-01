import React from 'react';
import { Palette, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { ACCENT_OPTIONS, THEMES } from '../../data/ranks';
import { useRoadmap } from '../../store/RoadmapContext';

export const AppearanceSettingsCard: React.FC = () => {
  const { state, setTheme, setAccent, setSoundEnabled } = useRoadmap();
  const isLightMode = state.theme === 'cream';
  const soundOn = state.soundEnabled !== false;

  return (
    <section
      aria-label="Color mode and accent settings"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-5"
    >
      <div>
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Color Mode
          </h2>
        </div>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Choose between Cream Mode, Matte Black, and Deep Blue. Saved automatically across sessions.
        </p>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {THEMES.map((theme) => {
            const active = state.theme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setTheme(theme.id)}
                aria-pressed={active}
                className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 rounded-md border border-black/20 flex items-center justify-center"
                  style={{ backgroundColor: theme.swatchBg }}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-xs"
                    style={{ backgroundColor: theme.swatchPrimary }}
                  />
                </span>
                <div>
                  <p className="font-display text-xs font-semibold text-[var(--text-primary)]">
                    {theme.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)] leading-snug">
                    {theme.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)] pt-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Color Accent
          </h3>
        </div>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Customize buttons, highlights, rings, and active indicators across any mode.
        </p>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {ACCENT_OPTIONS.map((opt) => {
            const active = state.accent === opt.id;
            const swatch = isLightMode ? opt.swatchLight : opt.swatchDark;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAccent(opt.id)}
                aria-pressed={active}
                className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                  style={{ backgroundColor: swatch }}
                />
                <span className="font-display text-xs font-semibold text-[var(--text-primary)] truncate">
                  {opt.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)] pt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2">
          {soundOn ? (
            <Volume2 className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" aria-hidden="true" />
          ) : (
            <VolumeX className="w-4 h-4 text-[var(--text-muted)] mt-0.5 shrink-0" aria-hidden="true" />
          )}
          <div>
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Cockpit Audio Cues
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Subtle offline Web Audio chimes when proving steps, leveling up, or passing Boss Quizzes.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSoundEnabled(!soundOn)}
          aria-pressed={soundOn}
          className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            soundOn
              ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-secondary)]'
          }`}
        >
          {soundOn ? 'Sound: On' : 'Sound: Muted'}
        </button>
      </div>
    </section>
  );
};
