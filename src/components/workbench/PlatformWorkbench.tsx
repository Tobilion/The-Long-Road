import React, { useState } from 'react';
import {
  AlertOctagon,
  CalendarRange,
  CheckCircle2,
  FileSignature,
  Plus,
  Terminal,
  Trash2,
} from 'lucide-react';
import {
  PLATFORM_INTERFACE_CONTRACTS,
  PLATFORM_TEAMMATE_SYNC,
} from '../../data/roadmaps/platformRoadmap';
import { toLocalDateIso } from '../../lib/dates';
import { useRoadmap } from '../../store/RoadmapContext';

type ContractStatus = 'pending' | 'agreed' | 'verified';

export const PlatformWorkbench: React.FC = () => {
  const { state, setContractStatus, addIncidentLog, deleteIncidentLog } = useRoadmap();

  const [incidentDate, setIncidentDate] = useState(toLocalDateIso());
  const [severity, setSeverity] = useState<'SEV-1' | 'SEV-2' | 'SEV-3'>('SEV-2');
  const [whatBroke, setWhatBroke] = useState('');
  const [why, setWhy] = useState('');
  const [howFound, setHowFound] = useState('');
  const [prevention, setPrevention] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const verifiedCount = PLATFORM_INTERFACE_CONTRACTS.filter(
    (c) => (state.contractStatuses[c.id] ?? 'pending') === 'verified',
  ).length;
  const agreedCount = PLATFORM_INTERFACE_CONTRACTS.filter(
    (c) => (state.contractStatuses[c.id] ?? 'pending') === 'agreed',
  ).length;

  const handleSubmitIncident = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (whatBroke.trim().length < 3 || why.trim().length < 3 || prevention.trim().length < 3) {
      setFormError('Fill in What broke, Why, and Prevention (at least 3 characters each).');
      return;
    }
    addIncidentLog({
      date: incidentDate,
      severity,
      whatBroke: whatBroke.trim(),
      why: why.trim(),
      howFound: howFound.trim() || 'Observed during local verification drill',
      prevention: prevention.trim(),
    });
    setWhatBroke('');
    setWhy('');
    setHowFound('');
    setPrevention('');
  };

  return (
    <div className="space-y-6">
      {/* Appendix D: Cross-Team Interface Contracts */}
      <section
        aria-label="Appendix D Interface Contracts Board"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <FileSignature className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                Appendix D · Cross-Team Interface Contracts ({PLATFORM_INTERFACE_CONTRACTS.length})
              </h2>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Every alliance handoff is pinned by an exact payload input, reproducible deliverable, and CI test target.
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono-num text-xs">
            <span className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-1.5 text-[var(--accent-primary)] font-semibold">
              {agreedCount} Agreed
            </span>
            <span className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-1.5 text-[var(--status-complete)] font-semibold">
              {verifiedCount} / {PLATFORM_INTERFACE_CONTRACTS.length} Verified
            </span>
          </div>
        </div>

        <div className="grid gap-3.5 md:grid-cols-2">
          {PLATFORM_INTERFACE_CONTRACTS.map((contract) => {
            const currentStatus: ContractStatus =
              state.contractStatuses[contract.id] ?? 'pending';
            return (
              <div
                key={contract.id}
                data-testid={`contract-card-${contract.id}`}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                      {contract.teammateArea}
                    </h3>
                    <span
                      className={`font-mono-num text-[11px] font-semibold uppercase shrink-0 ${
                        currentStatus === 'verified'
                          ? 'text-[var(--status-complete)]'
                          : currentStatus === 'agreed'
                            ? 'text-[var(--accent-primary)]'
                            : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {currentStatus}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <p className="text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">You Receive:</strong>{' '}
                      {contract.youReceive}
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">You Return:</strong>{' '}
                      {contract.youReturn}
                    </p>
                    <p className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono-num text-[11px] text-[var(--accent-primary)]">
                      <Terminal className="w-3 h-3" aria-hidden="true" />
                      {contract.testCommand}
                    </p>
                  </div>
                </div>

                <div
                  role="group"
                  aria-label={`Set status for ${contract.teammateArea}`}
                  className="grid grid-cols-3 gap-1.5 border-t border-[var(--border-subtle)] pt-3"
                >
                  {(['pending', 'agreed', 'verified'] as const).map((statusVal) => {
                    const active = currentStatus === statusVal;
                    return (
                      <button
                        key={statusVal}
                        type="button"
                        onClick={() => setContractStatus(contract.id, statusVal)}
                        className={`rounded-md py-1.5 font-mono-num text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                          active
                            ? statusVal === 'verified'
                              ? 'bg-[var(--status-complete)] text-slate-950'
                              : statusVal === 'agreed'
                                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                                : 'bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {statusVal}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 0.8: Blameless Incident Log */}
      <section
        aria-label="Section 0.8 Blameless Incident Log"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-[var(--status-warning)]" aria-hidden="true" />
              <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                Section 0.8 · Blameless Incident Log ({state.incidentLogs.length})
              </h2>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Every broken VM, firewall lockout, Nix build break, or cluster outage gets recorded with root cause and a permanent guardrail.
            </p>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleSubmitIncident}
            className="lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 space-y-3"
          >
            <h3 className="font-display text-xs font-bold text-[var(--text-primary)]">
              Log New Lab or Cluster Incident
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="inc-date" className="block text-[11px] text-[var(--text-muted)] mb-1">
                  Date
                </label>
                <input
                  id="inc-date"
                  type="date"
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-num text-xs text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label htmlFor="inc-sev" className="block text-[11px] text-[var(--text-muted)] mb-1">
                  Severity
                </label>
                <select
                  id="inc-sev"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as 'SEV-1' | 'SEV-2' | 'SEV-3')}
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-num text-xs text-[var(--text-primary)]"
                >
                  <option value="SEV-1">SEV-1 (Outage / Data Risk)</option>
                  <option value="SEV-2">SEV-2 (Service Degraded)</option>
                  <option value="SEV-3">SEV-3 (Minor Lab Break)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="inc-broke" className="block text-[11px] text-[var(--text-muted)] mb-1">
                What Broke
              </label>
              <input
                id="inc-broke"
                type="text"
                value={whatBroke}
                onChange={(e) => setWhatBroke(e.target.value)}
                placeholder="e.g. nftables flush locked SSH port 22 on staging VM"
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div>
              <label htmlFor="inc-why" className="block text-[11px] text-[var(--text-muted)] mb-1">
                Root Cause (Why)
              </label>
              <input
                id="inc-why"
                type="text"
                value={why}
                onChange={(e) => setWhy(e.target.value)}
                placeholder="e.g. Applied default-drop policy before whitelisting established sockets"
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div>
              <label htmlFor="inc-found" className="block text-[11px] text-[var(--text-muted)] mb-1">
                How Detected
              </label>
              <input
                id="inc-found"
                type="text"
                value={howFound}
                onChange={(e) => setHowFound(e.target.value)}
                placeholder="e.g. Health probe timeout + serial console check"
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div>
              <label htmlFor="inc-prev" className="block text-[11px] text-[var(--text-muted)] mb-1">
                Permanent Prevention Guardrail
              </label>
              <input
                id="inc-prev"
                type="text"
                value={prevention}
                onChange={(e) => setPrevention(e.target.value)}
                placeholder="e.g. Always run `at` auto-rollback timer before firewall reloads"
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-[var(--status-danger)]">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Record Blameless Postmortem (+25 XP)
            </button>
          </form>

          <div className="lg:col-span-7 space-y-2.5">
            {state.incidentLogs.length === 0 ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-6 text-center text-xs text-[var(--text-muted)]">
                No incidents recorded yet. Every time a lab VM, pipeline, or route breaks, capture the lesson cleanly on the left.
              </div>
            ) : (
              state.incidentLogs.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 font-mono-num text-[11px]">
                      <span
                        className={`font-bold ${
                          entry.severity === 'SEV-1'
                            ? 'text-[var(--status-danger)]'
                            : entry.severity === 'SEV-2'
                              ? 'text-[var(--status-warning)]'
                              : 'text-[var(--accent-primary)]'
                        }`}
                      >
                        {entry.severity}
                      </span>
                      <span className="text-[var(--text-muted)]">·</span>
                      <span className="text-[var(--text-muted)]">{entry.date}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteIncidentLog(entry.id)}
                      aria-label={`Delete incident ${entry.whatBroke}`}
                      className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                    {entry.whatBroke}
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    <strong>Root cause:</strong> {entry.why}
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    <strong>Detected via:</strong> {entry.howFound}
                  </p>
                  <p className="inline-flex items-start gap-1.5 text-[var(--status-complete)]">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      <strong>Guardrail:</strong> {entry.prevention}
                    </span>
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Teammate Sync Matrix */}
      <section
        aria-label="Teammate Synchronization Schedule"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
      >
        <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] px-5 py-4">
          <CalendarRange className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <h2 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
            Cross-Track Teammate Synchronization Schedule
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-inset)] font-display text-[11px] text-[var(--text-muted)]">
                <th className="py-2.5 px-4 font-semibold">Horizon</th>
                <th className="py-2.5 px-4 font-semibold">Partner Track Stage</th>
                <th className="py-2.5 px-4 font-semibold">What They Need</th>
                <th className="py-2.5 px-4 font-semibold">What Platform Provides</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {PLATFORM_TEAMMATE_SYNC.map((row) => (
                <tr key={row.weeks}>
                  <td className="py-3 px-4 font-mono-num font-semibold text-[var(--accent-primary)] whitespace-nowrap">
                    {row.weeks}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[var(--text-primary)]">
                    {row.teammateStage}
                  </td>
                  <td className="py-3 px-4 text-[var(--text-secondary)]">{row.theyNeed}</td>
                  <td className="py-3 px-4 text-[var(--text-secondary)]">{row.youProvide}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
