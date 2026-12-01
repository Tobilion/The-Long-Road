import React, { useMemo, useState } from 'react';
import { computeSelfAttention } from '../../lib/labs/ml';

export const AttentionLab: React.FC = () => {
  const [sentence, setSentence] = useState('The quick model attends to tokens');
  const [temperature, setTemperature] = useState(1.0);
  const [causalMask, setCausalMask] = useState(false);
  const [selectedQueryIdx, setSelectedQueryIdx] = useState(3);

  const tokens = useMemo(() => {
    const raw = sentence
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 8);
    return raw.length > 0 ? raw : ['attention', 'is', 'key'];
  }, [sentence]);

  const safeQueryIdx = Math.min(selectedQueryIdx, tokens.length - 1);
  const result = useMemo(
    () => computeSelfAttention(tokens, temperature, causalMask),
    [tokens, temperature, causalMask],
  );

  const activeRow = result.weights[safeQueryIdx] ?? [];

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-5">
      <div>
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          Scaled Dot-Product Self-Attention (softmax(QK^T / (sqrt(d) * T)) V)
        </h3>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Edit tokens (up to 8), adjust softmax temperature T, and toggle causal decoder masking.
        </p>
      </div>

      <div className="grid gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <label htmlFor="attn-tokens" className="block text-xs font-semibold text-[var(--text-secondary)]">
            Sequence Tokens (space-separated)
          </label>
          <input
            id="attn-tokens"
            type="text"
            value={sentence}
            onChange={(e) => setSentence(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
          />
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs font-semibold text-[var(--text-secondary)]">
              <label htmlFor="attn-temp">Temperature (T)</label>
              <span className="font-mono text-[var(--accent-primary)]">{temperature.toFixed(2)}</span>
            </div>
            <input
              id="attn-temp"
              type="range"
              min={0.2}
              max={2.5}
              step={0.1}
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="mt-1.5 w-full accent-[var(--accent-primary)]"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={causalMask}
              onChange={(e) => setCausalMask(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent-primary)]"
            />
            Causal Decoder Mask (no future peek)
          </label>
        </div>
      </div>

      {/* Attention Matrix Heatmap */}
      <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4">
        <div className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">
          Query (rows) x Key (columns) Probability Heatmap — click a query token row to inspect focus
        </div>
        <table className="w-full border-collapse font-mono text-xs">
          <thead>
            <tr>
              <th className="p-2 text-left text-[var(--text-muted)]">Q \ K</th>
              {tokens.map((tok, j) => (
                <th key={j} className="p-2 text-center font-semibold text-[var(--text-secondary)]">
                  {tok}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tokens.map((qTok, i) => (
              <tr
                key={i}
                className={i === safeQueryIdx ? 'ring-1 ring-[var(--accent-primary)]' : ''}
              >
                <td className="p-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedQueryIdx(i)}
                    className={`w-full rounded px-2 py-1 text-left font-bold ${
                      i === safeQueryIdx
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                    }`}
                  >
                    {qTok}
                  </button>
                </td>
                {result.weights[i].map((w, j) => {
                  const masked = causalMask && j > i;
                  const pct = Math.round(w * 100);
                  return (
                    <td key={j} className="p-1 text-center">
                      <div
                        className="rounded py-1.5 font-semibold text-[var(--text-primary)]"
                        style={{
                          backgroundColor: masked
                            ? 'var(--bg-surface)'
                            : `color-mix(in srgb, var(--accent-primary) ${Math.max(10, pct)}%, transparent)`,
                        }}
                      >
                        {masked ? '—' : `${pct}%`}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Selected Query Focus Breakdown */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
        <div className="text-xs font-bold text-[var(--text-primary)]">
          Query &ldquo;{tokens[safeQueryIdx]}&rdquo; Output Blend &rarr; V_weighted:
        </div>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {tokens.map((tok, j) => {
            const w = activeRow[j] ?? 0;
            return (
              <div
                key={j}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs"
              >
                <span className="font-mono font-semibold text-[var(--text-primary)]">{tok}</span>:{' '}
                <span className="font-mono font-bold text-[var(--accent-primary)]">
                  {(w * 100).toFixed(1)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
