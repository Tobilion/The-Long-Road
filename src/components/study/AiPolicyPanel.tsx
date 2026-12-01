import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';

interface AiPolicyPanelProps {
  defaultOpen?: boolean;
}

export const AiPolicyPanel: React.FC<AiPolicyPanelProps> = ({ defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section
      aria-label="Part A.6 AI Policy and Explain-or-Delete Rule"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-display text-xs font-bold text-[var(--text-primary)]">
            Part A.6 AI Policy Traffic Light &amp; Explain-or-Delete Rule
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] text-[var(--text-muted)]">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--status-danger)]" />
            RED: Never
            <span className="mx-1">·</span>
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--status-warning)]" />
            YELLOW: Tutor
            <span className="mx-1">·</span>
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--status-complete)]" />
            GREEN: Assistant
          </span>
        </div>
        <span className="text-[var(--text-muted)] shrink-0">
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {open && (
        <div className="border-t border-[var(--border-subtle)] px-4 py-4 space-y-3">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-[var(--status-danger)]/40 bg-[var(--bg-inset)] p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-[var(--status-danger)]">
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                RED — Never Use AI For
              </div>
              <ul className="space-y-1 text-xs text-[var(--text-secondary)] leading-relaxed list-disc pl-4">
                <li>Writing solutions to roadmap exercises or labs.</li>
                <li>Writing the core algorithm or state logic of a project.</li>
                <li>Solving DSA problems on your behalf.</li>
                <li>Debugging code before spending 15+ minutes solo.</li>
              </ul>
            </div>

            <div className="rounded-lg border border-[var(--status-warning)]/40 bg-[var(--bg-inset)] p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-[var(--status-warning)]">
                <ShieldQuestion className="w-4 h-4 shrink-0" aria-hidden="true" />
                YELLOW — Use AI As A Tutor
              </div>
              <ul className="space-y-1 text-xs text-[var(--text-secondary)] leading-relaxed list-disc pl-4">
                <li>Re-explaining a concept after you already read the text first.</li>
                <li>Hint-only nudges when stuck (never full solutions).</li>
                <li>Reviewing code <em>you wrote</em> to point out edge-case bugs.</li>
              </ul>
            </div>

            <div className="rounded-lg border border-[var(--status-complete)]/40 bg-[var(--bg-inset)] p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-[var(--status-complete)]">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                GREEN — Use AI As Assistant
              </div>
              <ul className="space-y-1 text-xs text-[var(--text-secondary)] leading-relaxed list-disc pl-4">
                <li>Generating scaffolding or project folder boilerplate.</li>
                <li>Recalling exact CLI flags, regexes, or build configs.</li>
                <li>Seeding Anki flashcards from your step criteria &amp; notes.</li>
              </ul>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">The Explain-or-Delete Rule:</strong> Never keep code
            in a repository that you cannot trace line-by-line from memory. Every roadmap project requires the
            4-point Explain-or-Delete Self-Audit before it can be marked Shipped.
          </div>
        </div>
      )}
    </section>
  );
};
