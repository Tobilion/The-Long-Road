import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Globe, Pause, Play, RotateCcw } from 'lucide-react';

interface JourneyStage {
  id: string;
  label: string;
  layer: string;
  latencyMs: number;
  summary: string;
  packetTrace: (host: string, path: string) => string;
}

const STAGES: JourneyStage[] = [
  {
    id: 'cache',
    label: '1. Browser & OS Cache Check',
    layer: 'Application / OS',
    latencyMs: 1,
    summary: 'Browser parses scheme/host/path, checks HSTS preload list (upgrades to HTTPS), and inspects DNS cache.',
    packetTrace: (host, path) =>
      `PARSE URL: scheme=https host=${host} port=443 path=${path}\nHSTS: enforce TLS\nDNS Cache: MISS -> proceed to resolver`,
  },
  {
    id: 'dns',
    label: '2. Recursive DNS Lookup',
    layer: 'UDP Port 53 / DoH',
    latencyMs: 18,
    summary: 'Query recursive resolver -> Root (.) -> TLD (.dev/.com) -> Authoritative NS to resolve domain to an A/AAAA IP.',
    packetTrace: (host) =>
      `DNS Query (A): ${host} IN A\n-> Root NS -> TLD NS -> Authoritative NS\n<- Answer: ${host} 300 IN A 104.21.48.19`,
  },
  {
    id: 'tcp',
    label: '3. TCP 3-Way Handshake',
    layer: 'Transport (L4)',
    latencyMs: 24,
    summary: 'Client and server synchronize sequence numbers (SYN -> SYN-ACK -> ACK) and negotiate MSS + window scaling.',
    packetTrace: () =>
      `[C -> S] SYN  seq=1000 win=65535\n[S -> C] SYN,ACK seq=9001 ack=1001\n[C -> S] ACK  seq=1001 ack=9002 (Connection ESTABLISHED)`,
  },
  {
    id: 'tls',
    label: '4. TLS 1.3 Key Exchange & Cert Verify',
    layer: 'Security (L6)',
    latencyMs: 26,
    summary: '1-RTT ECDHE key exchange derives shared symmetric AEAD session keys; client verifies X.509 certificate chain.',
    packetTrace: (host) =>
      `[C -> S] ClientHello (SNI=${host}, key_share=X25519)\n[S -> C] ServerHello + Certificate + Finished\n[C -> S] Finished (AES-256-GCM session keys active)`,
  },
  {
    id: 'http',
    label: '5. HTTP Request & Server Response',
    layer: 'HTTP/2 (L7)',
    latencyMs: 32,
    summary: 'Encrypted HTTP request travels over TLS stream; server routes request and streams back 200 OK + HTML payload.',
    packetTrace: (host, path) =>
      `GET ${path} HTTP/2\nHost: ${host}\nAccept: text/html\n\nHTTP/2 200 OK\ncontent-type: text/html; charset=utf-8\nstrict-transport-security: max-age=31536000`,
  },
  {
    id: 'render',
    label: '6. DOM, CSSOM & Composite Paint',
    layer: 'Browser Engine',
    latencyMs: 14,
    summary: 'Browser tokenizes HTML into DOM, builds CSSOM, constructs Render Tree, computes layout, and paints pixels.',
    packetTrace: () =>
      `HTML Bytes -> Tokens -> DOM Tree\nCSS -> CSSOM -> Render Tree\nLayout -> Paint -> GPU Composite Frame (60fps)`,
  },
];

export const PacketJourneyLab: React.FC = () => {
  const [urlInput, setUrlInput] = useState('https://api.longroad.dev/v1/roadmap');
  const [stageIdx, setStageIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const parsed = useMemo(() => {
    try {
      const normalized = urlInput.startsWith('http') ? urlInput : `https://${urlInput}`;
      const u = new URL(normalized);
      return { host: u.hostname || 'example.com', path: u.pathname || '/' };
    } catch {
      return { host: 'api.longroad.dev', path: '/v1/roadmap' };
    }
  }, [urlInput]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStageIdx((prev) => {
        if (prev >= STAGES.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1300);
    return () => window.clearInterval(id);
  }, [playing]);

  const current = STAGES[stageIdx];
  const totalElapsedMs = STAGES.slice(0, stageIdx + 1).reduce((s, st) => s + st.latencyMs, 0);

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            A Packet&rsquo;s Journey: What Happens When You Type a URL
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Step through DNS resolution, TCP handshake, TLS 1.3 encryption, HTTP/2 exchange, and browser rendering.
          </p>
        </div>
        <span className="rounded-md bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--accent-primary)]">
          Cumulative RTT: {totalElapsedMs} ms
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
        <Globe className="h-4 w-4 text-[var(--accent-primary)]" />
        <label htmlFor="packet-url" className="sr-only">
          Simulated URL
        </label>
        <input
          id="packet-url"
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          className="min-w-[220px] flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
        />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={stageIdx === 0}
            onClick={() => {
              setPlaying(false);
              setStageIdx((i) => Math.max(0, i - 1));
            }}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[var(--text-primary)] disabled:opacity-40"
            aria-label="Previous packet stage"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (stageIdx >= STAGES.length - 1) setStageIdx(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-[var(--accent-contrast)]"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? 'Pause' : 'Play Journey'}
          </button>
          <button
            type="button"
            disabled={stageIdx >= STAGES.length - 1}
            onClick={() => {
              setPlaying(false);
              setStageIdx((i) => Math.min(STAGES.length - 1, i + 1));
            }}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[var(--text-primary)] disabled:opacity-40"
            aria-label="Next packet stage"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStageIdx(0);
            }}
            aria-label="Reset packet journey"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[var(--text-secondary)]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Pipeline Nodes */}
      <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {STAGES.map((st, idx) => {
          const active = idx === stageIdx;
          const passed = idx < stageIdx;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                setPlaying(false);
                setStageIdx(idx);
              }}
              className={`rounded-lg border p-3 text-left transition ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent-primary)]'
                  : passed
                    ? 'border-[var(--status-complete)]/50 bg-[var(--bg-elevated)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] opacity-75 hover:opacity-100'
              }`}
            >
              <div className="font-mono text-[10px] font-bold text-[var(--accent-primary)]">
                {st.layer}
              </div>
              <div className="mt-1 text-xs font-semibold text-[var(--text-primary)]">{st.label}</div>
              <div className="mt-1 font-mono text-[10px] text-[var(--text-muted)]">
                +{st.latencyMs} ms
              </div>
            </button>
          );
        })}
      </div>

      {/* Stage Detail + Synthetic Wire Trace */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            {current.label} ({current.layer})
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            {current.summary}
          </p>
        </div>

        <pre className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 font-mono text-xs leading-relaxed text-[var(--accent-primary)]">
          {current.packetTrace(parsed.host, parsed.path)}
        </pre>
      </div>
    </div>
  );
};
