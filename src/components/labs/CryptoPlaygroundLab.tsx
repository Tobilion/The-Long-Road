import React, { useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import {
  caesarTransform,
  computeHashAvalanche,
  modPow,
  toyRsaSetup,
  vigenereTransform,
  xorCipherHex,
  xorDecryptHex,
} from '../../lib/labs/security';

type CryptoTab = 'caesar' | 'vigenere' | 'xor' | 'avalanche' | 'rsa';

const SMALL_PRIMES = [11, 13, 17, 19, 23, 29, 31];

export const CryptoPlaygroundLab: React.FC = () => {
  const [tab, setTab] = useState<CryptoTab>('caesar');
  const [plain, setPlain] = useState('TOBI BUILDS SECURE SYSTEMS');

  const [caesarShift, setCaesarShift] = useState(5);
  const [vigKey, setVigKey] = useState('LAGOS');
  const [xorKey, setXorKey] = useState('K3Y');

  const [hashInputA, setHashInputA] = useState('The Long Road Week 1');
  const [hashInputB, setHashInputB] = useState('The Long Road Week 2');

  const [primeP, setPrimeP] = useState(17);
  const [primeQ, setPrimeQ] = useState(23);
  const [rsaMessage, setRsaMessage] = useState(42);

  const rsa = useMemo(() => {
    const safeQ = primeQ === primeP ? 29 : primeQ;
    const setup = toyRsaSetup(primeP, safeQ);
    const boundedMsg = Math.max(2, Math.min(setup.n - 2, rsaMessage));
    const cipher = modPow(boundedMsg, setup.e, setup.n);
    const decrypted = modPow(cipher, setup.d, setup.n);
    return { ...setup, msg: boundedMsg, cipher, decrypted };
  }, [primeP, primeQ, rsaMessage]);

  const avalanche = useMemo(
    () => computeHashAvalanche(hashInputA, hashInputB),
    [hashInputA, hashInputB],
  );

  const xorHex = xorCipherHex(plain, xorKey);
  const xorDecoded = xorDecryptHex(xorHex, xorKey);

  return (
    <div className="space-y-5">
      {/* Explicit Safety Warning Banner */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-[var(--status-warning)] bg-[var(--status-warning)]/12 p-4 text-xs text-[var(--text-primary)]"
      >
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-warning)]" />
        <div>
          <div className="font-bold uppercase tracking-wide text-[var(--status-warning)]">
            Learning only — never use for real security
          </div>
          <p className="mt-1 text-[var(--text-secondary)]">
            These toy ciphers and small-prime RSA demonstrations exist purely to build intuition for keys, diffusion, and modular math. In real software, use audited primitives like AES-GCM, ChaCha20-Poly1305, SHA-256, and Argon2.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-5">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['caesar', 'Caesar Cipher'],
              ['vigenere', 'Vigenere'],
              ['xor', 'XOR Stream'],
              ['avalanche', 'Hash Avalanche'],
              ['rsa', 'Toy RSA (Small Primes)'],
            ] as [CryptoTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                tab === id
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--border-subtle)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {(tab === 'caesar' || tab === 'vigenere' || tab === 'xor') && (
          <div>
            <label htmlFor="crypto-plain" className="block text-xs font-semibold text-[var(--text-secondary)]">
              Plaintext Input
            </label>
            <input
              id="crypto-plain"
              type="text"
              value={plain}
              onChange={(e) => setPlain(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
            />
          </div>
        )}

        {tab === 'caesar' && (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold text-[var(--text-secondary)]">
                <label htmlFor="caesar-shift">Shift Key (mod 26)</label>
                <span className="font-mono text-[var(--accent-primary)]">+{caesarShift}</span>
              </div>
              <input
                id="caesar-shift"
                type="range"
                min={0}
                max={25}
                value={caesarShift}
                onChange={(e) => setCaesarShift(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--accent-primary)]"
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2 font-mono text-xs">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
                <div className="text-[10px] uppercase text-[var(--text-muted)]">Ciphertext</div>
                <div className="mt-1 font-bold text-[var(--accent-primary)]">
                  {caesarTransform(plain, caesarShift)}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
                <div className="text-[10px] uppercase text-[var(--text-muted)]">
                  Decrypted (-{caesarShift})
                </div>
                <div className="mt-1 font-bold text-[var(--status-complete)]">
                  {caesarTransform(caesarTransform(plain, caesarShift), -caesarShift)}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'vigenere' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="vig-key" className="block text-xs font-semibold text-[var(--text-secondary)]">
                Polyalphabetic Keyword
              </label>
              <input
                id="vig-key"
                type="text"
                value={vigKey}
                onChange={(e) => setVigKey(e.target.value)}
                className="mt-1.5 w-52 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2 font-mono text-xs">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
                <div className="text-[10px] uppercase text-[var(--text-muted)]">Ciphertext</div>
                <div className="mt-1 font-bold text-[var(--accent-primary)]">
                  {vigenereTransform(plain, vigKey, false)}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
                <div className="text-[10px] uppercase text-[var(--text-muted)]">Decrypted</div>
                <div className="mt-1 font-bold text-[var(--status-complete)]">
                  {vigenereTransform(vigenereTransform(plain, vigKey, false), vigKey, true)}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'xor' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="xor-key" className="block text-xs font-semibold text-[var(--text-secondary)]">
                Repeating Byte Key (shows why key reuse leaks XOR!)
              </label>
              <input
                id="xor-key"
                type="text"
                value={xorKey}
                onChange={(e) => setXorKey(e.target.value)}
                className="mt-1.5 w-52 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2 font-mono text-xs">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
                <div className="text-[10px] uppercase text-[var(--text-muted)]">Hex Ciphertext</div>
                <div className="mt-1 break-all font-bold text-[var(--accent-primary)]">{xorHex}</div>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
                <div className="text-[10px] uppercase text-[var(--text-muted)]">
                  XOR Involution Roundtrip
                </div>
                <div className="mt-1 font-bold text-[var(--status-complete)]">{xorDecoded}</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'avalanche' && (
          <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label htmlFor="hash-a" className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Input A
                </label>
                <input
                  id="hash-a"
                  type="text"
                  value={hashInputA}
                  onChange={(e) => setHashInputA(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label htmlFor="hash-b" className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Input B (change 1 character!)
                </label>
                <input
                  id="hash-b"
                  type="text"
                  value={hashInputB}
                  onChange={(e) => setHashInputB(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 font-mono text-xs space-y-2">
              <div>
                Hash(A): <span className="font-bold text-[var(--accent-primary)]">0x{avalanche.hashA}</span>
              </div>
              <div>
                Hash(B): <span className="font-bold text-[var(--status-warning)]">0x{avalanche.hashB}</span>
              </div>
              <div className="pt-1 text-[var(--status-complete)] font-bold">
                Avalanche Effect: {avalanche.bitsChanged} / 64 bits flipped ({avalanche.percentChanged}%)
              </div>
            </div>
          </div>
        )}

        {tab === 'rsa' && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="rsa-p" className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Prime p
                </label>
                <select
                  id="rsa-p"
                  value={primeP}
                  onChange={(e) => setPrimeP(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
                >
                  {SMALL_PRIMES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="rsa-q" className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Prime q
                </label>
                <select
                  id="rsa-q"
                  value={primeQ}
                  onChange={(e) => setPrimeQ(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
                >
                  {SMALL_PRIMES.filter((q) => q !== primeP).map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="rsa-m" className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Message Integer m (&lt; {rsa.n})
                </label>
                <input
                  id="rsa-m"
                  type="number"
                  min={2}
                  max={rsa.n - 2}
                  value={rsaMessage}
                  onChange={(e) => setRsaMessage(Number(e.target.value) || 2)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 font-mono text-xs">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 space-y-1">
                <div className="text-[var(--text-muted)]">Public &amp; Private Keypair</div>
                <div>n = p * q = {rsa.n}</div>
                <div>phi(n) = (p-1)(q-1) = {rsa.phi}</div>
                <div className="text-[var(--accent-primary)] font-bold">Public (e, n) = ({rsa.e}, {rsa.n})</div>
                <div className="text-[var(--status-warning)] font-bold">Private d = {rsa.d}</div>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 space-y-1">
                <div className="text-[var(--text-muted)]">Modular Exponentiation</div>
                <div>
                  Encrypt: {rsa.msg}^{rsa.e} mod {rsa.n} ={' '}
                  <strong className="text-[var(--accent-primary)]">{rsa.cipher}</strong>
                </div>
                <div>
                  Decrypt: {rsa.cipher}^{rsa.d} mod {rsa.n} ={' '}
                  <strong className="text-[var(--status-complete)]">{rsa.decrypted}</strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
