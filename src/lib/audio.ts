export type AmbientNoiseType = 'off' | 'brown' | 'pink' | 'focus-hum';

interface AmbientEngineHandle {
  stop: () => void;
  setVolume: (vol: number) => void;
}

/**
 * Pure WebAudio procedural noise synthesizer (no external audio assets, 100% offline).
 */
export function startAmbientNoise(
  type: AmbientNoiseType,
  initialVolume: number = 0.25,
): AmbientEngineHandle {
  if (type === 'off' || typeof window === 'undefined') {
    return { stop: () => {}, setVolume: () => {} };
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx) {
    return { stop: () => {}, setVolume: () => {} };
  }

  const ctx = new AudioCtx();
  const masterGain = ctx.createGain();
  masterGain.gain.value = Math.max(0, Math.min(0.8, initialVolume));
  masterGain.connect(ctx.destination);

  let stopSource: () => void = () => {};

  if (type === 'focus-hum') {
    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    oscA.type = 'sine';
    oscB.type = 'sine';
    oscA.frequency.value = 174;
    oscB.frequency.value = 180; // gentle 6Hz focus beat

    const humGain = ctx.createGain();
    humGain.gain.value = 0.22;

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(humGain);
    humGain.connect(masterGain);

    oscA.start();
    oscB.start();

    stopSource = () => {
      try {
        oscA.stop();
        oscB.stop();
      } catch {
        // Ignore already stopped oscillators
      }
    };
  } else {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);

    if (type === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        output[i] = lastOut * 3.2;
      }
    } else {
      // Pink noise (Paul Kellet filter)
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = type === 'brown' ? 520 : 1400;

    source.connect(filter);
    filter.connect(masterGain);
    source.start();

    stopSource = () => {
      try {
        source.stop();
      } catch {
        // Ignore already stopped buffer source
      }
    };
  }

  return {
    setVolume: (vol: number) => {
      masterGain.gain.setTargetAtTime(Math.max(0, Math.min(0.8, vol)), ctx.currentTime, 0.05);
    },
    stop: () => {
      stopSource();
      ctx.close().catch(() => {});
    },
  };
}
