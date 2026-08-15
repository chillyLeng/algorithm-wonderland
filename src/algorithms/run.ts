import type { Frame } from './types';
import { linearSearch } from './linearSearch';
import { binarySearch } from './binarySearch';
import { bubbleSort } from './bubbleSort';
import { selectionSort } from './selectionSort';
import { insertionSort } from './insertionSort';
import { quickSort } from './quickSort';
import { mergeSort } from './mergeSort';
import { fibonacciSteps, type FibStep } from './fibonacci';
import { gcdSteps, type GcdStep } from './gcd';
import { hanoiMoves, type HanoiMove } from './hanoi';

export interface RunConfig {
  n: number;
  target?: number;
  a?: number;
  b?: number;
}

export type Run =
  | { kind: 'bar'; frames: Frame[]; count: number }
  | { kind: 'fib'; steps: FibStep[]; count: number }
  | { kind: 'gcd'; steps: GcdStep[]; count: number }
  | { kind: 'hanoi'; moves: HanoiMove[]; n: number; count: number };

export function defaultConfig(id: string): RunConfig {
  switch (id) {
    case 'linear-search':
      return { n: 10, target: 6 };
    case 'binary-search':
      return { n: 12, target: 8 };
    case 'fibonacci':
      return { n: 9 };
    case 'euclidean-gcd':
      return { n: 12, a: 48, b: 36 };
    case 'hanoi':
      return { n: 3 };
    default:
      return { n: 10 };
  }
}

function clampTarget(t: number | undefined, n: number): number {
  const v = Math.round(t ?? Math.ceil(n / 2));
  return Math.max(1, Math.min(n, v));
}

export function generateRun(id: string, cfg: RunConfig): Run {
  switch (id) {
    case 'linear-search': {
      const t = linearSearch(cfg.n, clampTarget(cfg.target, cfg.n));
      return { kind: 'bar', frames: t.frames, count: t.frames.length };
    }
    case 'binary-search': {
      const t = binarySearch(cfg.n, clampTarget(cfg.target, cfg.n));
      return { kind: 'bar', frames: t.frames, count: t.frames.length };
    }
    case 'bubble-sort': {
      const t = bubbleSort(cfg.n);
      return { kind: 'bar', frames: t.frames, count: t.frames.length };
    }
    case 'selection-sort': {
      const t = selectionSort(cfg.n);
      return { kind: 'bar', frames: t.frames, count: t.frames.length };
    }
    case 'insertion-sort': {
      const t = insertionSort(cfg.n);
      return { kind: 'bar', frames: t.frames, count: t.frames.length };
    }
    case 'quick-sort': {
      const t = quickSort(cfg.n);
      return { kind: 'bar', frames: t.frames, count: t.frames.length };
    }
    case 'merge-sort': {
      const t = mergeSort(cfg.n);
      return { kind: 'bar', frames: t.frames, count: t.frames.length };
    }
    case 'fibonacci': {
      const s = fibonacciSteps(cfg.n);
      return { kind: 'fib', steps: s, count: s.length };
    }
    case 'euclidean-gcd': {
      const s = gcdSteps(cfg.a ?? 48, cfg.b ?? 36);
      return { kind: 'gcd', steps: s, count: s.length };
    }
    case 'hanoi': {
      const m = hanoiMoves(cfg.n);
      return { kind: 'hanoi', moves: m, n: cfg.n, count: m.length };
    }
    default: {
      const t = bubbleSort(cfg.n);
      return { kind: 'bar', frames: t.frames, count: t.frames.length };
    }
  }
}

const ABC = ['A', 'B', 'C'];

export function describe(run: Run, index: number): string {
  const i = Math.max(0, Math.min(index, run.count - 1));
  switch (run.kind) {
    case 'bar':
      return run.frames[i]?.description ?? '';
    case 'fib':
      return run.steps[i]?.description ?? '';
    case 'gcd':
      return run.steps[i]?.description ?? '';
    case 'hanoi': {
      if (i === 0) return '初始状态：所有圆盘都在 A 柱。目标：把它们全部移到 C 柱。';
      const mv = run.moves[i - 1];
      return `第 ${i} 步：把 ${mv.disk} 号圆盘从 ${ABC[mv.from]} 柱移到 ${ABC[mv.to]} 柱。`;
    }
  }
}
