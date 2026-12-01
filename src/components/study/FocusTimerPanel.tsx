import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, Timer, Zap } from 'lucide-react';
import { startAmbientNoise, type AmbientNoiseType } from '../../lib/audio';
import { useRoadmap } from '../../store/RoadmapContext';
import { AmbientAudioControls } from './AmbientAudioControls';

interface TimerPreset {
  id: 'deep-50' | 'warm-25' | 'two-min';
  label: string;
  focusMinutes: number;
  breakMinutes: number;
  summary: string;
}

const PRESETS: TimerPreset[] = [
  {
    id: 'deep-50',
    label: '50 / 10 Deep Work',
    focusMinutes: 50,
    breakMinutes: 10,
    summary: 'Default Part A.2 study block.',
  },
  {
    id: 'warm-25',
    label: '25 / 5 Sprint',
    focusMinutes: 25,
    breakMinutes: 5,
    summary: 'Compact focus session.',
  },
  {
    id: 'two-min',
    label: '2-Minute Ignition',
    focusMinutes: 2,
    breakMinutes: 1,
    summary: 'Anti-procrastination starter.',
  },
];

function formatClock(totalSec: number): string {
  const clamped = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const FocusTimerPanel: React.FC = () => {
  const { activeRoadmap, nextAction, timerPresetRequest, logStepTime, pushToast } = useRoadmap();

  const stepOptions = useMemo(
    () =>
      activeRoadmap.phases.flatMap((phase) =>
        phase.steps.map((step) => ({
          phaseId: phase.id,
          stepId: step.id,
          label: `${phase.code ?? `P${phase.id}`} · Step ${step.id}: ${step.title}`,
        })),
      ),
    [activeRoadmap.phases],
  );

  const [selectedStepId, setSelectedStepId] = useState<string>(nextAction.step.id);
  const [presetId, setPresetId] = useState<TimerPreset['id']>('deep-50');
  const [phaseKind, setPhaseKind] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(50 * 60);
  const [elapsedFocusSeconds, setElapsedFocusSeconds] = useState<number>(0);
  const [running, setRunning] = useState<boolean>(false);
  const [sessionNote, setSessionNote] = useState<string>('');

  const [noiseType, setNoiseType] = useState<AmbientNoiseType>('off');
  const [volume, setVolume] = useState<number>(0.25);
  const [noiseActive, setNoiseActive] = useState<boolean>(false);

  const audioHandleRef = useRef<ReturnType<typeof startAmbientNoise> | null>(null);
  const lastTickRef = useRef<number | null>(null);

  useEffect(() => {
    if (!timerPresetRequest) return;
    setRunning(false);
    setPhaseKind('focus');
    setElapsedFocusSeconds(0);
    if (timerPresetRequest.minutes <= 2) {
      setPresetId('two-min');
      setSecondsLeft(2 * 60);
    } else if (timerPresetRequest.minutes === 25) {
      setPresetId('warm-25');
      setSecondsLeft(25 * 60);
    } else {
      setPresetId('deep-50');
      setSecondsLeft(timerPresetRequest.minutes * 60);
    }
    if (timerPresetRequest.stepId) {
      setSelectedStepId(timerPresetRequest.stepId);
    }
  }, [timerPresetRequest]);

  useEffect(() => {
    if (!running) {
      lastTickRef.current = null;
      return;
    }

    lastTickRef.current = Date.now();
    const interval = window.setInterval(() => {
      const now = Date.now();
      const deltaSec = Math.max(1, Math.round((now - (lastTickRef.current ?? now)) / 1000));
      lastTickRef.current = now;

      if (phaseKind === 'focus') {
        setElapsedFocusSeconds((prev) => prev + deltaSec);
      }

      setSecondsLeft((prev) => {
        if (prev <= deltaSec) {
          setRunning(false);
          pushToast({
            title: phaseKind === 'focus' ? 'Focus block complete!' : 'Break complete',
            detail:
              phaseKind === 'focus'
                ? 'Log your hours below, then take a structured break.'
                : 'Ready for the next focus block.',
            variant: phaseKind === 'focus' ? 'success' : 'info',
          });
          return 0;
        }
        return prev - deltaSec;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [running, phaseKind, pushToast]);

  useEffect(() => {
    audioHandleRef.current?.stop();
    audioHandleRef.current = null;

    if (noiseActive && noiseType !== 'off') {
      audioHandleRef.current = startAmbientNoise(noiseType, volume);
    }

    return () => {
      audioHandleRef.current?.stop();
      audioHandleRef.current = null;
    };
  }, [noiseActive, noiseType]);

  useEffect(() => {
    audioHandleRef.current?.setVolume(volume);
  }, [volume]);

  const currentPreset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const selectedStepMeta =
    stepOptions.find((o) => o.stepId === selectedStepId) ?? stepOptions[0];

  const handleSelectPreset = (preset: TimerPreset) => {
    setRunning(false);
    setPresetId(preset.id);
    setPhaseKind('focus');
    setSecondsLeft(preset.focusMinutes * 60);
    setElapsedFocusSeconds(0);
  };

  const handleSwitchMode = (mode: 'focus' | 'break') => {
    setRunning(false);
    setPhaseKind(mode);
    setSecondsLeft((mode === 'focus' ? currentPreset.focusMinutes : currentPreset.breakMinutes) * 60);
  };

  const handleReset = () => {
    setRunning(false);
    setSecondsLeft(
      (phaseKind === 'focus' ? currentPreset.focusMinutes : currentPreset.breakMinutes) * 60,
    );
    if (phaseKind === 'focus') {
      setElapsedFocusSeconds(0);
    }
  };

  const handleLogSession = (hoursToLog: number) => {
    if (!selectedStepMeta) return;
    const rounded = Math.max(0.05, Math.round(hoursToLog * 100) / 100);
    const note =
      sessionNote.trim() ||
      `${currentPreset.label} focus block (${Math.round(rounded * 60)}m)`;
    const res = logStepTime(selectedStepMeta.stepId, selectedStepMeta.phaseId, rounded, note);
    if (res.ok) {
      setElapsedFocusSeconds(0);
      setSessionNote('');
    }
  };

  const totalBlockSeconds =
    (phaseKind === 'focus' ? currentPreset.focusMinutes : currentPreset.breakMinutes) * 60;
  const progressPct = Math.min(
    100,
    Math.round(((totalBlockSeconds - secondsLeft) / Math.max(1, totalBlockSeconds)) * 100),
  );
  const elapsedHoursPreview = Math.max(
    0.05,
    Math.round((elapsedFocusSeconds / 3600) * 100) / 100,
  );
  const fallbackPresetHours = Math.round((currentPreset.focusMinutes / 60) * 100) / 100;

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <section className="lg:col-span-7 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Timer className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
              Focus Timer (50 / 10 Pomodoro)
            </h2>
          </div>

          <div className="flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-1">
            <button
              type="button"
              onClick={() => handleSwitchMode('focus')}
              className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                phaseKind === 'focus'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-semibold'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              Focus
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('break')}
              className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                phaseKind === 'break'
                  ? 'bg-[var(--status-complete)] text-slate-950 font-semibold'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              Break
            </button>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          {PRESETS.map((preset) => {
            const active = preset.id === presetId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-display text-xs font-bold text-[var(--text-primary)]">
                    {preset.label}
                  </span>
                  {preset.id === 'two-min' && (
                    <Zap className="w-3.5 h-3.5 text-[var(--status-warning)]" aria-hidden="true" />
                  )}
                </div>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">{preset.summary}</p>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] p-6 text-center space-y-4">
          <p className="font-mono-num text-xs text-[var(--text-muted)]">
            {phaseKind === 'focus'
              ? `Focused on Step ${selectedStepMeta?.stepId ?? '0.1'}`
              : 'Rest eyes, hydrate, step away from screen'}
          </p>
          <div className="font-mono-num text-5xl sm:text-6xl font-bold tracking-tight text-[var(--text-primary)]">
            {formatClock(secondsLeft)}
          </div>
          <div className="h-2 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Pause' : 'Start Timer'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <AmbientAudioControls
          noiseType={noiseType}
          noiseActive={noiseActive}
          volume={volume}
          onChangeType={(next) => {
            setNoiseType(next);
            setNoiseActive(next !== 'off');
          }}
          onToggleActive={() => {
            if (noiseType === 'off') {
              setNoiseType('brown');
              setNoiseActive(true);
            } else {
              setNoiseActive((prev) => !prev);
            }
          }}
          onChangeVolume={setVolume}
        />
      </section>

      <section className="lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-between space-y-5">
        <div className="space-y-4">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Log Session Directly To Roadmap Step
          </h3>

          <div>
            <label htmlFor="timer-step-select" className="block text-xs text-[var(--text-muted)] mb-1">
              Active target step
            </label>
            <select
              id="timer-step-select"
              value={selectedStepId}
              onChange={(e) => setSelectedStepId(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              {stepOptions.map((opt) => (
                <option key={opt.stepId} value={opt.stepId}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="timer-session-note" className="block text-xs text-[var(--text-muted)] mb-1">
              Session focus note (optional)
            </label>
            <input
              id="timer-session-note"
              type="text"
              value={sessionNote}
              onChange={(e) => setSessionNote(e.target.value)}
              placeholder="e.g. Pointer arithmetic drills in C without notes"
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">Elapsed in current focus block</span>
              <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                {formatClock(elapsedFocusSeconds)}
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                handleLogSession(elapsedFocusSeconds >= 60 ? elapsedHoursPreview : fallbackPresetHours)
              }
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Log{' '}
              {elapsedFocusSeconds >= 60
                ? `${elapsedHoursPreview}h`
                : `${currentPreset.focusMinutes}m (${fallbackPresetHours}h)`}{' '}
              to Step {selectedStepMeta?.stepId}
            </button>
          </div>
        </div>

        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
          <p className="font-display text-xs font-semibold text-[var(--text-secondary)]">
            Or log a finished block manually
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: '+0.25h (15m)', hours: 0.25 },
              { label: '+0.83h (50m)', hours: 0.83 },
              { label: '+1.67h (2×50m)', hours: 1.67 },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLogSession(item.hours)}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2 py-2 font-mono-num text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
