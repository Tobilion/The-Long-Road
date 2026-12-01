import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type { AmbientNoiseType } from '../../lib/audio';

const NOISE_OPTIONS: { value: AmbientNoiseType; label: string }[] = [
  { value: 'off', label: 'Off' },
  { value: 'brown', label: 'Brown Noise (Deep)' },
  { value: 'pink', label: 'Pink Noise (Soft)' },
  { value: 'focus-hum', label: 'Focus Drone (174Hz)' },
];

interface AmbientAudioControlsProps {
  noiseType: AmbientNoiseType;
  noiseActive: boolean;
  volume: number;
  onChangeType: (type: AmbientNoiseType) => void;
  onToggleActive: () => void;
  onChangeVolume: (vol: number) => void;
}

export const AmbientAudioControls: React.FC<AmbientAudioControlsProps> = ({
  noiseType,
  noiseActive,
  volume,
  onChangeType,
  onToggleActive,
  onChangeVolume,
}) => {
  const isPlaying = noiseActive && noiseType !== 'off';

  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isPlaying ? (
            <Volume2 className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
          ) : (
            <VolumeX className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
          )}
          <span className="font-display text-xs font-semibold text-[var(--text-primary)]">
            Offline WebAudio Ambient Noise (Zero Audio Files)
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleActive}
          className={`rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
            isPlaying
              ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
          }`}
        >
          {isPlaying ? 'Sound On' : 'Sound Off'}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <select
          aria-label="Ambient noise profile"
          value={noiseType}
          onChange={(e) => onChangeType(e.target.value as AmbientNoiseType)}
          className="flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
        >
          {NOISE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <span>Vol</span>
          <input
            aria-label="Ambient audio volume"
            type="range"
            min="0.05"
            max="0.7"
            step="0.05"
            value={volume}
            onChange={(e) => onChangeVolume(Number(e.target.value))}
            className="w-28 accent-[var(--accent-primary)]"
          />
        </label>
      </div>
    </div>
  );
};
