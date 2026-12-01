import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, Play, Sparkles, XCircle } from 'lucide-react';
import {
  BIG_O_ALGORITHMS,
  COMPLEXITY_QUIZ,
  runDoublingBenchmark,
  type BenchmarkPoint,
  type BigOAlgoId,
} from '../../lib/labs/algorithms';

export const BigODoublingLab: React.FC = () => {
  const [algoId, setAlgoId] = useState<BigOAlgoId>('linear');
  const algoMeta = useMemo(
    () => BIG_O_ALGORITHMS.find((a) => a.id === algoId) ?? BIG_O_ALGORITHMS[2],
    [algoId],
  );
  const [baseN, setBaseN] = useState<number>(algoMeta.defaultBaseN);
  const [points, setPoints] = useState<BenchmarkPoint[]>(() =>
    runDoublingBenchmark('linear', 25000),
  );

  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedGuess, setSelectedGuess] = useState<string | null>(null);

  const handleSelectAlgo = (nextId: BigOAlgoId) => {
    setAlgoId(nextId);
    const meta = BIG_O_ALGORITHMS.find((a) => a.id === nextId) ?? BIG_O_ALGORITHMS[0];
    setBaseN(meta.defaultBaseN);
    setPoints(runDoublingBenchmark(nextId, meta.defaultBaseN));
  };

  const handleRun = () => {
    setPoints(runDoublingBenchmark(algoId, baseN));
  };

  const challenge = COMPLEXITY_QUIZ[quizIdx];
  const isQuizCorrect = selectedGuess === challenge.answer;

  return (
    <div className="space-y-6">
      {/* Doubling Benchmark Runner */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Doubling Experiment (n, 2n, 4n)
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Observe how operations and wall-clock time scale when input doubles. Ratio ~2x = O(n), ~4x = O(n^2).
            </p>
          </div>
          <span className="rounded-md bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--accent-primary)]">
            Expected: {algoMeta.expectedClass}
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {BIG_O_ALGORITHMS.map((item) => {
            const active = item.id === algoId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectAlgo(item.id)}
                className={`rounded-lg border p-3 text-left transition ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="font-mono text-xs font-bold text-[var(--accent-primary)]">
                  {item.expectedClass}
                </div>
                <div className="mt-1 text-xs font-semibold leading-snug">{item.label}</div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
          <label htmlFor="bigo-base-n" className="text-xs font-semibold text-[var(--text-secondary)]">
            Base n:
          </label>
          <input
            id="bigo-base-n"
            type="number"
            min={20}
            max={algoId === 'quadratic' ? 600 : 60000}
            value={baseN}
            onChange={(e) => setBaseN(Math.max(20, Number(e.target.value) || 20))}
            className="w-28 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)]"
          />
          <button
            type="button"
            onClick={handleRun}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-bold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition"
          >
            <Play className="h-3.5 w-3.5" />
            Run n / 2n / 4n
          </button>
          <span className="text-xs text-[var(--text-muted)]">{algoMeta.description}</span>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                <tr>
                  <th className="px-3 py-2 font-semibold">Input Size</th>
                  <th className="px-3 py-2 font-semibold">Measured Ops</th>
                  <th className="px-3 py-2 font-semibold">Doubling Ratio</th>
                  <th className="px-3 py-2 font-semibold">Time (ms)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] font-mono">
                {points.map((pt) => (
                  <tr key={pt.n} className="bg-[var(--bg-surface)]">
                    <td className="px-3 py-2.5 text-[var(--text-primary)]">{pt.n.toLocaleString()}</td>
                    <td className="px-3 py-2.5 font-semibold text-[var(--accent-primary)]">
                      {pt.opsCount.toLocaleString()}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--text-secondary)]">
                      {pt.ratioToPrev !== null ? `${pt.ratioToPrev}x` : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--text-muted)]">{pt.timeMs} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="h-56 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={points} margin={{ top: 8, right: 16, left: 4, bottom: 4 }}>
                <CartesianGrid stroke="var(--border-subtle)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="n"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  tickFormatter={(v) => String(v)}
                />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} width={56} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="opsCount"
                  name="Operations"
                  stroke="var(--accent-primary)"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: 'var(--accent-primary)' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Guess the Complexity Quiz */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Guess the Complexity Quiz ({quizIdx + 1}/{COMPLEXITY_QUIZ.length})
            </h3>
          </div>
          <div className="flex gap-2">
            {COMPLEXITY_QUIZ.map((q, idx) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setQuizIdx(idx);
                  setSelectedGuess(null);
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  idx === quizIdx
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--border-subtle)]'
                }`}
              >
                Q{idx + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 text-xs font-semibold text-[var(--accent-primary)]">
          {challenge.title}
        </div>
        <pre className="mt-2 overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
          {challenge.code}
        </pre>

        <div className="mt-4 flex flex-wrap gap-2">
          {challenge.options.map((opt) => {
            const chosen = selectedGuess === opt;
            const correct = opt === challenge.answer;
            let btnStyle =
              'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]';
            if (selectedGuess) {
              if (correct) {
                btnStyle =
                  'border-[var(--status-complete)] bg-[var(--status-complete)]/15 text-[var(--status-complete)]';
              } else if (chosen) {
                btnStyle =
                  'border-[var(--status-danger)] bg-[var(--status-danger)]/15 text-[var(--status-danger)]';
              }
            }
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setSelectedGuess(opt)}
                className={`rounded-lg border px-4 py-2 font-mono text-xs font-bold transition ${btnStyle}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {selectedGuess && (
          <div
            className={`mt-4 flex items-start gap-2.5 rounded-lg border p-3 text-xs ${
              isQuizCorrect
                ? 'border-[var(--status-complete)] bg-[var(--status-complete)]/10 text-[var(--text-primary)]'
                : 'border-[var(--status-warning)] bg-[var(--status-warning)]/10 text-[var(--text-primary)]'
            }`}
          >
            {isQuizCorrect ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-complete)]" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warning)]" />
            )}
            <div>
              <div className="font-semibold">
                {isQuizCorrect
                  ? 'Correct!'
                  : `Not quite — true complexity is ${challenge.answer}.`}
              </div>
              <p className="mt-0.5 text-[var(--text-secondary)]">{challenge.explanation}</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
