import React, { useState } from 'react';
import { BookOpen, Edit3, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { useRoadmap } from '../../store/RoadmapContext';
import type { PaperEntry } from '../../types/roadmap';

export const PaperLogPanel: React.FC = () => {
  const { activeRoadmap, state, upsertPaper, deletePaper } = useRoadmap();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [phaseId, setPhaseId] = useState<number>(6);
  const [pass1Skim, setPass1Skim] = useState(true);
  const [pass2Understand, setPass2Understand] = useState(false);
  const [pass3Reproduce, setPass3Reproduce] = useState(false);

  const [problemSummary, setProblemSummary] = useState('');
  const [keyIdeaSummary, setKeyIdeaSummary] = useState('');
  const [evidenceSummary, setEvidenceSummary] = useState('');
  const [limitsSummary, setLimitsSummary] = useState('');
  const [testIdeaSummary, setTestIdeaSummary] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const threePassCompletedCount = state.papers.filter(
    (p) => p.pass1Skim && p.pass2Understand && p.pass3Reproduce,
  ).length;

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setUrl('');
    setPhaseId(6);
    setPass1Skim(true);
    setPass2Understand(false);
    setPass3Reproduce(false);
    setProblemSummary('');
    setKeyIdeaSummary('');
    setEvidenceSummary('');
    setLimitsSummary('');
    setTestIdeaSummary('');
    setFormError(null);
  };

  const loadForEdit = (paper: PaperEntry) => {
    setEditingId(paper.id);
    setTitle(paper.title);
    setUrl(paper.url);
    setPhaseId(paper.phaseId);
    setPass1Skim(paper.pass1Skim);
    setPass2Understand(paper.pass2Understand);
    setPass3Reproduce(paper.pass3Reproduce);
    setProblemSummary(paper.problemSummary);
    setKeyIdeaSummary(paper.keyIdeaSummary);
    setEvidenceSummary(paper.evidenceSummary);
    setLimitsSummary(paper.limitsSummary);
    setTestIdeaSummary(paper.testIdeaSummary);
    setFormError(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (title.trim().length < 3) {
      setFormError('Enter the paper title (e.g. Attention Is All You Need).');
      return;
    }
    if (url.trim() && !/^https?:\/\//i.test(url.trim())) {
      setFormError('Paper link must start with http:// or https://');
      return;
    }
    if (keyIdeaSummary.trim().length < 8) {
      setFormError('Write the Key Idea summary in your own words before saving.');
      return;
    }

    upsertPaper({
      id: editingId ?? `paper-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim(),
      url: url.trim(),
      phaseId,
      pass1Skim,
      pass2Understand,
      pass3Reproduce,
      problemSummary: problemSummary.trim(),
      keyIdeaSummary: keyIdeaSummary.trim(),
      evidenceSummary: evidenceSummary.trim(),
      limitsSummary: limitsSummary.trim(),
      testIdeaSummary: testIdeaSummary.trim(),
      updatedAt: new Date().toISOString(),
    });
    resetForm();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
              Three-Pass Paper Reading &amp; Half-Page Summary Log
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Keshav&apos;s Three-Pass Method: Skim (10m) &rarr; Understand (60m) &rarr; Reproduce from memory.
            Feeds Phase 6 checkpoint (&ldquo;25+ half-page summaries&rdquo;).
          </p>
        </div>

        <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-4 py-2 text-center shrink-0">
          <p className="font-mono-num text-[11px] text-[var(--text-muted)]">Summaries / 3-Pass</p>
          <p className="font-mono-num text-lg font-bold text-[var(--accent-primary)]">
            {state.papers.length} <span className="text-xs text-[var(--text-muted)]">/ 25 ({threePassCompletedCount} 3-pass)</span>
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Form */}
        <section className="lg:col-span-7 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {editingId ? 'Edit Paper Summary' : 'Log New Paper'}
                </h3>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="paper-title" className="block text-[11px] text-[var(--text-muted)] mb-1">
                  Paper title
                </label>
                <input
                  id="paper-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. LoRA: Low-Rank Adaptation of Large Language Models"
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>
              <div>
                <label htmlFor="paper-phase" className="block text-[11px] text-[var(--text-muted)] mb-1">
                  Phase
                </label>
                <select
                  id="paper-phase"
                  value={phaseId}
                  onChange={(e) => setPhaseId(Number(e.target.value))}
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
                >
                  {activeRoadmap.phases.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code ?? `Phase ${p.id}`}: {p.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="paper-url" className="block text-[11px] text-[var(--text-muted)] mb-1">
                arXiv / PDF URL (optional)
              </label>
              <input
                id="paper-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://arxiv.org/abs/..."
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            {/* Three-Pass Checklist */}
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5 space-y-2">
              <p className="font-display text-[11px] font-semibold text-[var(--text-primary)]">
                Three-Pass Checklist
              </p>
              <div className="grid gap-2 sm:grid-cols-3 text-xs text-[var(--text-secondary)]">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pass1Skim}
                    onChange={(e) => setPass1Skim(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 accent-[var(--accent-primary)]"
                  />
                  <span>Pass 1 (10m Skim: 5 C&apos;s)</span>
                </label>
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pass2Understand}
                    onChange={(e) => setPass2Understand(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 accent-[var(--accent-primary)]"
                  />
                  <span>Pass 2 (60m Understand)</span>
                </label>
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pass3Reproduce}
                    onChange={(e) => setPass3Reproduce(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 accent-[var(--accent-primary)]"
                  />
                  <span>Pass 3 (Reproduce Idea)</span>
                </label>
              </div>
            </div>

            {/* Half-page 5 fields */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="paper-problem" className="block text-[11px] text-[var(--text-muted)] mb-1">
                  1. Problem solved
                </label>
                <textarea
                  id="paper-problem"
                  rows={2}
                  value={problemSummary}
                  onChange={(e) => setProblemSummary(e.target.value)}
                  placeholder="What bottleneck or failure does this solve?"
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label htmlFor="paper-idea" className="block text-[11px] text-[var(--text-muted)] mb-1">
                  2. Key Idea (required)
                </label>
                <textarea
                  id="paper-idea"
                  rows={2}
                  value={keyIdeaSummary}
                  onChange={(e) => setKeyIdeaSummary(e.target.value)}
                  placeholder="Core mechanism in plain English."
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label htmlFor="paper-evidence" className="block text-[11px] text-[var(--text-muted)] mb-1">
                  3. Key Evidence / Ablations
                </label>
                <textarea
                  id="paper-evidence"
                  rows={2}
                  value={evidenceSummary}
                  onChange={(e) => setEvidenceSummary(e.target.value)}
                  placeholder="What experiments or tables proved it works?"
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label htmlFor="paper-limits" className="block text-[11px] text-[var(--text-muted)] mb-1">
                  4. Limitations / Failure Modes
                </label>
                <textarea
                  id="paper-limits"
                  rows={2}
                  value={limitsSummary}
                  onChange={(e) => setLimitsSummary(e.target.value)}
                  placeholder="Where does it break or overfit?"
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="paper-test" className="block text-[11px] text-[var(--text-muted)] mb-1">
                5. One concrete thing to test or implement
              </label>
              <input
                id="paper-test"
                type="text"
                value={testIdeaSummary}
                onChange={(e) => setTestIdeaSummary(e.target.value)}
                placeholder="e.g. Implement rank-4 LoRA adapter on nanoGPT and compare VRAM vs full fine-tune."
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs text-[var(--status-danger)]">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
            >
              {editingId ? 'Update Paper Summary' : 'Save Half-Page Summary'}
            </button>
          </form>
        </section>

        {/* Saved Papers List */}
        <section className="lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Saved Teardowns ({state.papers.length})
          </h3>
          {state.papers.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              No papers logged yet. Use the form on the left for your first 3-pass summary.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {state.papers.map((paper) => (
                <article
                  key={paper.id}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono-num text-[10px]">
                        <span className="text-[var(--accent-primary)] font-semibold">Phase {paper.phaseId}</span>
                        <span className={paper.pass1Skim ? 'text-[var(--status-complete)]' : 'text-[var(--text-muted)]'}>
                          · P1
                        </span>
                        <span className={paper.pass2Understand ? 'text-[var(--status-complete)]' : 'text-[var(--text-muted)]'}>
                          · P2
                        </span>
                        <span className={paper.pass3Reproduce ? 'text-[var(--status-complete)]' : 'text-[var(--text-muted)]'}>
                          · P3
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-[var(--text-primary)] mt-0.5">
                        {paper.title}
                      </h4>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {paper.url && (
                        <a
                          href={paper.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${paper.title}`}
                          className="p-1 text-[var(--accent-primary)]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        aria-label={`Edit ${paper.title}`}
                        onClick={() => loadForEdit(paper)}
                        className="p-1 text-[var(--text-muted)] hover:text-[var(--accent-primary)] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${paper.title}`}
                        onClick={() => deletePaper(paper.id)}
                        className="p-1 text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{paper.keyIdeaSummary}</p>
                  {paper.testIdeaSummary && (
                    <p className="text-[11px] text-[var(--accent-primary)]">
                      Test next: {paper.testIdeaSummary}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
