import { afterEach, describe, expect, it } from 'vitest';
import { setLang } from '../src/core/i18n';
import { CATCH, FLY_STARS, MARGIN, cloudHeight, starHeight } from '../src/magic/flight';
import { BUTTON, CLOUDLETS, CUP_SPOTS, DRIZZLE, FLOWERS, FOOTPRINTS, GATE, GATE_WAY, GUST, LANTERNS, MOSS, SCHOOL, STARS, TRAIL, via } from '../src/magic/layout';
import { HELP, HIDEOUTS, LOOK, SHADOWS, Search, hiding, type Shadow } from '../src/magic/night';
import { Brew, INGREDIENTS, RECIPES, Stir } from '../src/magic/potion';
import { REACH, SIGN_BOX, SIGN_NAMES, Trace, signLine } from '../src/magic/signs';
import * as M from '../src/magic/story';

const lesson = () => M.startLesson(M.openGate(M.newMagic()));
const lit = () => SIGN_NAMES.reduce(M.lightLantern, lesson());

describe('the Cloud School', () => {
  afterEach(() => setLang('zh'));

  it('goes from the gate to the end of the first lesson', () => {
    let s = M.newMagic();
    expect(M.wantedMagic(s)).toEqual(['gate']);
    s = M.openGate(s);
    expect(s).toMatchObject({ chapter: 1, stickers: ['leaf'] });
    expect(M.wantedMagic(s)).toEqual(['moss']);
    expect(M.lightLantern(s, 'star')).toBe(s);
    s = M.lightLantern(M.startLesson(s), 'star');
    expect(M.wantedMagic(s)).toEqual(['circle', 'wave']);
    expect(M.magicObjective(s)).toEqual({ text: '用魔法点亮灯笼', have: 1, need: 3 });
    expect(M.finishLesson(s)).toBe(s);
    s = M.lightLantern(M.lightLantern(s, 'wave'), 'circle');
    expect(M.wantedMagic(s)).toEqual(['moss']);
    expect(M.shines(s, 'wave')).toBe(true);
    s = M.finishLesson(s);
    expect(s).toMatchObject({ chapter: 2, stickers: ['leaf', 'lantern'] });
    expect(SIGN_NAMES.filter((n) => M.shines(s, n))).toEqual(['circle', 'star']);
    expect(M.wantedMagic(s)).toEqual(['button']);
  });

  it('goes on with two potions, the broom, the night and the signal', () => {
    let s = M.finishLesson(lit());
    expect(M.finishFlight(s)).toBe(s);
    s = M.brewPotion(s);
    expect(s).toMatchObject({ chapter: 2, brewed: 1, stickers: ['leaf', 'lantern'] });
    expect(M.sanitizeMagic(JSON.parse(JSON.stringify(s)))).toEqual(s);
    s = M.brewPotion(s);
    expect(s).toMatchObject({ chapter: 3, brewed: 2, stickers: ['leaf', 'lantern', 'bubble'] });
    expect(M.brewPotion(s)).toBe(s);
    expect(M.wantedMagic(s)).toEqual(['gust']);
    s = M.finishFlight(s);
    expect(s).toMatchObject({ chapter: 4, stickers: ['leaf', 'lantern', 'bubble', 'broom'] });
    expect(M.sanitizeMagic(s)).toEqual(s);
    expect(M.finishFlight(s)).toBe(s);
    expect(M.wantedMagic(s)).toEqual(['moss']);
    expect(M.shines(s, 'wave')).toBe(false);
    s = M.finishNight(s);
    expect(s).toMatchObject({ chapter: 5, helped: 0 });
    expect(s.stickers).toContain('moon');
    expect(M.shines(s, 'wave')).toBe(true);
    for (const who of M.HELPERS) {
      expect(M.wantedMagic(s)).toEqual([who]);
      expect(M.sendSignal(s, 'song')).toBe(s);
      for (const other of M.HELPERS.filter((x) => x !== who)) expect(M.help(s, other)).toBe(s);
      s = M.help(s, who);
      expect(M.sanitizeMagic(JSON.parse(JSON.stringify(s)))).toEqual(s);
    }
    expect(M.wantedMagic(s)).toEqual(['drizzle']);
    s = M.sendSignal(s, 'rainbow');
    expect(s).toMatchObject({ chapter: 6, signal: 'rainbow' });
    expect(s.stickers).toContain('dragon');
    expect(M.sanitizeMagic(s)).toEqual(s);
    expect(M.wantedMagic(s)).toEqual([]);
    expect(M.sendSignal(s, 'song')).toMatchObject({ chapter: 6, signal: 'song', stickers: s.stickers });
    expect(M.replayMagic(s)).toMatchObject({ round: 1, chapter: 0, brewed: 0, helped: 0, signal: null, cups: [], stickers: s.stickers });
  });

  it('brings three teacups home, at any time', () => {
    let s = M.findCup(M.openGate(M.newMagic()), 'cup-1');
    expect(M.findCup(s, 'cup-1')).toBe(s);
    expect(M.findCup(s, 'home')).toBe(s);
    expect(M.bringCups(s)).toBe(s);
    const other = M.findCup(M.openGate(M.newMagic()), 'cup-2');
    expect([...M.mergeMagic(s, other).cups].sort()).toEqual(['cup-1', 'cup-2']);
    expect(M.mergeMagic(s, M.replayMagic(other)).cups).toEqual([]);
    expect(M.sameMagic(s, other)).toBe(false);
    s = M.bringCups(M.findCup(M.findCup(s, 'cup-0'), 'cup-2'));
    expect(M.cupsHome(s)).toBe(true);
    expect(s.stickers).toEqual(['leaf', 'teacup']);
    expect(M.bringCups(s)).toBe(s);
    expect(M.sanitizeMagic({ ...s, cups: ['home', 'cup-0', 'plate'] }).cups).toEqual(['cup-0']);
  });

  it('gives the candy sticker for 12 star candies, also when two devices found them', () => {
    const some = (from: number, to: number) => { let s = M.newMagic(); for (let i = from; i < to; i++) s = M.collectStar(s, `star-${i}`); return s; };
    expect(some(0, 11).stickers).toEqual([]);
    expect(some(0, 12).stickers).toEqual(['candy']);
    expect(M.mergeMagic(some(0, 7), some(7, 14)).stickers).toEqual(['candy']);
    expect(some(0, 25).candies).toHaveLength(M.STAR_TOTAL);
  });

  it('lets players of version 2 go on with the night', () => {
    const { helped: _h, signal: _s, cups: _c, ...old } = { ...M.finishFlight(M.brewPotion(M.brewPotion(M.finishLesson(lit())))), version: 2 };
    expect(M.sanitizeMagic(old)).toMatchObject({ version: 3, chapter: 4, brewed: 2, helped: 0, signal: null, cups: [], stickers: ['leaf', 'lantern', 'bubble', 'broom'] });
    const five = M.finishNight(M.sanitizeMagic(old));
    expect(M.mergeMagic(five, M.help(five, 'star')).helped).toBe(1);
  });

  it('lets players of version 1 go on with the potion, and merges potions', () => {
    const { brewed: _, ...old } = { ...M.finishLesson(lit()), candies: ['star-2'], version: 1 };
    const s = M.sanitizeMagic(old);
    expect(s).toMatchObject({ version: 3, chapter: 2, brewed: 0, candies: ['star-2'], stickers: ['leaf', 'lantern'] });
    expect(M.mergeMagic(s, M.brewPotion(s)).brewed).toBe(1);
    expect(M.mergeMagic(M.brewPotion(s), s).brewed).toBe(1);
    expect(M.sameMagic(s, M.brewPotion(s))).toBe(false);
  });


  it('ignores repeated steps', () => {
    const s = M.finishLesson(lit());
    for (const again of [M.openGate, M.startLesson, M.finishLesson]) expect(again(s)).toBe(s);
    const one = M.collectStar(s, 'star-1');
    expect(M.collectStar(one, 'star-1')).toBe(one);
    expect(M.collectStar(one, 'star-20')).toBe(one);
  });

  it('starts again with stickers and candies, and the later start wins', () => {
    const done = M.collectStar(M.finishLesson(lit()), 'star-1');
    const again = M.replayMagic(done);
    expect(again).toMatchObject({ round: 1, chapter: 0, met: false, lit: [], candies: ['star-1'], stickers: ['leaf', 'lantern'] });
    expect(M.mergeMagic(done, again)).toMatchObject({ round: 1, chapter: 0, lit: [] });
  });

  it('joins lanterns from two devices', () => {
    const m = M.mergeMagic(M.lightLantern(lesson(), 'star'), M.lightLantern(lesson(), 'wave'));
    expect([...m.lit].sort()).toEqual(['star', 'wave']);
    expect(M.mergeMagic(M.openGate(M.newMagic()), lesson()).met).toBe(true);
  });

  it('repairs broken saves', () => {
    expect(M.sanitizeMagic({ version: 1, chapter: 9, lit: ['star', 'boat', 3], candies: ['star-1', 'star-1', 'star-99', 'candy-1'], stickers: ['leaf', 'x'], x: -5, y: 1e9, round: 2.5 }))
      .toEqual({ version: 3, round: 2, chapter: 6, met: true, lit: ['circle', 'wave', 'star'], brewed: 2, helped: 3, signal: 'song', cups: [], candies: ['star-1'], stickers: ['leaf'], x: 60, y: 1240 });
    expect(M.sanitizeMagic({ ...M.newMagic(), lit: ['star'], met: true })).toEqual(M.newMagic());
  });
});

describe('drawing signs', () => {
  it('stays inside the picture, with even steps', () => {
    for (const n of SIGN_NAMES) {
      const { points, dots, closed } = signLine(n);
      for (const p of points) expect(Math.min(p.x, p.y, SIGN_BOX - p.x, SIGN_BOX - p.y), n).toBeGreaterThan(15);
      points.slice(1).forEach((p, i) => expect(Math.hypot(p.x - points[i].x, p.y - points[i].y), n).toBeLessThan(16));
      expect(dots[0]).toBe(0);
      if (!closed) expect(dots.at(-1)).toBe(points.length - 1);
    }
  });

  for (const name of SIGN_NAMES) {
    it(`${name}: can be drawn shakily, forwards and backwards`, () => {
      for (const back of [false, true]) {
        const tr = new Trace(name);
        const way = [...tr.points, ...(tr.closed ? [tr.points[0]] : [])];
        if (back) way.reverse();
        tr.down(way[0]);
        way.forEach((p, i) => tr.move({ x: p.x + Math.sin(i) * REACH * 0.5, y: p.y + Math.cos(i * 2) * REACH * 0.4 }));
        expect(tr.done, `${back}`).toBe(true);
      }
    });

    it(`${name}: can be made by choosing dots, by touch or with the button`, () => {
      const touch = new Trace(name), keys = new Trace(name);
      for (let i = 0; !touch.done; i++) { expect(i).toBeLessThan(20); touch.down(touch.points[touch.dots[touch.nextDot()!]]); touch.up(); }
      for (let i = 0; !keys.done; i++) { expect(i).toBeLessThan(20); expect(keys.tapDot(keys.nextDot()!)).toBe(true); }
    });
  }

  it('keeps what was drawn when the finger is lifted, and does not jump ahead', () => {
    const tr = new Trace('wave');
    tr.down(tr.points[0]);
    tr.move(tr.points[8]);
    const before = tr.drawn.size;
    tr.up();
    tr.down(tr.points.at(-3)!);
    tr.move({ x: 5, y: 5 });
    expect(tr.drawn.size).toBeGreaterThanOrEqual(before);
    expect(tr.done).toBe(false);
  });

  it('a touch far away from the line draws nothing', () => {
    const tr = new Trace('circle');
    tr.down({ x: 150, y: 150 });
    expect(tr.drawn.size).toBe(0);
  });
});

describe('the bubble potion', () => {
  it('needs the right things in the right order and number', () => {
    for (const recipe of RECIPES) {
      const b = new Brew(recipe);
      recipe.forEach(({ what, count }, i) => {
        expect(count).toBeGreaterThan(0);
        expect(count).toBeLessThan(5);
        for (const other of INGREDIENTS.filter((x) => x !== what)) {
          expect(b.add(other)).toBe(recipe.slice(0, i).some((s) => s.what === other) ? 'enough' : 'next');
        }
        for (let n = 0; n < count; n++) { expect(b.inPot(i)).toBe(n); expect(b.add(what)).toBe('in'); }
        expect(b.inPot(i)).toBe(count);
      });
      expect(b.step).toBeNull();
      expect(b.add('honey')).toBe('enough');
    }
  });

  it('is ready after three turns, either way round, with pauses or with the button', () => {
    for (const way of [1, -1]) {
      const s = new Stir();
      const round = (from: number, to: number) => { for (let a = from; a <= to; a += 0.05) s.move(Math.cos(way * a * Math.PI * 2) * 60, Math.sin(way * a * Math.PI * 2) * 60); };
      round(0, 1.5);
      s.up();
      expect(s.share).toBeCloseTo(0.5, 1);
      round(0.2, 1.8);
      expect(s.done).toBe(true);
    }
    const jump = new Stir();
    jump.move(60, 0); jump.up(); jump.move(-60, 0); jump.move(2, 2); jump.move(0, 60);
    expect(jump.share).toBe(0);
    const keys = new Stir();
    for (let i = 0; i < 6; i++) { expect(keys.done).toBe(false); keys.half(); }
    expect(keys.done).toBe(true);
  });
});

describe('the flying lesson', () => {
  it('keeps stars in reach, and brings them to a child who does not move', () => {
    for (const height of [620, 760, 1400]) for (let i = 0; i < FLY_STARS * 2; i++) {
      const y = starHeight(i, 200, 0, height);
      expect(y).toBeGreaterThanOrEqual(MARGIN);
      expect(y).toBeLessThanOrEqual(height - MARGIN);
      expect(starHeight(i, 200, 3, height)).toBeCloseTo(200);
      const cloud = cloudHeight(y, height);
      expect(cloud).toBeGreaterThanOrEqual(MARGIN);
      expect(cloud).toBeLessThanOrEqual(height - MARGIN);
      expect(Math.abs(cloud - y)).toBeGreaterThan(CATCH * 1.8);
    }
  });
});

describe('the garden at night', () => {
  it('shows the dragon last, and only after the light has rested on a shadow', () => {
    const s = new Search();
    expect(s.look('drizzle', LOOK * 2)).toBeNull();
    const found: Shadow[] = [];
    for (const want of ['nibbler', 'can', 'laundry', 'drizzle'] as Shadow[]) {
      expect(hiding(s.found)).toContain(want);
      expect(s.look(want, 16)).toBeNull();
      expect(s.look(null, 16)).toBeNull();
      expect(s.look(want, 16)).toBeNull();
      expect(s.look(want, LOOK / 2)).toBeNull();
      expect(s.look(want, LOOK / 2)).toBe(want);
      found.push(want);
      expect(s.look(want, LOOK * 3)).toBeNull();
    }
    expect(s.found).toEqual(found);
    expect(hiding(s.found)).toEqual([]);
  });

  it('helps after a while, and hides nothing at the edge or on top of each other', () => {
    const s = new Search();
    s.look(null, HELP - 1);
    expect(s.needsHelp).toBe(false);
    s.look(null, 1);
    expect(s.needsHelp).toBe(true);
    // The smallest picture is 640 x 760.
    const at = SHADOWS.map((k) => ({ x: HIDEOUTS[k].x * 640, y: HIDEOUTS[k].y * 760 }));
    at.forEach((a, i) => { expect(a.x).toBeGreaterThan(100); expect(a.x).toBeLessThan(540); at.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(200)); });
  });
});

describe('the garden', () => {
  it('has room around everything', () => {
    const things = [...STARS, ...Object.values(LANTERNS), MOSS, BUTTON, GUST, DRIZZLE, ...CLOUDLETS, ...CUP_SPOTS.flatMap((c) => [c.from, c.to])];
    for (const p of [...things, ...FLOWERS, ...TRAIL, FOOTPRINTS]) { expect(p.x).toBeGreaterThan(110); expect(p.x).toBeLessThan(1590); expect(p.y).toBeGreaterThan(150); expect(p.y).toBeLessThan(1200); }
    things.forEach((a, i) => things.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y), JSON.stringify([a, b])).toBeGreaterThan(70)));
    for (const p of [...STARS, ...CLOUDLETS, ...FLOWERS, BUTTON, GUST, DRIZZLE, ...CUP_SPOTS.flatMap((c) => [c.from, c.to])]) {
      expect(Math.abs(p.y - GATE.y), JSON.stringify(p)).toBeGreaterThan(45);
      expect(Math.abs(p.x - SCHOOL.x) > 230 || p.y > SCHOOL.y + 40, JSON.stringify(p)).toBe(true);
    }
  });

  it('leads through the gate, not through the hedge', () => {
    for (const [from, to] of [[{ x: 250, y: 1120 }, MOSS], [LANTERNS.star, { x: 1450, y: 1110 }]]) {
      const at = { ...from };
      let steps = 0;
      while (Math.hypot(at.x - to.x, at.y - to.y) > 6) {
        expect(++steps).toBeLessThan(2000);
        const goal = via(at, to);
        const d = Math.hypot(goal.x - at.x, goal.y - at.y) || 1;
        at.x += ((goal.x - at.x) / d) * 5; at.y += ((goal.y - at.y) / d) * 5;
        // The hedge, and the player's own width of 40.
        if (Math.abs(at.y - (GATE.y - 14)) < 30) expect(Math.abs(at.x - GATE.x)).toBeLessThan(GATE_WAY - 20);
      }
    }
  });
});
