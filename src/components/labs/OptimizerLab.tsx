import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  evaluateSurface,
  runOptimizerTrajectory,
  type LossSurfaceId,
} from '../../lib/labs/ml';

const SURFACES: { id: LossSurfaceId; label: string; desc: string }[] = [
  { id: 'ravine', label: 'Anisotropic Ravine', desc: 'Steep in y, flat in x — exposes SGD oscillation' },
  { id: 'rosenbrock', label: 'Rosenbrock Valley', desc: 'Curved banana canyon toward global minimum (1, 1)' },
  { id: 'saddle', label: 'Saddle Point', desc: 'Min along x, max along y — tests escape momentum' },
];

export const OptimizerLab: React.FC = () => {
  const [surface, setSurface] = useState<LossSurfaceId>('ravine');
  const [lr, setLr] = useState<number>(0.08);
  const [steps, setSteps] = useState<number>(35);

  const traces = useMemo(() => {
    const sgd = runOptimizerTrajectory(surface, 'sgd', lr, steps);
    const momentum = runOptimizerTrajectory(surface, 'momentum', lr, steps);
    const adam = runOptimizerTrajectory(surface, 'adam', lr, steps);
    const mergedLoss = sgd.map((pt, i) => ({
      step: pt.step,
      sgd: pt.loss,
      momentum: momentum[i]?.loss ?? pt.loss,
      adam: adam[i]?.loss ?? pt.loss,
    }));
    return { sgd, momentum, adam, mergedLoss };
  }, [surface, lr, steps]);

  // 2D contour grid SVG in [-2.2, 2.2] x [-2.2, 2.2]
  const mapX = (x: number) => ((x + 2.2) / 4.4) * 320;
  const mapY = (y: number) => 240 - ((y + 2.2) / 4.4) * 240;

  const toPolyline = (pts: { x: number; y: number }[]) =>
    pts.map((p) => `${mapX(p.x).toFixed(1)},${mapY(p.y).toFixed(1)}`).join(' ');

  const heatCells = useMemo(() => {
    const cells: { gx: number; gy: number; opacity: number }[] = [];
    const cols = 16;
    const rows = 12;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = -2.0 + (c / (cols - 1)) * 4.0;
        const y = 2.0 - (r / (rows - 1)) * 4.0;
        const { loss } = evaluateSurface(surface, x, y);
        const norm = Math.min(1, Math.log1p(loss) / 4.2);
        cells.push({ gx: c * 20, gy: r * 20, opacity: 0.08 + norm * 0.55 });
      }
    }
    return cells;
  }, [surface]);

  const finalSgd = traces.sgd[traces.sgd.length - 1];
  const finalMom = traces.momentum[traces.momentum.length - 1];
  const finalAdam = traces.adam[traces.adam.length - 1];

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="grid gap-3 md:grid-cols-3">
          {SURFACES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSurface(s.id)}
              className={`rounded-lg border p-3 text-left transition ${
                surface === s.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="text-xs font-bold text-[var(--text-primary)]">{s.label}</div>
              <div className="mt-1 text-[11px] text-[var(--text-muted)]">{s.desc}</div>
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 sm:grid-cols-2">
          <div>
            <div className="flex justify-between text-xs font-semibold text-[var(--text-secondary)]">
              <label htmlFor="opt-lr">Learning Rate (alpha)</label>
              <span className="font-mono text-[var(--accent-primary)]">{lr.toFixed(3)}</span>
            </div>
            <input
              id="opt-lr"
              type="range"
              min={0.01}
              max={0.25}
              step={0.005}
              value={lr}
              onChange={(e) => setLr(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-[var(--text-secondary)]">
              <label htmlFor="opt-steps">Optimization Steps</label>
              <span className="font-mono text-[var(--accent-primary)]">{steps}</span>
            </div>
            <input
              id="opt-steps"
              type="range"
              min={10}
              max={80}
              step={5}
              value={steps}
              onChange={(e) => setSteps(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {/* 2D Loss Contour SVG */}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
              <span>2D Parameter Trajectory (w1 vs w2)</span>
              <div className="flex gap-3 font-mono text-[10px]">
                <span className="text-[#ef4444]">SGD</span>
                <span className="text-[#f59e0b]">Momentum</span>
                <span className="text-[#10b981]">Adam</span>
              </div>
            </div>
            <svg viewBox="0 0 320 240" className="h-60 w-full rounded bg-[var(--bg-surface)]">
              {heatCells.map((cell, idx) => (
                <rect
                  key={idx}
                  x={cell.gx}
                  y={cell.gy}
                  width={20.2}
                  height={20.2}
                  fill="var(--accent-primary)"
                  opacity={cell.opacity}
                />
              ))}
              <polyline
                fill="none"
                stroke="#ef4444"
                strokeWidth="2.2"
                points={toPolyline(traces.sgd)}
              />
              <polyline
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.2"
                points={toPolyline(traces.momentum)}
              />
              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="2.5"
                points={toPolyline(traces.adam)}
              />
              <circle
                cx={mapX(traces.sgd[0].x)}
                cy={mapY(traces.sgd[0].y)}
                r={5}
                fill="var(--text-primary)"
              />
            </svg>
          </div>

          {/* Loss Curve */}
          <div className="flex flex-col rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
            <div className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">
              Loss Convergence per Step
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={traces.mergedLoss} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid stroke="var(--border-subtle)" strokeDasharray="3 3" />
                  <XAxis dataKey="step" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} width={42} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="sgd" name="SGD" stroke="#ef4444" dot={false} strokeWidth={2} />
                  <Line type="monotone" dataKey="momentum" name="Momentum" stroke="#f59e0b" dot={false} strokeWidth={2} />
                  <Line type="monotone" dataKey="adam" name="Adam" stroke="#10b981" dot={false} strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3 font-mono text-xs">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <span className="text-[#ef4444] font-bold">SGD Final Loss:</span>{' '}
            <span className="text-[var(--text-primary)]">{finalSgd.loss}</span>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <span className="text-[#f59e0b] font-bold">Momentum Final Loss:</span>{' '}
            <span className="text-[var(--text-primary)]">{finalMom.loss}</span>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <span className="text-[#10b981] font-bold">Adam Final Loss:</span>{' '}
            <span className="text-[var(--text-primary)]">{finalAdam.loss}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
