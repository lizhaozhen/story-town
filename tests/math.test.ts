import { afterEach, describe, expect, it } from 'vitest';
import { setLang } from '../src/core/i18n';
import { ART } from '../src/game/art';
import { DRAWINGS, fits, KINDS, kindsOf, CHALLENGES, makeLevel, makeQuestion, tiersOf, shortest, SIDES, solutions, step, timeName, type Grade, type Group, type Kind, type Pic, type Question, type Rnd } from '../src/math/questions';
import * as S from '../src/math/story';
import { ending, found, hello, opening } from '../src/math/tale';

/** Chance that is the same on every run. */
const chance = (seed: number): Rnd => () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 2 ** 32; };
const GRADES: Grade[] = [0, 1, 2];
const MANY = 400;
function every<K extends Question['type']>(kind: Kind, type: K, check: (q: Extract<Question, { type: K }>, g: Grade) => void) {
  for (const g of GRADES) { const r = chance(KINDS.indexOf(kind) * 10 + g + 1); for (let i = 0; i < MANY; i++) { const q = makeQuestion(kind, g, r); expect(q.type).toBe(type); check(q as Extract<Question, { type: K }>, g); } }
}
const text = (p: Pic) => ('text' in p ? p.text : '');
const art = (p: Pic) => ('art' in p ? p.art : '');
const group = (x: Group | string) => x as Group;
const picked = (q: { options: Pic[][]; answer: number }) => q.options[q.answer];
const value = (q: { options: Pic[][]; answer: number }) => Number(text(picked(q)[0]));
afterEach(() => setLang('zh'));

describe('questions', () => {
  it('always have one right option among different ones, and known pictures', () => {
    for (const lang of ['zh', 'en'] as const) for (const kind of KINDS) for (const g of GRADES) {
      setLang(lang);
      const r = chance(99);
      for (let i = 0; i < 150; i++) {
        const q = makeQuestion(kind, g, r), all = JSON.stringify(q);
        expect(q.kind).toBe(kind);
        expect(all, kind).not.toMatch(/undefined|NaN|null,"help/);
        expect(q.ask && q.help).toBeTruthy();
        if (lang === 'en') expect(all, all).not.toMatch(/\p{Script=Han}/u);
        for (const [, name] of all.matchAll(/"art":"([^"]+)"/g)) expect(ART, name).toHaveProperty([name]);
        if (q.type !== 'pick') continue;
        expect(q.options[q.answer], all).toBeDefined();
        expect(q.options.length).toBeGreaterThan(1);
        expect(new Set(q.options.map((o) => JSON.stringify(o))).size, all).toBe(q.options.length);
      }
    }
  });

  it('beach: counting, filling, comparing, ordering', () => {
    every('count', 'pick', (q, g) => { expect(value(q)).toBe(group(q.scene[0]).pics.length); expect(value(q)).toBeLessThanOrEqual([5, 10, 15][g]); });
    every('give', 'give', (q, g) => { expect(q.want).toBeGreaterThan(q.have); expect(q.have + q.pool).toBeGreaterThan(q.want); expect(q.want).toBeLessThanOrEqual([5, 10, 15][g]); });
    every('compare', 'pick', (q, g) => {
      if (g === 2) { expect(group(q.scene[0]).pics.length - group(q.scene[1]).pics.length).toBe(value(q)); return; }
      const n = q.options.map((o) => o.length);
      expect(n[q.answer]).toBe(q.ask.includes('更多') ? Math.max(...n) : Math.min(...n));
      expect(n[0]).not.toBe(n[1]);
    });
    every('order', 'order', (q) => {
      const n = q.order.map((i) => Number(text(q.pics[i])));
      expect(n).toHaveLength(q.pics.length);
      const up = !q.ask.startsWith('从大');
      for (let i = 1; i < n.length; i++) expect(up ? n[i] > n[i - 1] : n[i] < n[i - 1]).toBe(true);
    });
  });

  it('forest: shapes, shadows, drawings, patterns', () => {
    every('find', 'find', (q, g) => {
      expect(q.right.length).toBeGreaterThan(1);
      const shapes = q.pics.map((p) => ('shape' in p ? p : null)!);
      if (g === 2) { const sides = Number(q.ask.match(/\d/)![0]); expect(shapes.flatMap((p, i) => (SIDES[p.shape] === sides ? [i] : []))).toEqual(q.right); return; }
      const like = shapes[q.right[0]];
      expect(shapes.flatMap((p, i) => (p.shape === like.shape && (!g || p.color === like.color) ? [i] : []))).toEqual(q.right);
      const all = shapes.map((p) => p.shape);
      if (like.shape === 'rect') expect(all).not.toContain('square');
      if (like.shape === 'square') expect(all).not.toContain('rect');
    });
    every('shadow', 'pick', (q) => { const p = group(q.scene[0]).pics[0]; expect(p).toMatchObject({ dark: true }); expect(art(picked(q)[0])).toBe(art(p)); });
    every('drawing', 'pick', (q) => { const p = group(q.scene[0]).pics[0]; if (!('drawing' in p)) throw new Error(); const n = value(q); expect(DRAWINGS[p.drawing].count.some((s) => DRAWINGS[p.drawing].parts.filter((x) => x[0] === s).length === n)).toBe(true); });
    every('pattern', 'pick', (q, g) => {
      const row = group(q.scene[0]).pics;
      if (g === 2) { const n = row.map((p) => Number(text(p))); expect(value(q) - n[3]).toBe(n[1] - n[0]); expect(n[3] - n[2]).toBe(n[1] - n[0]); expect(value(q)).toBeGreaterThanOrEqual(0); return; }
      // The shortest unit that explains the whole row says what comes next.
      const s = row.map((p) => JSON.stringify(p)), unit = [2, 3, 4].find((u) => s.every((x, i) => x === s[i % u]))!;
      expect(JSON.stringify(picked(q)[0])).toBe(s[s.length % unit]);
    });
  });

  it('pond: sums, hidden things, taking away, the scale', () => {
    every('add', 'pick', (q, g) => { const [a, , b] = q.scene.length ? q.scene : q.reveal!; expect(group(a).pics.length + group(b).pics.length).toBe(value(q)); expect(value(q)).toBeLessThanOrEqual([5, 10, 20][g]); if (g) expect(q.line).toBe(`${group(a).pics.length} + ${group(b).pics.length} = ?`); });
    every('hidden', 'pick', (q) => { const all = Number(q.ask.match(/\d+/)![0]); expect(group(q.scene[0]).pics.length + value(q)).toBe(all); });
    every('takeaway', 'pick', (q) => { const s = group(q.scene[0]); expect(s.pics.length - s.gone!).toBe(value(q)); expect(value(q)).toBeGreaterThan(0); });
    every('balance', 'balance', (q) => {
      expect(new Set(q.cards).size).toBe(q.cards.length);
      expect(Math.min(...q.cards)).toBeGreaterThan(0);
      expect(q.cards).not.toContain(q.target);
      const sums = Array.from({ length: 2 ** q.cards.length }, (_, m) => q.cards.reduce((a, c, i) => a + (m & (1 << i) ? c : 0), 0));
      expect(sums).toContain(q.target);
    });
  });

  it('hill: sizes, places, weights, ways', () => {
    every('size', 'order', (q) => { const n = q.order.map((i) => q.pics[i].size!), up = q.ask.startsWith('从矮'); for (let i = 1; i < n.length; i++) expect((n[i] - n[i - 1]) * (up ? 1 : -1)).toBeGreaterThan(0.1); });
    every('position', 'pick', (q, g) => {
      const n = Number(q.ask.match(/\d/)![0]);
      if (g < 2) expect(q.answer).toBe(q.ask.startsWith('从左') ? n - 1 : q.options.length - n);
      else { const names: Record<string, string> = { 鸭子: 'duck', 青蛙: 'frog', 刺猬: 'hedgehog', 蝴蝶: 'butterfly', 螃蟹: 'crab', 蜗牛: 'snail', 猫头鹰: 'owl', 小鸟: 'bird' }; const from = q.options.findIndex((o) => art(o[0]) === names[q.ask.split('的')[0]]); expect(q.answer).toBe(from + (q.ask.includes('右边') ? n : -n)); }
    });
    every('weigh', 'pick', (q) => {
      const light = q.ask.includes('轻'), me = art(picked(q)[0]);
      // Never on the wrong side of a seesaw, and everybody else is.
      const lost = new Set(q.seesaws!.map((s) => art(light ? s.heavy : s.light)));
      expect(lost.has(me)).toBe(false);
      expect(lost.size).toBe(q.options.length - 1);
    });
    every('walk', 'walk', (q, g) => { const n = shortest(q)!; expect(n).toBeGreaterThanOrEqual([2, 3, 5][g]); expect(n).toBeLessThanOrEqual(9); expect(q.rocks).not.toContain(q.from); expect(q.rocks).not.toContain(q.to); });
  });

  it('riddles: groups, sudoku, clues, the clock', () => {
    every('odd', 'pick', (q, g) => { if (g === 2) { const odd = q.ask.includes('单'); expect(q.options.map((o) => Number(text(o[0])) % 2 === (odd ? 1 : 0)).filter(Boolean)).toHaveLength(1); expect(value(q) % 2).toBe(odd ? 1 : 0); } });
    every('sudoku', 'sudoku', (q, g) => {
      expect(q.grid.filter((x) => x === null)).toHaveLength([3, 5, 8][g]);
      expect(solutions(q.grid, q.n, q.boxes)).toBe(1);
      q.solution.forEach((v, i) => { expect(fits(q.solution, q.n, q.boxes, i, v)).toBe(true); expect(q.grid[i] === null || q.grid[i] === v).toBe(true); });
    });
    every('clues', 'pick', (q) => {
      const cn: Record<string, string> = { 圆形: 'circle', 三角形: 'triangle', 正方形: 'square', 红色: 'red', 黄色: 'yellow', 蓝色: 'blue' };
      const ok = q.options.map(([p]) => q.clues!.every((c) => {
        if (!('shape' in p)) return false;
        if (c === '它是大的') return p.size === 1;
        if (c === '它是小的') return p.size! < 1;
        const word = Object.keys(cn).find((k) => c.includes(k))!;
        return [p.shape as string, p.color].includes(cn[word]) !== c.includes('不是');
      }));
      expect(ok.map((x, i) => (x ? i : -1)).filter((i) => i >= 0)).toEqual([q.answer]);
    });
    every('clock', 'pick', (q, g) => { const p = group(q.scene[0]).pics[0]; if (!('clock' in p)) throw new Error(); expect(text(picked(q)[0])).toBe(timeName(p.clock, g)); });
    expect([timeName(180, 0), timeName(210, 1), timeName(735, 2)]).toEqual(['3 点', '3 点半', '12:15']);
  });

  it('stones and edges stop a step', () => {
    const q = { width: 3, height: 2, rocks: [1] };
    expect([step(q, 0, 'right'), step(q, 0, 'down'), step(q, 0, 'left'), step(q, 3, 'left'), step(q, 5, 'right'), step(q, 5, 'up')]).toEqual([null, 3, null, null, null, 2]);
    expect(shortest({ ...q, rocks: [1, 4], from: 0, to: 2 })).toBeNull();
  });

  it('fill every level: five of one kind, or a mix of the whole island', () => {
    expect(new Set(Array.from({ length: S.LEVEL_TOTAL }, (_, i) => kindsOf(i)).flat()).size).toBe(KINDS.length);
    let twice = 0;
    for (const g of GRADES) for (let level = 0; level < S.LEVEL_TOTAL; level++) for (let seed = 0; seed < 20; seed++) {
      const qs = makeLevel(level, g, chance(seed));
      expect(qs).toHaveLength(S.isLastOfIsland(level) ? 6 : 5);
      if (S.isLastOfIsland(level)) expect(new Set(qs.map((q) => q.kind))).toEqual(new Set(kindsOf(level)));
      if (new Set(qs.map((q) => JSON.stringify(q))).size < qs.length) twice++;
    }
    expect(twice).toBe(0);
  });
});

describe('levels', () => {
  it('climb from the age of the child to the hardest questions', () => {
    for (const g of GRADES) for (let level = 0; level < S.LEVEL_TOTAL; level++) {
      const tiers = tiersOf(level, g);
      expect(tiers[0]).toBe(g);
      expect(tiers[tiers.length - 1]).toBe(5);
      expect([...tiers].sort()).toEqual(tiers);
      // Only hard ones are a challenge, and every hard one that a young child cannot do is free.
      expect(tiers.slice(-CHALLENGES).every((x) => x > g + 0 && x >= 2)).toBe(true);
      expect(tiers.slice(0, -CHALLENGES).every((x) => x <= g + 2)).toBe(true);
    }
  });
});

describe('story', () => {
  const play = (s: S.MathSave, to: number, stars = 3) => { for (let i = s.level; i < to; i++) s = S.finishLevel(s, i, stars); return s; };

  it('runs from the first level to the light', () => {
    let s = S.chooseGrade(S.readIntro(S.newMath()), 1);
    expect(S.lightUp(s)).toBe(s);
    s = play(s, 5);
    expect(s.stickers).toEqual(['shell']);
    s = play(s, S.LEVEL_TOTAL);
    expect(s).toMatchObject({ level: 25, ended: false });
    expect(S.starSum(s)).toBe(S.STAR_SUM);
    s = S.lightUp(s);
    expect(s.ended).toBe(true);
    expect([...s.stickers].sort()).toEqual([...S.MATH_STICKERS].sort());
    const again = S.replayMath(s);
    expect(again).toMatchObject({ round: 1, level: 0, met: false, ended: false, grade: 1, stars: s.stars, stickers: s.stickers });
    expect(play(again, 1, 1)).toMatchObject({ level: 1, stars: s.stars });
  });

  it('keeps the best result and refuses closed levels', () => {
    const s = play(S.newMath(), 2, 2);
    expect(S.finishLevel(s, 3, 3)).toBe(s);
    expect(S.finishLevel(s, 0, 1)).toBe(s);
    expect(S.finishLevel(s, 0, 2)).toBe(s);
    for (const bad of [0, 4, 1.5, NaN]) expect(S.finishLevel(s, 0, bad)).toBe(s);
    expect(S.finishLevel(s, 0, 3)).toMatchObject({ level: 2, stars: expect.arrayContaining([3]) });
    expect([S.starsFor(0), S.starsFor(1), S.starsFor(2), S.starsFor(3), S.starsFor(99)]).toEqual([3, 2, 2, 1, 1]);
  });

  it('gives the star sticker at 60 stars', () => {
    const s = play(S.newMath(), 20);
    expect(S.starSum(s)).toBe(60);
    expect(s.stickers).toContain('stars');
    expect(play(S.newMath(), 19).stickers).not.toContain('stars');
  });

  it('repairs broken saves', () => {
    for (const bad of [null, 5, [], {}, { version: 2 }, { version: 1, stars: 'x', stickers: 7 }]) expect(S.sanitizeMath(bad)).toEqual(S.newMath());
    expect(S.sanitizeMath({ version: 1, level: 99, ended: true, stars: [9, -1, 2.7, 'x'], grade: 5, chosen: 4, stickers: ['light', 'no', 'light'], round: -3 })).toMatchObject({ level: 25, ended: true, met: true, stars: [3, 1, 2, ...Array(22).fill(1)], grade: null, chosen: 0, stickers: ['light'], round: 0 });
    expect(S.sanitizeMath({ version: 1, level: 3, ended: true }).ended).toBe(false);
    const s = S.lightUp(play(S.chooseGrade(S.newMath(), 2), 25));
    expect(S.sameMath(S.sanitizeMath(JSON.parse(JSON.stringify(s))), S.sanitizeMath(s))).toBe(true);
  });

  it('merges two devices in any order', () => {
    const r = chance(5);
    const random = () => {
      let s = r() < 0.3 ? S.replayMath(play(S.newMath(), Math.floor(r() * 26), 1)) : S.newMath();
      for (let i = 0; i < 3; i++) if (r() < 0.5) s = S.chooseGrade(s, Math.floor(r() * 3) as Grade);
      const to = Math.floor(r() * 26);
      for (let i = 0; i < to; i++) s = S.finishLevel(s, i, 1 + Math.floor(r() * 3));
      return r() < 0.5 ? S.lightUp(s) : s;
    };
    for (let i = 0; i < 500; i++) {
      const [a, b, c] = [random(), random(), random()], ab = S.mergeMath(a, b);
      expect(S.sameMath(ab, S.mergeMath(b, a))).toBe(true);
      expect(S.sameMath(S.mergeMath(ab, c), S.mergeMath(a, S.mergeMath(b, c)))).toBe(true);
      expect(S.sameMath(S.mergeMath(ab, a), ab)).toBe(true);
      expect(S.starSum(ab)).toBeGreaterThanOrEqual(Math.max(S.starSum(a), S.starSum(b)));
      expect(S.sameMath(S.sanitizeMath(ab), ab)).toBe(true);
    }
  });

  it('keeps the latest choice of age, also a lower one', () => {
    const two = S.chooseGrade(S.newMath(), 2), down = S.chooseGrade(two, 0);
    expect(S.mergeMath(two, down).grade).toBe(0);
    expect(S.mergeMath(down, two).grade).toBe(0);
  });

  it('has as many lines in both languages', () => {
    const count = () => [opening().length, ending().length, ...[0, 1, 2, 3, 4].flatMap((i) => [hello(i).length, found(i).length])];
    const zh = count();
    setLang('en');
    expect(count()).toEqual(zh);
  });
});
