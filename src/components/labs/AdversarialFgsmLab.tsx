import React, { useMemo, useState } from 'react';
import { computeFgsmAttack, type Sample2D } from '../../lib/labs/ml';

const PRESET_SAMPLES: { id: string; label: string; sample: Sample2D }[] = [
  { id: 's1', label: 'Benign Safe Sample (+0.45, +0.35)', sample: { x1: 0.45, x2: 0.35, label: 1 } },
  { id: 's2', label: 'Borderline Safe Sample (+0.20, +0.15)', sample: { x1: 0.2, x2: 0.15, label: 1 } },
  { id: 's3', label: 'Malicious Sample (-0.30, -0.25)', sample: { x1: -0.3, x2: -0.25, label: 0 } },
];

const LINEAR_WEIGHTS: [number, number] = [2.4, 1.8];
const LINEAR_BIAS = -0.1;

export const AdversarialFgsmLab: React.FC = () => {
  const [sampleId, setSampleId] = useState('s2');
  const [epsilon, setEpsilon] = useState(0.32);

  const selected = useMemo(
    () => PRESET_SAMPLES.find((s) => s.id === sampleId) ?? PRESET_SAMPLES[1],
    [sampleId],
  );

  const fgsm = useMemo(
    () => computeFgsmAttack(LINEAR_WEIGHTS, LINEAR_BIAS, selected.sample, epsilon),
    [selected, epsilon],
  );

  // Map [-1.5, 1.5] -> SVG [0, 300]
  const toSvgX = (x: number) => ((x + 1.5) / 3.0) * 300;
  const toSvgY = (y: number) => 240 - ((y + 1.5) / 3.0) * 240;

  // Decision boundary line: w0*x1 + w1*x2 + b = 0 => x2 = -(w0*x1 + b) / w1
  const boundaryYAt = (x1: number) => -(LINEAR_WEIGHTS[0] * x1 + LINEAR_BIAS) / LINEAR_WEIGHTS[1];

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-5">
      <div>
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          Adversarial Example Toy — Fast Gradient Sign Method (FGSM)
        </h3>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Nudge input x by x_adv = x + epsilon * sign(grad_x L). Even tiny perturbations orthogonal to the boundary flip confident predictions.
        </p>
      </div>

      <div className="grid gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 md:grid-cols-2">
        <div>
          <label htmlFor="fgsm-sample" className="block text-xs font-semibold text-[var(--text-secondary)]">
            Clean Input Point
          </label>
          <select
            id="fgsm-sample"
            value={sampleId}
            onChange={(e) => setSampleId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
          >
            {PRESET_SAMPLES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex justify-between text-xs font-semibold text-[var(--text-secondary)]">
            <label htmlFor="fgsm-eps">Perturbation Budget (epsilon)</label>
            <span className="font-mono text-[var(--accent-primary)]">{epsilon.toFixed(2)}</span>
          </div>
          <input
            id="fgsm-eps"
            type="range"
            min={0}
            max={0.85}
            step={0.02}
            value={epsilon}
            onChange={(e) => setEpsilon(Number(e.target.value))}
            className="mt-2.5 w-full accent-[var(--accent-primary)]"
          />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
          <svg viewBox="0 0 300 240" className="h-60 w-full rounded bg-[var(--bg-surface)]">
            {/* Axes */}
            <line x1={0} y1={120} x2={300} y2={120} stroke="var(--border-subtle)" strokeWidth="1" />
            <line x1={150} y1={0} x2={150} y2={240} stroke="var(--border-subtle)" strokeWidth="1" />

            {/* Classifier Decision Boundary */}
            <line
              x1={toSvgX(-1.5)}
              y1={toSvgY(boundaryYAt(-1.5))}
              x2={toSvgX(1.5)}
              y2={toSvgY(boundaryYAt(1.5))}
              stroke="var(--accent-primary)"
              strokeDasharray="6 4"
              strokeWidth="2"
            />

            {/* FGSM perturbation vector */}
            <line
              x1={toSvgX(selected.sample.x1)}
              y1={toSvgY(selected.sample.x2)}
              x2={toSvgX(fgsm.advX1)}
              y2={toSvgY(fgsm.advX2)}
              stroke="#ef4444"
              strokeWidth="2.5"
            />

            {/* Clean point */}
            <circle
              cx={toSvgX(selected.sample.x1)}
              cy={toSvgY(selected.sample.x2)}
              r={6}
              fill="#10b981"
              stroke="#ffffff"
              strokeWidth="1.5"
            />

            {/* Adversarial point */}
            <circle
              cx={toSvgX(fgsm.advX1)}
              cy={toSvgY(fgsm.advX2)}
              r={6}
              fill="#ef4444"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          </svg>
          <div className="mt-2 flex justify-between font-mono text-[10px] text-[var(--text-muted)]">
            <span className="text-[#10b981]">Green: Clean x</span>
            <span className="text-[#ef4444]">Red: x_adv</span>
          </div>
        </div>

        <div className="space-y-3 font-mono text-xs">
          <div
            className={`rounded-lg border p-3.5 ${
              fgsm.fooled
                ? 'border-[var(--status-danger)] bg-[var(--status-danger)]/10 text-[var(--status-danger)]'
                : 'border-[var(--status-complete)] bg-[var(--status-complete)]/10 text-[var(--status-complete)]'
            }`}
          >
            <div className="text-sm font-bold">
              {fgsm.fooled
                ? `MODEL FOOLED! Flipped Class ${fgsm.cleanClass} -> Class ${fgsm.advClass}`
                : `Model Held: Class ${fgsm.advClass} (increase epsilon to cross boundary)`}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
              <div className="text-[10px] uppercase text-[var(--text-muted)]">Clean Prediction</div>
              <div className="mt-1 text-[var(--text-primary)]">
                P(y=1) = <strong>{(fgsm.cleanProb * 100).toFixed(1)}%</strong> (Class {fgsm.cleanClass})
              </div>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
              <div className="text-[10px] uppercase text-[var(--text-muted)]">Adversarial Prediction</div>
              <div className="mt-1 text-[var(--text-primary)]">
                P(y=1) = <strong>{(fgsm.advProb * 100).toFixed(1)}%</strong> (Class {fgsm.advClass})
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 space-y-1 text-[var(--text-secondary)]">
            <div>
              Input Gradient grad_x L = ({fgsm.gradX1}, {fgsm.gradX2})
            </div>
            <div>
              Sign Direction = ({fgsm.signX1}, {fgsm.signX2})
            </div>
            <div>
              Adversarial Coordinate x_adv = ({fgsm.advX1}, {fgsm.advX2})
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
