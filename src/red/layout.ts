/** Where everything stands in the forest of Little Red Riding Hood. All positions are in world pixels. */
import type { Spot } from '../game/WalkScene';
import { BERRY_TOTAL, FLOWER_TOTAL, POSTS, RED_WORLD, RED_START } from './story';

export const COTTAGE: Spot = { x: 300, y: 480 };
export const MAMA: Spot = { x: 460, y: 540 };
/** The crossroads, where the wolf waits in the first part of the story. */
export const STRANGER: Spot = { x: 880, y: 590 };
export const BADGER: Spot = { x: 1260, y: 500 };
export const WOODPILE: Spot[] = [{ x: 1400, y: 480 }, { x: 1455, y: 505 }, { x: 1428, y: 455 }];
export const FROG: Spot = { x: 1470, y: 600 };
/** The stream runs from top to bottom; it can be crossed at one place only. */
export const STREAM = { x: 1610, half: 62 };
export const FORD = { y: 690, half: 46 };
export const GRANDMA_HOUSE: Spot = { x: 2000, y: 470 };
export const GRANDMA: Spot = { x: 2130, y: 600 };
/** The wolf stays here once he is a friend. */
export const ASH: Spot = { x: 1850, y: 590 };
export const PICNIC: Spot = { x: 2000, y: 830 };
export const POSTMAN: Spot = { x: 640, y: 860 };
export const MUSHROOMS: (Spot & { id: string })[] = ([[250, 990], [1060, 330], [1800, 1060]] as const).map(([x, y], i) => ({ id: POSTS[i], x, y }));

/** The road from home to Grandma. */
export const PATH: Spot[] = [{ x: 300, y: 500 }, { x: 420, y: 650 }, { x: 860, y: 680 }, { x: 1250, y: 620 }, { x: 1610, y: 690 }, { x: 1830, y: 690 }, { x: 2000, y: 490 }];

export const BELLS: (Spot & { id: string })[] = ([[930, 860], [1080, 800], [1230, 870], [1000, 980], [1150, 1010], [1330, 980], [860, 1040]] as const).map(([x, y], i) => ({ id: `bell-${i}`, x, y }));
if (BELLS.length !== FLOWER_TOTAL) throw new Error('bellflowers');

export const BERRIES: (Spot & { id: string })[] = ([
  [130, 620], [560, 480], [170, 820], [430, 830], [660, 620], [480, 1080], [760, 1110], [700, 330], [900, 380], [1200, 300],
  [1430, 330], [1450, 800], [1040, 700], [1260, 1120], [1480, 1090], [1750, 330], [1760, 800], [2160, 800], [2130, 1060], [1960, 1090],
] as const).map(([x, y], i) => ({ id: `berry-${i}`, x, y }));
if (BERRIES.length !== BERRY_TOTAL) throw new Error('strawberries');

/** Small seeded generator: the forest looks random, but is the same on every visit. */
function seeded(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; }; }
const dist = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
/** Distance from a place to the road. */
export function offPath(p: Spot): number {
  return Math.min(...PATH.slice(1).map((b, i) => {
    const a = PATH[i], dx = b.x - a.x, dy = b.y - a.y;
    const u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
    return dist(p, { x: a.x + u * dx, y: a.y + u * dy });
  }));
}
/** Trees are 200 high: something this close behind one cannot be seen. */
export const hides = (tree: Spot, c: Spot) => Math.abs(c.x - tree.x) < 85 && c.y < tree.y && c.y > tree.y - 205;

/** Everything that somebody has to reach or see. */
export const PLACES: Spot[] = [MAMA, STRANGER, BADGER, ...WOODPILE, FROG, GRANDMA, ASH, POSTMAN, ...MUSHROOMS, ...BELLS, ...BERRIES, { x: STREAM.x - 110, y: FORD.y }, { x: STREAM.x + 110, y: FORD.y }];

/** Where Little Red stands next to a friend, and the whole road: no tree may hide them. */
export const STANDS: Spot[] = [RED_START, ...[MAMA, STRANGER, BADGER, FROG, GRANDMA, ASH, POSTMAN].flatMap(({ x, y }) => [-92, -64, 64, 92].map((d) => ({ x: x + d, y: y + 14 }))),
  ...PATH.slice(1).flatMap((b, i) => Array.from({ length: 9 }, (_, k) => ({ x: PATH[i].x + ((b.x - PATH[i].x) * k) / 8, y: PATH[i].y + ((b.y - PATH[i].y) * k) / 8 })))];

export interface Decor extends Spot { kind: 'tree' | 'bush' | 'flower' }
export const DECOR: Decor[] = (() => {
  const rnd = seeded(20270101);
  const out: Decor[] = [];
  const { width: w, height: h } = RED_WORLD;
  for (let i = 0; i < 2600 && out.length < 170; i++) {
    const p = { x: Math.round(40 + rnd() * (w - 80)), y: Math.round(100 + rnd() * (h - 120)) };
    const roll = rnd();
    const rim = p.x < 110 || p.x > w - 110 || p.y < 230 || p.y > h - 70;
    const kind = rim || roll < 0.16 ? 'tree' : roll < 0.36 ? 'bush' : 'flower', flower = kind === 'flower';
    if ([COTTAGE, GRANDMA_HOUSE].some((o) => Math.abs(p.x - o.x) < 260 && p.y > o.y - 360 && p.y < o.y + 190)) continue;
    if (Math.abs(p.x - STREAM.x) < STREAM.half + (flower ? 40 : 95)) continue;
    if (Math.abs(p.x - PICNIC.x) < 200 && Math.abs(p.y - PICNIC.y) < 130) continue;
    if (offPath(p) < (flower ? 62 : 100)) continue;
    if (PLACES.some((c) => dist(c, p) < (flower ? 48 : 105))) continue;
    if (kind !== 'flower' && [...PLACES, ...STANDS].some((c) => hides(p, c))) continue;
    if (out.some((d) => dist(d, p) < (flower || d.kind === 'flower' ? 55 : 120))) continue;
    out.push({ ...p, kind });
  }
  return out;
})();

/** The way to a place on the other side of the stream leads over the stones. */
export function via(from: Spot, to: Spot): Spot {
  const side = to.x > STREAM.x ? 1 : -1, beyond = { x: STREAM.x + side * (STREAM.half + 50), y: FORD.y };
  const on = Math.abs(from.x - STREAM.x) < STREAM.half + 30 && Math.abs(from.y - FORD.y) < FORD.half;
  if (on) return beyond;
  if (from.x > STREAM.x === to.x > STREAM.x) return to;
  return Math.abs(from.y - FORD.y) > 16 ? { x: STREAM.x - side * (STREAM.half + 50), y: FORD.y } : beyond;
}

/** A wall, by its middle. */
export interface Wall extends Spot { w: number; h: number }
const walls = (at: Spot[], up: number, w: number, h: number): Wall[] => at.map(({ x, y }) => ({ x, y: y - up, w, h }));
/** Everything that cannot be walked through, besides the stream. Grandma comes first: she is only there at the end. */
export const OBSTACLES: Wall[] = [
  ...walls([GRANDMA, MAMA, BADGER, POSTMAN], 12, 60, 20), ...walls(MUSHROOMS, 16, 80, 26), ...walls([COTTAGE, GRANDMA_HOUSE], 50, 240, 80),
  { x: 1428, y: 480, w: 130, h: 50 }, ...walls(DECOR.filter((d) => d.kind === 'tree'), 12, 34, 20),
];
/** Half of the player's feet, and where they are above the position. */
export const FEET = { x: 21, y: 11, up: 14.5 };

/** Does the straight way from a to b cross the box? Returns how far along, or null. */
function crosses(a: Spot, b: Spot, o: Wall, mx: number, my: number): number | null {
  let from = 0, to = 1;
  for (const [p, d, mid, half] of [[a.x, b.x - a.x, o.x, o.w / 2 + mx], [a.y, b.y - a.y, o.y + FEET.up, o.h / 2 + my]]) {
    if (!d) { if (Math.abs(p - mid) >= half) return null; continue; }
    const t1 = (mid - half - p) / d, t2 = (mid + half - p) / d;
    from = Math.max(from, Math.min(t1, t2));
    to = Math.min(to, Math.max(t1, t2));
  }
  return from < to ? from : null;
}
/** The next point on the way: straight on, or the better corner of the first wall in between. */
export function around(from: Spot, to: Spot, all: readonly Wall[], deep = 0): Spot {
  let first: Wall | null = null, near = 2;
  for (const o of all) {
    const at = crosses(from, to, o, FEET.x, FEET.y);
    if (at !== null && at < near) { near = at; first = o; }
  }
  const o = first;
  if (!o) return to;
  const x = o.w / 2 + FEET.x + 10, y = o.h / 2 + FEET.y + 10;
  // A target inside the wall, such as a tap on a house: go as far as possible.
  if (Math.abs(to.x - o.x) < x && Math.abs(to.y - o.y - FEET.up) < y - 9) return to;
  const corners = [[-x, -y], [x, -y], [-x, y], [x, y]].map(([dx, dy]) => ({ x: o.x + dx, y: o.y + FEET.up + dy })).filter((c) => dist(c, from) > 7 && crosses(from, c, o, FEET.x, FEET.y) === null
    && !all.some((w) => Math.abs(c.x - w.x) < w.w / 2 + FEET.x && Math.abs(c.y - w.y - FEET.up) < w.h / 2 + FEET.y));
  const way = (c: Spot) => dist(from, c) + dist(c, to) + (crosses(c, to, o, FEET.x, FEET.y) === null ? 0 : o.w + o.h);
  const corner = corners.reduce<Spot | null>((best, c) => (!best || way(c) < way(best) ? c : best), null) ?? to;
  // Something else may stand before that corner.
  return deep < 3 && corner !== to ? around(from, corner, all, deep + 1) : corner;
}
