import React, { useMemo, useState } from 'react';
import { CheckCircle2, Search, ShieldAlert } from 'lucide-react';
import {
  evaluateLogDetection,
  MITRE_CHOICES,
  SYNTHETIC_AUTH_LOGS,
} from '../../lib/labs/security';

export const LogDetectiveLab: React.FC = () => {
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [selectedMitre, setSelectedMitre] = useState('T1110');
  const [submitted, setSubmitted] = useState(false);

  const toggleFlag = (id: string) => {
    setFlaggedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const score = useMemo(
    () => evaluateLogDetection(flaggedIds, selectedMitre),
    [flaggedIds, selectedMitre],
  );

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            Log Detective: Synthetic Auth Stream &amp; MITRE ATT&amp;CK Triage
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Flag malicious brute-force/password-spray events (avoid flagging normal human typos!), tag the MITRE technique, and inspect your Precision &amp; Recall.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFlaggedIds([])}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)]"
        >
          Clear Flags ({flaggedIds.length})
        </button>
      </div>

      {/* Synthetic Log Stream */}
      <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
        <table className="w-full text-left font-mono text-xs">
          <thead className="bg-[var(--bg-elevated)] text-[var(--text-muted)]">
            <tr>
              <th className="px-3 py-2">Flag</th>
              <th className="px-3 py-2">Time</th>
              <th className="px-3 py-2">Source IP</th>
              <th className="px-3 py-2">User</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Event Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {SYNTHETIC_AUTH_LOGS.map((line) => {
              const isFlagged = flaggedIds.includes(line.id);
              const statusColor =
                line.status === '200 OK'
                  ? 'text-[var(--status-complete)]'
                  : line.status === '403 LOCKED'
                    ? 'text-[var(--status-danger)]'
                    : 'text-[var(--status-warning)]';
              return (
                <tr
                  key={line.id}
                  className={isFlagged ? 'bg-[var(--accent-soft)]' : 'bg-[var(--bg-surface)]'}
                >
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      aria-label={`Flag log ${line.id} from ${line.ip}`}
                      checked={isFlagged}
                      onChange={() => toggleFlag(line.id)}
                      className="h-4 w-4 accent-[var(--accent-primary)]"
                    />
                  </td>
                  <td className="px-3 py-2 text-[var(--text-muted)]">{line.timestamp}</td>
                  <td className="px-3 py-2 text-[var(--text-primary)]">{line.ip}</td>
                  <td className="px-3 py-2 text-[var(--text-secondary)]">{line.user}</td>
                  <td className={`px-3 py-2 font-bold ${statusColor}`}>{line.status}</td>
                  <td className="px-3 py-2 text-[var(--text-secondary)]">{line.detail}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MITRE Selector & Evaluation */}
      <div className="flex flex-wrap items-end gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4">
        <div className="min-w-[240px] flex-1">
          <label htmlFor="mitre-select" className="block text-xs font-semibold text-[var(--text-secondary)]">
            Classify Dominant Attack Technique (MITRE ATT&amp;CK)
          </label>
          <select
            id="mitre-select"
            value={selectedMitre}
            onChange={(e) => setSelectedMitre(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
          >
            {MITRE_CHOICES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setSubmitted(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-[var(--accent-contrast)]"
        >
          <Search className="h-3.5 w-3.5" />
          Score Triage Report
        </button>
      </div>

      {submitted && (
        <div className="grid gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <div className="text-[11px] text-[var(--text-muted)]">Precision</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-[var(--accent-primary)]">
              {score.precision}%
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">
              TP {score.tp} / FP {score.fp}
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <div className="text-[11px] text-[var(--text-muted)]">Recall</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-[var(--status-complete)]">
              {score.recall}%
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">Missed FN: {score.fn}</div>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <div className="text-[11px] text-[var(--text-muted)]">F1 Score</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-[var(--text-primary)]">
              {score.f1}%
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <div className="text-[11px] text-[var(--text-muted)]">MITRE Tag</div>
            <div className="mt-1 flex items-center gap-1.5 text-xs font-bold">
              {score.mitreCorrect ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[var(--status-complete)]" />
                  <span className="text-[var(--status-complete)]">T1110 Confirmed</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="h-4 w-4 text-[var(--status-warning)]" />
                  <span className="text-[var(--status-warning)]">Expected T1110</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
