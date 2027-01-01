/** What a lesson is made of, and small helpers for writing one. No DOM in here. */
import type { Fig } from './board';

/** Gives a number from 0 up to but not including 1. */
export type Rnd = () => number;
/** 0: straight from the lesson. 1: one step further. 2: a story to work out. */
export type Tier = 0 | 1 | 2;
/** A field to type a number into, with the words around it. */
export interface Blank { before?: string; value: number; after?: string }
export type Answer =
  | { fill: Blank[] }
  /** Equal fractions count, unless the simplest form is asked for. */
  | { frac: [top: number, bottom: number]; simplest?: boolean }
  | { options: string[]; right: number };
export interface Problem {
  ask: string;
  /** What to work out, in large print. */
  line?: string;
  fig?: Fig;
  answer: Answer;
  /** Said after the first mistake: how to start. */
  hint: string;
  /** Shown after the second one: the whole way, line by line. */
  why: string[];
}
/** One step of the explanation: what is said, what is on the blackboard, and perhaps something to fill in. */
export interface Step { say: string; fig?: Fig; lines?: string[]; ask?: { q: string; value: number; after?: string } }
export interface Lesson {
  name: string;
  /** Pages of the storybook before the lesson: why somebody needs this. */
  story: string[];
  teach: Step[];
  /** The one sentence to remember. */
  tip: string;
  make: (tier: Tier, r: Rnd) => Problem;
}

export const int = (r: Rnd, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
export const pick = <T>(r: Rnd, all: readonly T[]): T => all[Math.floor(r() * all.length)];
/** No 0.30000000000000004. */
export const fix = (x: number) => Number(x.toFixed(4));
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
export const fill = (value: number, after = '', before = ''): Answer => ({ fill: [{ value: fix(value), after, before }] });
/** Options in a random order, without doubles. The first one is right. */
export function options(r: Rnd, right: string, ...wrong: string[]): Answer {
  const all = [...new Set([right, ...wrong])].slice(0, 4);
  for (let i = all.length - 1; i > 0; i--) { const j = int(r, 0, i); [all[i], all[j]] = [all[j], all[i]]; }
  return { options: all, right: all.indexOf(right) };
}
/** A fraction in its simplest form, as text. Whole numbers stay whole. */
export const simple = (n: number, d: number) => { const g = gcd(n, d); return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`; };
/** The answer to a fraction task, which may turn out to be a whole number. */
export const fracAnswer = (n: number, d: number, simplest = true): Answer => { const g = gcd(n, d); return d / g === 1 ? fill(n / g) : { frac: simplest ? [n / g, d / g] : [n, d], simplest }; };
