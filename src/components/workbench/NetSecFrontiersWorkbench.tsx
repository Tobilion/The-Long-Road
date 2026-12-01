import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Cpu,
  Scale,
  Search,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import {
  NETSEC_20_FRONTIERS,
  NETSEC_ETHICS_CHARTER_ITEMS,
  NETSEC_LAB_KIT,
  NETSEC_PARTNER_MAP,
} from '../../data/roadmaps/netsecRoadmap';
import { computeFrontierScore, getTopScoredFrontiers } from '../../lib/profiles';
import { useRoadmap } from '../../store/RoadmapContext';

type RealismFilter = 'All' | 'Solid' | 'Hard' | 'Moonshot';

export const NetSecFrontiersWorkbench: React.FC = () => {
  const {
    state,
    updateFrontierScore,
    toggleLabKitItem,
    signEthicsCharter,
  } = useRoadmap();

  const [realismFilter, setRealismFilter] = useState<RealismFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [charterAck, setCharterAck] = useState(state.ethicsCharterSigned);

  const topFrontiers = useMemo(
    () => getTopScoredFrontiers(NETSEC_20_FRONTIERS, state.frontierScores).slice(0, 3),
    [state.frontierScores],
  );

  const filteredFrontiers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NETSEC_20_FRONTIERS.filter((f) => {
      if (realismFilter !== 'All' && f.realism !== realismFilter) return false;
      if (!q) return true;
      return (
        f.title.toLowerCase().includes(q) ||
        f.idea.toLowerCase().includes(q) ||
        f.preparedByPhases.toLowerCase().includes(q)
      );
    });
  }, [realismFilter, searchQuery]);

  const ownedKitCount = state.labKitOwned.length;

  return (
    <div className="space-y-6">
      {/* Section 0.8 Law & Ethics Charter */}
      <section
        aria-label="Section 0.8 Law and Ethics Charter"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[var(--status-danger)]" aria-hidden="true" />
            <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
              Section 0.8 · Law, Ethics &amp; Authorization Charter
            </h2>
          </div>
          {state.ethicsCharterSigned ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--status-complete)]/40 bg-[var(--status-complete)]/10 px-3 py-1 font-mono-num text-xs font-semibold text-[var(--status-complete)]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Charter Signed &amp; Active
            </span>
          ) : (
            <span className="font-mono-num text-xs font-semibold text-[var(--status-warning)]">
              Signature Required Before Lab N7
            </span>
          )}
        </div>

        <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
          {NETSEC_ETHICS_CHARTER_ITEMS.map((clause, i) => (
            <li
              key={i}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 leading-relaxed"
            >
              <strong className="font-mono-num text-[var(--accent-primary)]">0.8.{i + 1} · </strong>
              {clause}
            </li>
          ))}
        </ul>

        {!state.ethicsCharterSigned && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] p-3.5">
            <label className="flex items-center gap-2.5 text-xs text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={charterAck}
                onChange={(e) => setCharterAck(e.target.checked)}
                className="h-4 w-4 rounded accent-[var(--accent-primary)]"
              />
              I pledge strictly authorized lab scope and responsible Coordinated Vulnerability Disclosure.
            </label>
            <button
              type="button"
              disabled={!charterAck}
              onClick={signEthicsCharter}
              className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] disabled:opacity-40 cursor-pointer"
            >
              Sign Ethics Charter (+50 XP)
            </button>
          </div>
        )}
      </section>

      {/* Part 1: Top 3 Frontiers Scoreboard & Explorer */}
      <section
        aria-label="Part 1 Twenty Frontiers Explorer and N12 Scorer"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                Part 1 &amp; Phase N12 · The 20 Frontiers Multiplicative Scorer
              </h2>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Score each frontier on <span className="font-mono-num">Impact (1–5) × Feasibility (1–5) × Interest (1–5) × Partners (1–4)</span> (max 500) to select your N12 Capstone.
            </p>
          </div>
        </div>

        {/* Top 3 Ranked Frontiers */}
        <div className="grid gap-3 md:grid-cols-3">
          {[0, 1, 2].map((slotIdx) => {
            const entry = topFrontiers[slotIdx];
            if (!entry) {
              return (
                <div
                  key={`empty-slot-${slotIdx}`}
                  className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 flex flex-col justify-center space-y-1 text-xs"
                >
                  <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                    Rank #{slotIdx + 1} · Open N12 Shortlist Slot
                  </span>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Rate any Frontier below to populate your top-3 capstone candidates.
                  </p>
                </div>
              );
            }
            return (
              <div
                key={entry.frontier.number}
                className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--bg-inset)] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 font-mono-num text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-[var(--accent-primary)]">
                    <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                    Rank #{slotIdx + 1} · #{entry.frontier.number}
                  </span>
                  <span className="font-bold text-[var(--text-primary)]">
                    Score: {entry.score}
                  </span>
                </div>
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {entry.frontier.title}
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {entry.frontier.realism} · Prepared by {entry.frontier.preparedByPhases}
                </p>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Solid', 'Hard', 'Moonshot'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setRealismFilter(tier)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  realismFilter === tier
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-secondary)]'
                }`}
              >
                {tier === 'All' ? `All (${NETSEC_20_FRONTIERS.length})` : tier}
              </button>
            ))}
          </div>

          <div className="relative min-w-[220px] flex-1 max-w-xs">
            <Search
              className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter frontiers or phases..."
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] pl-8 pr-3 py-1.5 text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>

        {/* Frontier Cards */}
        <div className="grid gap-3.5 lg:grid-cols-2">
          {filteredFrontiers.map((f) => {
            const entry = state.frontierScores[f.number];
            const scoreVal = computeFrontierScore(entry);
            const impact = entry?.impact ?? 3;
            const feasibility = entry?.feasibility ?? 3;
            const interest = entry?.interest ?? 3;
            const partners = entry?.partners ?? 3;

            return (
              <div
                key={f.number}
                data-testid={`frontier-card-${f.number}`}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 space-y-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono-num text-[11px]">
                      <span className="font-bold text-[var(--accent-primary)]">#{f.number}</span>
                      <span
                        className={`font-semibold ${
                          f.realism === 'Solid'
                            ? 'text-[var(--status-complete)]'
                            : f.realism === 'Hard'
                              ? 'text-[var(--status-warning)]'
                              : 'text-[var(--status-progress)]'
                        }`}
                      >
                        {f.realism}
                      </span>
                      <span className="text-[var(--text-muted)]">· {f.preparedByPhases}</span>
                    </div>
                    <h3 className="mt-0.5 font-display text-sm font-bold text-[var(--text-primary)]">
                      {f.title}
                    </h3>
                  </div>
                  <div
                    className={`rounded-lg border px-2.5 py-1 font-mono-num text-xs font-bold shrink-0 ${
                      scoreVal > 0
                        ? 'border-[var(--accent-primary)]/50 bg-[var(--bg-surface)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                    }`}
                  >
                    {scoreVal > 0 ? scoreVal : 'Unscored'}
                  </div>
                </div>

                <p className="text-[var(--text-secondary)] leading-relaxed">{f.idea}</p>

                <div className="grid gap-2 sm:grid-cols-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <p className="text-[11px] text-[var(--text-muted)]">
                    <strong className="text-[var(--text-secondary)]">Hype:</strong> {f.whatPeopleSay}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    <strong className="text-[var(--status-complete)]">Reality:</strong> {f.whatIsTrue}
                  </p>
                </div>

                {/* Multiplicative 4-factor controls */}
                <div className="grid grid-cols-4 gap-2 pt-1">
                  <label className="block text-[10px] font-mono-num text-[var(--text-muted)]">
                    Impact
                    <select
                      aria-label={`Frontier ${f.number} impact`}
                      value={impact}
                      onChange={(e) =>
                        updateFrontierScore(f.number, { impact: Number(e.target.value) })
                      }
                      className="mt-1 w-full rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs text-[var(--text-primary)]"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-[10px] font-mono-num text-[var(--text-muted)]">
                    Feasible
                    <select
                      aria-label={`Frontier ${f.number} feasibility`}
                      value={feasibility}
                      onChange={(e) =>
                        updateFrontierScore(f.number, { feasibility: Number(e.target.value) })
                      }
                      className="mt-1 w-full rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs text-[var(--text-primary)]"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-[10px] font-mono-num text-[var(--text-muted)]">
                    Interest
                    <select
                      aria-label={`Frontier ${f.number} interest`}
                      value={interest}
                      onChange={(e) =>
                        updateFrontierScore(f.number, { interest: Number(e.target.value) })
                      }
                      className="mt-1 w-full rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs text-[var(--text-primary)]"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-[10px] font-mono-num text-[var(--text-muted)]">
                    Partners
                    <select
                      aria-label={`Frontier ${f.number} partners`}
                      value={partners}
                      onChange={(e) =>
                        updateFrontierScore(f.number, { partners: Number(e.target.value) })
                      }
                      className="mt-1 w-full rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs text-[var(--text-primary)]"
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={entry?.thesis ?? ''}
                    onChange={(e) => updateFrontierScore(f.number, { thesis: e.target.value })}
                    placeholder="One-sentence capstone thesis..."
                    aria-label={`Frontier ${f.number} thesis`}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                  <input
                    type="text"
                    value={entry?.killCriteria ?? ''}
                    onChange={(e) =>
                      updateFrontierScore(f.number, { killCriteria: e.target.value })
                    }
                    placeholder="Kill criteria (when to pivot)..."
                    aria-label={`Frontier ${f.number} kill criteria`}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Appendix B Hardware Kit + Appendix C Partner Map */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section
          aria-label="Appendix B Hardware Lab Kit"
          className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Appendix B · Hardware Lab Kit
              </h2>
            </div>
            <span className="font-mono-num text-xs text-[var(--accent-primary)] font-semibold">
              {ownedKitCount} / {NETSEC_LAB_KIT.length} Owned
            </span>
          </div>

          <div className="space-y-2">
            {NETSEC_LAB_KIT.map((item) => {
              const owned = state.labKitOwned.includes(item.id);
              return (
                <label
                  key={item.id}
                  className={`flex items-start gap-3 rounded-xl border p-3 text-xs cursor-pointer transition-colors ${
                    owned
                      ? 'border-[var(--status-complete)]/40 bg-[var(--bg-inset)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-inset)]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={owned}
                    onChange={() => toggleLabKitItem(item.id)}
                    className="mt-0.5 h-4 w-4 rounded accent-[var(--status-complete)] shrink-0"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">{item.name}</span>
                      {owned && (
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-[var(--status-complete)] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="mt-0.5 font-mono-num text-[10px] text-[var(--accent-primary)]">
                      Needed from: {item.neededFrom}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                      {item.purpose}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </section>

        <section
          aria-label="Appendix C Partner Target Map"
          className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3"
        >
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Appendix C · Partner &amp; Real-World Pilot Map
            </h2>
          </div>

          <div className="space-y-2">
            {NETSEC_PARTNER_MAP.map((p) => (
              <div
                key={p.role}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-xs space-y-1"
              >
                <p className="font-display font-bold text-[var(--text-primary)]">{p.role}</p>
                <p className="text-[var(--text-secondary)]">{p.why}</p>
                <p className="font-mono-num text-[10px] text-[var(--accent-primary)]">
                  Targets: {p.exampleTargets}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
