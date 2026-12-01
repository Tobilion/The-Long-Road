import React, { useMemo, useState } from 'react';
import { FastForward, RotateCcw, StepForward } from 'lucide-react';
import {
  encodeWithBpeMerges,
  initBpeState,
  stepBpeMerge,
  type BpeState,
} from '../../lib/labs/ml';

const DEFAULT_CORPUS = 'low low low lower lowest newer wider new';

export const BpeTokenizerLab: React.FC = () => {
  const [corpus, setCorpus] = useState(DEFAULT_CORPUS);
  const [bpe, setBpe] = useState<BpeState>(() => initBpeState(DEFAULT_CORPUS));
  const [probeText, setProbeText] = useState('lowest newer low');

  const handleReset = (nextCorpus = corpus) => {
    setBpe(initBpeState(nextCorpus));
  };

  const handleStep = (times: number) => {
    setBpe((prev) => {
      let cur = prev;
      for (let i = 0; i < times; i++) {
        cur = stepBpeMerge(cur);
      }
      return cur;
    });
  };

  const encodedTokens = useMemo(
    () => encodeWithBpeMerges(probeText, bpe.merges),
    [probeText, bpe.merges],
  );

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-5">
      <div>
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          Byte-Pair Encoding (BPE) Subword Tokenizer Stepper
        </h3>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Step through greedy adjacent symbol pair merges to watch character tokens compress into subwords.
        </p>
      </div>

      <div className="grid gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 md:grid-cols-2">
        <div>
          <label htmlFor="bpe-corpus" className="block text-xs font-semibold text-[var(--text-secondary)]">
            Training Corpus
          </label>
          <input
            id="bpe-corpus"
            type="text"
            value={corpus}
            onChange={(e) => {
              setCorpus(e.target.value);
              handleReset(e.target.value);
            }}
            className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
          />
        </div>

        <div>
          <label htmlFor="bpe-probe" className="block text-xs font-semibold text-[var(--text-secondary)]">
            Test String to Encode with Learned Merges
          </label>
          <input
            id="bpe-probe"
            type="text"
            value={probeText}
            onChange={(e) => setProbeText(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!bpe.nextBestPair}
            onClick={() => handleStep(1)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-[var(--accent-contrast)] disabled:opacity-40"
          >
            <StepForward className="h-3.5 w-3.5" />
            Step Merge
          </button>
          <button
            type="button"
            disabled={!bpe.nextBestPair}
            onClick={() => handleStep(5)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] disabled:opacity-40"
          >
            <FastForward className="h-3.5 w-3.5" />
            Run +5 Merges
          </button>
          <button
            type="button"
            onClick={() => handleReset()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="font-mono text-xs text-[var(--text-secondary)]">
          Next candidate pair:{' '}
          <span className="font-bold text-[var(--accent-primary)]">
            {bpe.nextBestPair
              ? `("${bpe.nextBestPair.pair[0]}", "${bpe.nextBestPair.pair[1]}") x${bpe.nextBestPair.frequency}`
              : 'Corpus fully merged'}
          </span>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4">
          <div className="mb-2 text-xs font-bold text-[var(--text-secondary)]">
            Encoded Probe Tokens ({encodedTokens.length} tokens)
          </div>
          <div className="flex flex-wrap gap-1.5 font-mono text-xs">
            {encodedTokens.map((tok, i) => (
              <span
                key={i}
                className="rounded border border-[var(--accent-primary)] bg-[var(--accent-soft)] px-2 py-1 font-semibold text-[var(--text-primary)]"
              >
                {tok}
              </span>
            ))}
          </div>
        </div>

        <div className="max-h-52 overflow-y-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4">
          <div className="mb-2 text-xs font-bold text-[var(--text-secondary)]">
            Merge Table ({bpe.merges.length} rules learned)
          </div>
          {bpe.merges.length === 0 ? (
            <div className="text-xs text-[var(--text-muted)]">
              Click &ldquo;Step Merge&rdquo; to apply the first frequent character pair merge.
            </div>
          ) : (
            <div className="space-y-1 font-mono text-xs">
              {bpe.merges.map((rule) => (
                <div
                  key={rule.step}
                  className="flex items-center justify-between rounded bg-[var(--bg-surface)] px-2.5 py-1.5"
                >
                  <span>
                    #{rule.step}: {rule.pair[0]} + {rule.pair[1]} &rarr;{' '}
                    <strong className="text-[var(--accent-primary)]">{rule.merged}</strong>
                  </span>
                  <span className="text-[var(--text-muted)]">freq {rule.frequency}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
