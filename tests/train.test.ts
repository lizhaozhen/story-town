import { afterEach, describe, expect, it } from 'vitest';
import { setLang } from '../src/core/i18n';
import { drawFig, type Fig } from '../src/train/board';
import type { Answer, Problem, Rnd, Tier } from '../src/train/lesson';
import { lessonsOf, makeTasks, stopName } from '../src/train/lessons';
import * as T from '../src/train/story';
import { beforeTest, ending, FRIENDS, lampLit, opening, PITCH } from '../src/train/tale';
import { ART } from '../src/game/art';

const chance = (seed: number): Rnd => () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 2 ** 32; };
const GRADES = [0, 1, 2, 3, 4, 5], TIERS: Tier[] = [0, 1, 2];
afterEach(() => setLang('zh'));

/** The value of a calculation, or null when it has words or letters in it. */
function work(side: string): number | null {
  const s = side.trim().replace(/°/g, '');
  if (!s || !/^[\d.\s+−×÷()/%]+$/.test(s)) return null;
  return Function(`return (${s.replace(/(\d+)\/(\d+)/g, '($1/$2)').replace(/([\d.]+)%/g, '($1/100)').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/')})`)() as number;
}
/** Every equals sign between two calculations must be true. Returns how many were checked. */
function honest(line: string): number {
  const sides = line.replace(/^[^：:]*[：:] ?(?=[\d(])/, '').split('=').map(work);
  let n = 0;
  for (let i = 1; i < sides.length; i++) if (sides[i - 1] !== null && sides[i] !== null) { expect(sides[i - 1]!, line).toBeCloseTo(sides[i]!, 6); n++; }
  return n;
}
const value = (a: Answer): number | null => ('fill' in a ? (a.fill.length === 1 ? a.fill[0].value : null) : 'frac' in a ? a.frac[0] / a.frac[1] : null);
function each(check: (p: Problem, where: string) => void, many = 250) {
  for (const g of GRADES) lessonsOf(g).forEach((_, l) => TIERS.forEach((tier) => { const r = chance(g * 100 + l * 10 + tier), lesson = lessonsOf(g)[l]; for (let i = 0; i < many; i++) check(lesson.make(tier, r), `${g + 1}.${l + 1} tier ${tier}`); }));
}
const clean = (fig: Fig, where: string) => { const { svg, width, height } = drawFig(fig); expect(svg, where).not.toMatch(/NaN|undefined|Infinity|\[object/); expect(width, where).toBeGreaterThan(40); expect(width, where).toBeLessThan(760); expect(height, where).toBeLessThan(420); };

describe('lessons of The Number Express', () => {
  it('has five lessons for every grade, each with a story, steps, a tip and something to fill in', () => {
    for (const lang of ['zh', 'en'] as const) {
      setLang(lang);
      const names = new Set<string>();
      for (const g of GRADES) {
        const all = lessonsOf(g);
        expect(all.length).toBe(T.LESSONS);
        for (const l of all) {
          names.add(l.name);
          expect(l.story.length, l.name).toBeGreaterThanOrEqual(2);
          expect(l.teach.length, l.name).toBeGreaterThanOrEqual(3);
          expect(l.teach.some((s) => s.ask), l.name).toBe(true);
          expect(l.tip).toBeTruthy();
          for (const s of l.teach) {
            expect(s.fig || s.lines, l.name).toBeTruthy();
            if (s.fig) clean(s.fig, l.name);
            s.lines?.forEach(honest);
            const asked = s.ask && work(s.ask.q.replace(/=\s*$/, ''));
            if (typeof asked === 'number' && !/^(480000|0.75) =/.test(s.ask!.q)) expect(asked, s.ask!.q).toBeCloseTo(s.ask!.value, 9);
          }
          if (lang === 'en') expect(JSON.stringify([l.name, l.story, l.teach, l.tip]), l.name).not.toMatch(/\p{Script=Han}/u);
        }
      }
      expect(names.size).toBe(T.GRADES * T.LESSONS);
    }
  });

  it('asks only questions with a right answer that can be typed', () => {
    each((p, where) => {
      const at = `${where}: ${p.ask}`;
      expect(p.hint && p.why.length, at).toBeTruthy();
      if (p.fig) clean(p.fig, at);
      if ('options' in p.answer) { expect(new Set(p.answer.options).size, at).toBe(p.answer.options.length); expect(p.answer.options.length, at).toBeGreaterThan(1); expect(p.answer.options[p.answer.right], at).toBeTruthy(); return; }
      for (const n of 'fill' in p.answer ? p.answer.fill.map((b) => b.value) : p.answer.frac) { expect(n, at).toBeGreaterThanOrEqual(0); expect(String(n), at).toMatch(/^\d{1,7}(\.\d{1,4})?$/); expect(String(n).length, at).toBeLessThanOrEqual(9); }
    });
  });

  it('explains without a wrong step, and arrives at the answer', () => {
    const seen = new Map<string, number>();
    each((p, where) => {
      const n = p.why.map(honest).reduce((a, b) => a + b, 0), v = value(p.answer);
      seen.set(where, (seen.get(where) ?? 0) + n);
      // The value is one of the numbers in the explanation.
      if (v !== null) expect([...p.why.join(' ').matchAll(/\d+\/\d+|[\d.]*\d/g)].some(([x]) => Math.abs(work(x)! - v) < 1e-9), `${where}: ${p.ask} ${p.why.join(' | ')}`).toBe(true);
      // A calculation on the screen is worked out again.
      const sum = p.line ?? ('fill' in p.answer && p.answer.fill.length === 1 && /=$/.test(p.answer.fill[0].before ?? '') ? p.answer.fill[0].before!.slice(0, -1) : '');
      const again = work(sum);
      if (again !== null) expect(again, `${where}: ${sum}`).toBeCloseTo(v!, 6);
      // Equations: put the answer back in.
      const eq = p.ask.match(/^解方程：(\d*)x ([+−]) (\d+) = (\d+)$/);
      if (eq) expect(Number(eq[1] || 1) * v! + (eq[2] === '+' ? 1 : -1) * Number(eq[3]), p.ask).toBe(Number(eq[4]));
    });
    expect([...seen.values()].filter(Boolean).length).toBeGreaterThan(75);
  });

  it('works out word problems again from the numbers in the text', () => {
    const PI = 3.14, near = (n: number) => Math.floor(n / 10000 + 0.5), gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a), lcm = (a: number, b: number) => (a * b) / gcd(a, b);
    const rules: [grade: number, lesson: number, tier: Tier, solve: (n: number[], p: Problem) => number[]][] = [
      [0, 0, 2, ([w, a]) => [w - a]], [0, 3, 2, ([a, b]) => [a * 10 + a + b]], [0, 4, 0, ([y]) => [y * 10]], [0, 4, 2, ([a, b, c]) => [c - a - b]],
      [1, 0, 2, ([a, b, c]) => [a - b + c]], [1, 1, 2, ([a, b, c]) => [a * b + c]], [1, 2, 2, ([a, b, c]) => [a * b + c]], [1, 3, 2, ([a, b, c]) => [(a - b) / c]], [1, 4, 0, ([n, d]) => [Math.floor(n / d), n % d]], [1, 4, 2, ([n, d]) => [Math.ceil(n / d)]],
      [2, 0, 2, ([a, b, c]) => [a * b - c]], [2, 1, 2, ([a, b]) => [a * b]], [2, 2, 2, ([w, h]) => [w + 2 * h]], [2, 3, 1, ([s, w]) => [s / w]], [2, 3, 2, ([w, h, k]) => [w * h * k]], [2, 4, 2, ([d, a, , b]) => [d - a - b, d]],
      [3, 0, 0, ([a, b, c]) => [a * 100000 + b * 1000 + c * 10]], [3, 0, 2, ([n]) => [near(n)]], [3, 1, 2, ([n, d]) => [Math.floor(n / d), n % d]], [3, 3, 2, ([b]) => [180 - 2 * b]], [3, 4, 2, ([a, b, c]) => [c - a - b]],
      [4, 0, 2, ([a, b]) => [a * b]], [4, 1, 2, ([a, b, c]) => [(c - b) / a]], [4, 2, 2, ([a, b, h]) => [((a + b) * h) / 2]], [4, 3, 1, ([a, b]) => [gcd(a, b)]], [4, 3, 2, ([a, b]) => [lcm(a, b)]], [4, 4, 2, ([a, b, c, d]) => [a / b - c / d]],
      [5, 1, 0, ([a, b]) => [a / gcd(a, b), b / gcd(a, b)]], [5, 1, 1, ([p, q, all]) => [(all * p) / (p + q)]], [5, 1, 2, ([p, q, a]) => [(a / p) * q]], [5, 2, 2, ([d, turns]) => [(PI * d * turns) / 100]], [5, 3, 2, ([a, b]) => [(Math.abs(a - b) / a) * 100]],
      [5, 4, 0, ([s, h]) => [s * h]], [5, 4, 1, ([s, h]) => [(s * h) / 3]], [5, 4, 2, ([r, h], p) => [(PI * r * r * h) / (p.ask.includes('圆锥') ? 3 : 1)]],
    ];
    for (const [g, l, tier, solve] of rules) {
      const r = chance(g + l + tier), lesson = lessonsOf(g)[l];
      for (let i = 0; i < 300; i++) {
        const p = lesson.make(tier, r), n = [...p.ask.matchAll(/\d+(\.\d+)?/g)].map((m) => Number(m[0])), want = solve(n, p);
        const got = 'fill' in p.answer ? p.answer.fill.map((b) => b.value) : 'frac' in p.answer ? (want.length === 2 ? p.answer.frac : [p.answer.frac[0] / p.answer.frac[1]]) : [];
        expect(got.length, p.ask).toBe(want.length);
        want.forEach((w, k) => expect(got[k], p.ask).toBeCloseTo(w, 3));
      }
    }
  });

  it('has English without Chinese, except on the coins', () => {
    setLang('en');
    each((p, where) => expect(JSON.stringify(p), where).not.toMatch(/\p{Script=Han}|undefined|NaN/u), 60);
    for (const g of GRADES) expect(JSON.stringify([opening(), ending(), beforeTest(g), lampLit(g), stopName(g * 6 + 5)])).not.toMatch(/\p{Script=Han}/u);
  });

  it('gives six questions per lesson and two of each lesson in the test, never the same twice', () => {
    for (let stop = 0; stop < T.STOP_TOTAL; stop++) for (let s = 0; s < 20; s++) {
      const { tasks, again } = makeTasks(stop, chance(stop * 50 + s));
      expect(tasks.length).toBe(T.isTest(stop) ? 10 : 6);
      if (T.isTest(stop)) for (let l = 0; l < T.LESSONS; l++) expect(tasks.filter((x) => x.lesson === l).length).toBe(2);
      expect(new Set(tasks.map((x) => JSON.stringify([x.problem.ask, x.problem.line, x.problem.fig, x.problem.answer]))).size, stopName(stop)).toBe(tasks.length);
      expect(again(tasks[0])).toMatchObject({ lesson: tasks[0].lesson, tier: tasks[0].tier });
    }
  });

  it('knows all its pictures', () => {
    for (const p of [...opening(), ...ending()]) for (const a of [p.back!, ...p.art]) expect(ART, a).toHaveProperty([a]);
    for (const a of [...FRIENDS, 'chestnut-think', 'chestnut-wow', 'chestnut-wave', 'lamp', 'lamp-on', 'fuzzy', 'fuzzy-happy', 'toot', ...GRADES.map((g) => `station-${g}`)]) expect(ART, a).toHaveProperty([a]);
    expect(PITCH.length).toBe(FRIENDS.length);
  });
});

describe('progress on The Number Express', () => {
  const station = (s: T.TrainSave, g: number, stars = 3) => T.stopsOf(g).reduce((x, stop) => T.finishStop(x, stop, stars), s);

  it('opens every lesson at once, and the test after five', () => {
    let s = T.newTrain();
    for (let i = 0; i < T.STOP_TOTAL; i++) expect(T.isOpen(s, i)).toBe(!T.isTest(i));
    expect(T.finishStop(s, 5, 3)).toBe(s);
    for (const bad of [-1, 36, 1.5, NaN]) expect(T.isOpen(s, bad)).toBe(false);
    for (const i of [4, 2, 0, 1, 3]) s = T.finishStop(s, i, 2);
    expect(s.done).toEqual([0, 1, 2, 3, 4]);
    expect(T.nextStop(s, 0)).toBe(5);
    s = T.finishStop(s, 5, 1);
    expect([T.lampOn(s, 0), s.stickers, T.nextStop(s, 0), T.nextStop(s, 1)]).toEqual([true, ['apple'], null, 6]);
  });

  it('runs from the first station to the rainbow, and again', () => {
    let s = T.chooseGrade(T.readIntro(T.newTrain()), 3);
    expect(T.clearFog(s)).toBe(s);
    for (const g of [3, 0, 5, 1, 4, 2]) s = station(s, g);
    expect(T.trainObjective(s).text).toBe('去找糊糊');
    s = T.clearFog(s);
    expect([...s.stickers].sort()).toEqual([...T.TRAIN_STICKERS].sort());
    expect(T.starSum(s)).toBe(T.STAR_SUM);
    const again = T.replayTrain(s);
    expect(again).toMatchObject({ round: 1, met: false, done: [], ended: false, grade: 3, stars: s.stars, stickers: s.stickers });
    expect(T.isOpen(again, 5)).toBe(false);
  });

  it('keeps the best stars', () => {
    let s = T.finishStop(T.newTrain(), 7, 2);
    expect(T.finishStop(s, 7, 1)).toBe(s);
    s = T.finishStop(s, 7, 3);
    expect(s.stars[7]).toBe(3);
    expect([T.starsFor(0, 6), T.starsFor(2, 6), T.starsFor(3, 6), T.starsFor(3, 10), T.starsFor(4, 10)]).toEqual([3, 2, 1, 2, 1]);
  });

  it('repairs broken saves', () => {
    for (const bad of [null, 1, 'x', [], {}, { version: 2 }]) expect(T.sanitizeTrain(bad)).toEqual(T.newTrain());
    const s = T.sanitizeTrain({ version: 1, done: [0, 5, 99, 'a', 7], stars: [9, -1, 'x'], grade: 8, ended: true, stickers: ['apple', 'nope'], chosen: 4 });
    expect(s).toMatchObject({ done: [0, 7], met: true, ended: false, grade: null, chosen: 0, stickers: ['apple'] });
    expect([s.stars[0], s.stars[1], s.stars[7], s.stars.length]).toEqual([3, 0, 1, 36]);
    const full = T.clearFog(GRADES.reduce((x, g) => station(x, g), T.chooseGrade(T.newTrain(), 2)));
    expect(T.sanitizeTrain(JSON.parse(JSON.stringify(full)))).toEqual({ ...full, stickers: T.TRAIN_STICKERS.filter((k) => full.stickers.includes(k)) });
  });

  it('merges two devices without losing anything, in any order', () => {
    const r = chance(5), int = (n: number) => Math.floor(r() * n);
    const some = () => { let s = T.newTrain(); for (let i = int(70); i > 0; i--) s = T.finishStop(s, int(36), 1 + int(3)); if (int(2)) s = T.chooseGrade(s, int(6)); if (!int(4)) s = T.replayTrain(s); return s; };
    for (let i = 0; i < 500; i++) {
      const [a, b, c] = [some(), some(), some()], m = T.mergeTrain(a, b);
      expect(T.sameTrain(m, T.mergeTrain(b, a))).toBe(true);
      expect(T.sameTrain(T.mergeTrain(m, c), T.mergeTrain(a, T.mergeTrain(b, c)))).toBe(true);
      expect(T.sameTrain(T.mergeTrain(a, a), a)).toBe(true);
      expect(T.sanitizeTrain(m)).toEqual(m);
      for (const s of [a, b]) { s.stars.forEach((n, k) => expect(m.stars[k]).toBeGreaterThanOrEqual(n)); for (const k of s.stickers) expect(m.stickers).toContain(k); }
    }
  });
});
