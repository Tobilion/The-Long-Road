export type BigOAlgoId = 'constant' | 'logarithmic' | 'linear' | 'nlogn' | 'quadratic';

export interface BenchmarkPoint {
  n: number;
  timeMs: number;
  opsCount: number;
  ratioToPrev: number | null;
}

export interface ComplexityChallenge {
  id: string;
  title: string;
  code: string;
  options: string[];
  answer: string;
  explanation: string;
}

export const BIG_O_ALGORITHMS: {
  id: BigOAlgoId;
  label: string;
  expectedClass: string;
  defaultBaseN: number;
  description: string;
}[] = [
  {
    id: 'constant',
    label: 'Direct Array Index Lookup',
    expectedClass: 'O(1)',
    defaultBaseN: 50000,
    description: 'Reads middle element repeatedly via direct offset calculation.',
  },
  {
    id: 'logarithmic',
    label: 'Binary Search (Sorted Array)',
    expectedClass: 'O(log n)',
    defaultBaseN: 40000,
    description: 'Halves search window each step across 2,000 repeated lookups.',
  },
  {
    id: 'linear',
    label: 'Single-Pass Prefix Sum',
    expectedClass: 'O(n)',
    defaultBaseN: 25000,
    description: 'Iterates through all n elements once.',
  },
  {
    id: 'nlogn',
    label: 'Deterministic Merge Sort',
    expectedClass: 'O(n log n)',
    defaultBaseN: 4000,
    description: 'Splits recursively in halves and merges linearly at each level.',
  },
  {
    id: 'quadratic',
    label: 'Nested Pair Comparison',
    expectedClass: 'O(n^2)',
    defaultBaseN: 350,
    description: 'Checks all (i, j) pairs with i < j.',
  },
];

function mergeSortCount(arr: number[]): { sorted: number[]; ops: number } {
  if (arr.length <= 1) return { sorted: arr, ops: 1 };
  const mid = Math.floor(arr.length / 2);
  const left = mergeSortCount(arr.slice(0, mid));
  const right = mergeSortCount(arr.slice(mid));
  const out: number[] = [];
  let i = 0;
  let j = 0;
  let ops = left.ops + right.ops;
  while (i < left.sorted.length && j < right.sorted.length) {
    ops += 1;
    if (left.sorted[i] <= right.sorted[j]) {
      out.push(left.sorted[i++]);
    } else {
      out.push(right.sorted[j++]);
    }
  }
  while (i < left.sorted.length) out.push(left.sorted[i++]);
  while (j < right.sorted.length) out.push(right.sorted[j++]);
  return { sorted: out, ops };
}

function measureSingleSize(algoId: BigOAlgoId, n: number): { timeMs: number; opsCount: number } {
  const safeN = Math.max(10, Math.min(n, algoId === 'quadratic' ? 2400 : 300000));
  const data = new Array<number>(safeN);
  for (let i = 0; i < safeN; i++) {
    data[i] = algoId === 'logarithmic' ? i * 2 : ((safeN - i) * 37) % 10007;
  }

  let opsCount = 0;
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();

  if (algoId === 'constant') {
    let acc = 0;
    for (let r = 0; r < 1000; r++) {
      acc += data[Math.floor(safeN / 2)];
      opsCount += 1;
    }
    if (acc === -1) opsCount += 1;
  } else if (algoId === 'logarithmic') {
    for (let r = 0; r < 500; r++) {
      const target = ((r * 73) % safeN) * 2;
      let lo = 0;
      let hi = safeN - 1;
      while (lo <= hi) {
        opsCount += 1;
        const mid = (lo + hi) >> 1;
        if (data[mid] === target) break;
        if (data[mid] < target) lo = mid + 1;
        else hi = mid - 1;
      }
    }
  } else if (algoId === 'linear') {
    let sum = 0;
    for (let i = 0; i < safeN; i++) {
      sum += data[i];
      opsCount += 1;
    }
    if (sum === -1) opsCount += 1;
  } else if (algoId === 'nlogn') {
    const res = mergeSortCount(data);
    opsCount = res.ops;
  } else {
    let pairs = 0;
    for (let i = 0; i < safeN; i++) {
      for (let j = i + 1; j < safeN; j++) {
        opsCount += 1;
        if (data[i] > data[j]) pairs += 1;
      }
    }
    if (pairs === -1) opsCount += 1;
  }

  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return {
    timeMs: Math.max(0.01, Math.round((t1 - t0) * 1000) / 1000),
    opsCount,
  };
}

export function runDoublingBenchmark(algoId: BigOAlgoId, baseN: number): BenchmarkPoint[] {
  const sizes = [baseN, baseN * 2, baseN * 4];
  const points: BenchmarkPoint[] = [];

  for (let idx = 0; idx < sizes.length; idx++) {
    const res = measureSingleSize(algoId, sizes[idx]);
    const prevOps = idx > 0 ? points[idx - 1].opsCount : null;
    points.push({
      n: sizes[idx],
      timeMs: res.timeMs,
      opsCount: res.opsCount,
      ratioToPrev: prevOps && prevOps > 0 ? Math.round((res.opsCount / prevOps) * 100) / 100 : null,
    });
  }
  return points;
}

export const COMPLEXITY_QUIZ: ComplexityChallenge[] = [
  {
    id: 'nested-trap-const',
    title: 'Nested-Loop Trap #1',
    code: `for (let i = 0; i < n; i++) {\n  for (let j = 0; j < 10; j++) {\n    total += arr[i] + j;\n  }\n}`,
    options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n^2)'],
    answer: 'O(n)',
    explanation: 'Trap! The inner loop runs a constant 10 times regardless of n. Total ops = 10n = O(n).',
  },
  {
    id: 'two-pointer-trap',
    title: 'Nested-Loop Trap #2 (Monotonic Pointer)',
    code: `let j = 0;\nfor (let i = 0; i < n; i++) {\n  while (j < n && arr[j] < target[i]) {\n    j++;\n  }\n}`,
    options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(2^n)'],
    answer: 'O(n)',
    explanation: 'j is NEVER reset inside the outer loop, so j++ executes at most n times total across all iterations: O(2n) = O(n).',
  },
  {
    id: 'triangular-loop',
    title: 'Triangular Inner Loop',
    code: `for (let i = 0; i < n; i++) {\n  for (let j = i; j < n; j++) {\n    pairs += arr[i] * arr[j];\n  }\n}`,
    options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(n^3)'],
    answer: 'O(n^2)',
    explanation: 'Iterations = n + (n-1) + ... + 1 = n(n+1)/2 = O(n^2).',
  },
  {
    id: 'halving-inside-linear',
    title: 'Logarithmic Inner Loop',
    code: `for (let i = 0; i < n; i++) {\n  let k = 1;\n  while (k < n) {\n    k *= 2;\n  }\n}`,
    options: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n^2)'],
    answer: 'O(n log n)',
    explanation: 'Outer loop runs n times; inner loop doubles k so it runs log2(n) times per outer step.',
  },
];

export interface MemoryBox {
  id: string;
  label: string;
  address: string;
  value: string;
  kind: 'stack' | 'heap';
  corrupted?: boolean;
  freed?: boolean;
}

export interface PointerArrow {
  fromId: string;
  toId: string;
  label: string;
  dangling?: boolean;
}

export interface MemoryStep {
  lineText: string;
  explanation: string;
  dangerNote?: string;
  boxes: MemoryBox[];
  arrows: PointerArrow[];
}

export interface MemoryScenario {
  id: string;
  title: string;
  category: 'Safe' | 'Bug / UB' | 'Security Risk';
  steps: MemoryStep[];
}

export const MEMORY_SCENARIOS: MemoryScenario[] = [
  {
    id: 'pointer-basics',
    title: '1. Pointers & Dereference (*p)',
    category: 'Safe',
    steps: [
      {
        lineText: 'int x = 42;',
        explanation: 'Allocates 4 bytes on the stack for x with value 42.',
        boxes: [{ id: 'x', label: 'x (int)', address: '0x7ff0', value: '42', kind: 'stack' }],
        arrows: [],
      },
      {
        lineText: 'int *p = &x;',
        explanation: 'Pointer p lives on the stack and stores the address of x (0x7ff0).',
        boxes: [
          { id: 'x', label: 'x (int)', address: '0x7ff0', value: '42', kind: 'stack' },
          { id: 'p', label: 'p (int*)', address: '0x7fe8', value: '0x7ff0', kind: 'stack' },
        ],
        arrows: [{ fromId: 'p', toId: 'x', label: '&x' }],
      },
      {
        lineText: '*p = 99;',
        explanation: 'Dereferencing p follows 0x7ff0 and mutates x directly in place.',
        boxes: [
          { id: 'x', label: 'x (int)', address: '0x7ff0', value: '99', kind: 'stack' },
          { id: 'p', label: 'p (int*)', address: '0x7fe8', value: '0x7ff0', kind: 'stack' },
        ],
        arrows: [{ fromId: 'p', toId: 'x', label: '*p = 99' }],
      },
    ],
  },
  {
    id: 'array-arithmetic',
    title: '2. Arrays & Pointer Arithmetic',
    category: 'Safe',
    steps: [
      {
        lineText: 'int a[3] = {10, 20, 30};',
        explanation: 'Contiguous 12 bytes on stack; each int advances the address by sizeof(int) = 4 bytes.',
        boxes: [
          { id: 'a0', label: 'a[0]', address: '0x1000', value: '10', kind: 'stack' },
          { id: 'a1', label: 'a[1]', address: '0x1004', value: '20', kind: 'stack' },
          { id: 'a2', label: 'a[2]', address: '0x1008', value: '30', kind: 'stack' },
        ],
        arrows: [],
      },
      {
        lineText: 'int *ptr = a; *(ptr + 2) = 77;',
        explanation: 'ptr + 2 adds 2 * sizeof(int) = 8 bytes (0x1000 + 8 = 0x1008) cleanly.',
        boxes: [
          { id: 'a0', label: 'a[0]', address: '0x1000', value: '10', kind: 'stack' },
          { id: 'a1', label: 'a[1]', address: '0x1004', value: '20', kind: 'stack' },
          { id: 'a2', label: 'a[2]', address: '0x1008', value: '77', kind: 'stack' },
          { id: 'ptr', label: 'ptr (int*)', address: '0x0ff8', value: '0x1000', kind: 'stack' },
        ],
        arrows: [{ fromId: 'ptr', toId: 'a2', label: 'ptr + 2' }],
      },
    ],
  },
  {
    id: 'malloc-free',
    title: '3. Heap Allocation (malloc & free)',
    category: 'Safe',
    steps: [
      {
        lineText: 'int *buf = malloc(sizeof(int));',
        explanation: 'OS/allocator reserves heap block at 0x2a00 and stores its address in stack variable buf.',
        boxes: [
          { id: 'buf', label: 'buf (int*)', address: '0x7ff0', value: '0x2a00', kind: 'stack' },
          { id: 'h0', label: 'heap[4B]', address: '0x2a00', value: 'uninit', kind: 'heap' },
        ],
        arrows: [{ fromId: 'buf', toId: 'h0', label: 'owns' }],
      },
      {
        lineText: '*buf = 512; free(buf); buf = NULL;',
        explanation: 'Used the memory, returned it via free(), and nulled buf so no stale pointer remains.',
        boxes: [
          { id: 'buf', label: 'buf (int*)', address: '0x7ff0', value: 'NULL', kind: 'stack' },
          { id: 'h0', label: 'heap[4B]', address: '0x2a00', value: 'FREED', kind: 'heap', freed: true },
        ],
        arrows: [],
      },
    ],
  },
  {
    id: 'dangling-pointer',
    title: '4. Dangling Pointer (Use-After-Free)',
    category: 'Bug / UB',
    steps: [
      {
        lineText: 'char *p = malloc(16); free(p);',
        explanation: 'Heap chunk 0x3b10 is returned to allocator, but p still holds address 0x3b10.',
        boxes: [
          { id: 'p', label: 'p (char*)', address: '0x7ff0', value: '0x3b10', kind: 'stack' },
          { id: 'h0', label: 'heap[16B]', address: '0x3b10', value: 'FREED', kind: 'heap', freed: true },
        ],
        arrows: [{ fromId: 'p', toId: 'h0', label: 'DANGLING!', dangling: true }],
      },
      {
        lineText: 'p[0] = \'A\'; // Use-After-Free!',
        explanation: 'Writing through freed p corrupts allocator metadata or another object occupying 0x3b10.',
        dangerNote: 'Undefined Behavior + critical security vulnerability (Use-After-Free). Fix: set p = NULL after free(p).',
        boxes: [
          { id: 'p', label: 'p (char*)', address: '0x7ff0', value: '0x3b10', kind: 'stack', corrupted: true },
          { id: 'h0', label: 'heap[16B]', address: '0x3b10', value: 'CORRUPTED', kind: 'heap', freed: true, corrupted: true },
        ],
        arrows: [{ fromId: 'p', toId: 'h0', label: 'WRITE UAF', dangling: true }],
      },
    ],
  },
  {
    id: 'memory-leak',
    title: '5. Memory Leak (Lost Pointer)',
    category: 'Bug / UB',
    steps: [
      {
        lineText: 'int *p = malloc(64); p = malloc(64);',
        explanation: 'Overwriting p without freeing the first 0x4c00 allocation leaves 0x4c00 unreachable.',
        dangerNote: 'Memory leak: 0x4c00 is never freed until process exit. Long-running servers crash from OOM.',
        boxes: [
          { id: 'p', label: 'p (int*)', address: '0x7ff0', value: '0x4c80', kind: 'stack' },
          { id: 'h1', label: 'heap[64B]', address: '0x4c00', value: 'ORPHANED', kind: 'heap', corrupted: true },
          { id: 'h2', label: 'heap[64B]', address: '0x4c80', value: 'allocated', kind: 'heap' },
        ],
        arrows: [{ fromId: 'p', toId: 'h2', label: 'reassigned' }],
      },
    ],
  },
  {
    id: 'buffer-overflow',
    title: '6. Stack Buffer Overflow',
    category: 'Security Risk',
    steps: [
      {
        lineText: 'char buf[4]; bool isAdmin = false;',
        explanation: 'buf sits directly adjacent to isAdmin (or the saved return address) on the stack.',
        boxes: [
          { id: 'buf', label: 'buf[4]', address: '0x7fe0', value: '"abc\\0"', kind: 'stack' },
          { id: 'admin', label: 'isAdmin', address: '0x7fe4', value: '0 (false)', kind: 'stack' },
        ],
        arrows: [],
      },
      {
        lineText: 'strcpy(buf, "AAAA\\x01"); // Unbounded write!',
        explanation: 'Writing 5+ bytes overflows buf[4] straight into adjacent memory at 0x7fe4.',
        dangerNote: 'Buffer Overflow flipped isAdmin to 1! Real exploits overwrite saved RIP for RCE. Use strncpy/bounds checks.',
        boxes: [
          { id: 'buf', label: 'buf[4]', address: '0x7fe0', value: '"AAAA"', kind: 'stack', corrupted: true },
          { id: 'admin', label: 'isAdmin', address: '0x7fe4', value: '1 (TRUE!)', kind: 'stack', corrupted: true },
        ],
        arrows: [{ fromId: 'buf', toId: 'admin', label: 'OVERFLOW', dangling: true }],
      },
    ],
  },
];
