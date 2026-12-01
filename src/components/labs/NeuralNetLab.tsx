import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import {
  forwardMlp,
  generate2DDataset,
  initMlp,
  trainMlpStep,
  type Dataset2DKind,
  type TinyMlp,
} from '../../lib/labs/ml';

export const NeuralNetLab: React.FC = () => {
  const [datasetKind, setDatasetKind] = useState<Dataset2DKind>('xor');
  const [hiddenUnits, setHiddenUnits] = useState<number>(6);
  const [lr, setLr] = useState<number>(0.45);
  const [mlp, setMlp] = useState<TinyMlp>(() => initMlp(6));
  const [epoch, setEpoch] = useState(0);
  const [loss, setLoss] = useState<number>(0.69);
  const [accuracy, setAccuracy] = useState<number>(50);
  const [autoTrain, setAutoTrain] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const data = useMemo(() => generate2DDataset(datasetKind, 72), [datasetKind]);

  const handleReset = (nextUnits = hiddenUnits) => {
    setAutoTrain(false);
    const fresh = initMlp(nextUnits);
    setMlp(fresh);
    setEpoch(0);
    const evalStep = trainMlpStep(fresh, data, 0);
    setLoss(evalStep.loss);
    setAccuracy(evalStep.accuracy);
  };

  const runEpochs = (count: number) => {
    let current = mlp;
    let lastLoss = loss;
    let lastAcc = accuracy;
    for (let i = 0; i < count; i++) {
      const res = trainMlpStep(current, data, lr);
      current = res.nextMlp;
      lastLoss = res.loss;
      lastAcc = res.accuracy;
    }
    setMlp(current);
    setEpoch((e) => e + count);
    setLoss(lastLoss);
    setAccuracy(lastAcc);
  };

  useEffect(() => {
    if (!autoTrain) return;
    const id = window.setInterval(() => {
      setMlp((prev) => {
        let cur = prev;
        let lastLoss = 0;
        let lastAcc = 0;
        for (let i = 0; i < 5; i++) {
          const res = trainMlpStep(cur, data, lr);
          cur = res.nextMlp;
          lastLoss = res.loss;
          lastAcc = res.accuracy;
        }
        setLoss(lastLoss);
        setAccuracy(lastAcc);
        setEpoch((e) => e + 5);
        return cur;
      });
    }, 90);
    return () => window.clearInterval(id);
  }, [autoTrain, data, lr]);

  // Draw live decision boundary + dataset points on 260x260 canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const cell = 6;

    for (let py = 0; py < h; py += cell) {
      for (let px = 0; px < w; px += cell) {
        const x1 = (px / w) * 2.4 - 1.2;
        const x2 = 1.2 - (py / h) * 2.4;
        const { prob } = forwardMlp(mlp, x1, x2);
        const r = Math.round(239 * (1 - prob) + 16 * prob);
        const g = Math.round(68 * (1 - prob) + 185 * prob);
        const b = Math.round(68 * (1 - prob) + 129 * prob);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.55)`;
        ctx.fillRect(px, py, cell, cell);
      }
    }

    for (const pt of data) {
      const cx = ((pt.x1 + 1.2) / 2.4) * w;
      const cy = ((1.2 - pt.x2) / 2.4) * h;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = pt.label === 1 ? '#10b981' : '#ef4444';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    }
  }, [mlp, data]);

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            Hand-Coded 2-Layer MLP + Backpropagation
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Pure TypeScript forward pass (tanh hidden + sigmoid output) and exact BCE gradient descent.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['xor', 'circles', 'moons'] as Dataset2DKind[]).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => {
                setDatasetKind(kind);
                setAutoTrain(false);
                const fresh = initMlp(hiddenUnits);
                setMlp(fresh);
                setEpoch(0);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase transition ${
                datasetKind === kind
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--border-subtle)]'
              }`}
            >
              {kind}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[290px_1fr]">
        <div className="flex flex-col items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4">
          <canvas
            ref={canvasRef}
            width={252}
            height={252}
            data-testid="nn-boundary-canvas"
            className="rounded-lg border border-[var(--border-strong)]"
          />
          <div className="mt-3 flex w-full justify-between font-mono text-[11px] text-[var(--text-muted)]">
            <span className="text-[#ef4444]">Class 0 (Red)</span>
            <span className="text-[#10b981]">Class 1 (Green)</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
              <div className="text-[11px] text-[var(--text-muted)]">Epoch</div>
              <div className="mt-0.5 font-mono text-lg font-bold text-[var(--text-primary)]">
                {epoch}
              </div>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
              <div className="text-[11px] text-[var(--text-muted)]">BCE Loss</div>
              <div className="mt-0.5 font-mono text-lg font-bold text-[var(--accent-primary)]">
                {loss.toFixed(3)}
              </div>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
              <div className="text-[11px] text-[var(--text-muted)]">Accuracy</div>
              <div className="mt-0.5 font-mono text-lg font-bold text-[var(--status-complete)]">
                {accuracy}%
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => runEpochs(25)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition"
            >
              <StepForward className="h-3.5 w-3.5" />
              Train +25 Epochs
            </button>
            <button
              type="button"
              onClick={() => setAutoTrain((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)]"
            >
              {autoTrain ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {autoTrain ? 'Pause Loop' : 'Auto-Train'}
            </button>
            <button
              type="button"
              onClick={() => handleReset()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Weights
            </button>
          </div>

          <div className="grid gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs font-semibold text-[var(--text-secondary)]">
                <label htmlFor="nn-lr">Learning Rate</label>
                <span className="font-mono text-[var(--accent-primary)]">{lr.toFixed(2)}</span>
              </div>
              <input
                id="nn-lr"
                type="range"
                min={0.05}
                max={1.2}
                step={0.05}
                value={lr}
                onChange={(e) => setLr(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--accent-primary)]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-[var(--text-secondary)]">
                <label htmlFor="nn-hidden">Hidden Neurons</label>
                <span className="font-mono text-[var(--accent-primary)]">{hiddenUnits}</span>
              </div>
              <input
                id="nn-hidden"
                type="range"
                min={2}
                max={10}
                step={1}
                value={hiddenUnits}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setHiddenUnits(n);
                  handleReset(n);
                }}
                className="mt-2 w-full accent-[var(--accent-primary)]"
              />
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Output Head Weights (w2)
            </div>
            <div className="flex flex-wrap gap-2 font-mono text-xs">
              {mlp.w2.map((w, idx) => (
                <span
                  key={idx}
                  className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-[var(--text-primary)]"
                >
                  h{idx}: {w.toFixed(2)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
