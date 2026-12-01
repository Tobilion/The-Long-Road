import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Lock, ShieldCheck, ShieldOff } from 'lucide-react';
import { simulateSqlLogin, simulateXssComment } from '../../lib/labs/security';
import { useRoadmap } from '../../store/RoadmapContext';

export const SecuritySandboxLab: React.FC = () => {
  const { unlockEasterEgg } = useRoadmap();
  const [subLab, setSubLab] = useState<'sqli' | 'xss'>('sqli');

  // SQLi simulator state
  const [paramDefense, setParamDefense] = useState(false);
  const [sqlUser, setSqlUser] = useState("' OR '1'='1");
  const [sqlPass, setSqlPass] = useState('anything');

  // XSS simulator state
  const [escapeDefense, setEscapeDefense] = useState(false);
  const [commentText, setCommentText] = useState('<img src="x" onerror="alert(1)">');

  // Local CTF write-ups
  const [sqliWriteup, setSqliWriteup] = useState('');
  const [xssWriteup, setXssWriteup] = useState('');

  const sqlResult = useMemo(
    () => simulateSqlLogin(sqlUser, sqlPass, paramDefense),
    [sqlUser, sqlPass, paramDefense],
  );

  const xssResult = useMemo(
    () => simulateXssComment(commentText, escapeDefense),
    [commentText, escapeDefense],
  );

  const ctfCount = (sqlResult.exploited ? 1 : 0) + (xssResult.triggered ? 1 : 0);

  useEffect(() => {
    if (ctfCount > 0) {
      unlockEasterEgg('ctf-flag-hunter');
    }
  }, [ctfCount, unlockEasterEgg]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <Lock className="h-4 w-4 text-[var(--accent-primary)]" />
          <span>
            100% isolated in-memory simulator — zero real databases, zero live DOM script injection, zero network scanning.
          </span>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-soft)] px-3 py-1 font-mono text-xs font-bold text-[var(--accent-primary)]">
          <Award className="h-3.5 w-3.5" />
          CTF Exploits Reproduced: {ctfCount}/2
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubLab('sqli')}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
              subLab === 'sqli'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
            }`}
          >
            1. SQL Injection Login Sandbox
          </button>
          <button
            type="button"
            onClick={() => setSubLab('xss')}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
              subLab === 'xss'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
            }`}
          >
            2. Reflected/Stored XSS Sandbox
          </button>
        </div>

        {subLab === 'sqli' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
              <div>
                <div className="text-xs font-bold text-[var(--text-primary)]">
                  Defense Control: Parameterized Prepared Statements ($1, $2)
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Toggle defense ON to compare vulnerable string interpolation vs bound parameters.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setParamDefense((d) => !d)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                  paramDefense
                    ? 'bg-[var(--status-complete)] text-white'
                    : 'bg-[var(--status-danger)] text-white'
                }`}
              >
                {paramDefense ? <ShieldCheck className="h-4 w-4" /> : <ShieldOff className="h-4 w-4" />}
                {paramDefense ? 'Defense ON (Safe)' : 'Defense OFF (Vulnerable)'}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="sqli-user" className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Simulated Username Field
                </label>
                <input
                  id="sqli-user"
                  type="text"
                  value={sqlUser}
                  onChange={(e) => setSqlUser(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label htmlFor="sqli-pass" className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Simulated Password Field
                </label>
                <input
                  id="sqli-pass"
                  type="text"
                  value={sqlPass}
                  onChange={(e) => setSqlPass(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>

            <pre className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 font-mono text-xs text-[var(--accent-primary)]">
              {sqlResult.queryText}
            </pre>

            <div
              className={`rounded-lg border p-3 text-xs ${
                sqlResult.exploited
                  ? 'border-[var(--status-danger)] bg-[var(--status-danger)]/10 text-[var(--text-primary)]'
                  : 'border-[var(--status-complete)] bg-[var(--status-complete)]/10 text-[var(--text-primary)]'
              }`}
            >
              <div className="font-bold">
                {sqlResult.exploited ? 'EXPLOITED — Auth Bypassed!' : 'Query Executed Safely'}
              </div>
              <p className="mt-1 text-[var(--text-secondary)]">{sqlResult.explanation}</p>
              {sqlResult.rows.length > 0 && (
                <div className="mt-2 space-y-1 font-mono text-[11px]">
                  {sqlResult.rows.map((row) => (
                    <div key={row.id} className="rounded bg-[var(--bg-surface)] px-2.5 py-1">
                      [{row.role}] {row.username} &rarr; {row.note}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="sqli-writeup" className="block text-xs font-semibold text-[var(--text-secondary)]">
                Your CTF Root-Cause &amp; Remediation Note
              </label>
              <textarea
                id="sqli-writeup"
                rows={2}
                value={sqliWriteup}
                onChange={(e) => setSqliWriteup(e.target.value)}
                placeholder="Explain why concatenating quotes broke SQL parsing and how $1/$2 stops it..."
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-2.5 text-xs text-[var(--text-primary)]"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
              <div>
                <div className="text-xs font-bold text-[var(--text-primary)]">
                  Defense Control: Contextual HTML Entity Escaping (React Text Nodes)
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Switch between raw HTML sink simulation and escaped safe text output.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEscapeDefense((d) => !d)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                  escapeDefense
                    ? 'bg-[var(--status-complete)] text-white'
                    : 'bg-[var(--status-danger)] text-white'
                }`}
              >
                {escapeDefense ? <ShieldCheck className="h-4 w-4" /> : <ShieldOff className="h-4 w-4" />}
                {escapeDefense ? 'Escaping ON (Safe)' : 'Raw Sink (Vulnerable)'}
              </button>
            </div>

            <div>
              <label htmlFor="xss-input" className="block text-xs font-semibold text-[var(--text-secondary)]">
                Simulated Untrusted Comment Input
              </label>
              <input
                id="xss-input"
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
              />
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 font-mono text-xs">
              <div className="text-[10px] uppercase text-[var(--text-muted)]">
                Rendered Wire Markup Preview (Always Safe Text)
              </div>
              <div className="mt-1 break-all text-[var(--accent-primary)]">
                {xssResult.sanitizedPreview}
              </div>
            </div>

            <div
              className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
                xssResult.triggered
                  ? 'border-[var(--status-danger)] bg-[var(--status-danger)]/10 text-[var(--text-primary)]'
                  : 'border-[var(--status-complete)] bg-[var(--status-complete)]/10 text-[var(--text-primary)]'
              }`}
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
              <div>
                <div className="font-bold">
                  {xssResult.triggered
                    ? 'Simulated XSS Execution Triggered!'
                    : 'No Script Execution Possible'}
                </div>
                <p className="mt-1 text-[var(--text-secondary)]">
                  {xssResult.payloadType ?? 'Benign text comment or blocked safely via escaping.'}
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="xss-writeup" className="block text-xs font-semibold text-[var(--text-secondary)]">
                Your XSS Remediation Note
              </label>
              <textarea
                id="xss-writeup"
                rows={2}
                value={xssWriteup}
                onChange={(e) => setXssWriteup(e.target.value)}
                placeholder="Explain why innerHTML fails vs JSX text binding + CSP..."
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-2.5 text-xs text-[var(--text-primary)]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
