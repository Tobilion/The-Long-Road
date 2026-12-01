export type CockpitSoundKind = 'click' | 'success' | 'levelup';

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx) {
    try {
      sharedCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

/**
 * Plays subtle synthesized cockpit cues via Web Audio API without external assets.
 */
export function playCockpitSound(kind: CockpitSoundKind, enabled: boolean = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const playTone = (freq: number, startOffset: number, duration: number, gainPeak: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'click' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (kind === 'click') {
      playTone(540, 0, 0.045, 0.03);
    } else if (kind === 'success') {
      playTone(523.25, 0, 0.11, 0.045);
      playTone(659.25, 0.07, 0.14, 0.045);
    } else {
      playTone(523.25, 0, 0.1, 0.05);
      playTone(659.25, 0.08, 0.1, 0.05);
      playTone(783.99, 0.16, 0.14, 0.055);
      playTone(1046.5, 0.24, 0.22, 0.06);
    }
  } catch {
    // Ignore audio context autoplay blocks safely
  }
}
