/* ---------------- Educational Crypto Playground (NEVER FOR REAL USE) ---------------- */

export function caesarTransform(text: string, shift: number): string {
  const s = ((shift % 26) + 26) % 26;
  return text
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        return String.fromCharCode(((code - 65 + s) % 26) + 65);
      }
      if (code >= 97 && code <= 122) {
        return String.fromCharCode(((code - 97 + s) % 26) + 97);
      }
      return ch;
    })
    .join('');
}

export function vigenereTransform(text: string, key: string, decrypt: boolean = false): string {
  const cleanKey = key.replace(/[^a-zA-Z]/g, '').toUpperCase() || 'KEY';
  let kIdx = 0;
  return text
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0);
      const kShift = cleanKey.charCodeAt(kIdx % cleanKey.length) - 65;
      const dirShift = decrypt ? 26 - kShift : kShift;
      if (code >= 65 && code <= 90) {
        kIdx += 1;
        return String.fromCharCode(((code - 65 + dirShift) % 26) + 65);
      }
      if (code >= 97 && code <= 122) {
        kIdx += 1;
        return String.fromCharCode(((code - 97 + dirShift) % 26) + 97);
      }
      return ch;
    })
    .join('');
}

export function xorCipherHex(text: string, key: string): string {
  const k = key || 'A';
  const bytes: string[] = [];
  for (let i = 0; i < text.length; i++) {
    const val = text.charCodeAt(i) ^ k.charCodeAt(i % k.length);
    bytes.push((val & 0xff).toString(16).padStart(2, '0'));
  }
  return bytes.join(' ');
}

export function xorDecryptHex(hexString: string, key: string): string {
  const k = key || 'A';
  const parts = hexString.trim().split(/\s+/).filter(Boolean);
  let out = '';
  for (let i = 0; i < parts.length; i++) {
    const num = Number.parseInt(parts[i], 16);
    if (Number.isNaN(num)) continue;
    out += String.fromCharCode(num ^ k.charCodeAt(i % k.length));
  }
  return out;
}

function toyMix64Hex(input: string): { hex: string; bits: string } {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
    h2 = ((h2 << 13) | (h2 >>> 19)) >>> 0;
  }
  h1 ^= h1 >>> 16;
  h1 = Math.imul(h1, 0x7feb352d) >>> 0;
  h2 ^= h2 >>> 15;
  h2 = Math.imul(h2, 0x846ca68b) >>> 0;

  const hex = h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  const bits = h1.toString(2).padStart(32, '0') + h2.toString(2).padStart(32, '0');
  return { hex, bits };
}

export function computeHashAvalanche(a: string, b: string): {
  hashA: string;
  hashB: string;
  bitsChanged: number;
  percentChanged: number;
} {
  const ra = toyMix64Hex(a);
  const rb = toyMix64Hex(b);
  let bitsChanged = 0;
  for (let i = 0; i < 64; i++) {
    if (ra.bits[i] !== rb.bits[i]) bitsChanged += 1;
  }
  return {
    hashA: ra.hex,
    hashB: rb.hex,
    bitsChanged,
    percentChanged: Math.round((bitsChanged / 64) * 100),
  };
}

export function modPow(base: number, exp: number, mod: number): number {
  let result = 1;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0) {
    if (e % 2 === 1) result = (result * b) % mod;
    b = (b * b) % mod;
    e = Math.floor(e / 2);
  }
  return result;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export function toyRsaSetup(p: number, q: number): {
  n: number;
  phi: number;
  e: number;
  d: number;
} {
  const n = p * q;
  const phi = (p - 1) * (q - 1);
  let e = 3;
  while (e < phi && gcd(e, phi) !== 1) e += 2;
  let d = 1;
  while ((e * d) % phi !== 1 && d < phi) d += 1;
  return { n, phi, e, d };
}

/* ---------------- Simulated Security Sandbox (Client-Side Only) ---------------- */

export interface SimulatedUserRow {
  id: number;
  username: string;
  role: string;
  note: string;
}

const SIM_USERS: SimulatedUserRow[] = [
  { id: 1, username: 'tobi', role: 'student', note: 'Phase 7 lab notes' },
  { id: 2, username: 'admin', role: 'administrator', note: 'FLAG{sql_param_queries_stop_injection}' },
  { id: 3, username: 'sentinel_bot', role: 'auditor', note: 'Read-only health check key' },
];

export function simulateSqlLogin(
  usernameInput: string,
  passwordInput: string,
  parameterizedDefense: boolean,
): {
  queryText: string;
  exploited: boolean;
  rows: SimulatedUserRow[];
  explanation: string;
} {
  if (parameterizedDefense) {
    const rows = SIM_USERS.filter(
      (u) => u.username === usernameInput && passwordInput === 'demo-pass-123',
    );
    return {
      queryText: `SELECT id, username, role, note FROM users WHERE username = $1 AND password = $2; -- params: [${JSON.stringify(usernameInput)}, ${JSON.stringify(passwordInput)}]`,
      exploited: false,
      rows,
      explanation:
        'Parameterized query binds user input as literal data, never SQL syntax. Injection payloads cannot alter the WHERE clause.',
    };
  }

  const rawSql = `SELECT id, username, role, note FROM users WHERE username = '${usernameInput}' AND password = '${passwordInput}';`;
  const lower = usernameInput.toLowerCase();
  const isOrBypass = /'\s*or\s+['"]?1['"]?\s*=\s*['"]?1|'\s*or\s+true|--/i.test(lower);

  if (isOrBypass) {
    return {
      queryText: rawSql,
      exploited: true,
      rows: SIM_USERS,
      explanation:
        'Vulnerable string concatenation allowed your input to break out of quotes and inject an always-true OR predicate, dumping all 3 rows.',
    };
  }

  return {
    queryText: rawSql,
    exploited: false,
    rows: SIM_USERS.filter(
      (u) => u.username === usernameInput && passwordInput === 'demo-pass-123',
    ),
    explanation: 'No injection predicate matched. Try toggling parameterized queries OFF and entering an OR payload.',
  };
}

export function simulateXssComment(
  commentInput: string,
  escapingDefense: boolean,
): {
  triggered: boolean;
  sanitizedPreview: string;
  payloadType: string | null;
} {
  const hasScript = /<\s*script\b[^>]*>/i.test(commentInput);
  const hasEventHandler = /on(error|load|click|mouseover)\s*=/i.test(commentInput);
  const hasJsUri = /javascript\s*:/i.test(commentInput);
  const dangerous = hasScript || hasEventHandler || hasJsUri;

  const escaped = commentInput
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  if (escapingDefense) {
    return {
      triggered: false,
      sanitizedPreview: escaped,
      payloadType: dangerous ? 'Blocked via HTML entity encoding & React text nodes' : null,
    };
  }

  return {
    triggered: dangerous,
    sanitizedPreview: commentInput,
    payloadType: hasScript
      ? '<script> tag injection detected (FLAG{escape_untrusted_dom_text})'
      : hasEventHandler
        ? 'Inline DOM event handler (onerror=/onload=) XSS triggered (FLAG{escape_untrusted_dom_text})'
        : hasJsUri
          ? 'javascript: URI payload detected'
          : null,
  };
}

/* ---------------- Log Detective (Synthetic Auth Logs + Precision/Recall) ---------------- */

export interface AuthLogLine {
  id: string;
  timestamp: string;
  ip: string;
  user: string;
  status: '200 OK' | '401 FAIL' | '403 LOCKED';
  detail: string;
  isAttackGroundTruth: boolean;
}

export const SYNTHETIC_AUTH_LOGS: AuthLogLine[] = [
  { id: 'log-1', timestamp: '08:11:02', ip: '102.89.40.12', user: 'tobi', status: '200 OK', detail: 'SSH key auth accepted', isAttackGroundTruth: false },
  { id: 'log-2', timestamp: '08:14:19', ip: '185.220.101.9', user: 'root', status: '401 FAIL', detail: 'Invalid password (attempt 1)', isAttackGroundTruth: true },
  { id: 'log-3', timestamp: '08:14:20', ip: '185.220.101.9', user: 'root', status: '401 FAIL', detail: 'Invalid password (attempt 2)', isAttackGroundTruth: true },
  { id: 'log-4', timestamp: '08:14:21', ip: '185.220.101.9', user: 'admin', status: '401 FAIL', detail: 'Invalid password (attempt 3)', isAttackGroundTruth: true },
  { id: 'log-5', timestamp: '08:15:44', ip: '102.89.40.12', user: 'tobi', status: '200 OK', detail: 'HTTPS /api/health token verified', isAttackGroundTruth: false },
  { id: 'log-6', timestamp: '08:16:02', ip: '185.220.101.9', user: 'postgres', status: '401 FAIL', detail: 'Invalid password (attempt 4)', isAttackGroundTruth: true },
  { id: 'log-7', timestamp: '08:16:03', ip: '185.220.101.9', user: 'ubuntu', status: '403 LOCKED', detail: 'Account lockout threshold reached', isAttackGroundTruth: true },
  { id: 'log-8', timestamp: '08:19:10', ip: '105.112.14.8', user: 'ada', status: '401 FAIL', detail: 'Single typo followed by 200 OK', isAttackGroundTruth: false },
  { id: 'log-9', timestamp: '08:19:22', ip: '105.112.14.8', user: 'ada', status: '200 OK', detail: 'Login succeeded after 1 retry', isAttackGroundTruth: false },
  { id: 'log-10', timestamp: '08:21:05', ip: '185.220.101.9', user: 'deploy', status: '401 FAIL', detail: 'Dictionary password spray', isAttackGroundTruth: true },
];

export const MITRE_CHOICES = [
  { id: 'T1110', label: 'T1110 — Brute Force (Password Guessing / Spraying)' },
  { id: 'T1190', label: 'T1190 — Exploit Public-Facing Application' },
  { id: 'T1078', label: 'T1078 — Valid Accounts' },
  { id: 'T1059', label: 'T1059 — Command and Scripting Interpreter' },
];

export function evaluateLogDetection(
  flaggedIds: string[],
  selectedMitreId: string,
): {
  tp: number;
  fp: number;
  fn: number;
  precision: number;
  recall: number;
  f1: number;
  mitreCorrect: boolean;
} {
  const flaggedSet = new Set(flaggedIds);
  let tp = 0;
  let fp = 0;
  let fn = 0;

  for (const log of SYNTHETIC_AUTH_LOGS) {
    const flagged = flaggedSet.has(log.id);
    if (flagged && log.isAttackGroundTruth) tp += 1;
    else if (flagged && !log.isAttackGroundTruth) fp += 1;
    else if (!flagged && log.isAttackGroundTruth) fn += 1;
  }

  const precision = tp + fp === 0 ? 0 : Math.round((tp / (tp + fp)) * 100);
  const recall = tp + fn === 0 ? 0 : Math.round((tp / (tp + fn)) * 100);
  const f1 = precision + recall === 0 ? 0 : Math.round(((2 * precision * recall) / (precision + recall)));

  return {
    tp,
    fp,
    fn,
    precision,
    recall,
    f1,
    mitreCorrect: selectedMitreId === 'T1110',
  };
}
