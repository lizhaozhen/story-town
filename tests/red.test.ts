import { afterEach, describe, expect, it } from 'vitest';
import { setLang } from '../src/core/i18n';
import type { Spot } from '../src/game/WalkScene';
import { BADGER, BELLS, BERRIES, COTTAGE, DECOR, FORD, FROG, GRANDMA, FEET, GRANDMA_HOUSE, MAMA, MUSHROOMS, OBSTACLES, POSTMAN, STRANGER, STANDS, STREAM, WOODPILE, ASH, around, hides, offPath, via } from '../src/red/layout';
import { BISCUITS, Hops, ROUNDS, STONES, Share, hops } from '../src/red/puzzles';
import * as R from '../src/red/story';

const flowers = (s: R.RedSave, n = R.FLOWER_NEED) => BELLS.slice(0, n).reduce((x, b) => R.pickFlower(x, b.id), s);
const steps: ((s: R.RedSave) => R.RedSave)[] = [R.packBasket, R.leaveStranger, (s) => R.tieFlowers(flowers(s)), R.crossStream, R.saveGrandma, (s) => R.makeUp(s, 'picnic')];
const upTo = (chapter: number, s = R.newRed()) => steps.slice(0, chapter).reduce((x, f) => f(x), s);
const letters = (s: R.RedSave) => R.finishPost(R.POSTS.reduce((x, p) => R.deliver(x, p), R.takeBag(s)));
afterEach(() => setLang('zh'));

describe('Little Red Riding Hood', () => {
  it('goes from the basket to a new friend', () => {
    const who = ['mama', 'wolf', null, 'frog', 'oak-house', 'grandma', null];
    for (let c = 0; c <= R.DONE_CHAPTER; c++) {
      const s = upTo(c);
      expect(s.chapter).toBe(c);
      expect(R.wantedRed(s)).toBe(who[c]);
      expect(s.stickers).toEqual(R.RED_STICKERS.slice(0, c));
      expect(R.streamOpen(s)).toBe(c > 3);
      expect(R.redObjective(s).text).not.toBe('');
      expect(R.sanitizeRed(JSON.parse(JSON.stringify(s)))).toEqual(s);
    }
    expect(upTo(6).ending).toBe('picnic');
    expect(R.makeUp(upTo(6), 'bridge')).toMatchObject({ ending: 'bridge', chapter: 6 });
  });

  it('ignores steps at the wrong time, and repeated ones', () => {
    for (let c = 0; c <= 6; c++) steps.forEach((f, i) => { if (i !== c && !(i === 5 && c === 6)) { const s = upTo(c); expect(f(s), `${c} ${i}`).toBe(s); } });
    const two = flowers(upTo(2), 2);
    expect(R.tieFlowers(two)).toBe(two);
    expect(R.pickFlower(two, 'bell-0')).toBe(two);
    for (const bad of ['bell-7', 'bell-01', 'berry-1', '']) expect(R.pickFlower(two, bad)).toBe(two);
    // Never more than the bunch needs, and then the badger waits.
    const five = flowers(two, 7);
    expect(five.flowers).toHaveLength(5);
    expect(R.wantedRed(five)).toBe('badger');
  });

  it('delivers three letters at any time in the story', () => {
    const s = R.newRed();
    expect(R.wantedPost(s)).toEqual(['postman']);
    expect(R.deliver(s, 'post-0')).toBe(s);
    const bag = R.takeBag(s);
    expect(R.takeBag(bag)).toBe(bag);
    expect(R.wantedPost(bag)).toEqual([...R.POSTS]);
    const one = R.deliver(bag, 'post-1');
    expect(R.wantedPost(one)).toEqual(['post-0', 'post-2']);
    expect(R.finishPost(one)).toBe(one);
    for (const bad of ['bag', 'home', 'post-3']) expect(R.deliver(one, bad)).toBe(one);
    const all = letters(s);
    expect(all.stickers).toEqual(['post']);
    expect(R.wantedPost(all)).toEqual([]);
    expect(R.finishPost(all)).toBe(all);
  });

  it('gives the sticker for 12 strawberries, also when two devices found them', () => {
    const eat = (from: number, to: number) => BERRIES.slice(from, to).reduce((x, b) => R.collectBerry(x, b.id), R.newRed());
    expect(eat(0, 11).stickers).toEqual([]);
    expect(eat(0, 12).stickers).toEqual(['berry']);
    expect(R.collectBerry(eat(0, 2), 'berry-20').berries).toHaveLength(2);
    expect(R.mergeRed(eat(0, 7), eat(6, 13)).stickers).toEqual(['berry']);
  });

  it('starts again with stickers and strawberries, and the later start wins', () => {
    const end = R.collectBerry(letters(upTo(6)), 'berry-3');
    const again = R.replayRed(end);
    expect(again).toEqual({ ...R.newRed(), round: 1, berries: ['berry-3'], stickers: end.stickers });
    expect(R.mergeRed(end, again)).toMatchObject({ round: 1, chapter: 0, letters: [], ending: null });
  });

  it('merges 500 random pairs without losing anything, in any order', () => {
    let seed = 5;
    const rnd = (n: number) => { seed = (seed * 1664525 + 1013904223) >>> 0; return Math.floor((seed / 2 ** 32) * n); };
    const any = () => {
      let s = { ...upTo(rnd(7)), round: rnd(2) };
      for (let i = rnd(8); i; i--) s = R.collectBerry(s, `berry-${rnd(20)}`);
      for (let i = rnd(5); i; i--) s = R.pickFlower(s, `bell-${rnd(7)}`);
      if (rnd(2)) s = R.takeBag(s);
      for (let i = rnd(4); i; i--) s = R.deliver(s, `post-${rnd(3)}`);
      return rnd(2) ? R.finishPost(s) : s;
    };
    for (let i = 0; i < 500; i++) {
      const a = any(), b = any(), m = R.mergeRed(a, b), n = R.mergeRed(b, a);
      // More than five flowers together: either device may keep its own.
      if (new Set([...a.flowers, ...b.flowers]).size <= R.FLOWER_NEED) expect(R.sameRed({ ...m, x: 0, y: 0, ending: null }, { ...n, x: 0, y: 0, ending: null })).toBe(true);
      for (const x of [...a.berries, ...b.berries]) expect(m.berries).toContain(x);
      for (const x of [...a.stickers, ...b.stickers]) expect(m.stickers).toContain(x);
      expect(m.chapter).toBe(a.round === b.round ? Math.max(a.chapter, b.chapter) : a.round > b.round ? a.chapter : b.chapter);
      expect(R.sanitizeRed(m)).toEqual(m);
      expect(R.sameRed(R.mergeRed(m, b), m)).toBe(true);
    }
  });

  it('repairs broken saves', () => {
    for (const bad of [null, 3, 'x', [], {}, { version: 2 }, { version: 1, chapter: 'x', berries: 5, letters: {}, x: NaN }]) expect(R.sanitizeRed(bad)).toEqual(R.newRed());
    expect(R.sanitizeRed({ ...R.newRed(), chapter: 99, ending: 'x', letters: ['home', 'bag', 'post-0'], berries: ['berry-1', 'berry-1', 'berry-77'], stickers: ['nope', 'post'], x: -5, y: 9e9 }))
      .toMatchObject({ chapter: 6, ending: 'bridge', letters: ['bag', 'post-0'], berries: ['berry-1'], stickers: ['post'], x: 60, y: 1190 });
    expect(R.sanitizeRed({ ...R.newRed(), letters: ['post-0'], flowers: ['bell-1'], ending: 'picnic' })).toEqual(R.newRed());
  });

  it('has every task in both languages', () => {
    const all = [...Array.from({ length: 7 }, (_, c) => upTo(c)), flowers(upTo(2)), R.takeBag(upTo(6)), letters(upTo(6))];
    setLang('en');
    for (const s of all) expect(R.redObjective(s).text).not.toMatch(/\p{Script=Han}/u);
  });
});

describe('small games', () => {
  it('shows jumps that can be seen and repeated', () => {
    for (const r of [() => 0, () => 0.9999999, Math.random]) for (const n of ROUNDS) {
      const way = hops(n, r);
      expect(way).toHaveLength(n);
      way.forEach((x, i) => { expect(x >= 0 && x < STONES && Number.isInteger(x)).toBe(true); if (i) expect(x).not.toBe(way[i - 1]); });
      const g = new Hops(way);
      way.forEach((x, i) => expect(g.jump(x)).toBe(i === n - 1 ? 'there' : 'on'));
    }
  });
  it('starts the jumps again after a slip, and helps after two', () => {
    const g = new Hops([1, 3, 2]);
    expect([g.jump(1), g.jump(0), g.help]).toEqual(['on', 'slip', false]);
    expect([g.jump(3), g.help]).toEqual(['slip', true]);
    g.jump(1);
    g.restart();
    expect([g.jump(1), g.jump(3), g.jump(2)]).toEqual(['on', 'on', 'there']);
  });
  it('shares the biscuits only when everybody has the same', () => {
    const g = new Share();
    for (let i = 0; i < BISCUITS; i++) expect(g.tap([0, 0, 0, 1, 1, 2, 2, 3][i])).toBe('put');
    expect(g.left).toBe(0);
    expect(g.fair).toBe(false);
    // Ash has one too few, Little Red one too many.
    expect(g.plates).toEqual([3, 2, 2, 1]);
    expect([g.tap(0), g.left, g.fair]).toEqual(['back', 1, false]);
    expect([g.tap(3), g.left, g.fair]).toEqual(['put', 0, true]);
    expect(g.plates).toEqual([2, 2, 2, 2]);
    expect(g.tap(0)).toBeNull();
    const all = new Share();
    for (let i = 0; i < BISCUITS; i++) all.tap(0);
    expect(all.tap(1)).toBeNull();
    expect(all.tap(0)).toBe('back');
  });
});

describe('the forest', () => {
  const things = [...BERRIES, ...BELLS, ...MUSHROOMS, MAMA, STRANGER, BADGER, FROG, GRANDMA, ASH, POSTMAN];
  it('has room around everything', () => {
    for (const p of things) { expect(p.x > 100 && p.x < R.RED_WORLD.width - 100 && p.y > 150 && p.y < R.RED_WORLD.height - 60, JSON.stringify(p)).toBe(true); expect(Math.abs(p.x - STREAM.x), JSON.stringify(p)).toBeGreaterThan(STREAM.half + 30); }
    things.forEach((a, i) => things.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y), JSON.stringify([a, b])).toBeGreaterThan(75)));
    for (const p of things) for (const h of [COTTAGE, GRANDMA_HOUSE]) expect(Math.abs(p.x - h.x) < 180 && p.y < h.y + 10 && p.y > h.y - 340, JSON.stringify(p)).toBe(false);
    for (const p of BERRIES) for (const w of WOODPILE) expect(Math.hypot(p.x - w.x, p.y - w.y)).toBeGreaterThan(75);
  });
  it('keeps trees off the road, and nothing hides behind them', () => {
    expect(DECOR.length).toBeGreaterThan(90);
    for (const d of DECOR.filter((x) => x.kind === 'tree')) { expect(offPath(d)).toBeGreaterThan(95); for (const p of things) expect(hides(d, p) || Math.hypot(p.x - d.x, p.y - d.y) < 60, JSON.stringify([d, p])).toBe(false);
      // Somebody who stands next to a friend, or walks on the road, is seen too.
      for (const p of STANDS) expect(hides(d, p), JSON.stringify([d, p])).toBe(false); }
  });
  it('leads over the stones, not through the water', () => {
    for (const [from, to] of [[MAMA, GRANDMA], [BERRIES[11], BERRIES[16]], [MUSHROOMS[2], POSTMAN], [BERRIES[10], BERRIES[15]], [BERRIES[19], BERRIES[14]]]) {
      const at = { x: from.x, y: from.y };
      let n = 0;
      while (Math.hypot(at.x - to.x, at.y - to.y) > 6) {
        expect(++n).toBeLessThan(2000);
        const g = via(at, to), d = Math.hypot(g.x - at.x, g.y - at.y) || 1;
        at.x += ((g.x - at.x) / d) * 5; at.y += ((g.y - at.y) / d) * 5;
        // The water, and half of the player.
        if (Math.abs(at.x - STREAM.x) < STREAM.half + 20) expect(Math.abs(at.y - FORD.y), JSON.stringify([from, to, at])).toBeLessThan(FORD.half - 12);
      }
    }
  });
});

describe('the way around things', () => {
  /** Walks like the game: both directions are blocked on their own. */
  const arrives = (from: Spot, to: Spot) => {
    const at = { x: from.x, y: from.y };
    const hit = (x: number, y: number) => OBSTACLES.some((o) => Math.abs(x - o.x) < o.w / 2 + FEET.x - 1 && Math.abs(y - FEET.up - o.y) < o.h / 2 + FEET.y - 1);
    for (let n = 0; n < 1200; n++) {
      if (Math.hypot(to.x - at.x, to.y - at.y) < 8) return true;
      const g = around(at, via(at, to), OBSTACLES), d = Math.hypot(g.x - at.x, g.y - at.y) || 1;
      const x = at.x + ((g.x - at.x) / d) * 4.5, y = at.y + ((g.y - at.y) / d) * 4.5;
      if (!hit(x, at.y)) at.x = x;
      if (!hit(at.x, y)) at.y = y;
    }
    return false;
  };
  const beside = (p: Spot) => (p === BADGER ? [-92] : [-92, 92]).map((d) => ({ x: p.x + d, y: p.y + 14 }));
  const all: Spot[] = [R.RED_START, ...BERRIES, ...BELLS, ...MUSHROOMS.map((p) => ({ x: p.x, y: p.y + 30 })), ...[MAMA, STRANGER, BADGER, GRANDMA, ASH, POSTMAN].flatMap(beside), { x: FROG.x - 64, y: FROG.y + 14 }, { x: FROG.x + 30, y: FROG.y + 14 }, { x: GRANDMA_HOUSE.x, y: GRANDMA_HOUSE.y + 32 }];
  it('leads from everywhere to everything', () => {
    const lost = all.flatMap((a) => all.filter((b) => b !== a && !arrives(a, b)).map((b) => [a, b]));
    expect(lost.map(([a, b]) => `${a.x},${a.y} ${b.x},${b.y}`)).toEqual([]);
  });
  it('goes straight on when nothing is in between', () => {
    expect(around({ x: 500, y: 700 }, { x: 800, y: 700 }, OBSTACLES)).toEqual({ x: 800, y: 700 });
  });
});
