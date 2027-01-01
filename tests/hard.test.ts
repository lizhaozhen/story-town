/** The hard questions of Number Island. Every answer is worked out again in another way, only from what the child can read. */
import { afterEach, describe, expect, it } from 'vitest';
import { setLang } from '../src/core/i18n';
import { ART } from '../src/game/art';
import { honest, type HardTier, type Saying } from '../src/math/hard';
import { fits, KINDS, makeQuestion, route, shortest, solutions, step, type Kind, type Pic, type Question, type Rnd } from '../src/math/questions';

const chance = (seed: number): Rnd => () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 2 ** 32; };
const TIERS: HardTier[] = [3, 4, 5];
const text = (p: Pic) => ('text' in p ? p.text : '');
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
/** All numbers of the question, in the order they are read. */
const read = (s: string) => [...s.matchAll(/\d+/g)].map((m) => Number(m[0]));
function each(kind: Kind, tier: HardTier, check: (q: any, n: number[]) => void, many = 150) {
  const r = chance(KINDS.indexOf(kind) * 10 + tier);
  for (let i = 0; i < many; i++) { const q = makeQuestion(kind, tier, r); check(q, read(q.ask)); }
}
/** The right answer of a typed question, and nothing else, fits. */
const typed = (kind: Kind, tier: HardTier, work: (n: number[], q: any) => number) => each(kind, tier, (q, n) => { expect(q.type).toBe('enter'); expect(work(n, q), q.ask).toBe(q.answer); });
const permutations = <T>(all: T[]): T[][] => (all.length < 2 ? [all] : all.flatMap((x, i) => permutations(all.filter((_, j) => j !== i)).map((rest) => [x, ...rest])));
const NAMES: Record<string, string> = { 鸭子: 'duck', 青蛙: 'frog', 刺猬: 'hedgehog', 蝴蝶: 'butterfly', 螃蟹: 'crab', 蜗牛: 'snail', 猫头鹰: 'owl', 小鸟: 'bird' };
const who = (s: string) => [...s.matchAll(new RegExp(Object.keys(NAMES).join('|'), 'g'))].map((m) => NAMES[m[0]]);
afterEach(() => setLang('zh'));

describe('hard questions', () => {
  it('are complete in both languages, with whole answers that can be typed', () => {
    for (const lang of ['zh', 'en'] as const) for (const kind of KINDS) for (const tier of TIERS) {
      setLang(lang);
      const r = chance(7), seen = new Set<string>();
      for (let i = 0; i < 60; i++) {
        const q: Question = makeQuestion(kind, tier, r), all = JSON.stringify(q);
        seen.add(all);
        expect(q.kind).toBe(kind);
        expect(all, kind).not.toMatch(/undefined|NaN|Infinity/);
        expect(q.ask && q.help && q.why, kind).toBeTruthy();
        if (lang === 'en') expect(all, all).not.toMatch(/\p{Script=Han}/u);
        for (const [, name] of all.matchAll(/"art":"([^"]+)"/g)) expect(ART, name).toHaveProperty([name]);
        if (q.type === 'enter') { expect(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 1e7, all).toBe(true); expect(q.why, all).toContain(String(q.answer)); }
        if (q.type === 'pick') { expect(q.options.length).toBeGreaterThan(3); expect(new Set(q.options.map((o) => JSON.stringify(o))).size).toBe(q.options.length); }
      }
      expect(seen.size, `${kind} ${tier}`).toBeGreaterThan(10);
    }
  });

  it('beach', () => {
    typed('count', 3, ([a, b, c]) => a * b - c);
    typed('count', 4, ([, n, a, b]) => upTo(n).filter((x) => x % a === 0 || x % b === 0).length);
    typed('count', 5, ([, n, a, b, c]) => upTo(n).filter((x) => x % a && x % b && x % c).length);
    typed('give', 3, ([a, b, c]) => a * b - c);
    for (const tier of [4, 5] as const) typed('give', tier, (n) => { for (let x = 1; ; x++) { let ok = true; for (let i = 0; i < n.length; i += 2) ok &&= x % n[i] === n[i + 1]; if (ok) return x; } });
    typed('compare', 3, ([a, b, k]) => (a + b) * k - a);
    typed('compare', 4, ([sum, x, d]) => upTo(sum).find((a) => a - x - (sum - a + x) === d)!);
    each('compare', 5, (q, n) => {
      const end = n[n.length - 1], k = end / 8, have = [13 * k, 7 * k, 4 * k];
      for (let i = 0; i < 3; i++) { const others = [0, 1, 2].filter((j) => j !== i); for (const j of others) { have[i] -= have[j]; have[j] *= 2; } expect(Math.min(...have)).toBeGreaterThan(0); }
      expect(have).toEqual([end, end, end]);
      expect(q.answer).toBe([13 * k, 7 * k, 4 * k][['米粒', '夹夹', '刺刺'].findIndex((x) => q.ask.includes(`${x}一开始`))]);
    });
    for (const tier of TIERS) each('order', tier, (q) => {
      // Exact, also for powers.
      const value = (s: string): [bigint, bigint] => { const small = '⁰¹²³⁴⁵⁶⁷⁸⁹'; if (s.includes('×')) { const [a, b] = s.split('×').map(BigInt); return [a * b, 1n]; } if (s.includes('/')) { const [a, b] = s.split('/').map(BigInt); return [a, b]; } return [BigInt(s[0]) ** BigInt([...s.slice(1)].map((c) => small.indexOf(c)).join('')), 1n]; };
      const row = q.order.map((i: number) => value(text(q.pics[i]))), down = q.ask.startsWith('从大');
      expect(new Set(q.order).size).toBe(q.pics.length);
      for (let i = 1; i < row.length; i++) { const [a, b] = down ? [row[i], row[i - 1]] : [row[i - 1], row[i]]; expect(a[0] * b[1] < b[0] * a[1]).toBe(true); }
    });
  });

  it('forest', () => {
    for (const tier of TIERS) each('find', tier, (q) => {
      const ok = q.pics.flatMap((p: Pic, i: number) => { const [a, b, c] = read(text(p)); expect(a <= b && b <= c).toBe(true); return (tier === 3 ? a + b > c : a * a + b * b === c * c) ? [i] : []; });
      expect(q.right).toEqual(ok);
      expect(ok.length).toBeGreaterThan(1);
      expect(new Set(q.pics.map(text)).size).toBe(8);
    });
    typed('shadow', 3, ([a, b, c]) => (c / b) * a);
    typed('shadow', 4, ([a, b, c, wall]) => (c / b) * a + wall);
    typed('shadow', 5, ([h, s, walk, longer]) => upTo(400).find((lamp) => { if (lamp <= h) return false; const from = (s * (lamp - h)) / h; return Math.abs((h * (from + walk)) / (lamp - h) - longer) < 1e-9; })!);
    typed('drawing', 3, (_, q) => { const { fan: n, rows } = q.scene[0].pics[0]; let c = 0; for (let a = 0; a <= n; a++) for (let b = a + 1; b <= n; b++) c++; return c * rows; });
    typed('drawing', 4, (_, q) => { const [w, h] = q.scene[0].pics[0].board; let c = 0; for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) c += (w - x) * (h - y); return c; });
    typed('drawing', 5, (_, q) => {
      const n = q.scene[0].pics[0].tri, down = q.ask.includes('尖朝下的三角形'); let c = 0;
      // Corners (row, i): pointing up by `s` rows, or down.
      for (let row = 0; row <= n; row++) for (let i = 0; i <= row; i++) for (let s = 1; s <= n; s++) { if (!down && row + s <= n) c++; if (i + s <= row && row + s <= n) c++; }
      // The second kind needs its tip (row + s, i + s) inside, which `row + s <= n` says.
      return c;
    });
    typed('pattern', 3, (_, q) => { const x = q.scene[0].pics.map((p: Pic) => Number(text(p))), d = x.slice(1).map((y: number, i: number) => y - x[i]); return x[4] + d[3] + (d[1] - d[0]); });
    typed('pattern', 4, (_, q) => { const x = q.scene[0].pics.map((p: Pic) => Number(text(p))); expect(x[4] / x[2]).toBe(x[2] / x[0]); expect(x[5] - x[3]).toBe(x[3] - x[1]); return (x[6] * x[2]) / x[0]; });
    typed('pattern', 5, (_, q) => { const x = q.scene[0].pics.map((p: Pic) => Number(text(p))), rules = upTo(4).flatMap((a) => upTo(4).map((b) => [a, b])).filter(([a, b]) => x.every((y: number, i: number) => i < 2 || y === a * x[i - 1] + b * x[i - 2])); const next = new Set(rules.map(([a, b]) => a * x[5] + b * x[4])); expect(next.size).toBe(1); return [...next][0]; });
  });

  it('pond', () => {
    typed('add', 3, (_, q) => read(q.line).reduce((a, b) => a + b));
    typed('add', 4, (_, q) => { const [a, b, , last] = read(q.line); let sum = 0; for (let x = a; x <= last; x += b - a) sum += x; return sum; });
    typed('add', 5, (_, q) => { const all = read(q.line), gap = all[1] - all[0], n = all[all.length - 2]; return upTo(n).reduce((a, x) => a + x * (x + gap), 0); });
    typed('hidden', 3, ([a, b, all]) => upTo(99).find((x) => x * a + b === all)!);
    typed('hidden', 4, ([heads, legs]) => upTo(heads).find((f) => 4 * f + 2 * (heads - f) === legs)!);
    typed('hidden', 5, (n) => { const [heads, legs, wings] = n.slice(-3), ok: number[] = []; for (let s = 0; s <= heads; s++) for (let d = 0; d + s <= heads; d++) { const c = heads - s - d; if (8 * s + 6 * d + 6 * c === legs && 2 * d + c === wings) ok.push(d); } expect(ok).toHaveLength(1); return ok[0]; });
    typed('takeaway', 3, ([all, a, b, c]) => all - a - b + c);
    typed('takeaway', 4, ([, days, left]) => { for (let x = 1; ; x++) { let y = x, ok = true; for (let i = 0; i < days && ok; i++) { ok = y % 2 === 0; y = y / 2 - 1; } if (ok && y === left) return x; } });
    typed('takeaway', 5, (n, q) => { const k = n[0], over = n[3], rest = q.ask.includes('还是多出') ? over : 0; for (let x = 1; ; x++) { let y = x, ok = true; for (let i = 0; i < k && ok; i++) { ok = y % k === over; y = y - over - (y - over) / k; } if (ok && y > rest && y % k === rest) return x; } });
    for (const tier of TIERS) each('balance', tier, (q) => {
      const sums = Array.from({ length: 2 ** q.cards.length }, (_, m) => q.cards.reduce((a: number, c: number, i: number) => a + (m & (1 << i) ? c : 0), 0)).filter((x) => x === q.target);
      expect(sums.length).toBeGreaterThan(0);
      expect(sums.length).toBeLessThanOrEqual(tier === 5 ? 1 : 2);
      expect(new Set(q.cards).size).toBe(q.cards.length);
    });
  });

  it('hill', () => {
    for (const tier of TIERS) each('size', tier, (q) => {
      const names: string[] = q.pics.map((p: { art: string }) => p.art);
      const ok = permutations(names).filter((line) => q.clues.every((c: string) => {
        const [a, b] = who(c).map((x) => line.indexOf(x));
        if (c.includes('不是最高')) return a > 0 && a < line.length - 1;
        if (c.includes('挨在一起')) return Math.abs(a - b) === 1;
        if (c.includes('隔着')) return Math.abs(a - b) - 1 === read(c)[0];
        return c.includes('高') ? a < b : a > b;
      }));
      expect(ok, q.clues.join()).toEqual([q.order.map((i: number) => names[i])]);
    }, tier === 5 ? 25 : 60);
    typed('position', 3, ([a, b]) => a + b - 1);
    typed('position', 4, ([n, a, b]) => { const row = upTo(n), x = row[a - 1], y = row[n - b]; expect(x).not.toBe(y); return row.filter((i) => i > Math.min(x, y) && i < Math.max(x, y)).length; });
    typed('position', 5, (n) => { const ring = upTo(n[0]), k = n[4]; while (ring.length > 1) { for (let i = 1; i < k; i++) ring.push(ring.shift()!); ring.shift(); } return ring[0]; });
    typed('weigh', 3, ([, a, , b, c]) => a * b * c);
    typed('weigh', 4, (_, q) => { const me = who(q.ask)[0]; let mine = 0, all = 0; for (const c of q.clues) { all += read(c)[0]; if (!who(c).includes(me)) mine = read(c)[0]; } return all / 2 - mine; });
    each('weigh', 5, (q) => {
      const rows = q.clues.map(read), ok = new Set<number>();
      for (let a = 1; a < 40; a++) for (let b = 1; b < 40; b++) { const [p, r, s, sum] = rows[0], c = (sum - p * a - r * b) / s; if (c > 0 && rows.every((m: number[]) => Math.abs(m[0] * a + m[1] * b + m[2] * c - m[3]) < 1e-9)) ok.add(a); }
      expect([...ok]).toEqual([q.answer]);
    }, 40);
    each('walk', 3, (q) => { const way = route(q)!; expect(way.length).toBe(shortest(q)); expect(way.length).toBeGreaterThan(10); let at = q.from; for (const to of way) { expect((['up', 'down', 'left', 'right'] as const).some((w) => step(q, at, w) === to)).toBe(true); at = to; } expect(at).toBe(q.to); });
    for (const tier of [4, 5] as const) typed('walk', tier, (_, q) => { const { board: [w, h], rocks } = q.scene[0].pics[0]; const go = (x: number, y: number): number => (x >= w || y < 0 || rocks.includes(y * w + x) ? 0 : x === w - 1 && y === 0 ? 1 : go(x + 1, y) + go(x, y - 1)); return go(0, h - 1); });
  });

  it('riddles', () => {
    for (const tier of TIERS) each('odd', tier, (q, n) => {
      const all: number[] = q.options.map((o: Pic[]) => Number(text(o[0]))), prime = (x: number) => upTo(x).filter((d) => x % d === 0).length === 2;
      const mark = all.map((x) => (tier === 3 ? x % n[0] === 0 : tier === 4 ? prime(x) : x % n[0])), me = mark[q.answer];
      expect(mark.filter((x) => x === me)).toHaveLength(1);
      expect(new Set(mark).size).toBe(2);
    }, 60);
    for (const tier of TIERS) each('sudoku', tier, (q) => {
      expect(q.grid.filter((x: number | null) => x === null)).toHaveLength([11, 23, 52][tier - 3]);
      expect(solutions(q.grid, q.n, q.boxes)).toBe(1);
      q.solution.forEach((v: number, i: number) => { expect(fits(q.solution, q.n, q.boxes, i, v)).toBe(true); expect(q.grid[i] === null || q.grid[i] === v).toBe(true); });
    }, 15);
    typed('clues', 3, (_, q) => { const [sum] = read(q.clues[0]), [gap] = read(q.clues[1]), ok = upTo(99).filter((x) => { const a = Math.floor(x / 10), b = x % 10; return a && a + b === sum && Math.abs(a - b) === gap && (q.clues[2].startsWith('十位') ? a > b : b > a); }); expect(ok).toHaveLength(1); return ok[0]; });
    for (const tier of [4, 5] as const) each('clues', tier, (q, n) => {
      const names: string[] = q.options.map((o: { art: string }[]) => o[0].art);
      const said: Saying[] = q.clues.map((c: string, i: number) => { const [speaker, about] = who(c); expect(speaker).toBe(names[i]); return { what: c.includes('说谎') ? 'lies' : c.includes('不是') ? 'not' : 'is', of: c.includes('不是我') ? i : names.indexOf(about) }; });
      expect(names.flatMap((_, c) => (honest(said, c).filter(Boolean).length === n[1] ? [c] : []))).toEqual([q.answer]);
    });
    typed('clock', 3, ([a, b, c, d]) => c * 60 + d - a * 60 - b);
    typed('clock', 4, ([h, m]) => { const long = m * 6, short = (h * 60 + m) / 2, d = Math.abs(long - short) % 360; return Math.min(d, 360 - d); });
    typed('clock', 5, ([k, , h, m]) => upTo(719).find((x) => x + (x * k) / 60 === h * 60 + m)!);
  });
});
