import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { NEETCODE_PATTERNS } from '../../data/ranks';
import { useRoadmap } from '../../store/RoadmapContext';
import type { DsaDifficulty } from '../../types/roadmap';

interface DsaLogFormProps {
  todayIso: string;
}

export const DsaLogForm: React.FC<DsaLogFormProps> = ({ todayIso }) => {
  const { addDsaProblem } = useRoadmap();

  const [title, setTitle] = useState('');
  const [pattern, setPattern] = useState<string>(NEETCODE_PATTERNS[0]);
  const [difficulty, setDifficulty] = useState<DsaDifficulty>('Medium');
  const [link, setLink] = useState('');
  const [solvedUnaided, setSolvedUnaided] = useState(true);
  const [insight, setInsight] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (title.trim().length < 2) {
      setFormError('Enter the problem name (e.g. Two Sum or Binary Tree Level Order).');
      return;
    }
    if (link.trim() && !/^https?:\/\//i.test(link.trim())) {
      setFormError('Problem link must start with http:// or https://');
      return;
    }

    addDsaProblem({
      title: title.trim(),
      pattern,
      difficulty,
      link: link.trim(),
      solvedUnaided,
      solvedDate: todayIso,
      insight: insight.trim() || 'Pattern invariant noted for 7-day re-solve.',
    });

    setTitle('');
    setLink('');
    setInsight('');
    setSolvedUnaided(true);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex items-center gap-2">
        <Plus className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
        <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
          Log DSA Problem
        </h3>
      </div>

      <div>
        <label htmlFor="dsa-title" className="block text-[11px] text-[var(--text-muted)] mb-1">
          Problem title
        </label>
        <input
          id="dsa-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Longest Substring Without Repeating Characters"
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="dsa-pattern" className="block text-[11px] text-[var(--text-muted)] mb-1">
            NeetCode Pattern
          </label>
          <select
            id="dsa-pattern"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
          >
            {NEETCODE_PATTERNS.map((pat) => (
              <option key={pat} value={pat}>
                {pat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="dsa-diff" className="block text-[11px] text-[var(--text-muted)] mb-1">
            Difficulty
          </label>
          <select
            id="dsa-diff"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as DsaDifficulty)}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="dsa-link" className="block text-[11px] text-[var(--text-muted)] mb-1">
          Problem URL (optional)
        </label>
        <input
          id="dsa-link"
          type="url"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="https://leetcode.com/problems/..."
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        />
      </div>

      <label className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)] cursor-pointer">
        <input
          type="checkbox"
          checked={solvedUnaided}
          onChange={(e) => setSolvedUnaided(e.target.checked)}
          className="h-4 w-4 rounded accent-[var(--accent-primary)]"
        />
        Solved unaided (no editorial, no AI hints)
      </label>

      <div>
        <label htmlFor="dsa-insight" className="block text-[11px] text-[var(--text-muted)] mb-1">
          Key pattern invariant (one sentence)
        </label>
        <input
          id="dsa-insight"
          type="text"
          value={insight}
          onChange={(e) => setInsight(e.target.value)}
          placeholder="e.g. Expand right pointer, shrink left until window char count <= 1."
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        />
      </div>

      {formError && (
        <p role="alert" className="text-xs text-[var(--status-danger)]">
          {formError}
        </p>
      )}

      <button
        type="submit"
        className="w-full rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
      >
        Log Problem &amp; Schedule 7-Day Re-Solve
      </button>
    </form>
  );
};
