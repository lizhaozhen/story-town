/** Where everything stands on the map. All positions are in world pixels. */
import { CANDY_TOTAL, SPARE_ITEMS, QUESTS, WORLD, type Material } from '../core/story';

import type { Spot } from './WalkScene';
export type { Spot };
export interface Item extends Spot { id: string }

/** Bottom centre of each house, in story order. */
export const HOUSES: Spot[] = [{ x: 480, y: 480 }, { x: 1200, y: 430 }, { x: 1920, y: 500 }];
/** Where the wolf camps, and later has a home. */
export const DEN: Spot = { x: 1560, y: 440 };
/** Where each pig stands. */
export const PIGS: Spot[] = HOUSES.map((h) => ({ x: h.x + 40, y: h.y + 90 }));
export const ZONES: Record<Material, Spot & { rx: number; ry: number }> = {
  straw: { x: 440, y: 1080, rx: 300, ry: 210 },
  wood: { x: 1200, y: 1130, rx: 300, ry: 210 },
  brick: { x: 1980, y: 1080, rx: 300, ry: 210 },
};
export const WOLF_SPOT: Spot = { x: DEN.x + 40, y: DEN.y + 90 };
export const POND = { x: 1590, y: 780, rx: 150, ry: 85 };

export const ITEMS = {} as Record<Material, Item[]>;
for (const { material, need } of QUESTS) {
  const z = ZONES[material];
  const count = need + SPARE_ITEMS;
  ITEMS[material] = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + 0.4;
    const r = i % 2 ? 0.45 : 0.82;
    return { id: `${material}-${i}`, x: Math.round(z.x + Math.cos(angle) * z.rx * r), y: Math.round(z.y + Math.sin(angle) * z.ry * r) };
  });
}

const CANDY_SPOTS: [number, number][] = [
  [620, 760], [900, 640], [860, 860], [1010, 760], [1230, 720], [1380, 620], [1390, 900], [1760, 700], [1800, 900], [2060, 700],
  [2260, 640], [2290, 880], [180, 640], [150, 850], [800, 1180], [840, 1380], [1600, 1010], [1620, 1300], [820, 330], [2270, 400],
];
export const CANDIES: Item[] = CANDY_SPOTS.slice(0, CANDY_TOTAL).map(([x, y], i) => ({ id: `candy-${i}`, x, y }));

/** The ducklings that got lost, and the pieces of the torn drawing. */
export const DUCKS: Item[] = [[230, 420], [1010, 1390], [2230, 1330]].map(([x, y], i) => ({ id: `duck-${i}`, x, y }));
export const CLUES: Item[] = [[830, 530], [1420, 540], [1690, 540]].map(([x, y], i) => ({ id: `clue-${i}`, x, y }));
/** Piles of leaves without a log in them: somebody small is hiding there. */
export const HIDERS: Item[] = [[1320, 1130], [1340, 1280], [960, 1200], [1320, 970]].map(([x, y], i) => ({ id: `leaves-${i}`, x, y }));
/** Boards beside the road that show what can be found down there. */
export const SIGNS: Record<Material, Spot> = { straw: { x: 535, y: 735 }, wood: { x: 1105, y: 735 }, brick: { x: 1885, y: 750 } };

/** Small seeded generator: the scenery is random-looking but the same on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

const dist = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);

/** Trees are 200 high: something this close behind one cannot be seen. */
export const hides = (tree: Spot, c: Spot) => Math.abs(c.x - tree.x) < 85 && c.y < tree.y && c.y > tree.y - 205;

export interface Decor extends Spot { kind: 'tree' | 'bush' | 'flower' }
export const DECOR: Decor[] = (() => {
  const rnd = seeded(20261229);
  const out: Decor[] = [];
  const important: Spot[] = [...CANDIES, ...Object.values(ITEMS).flat(), ...DUCKS, ...CLUES, ...HIDERS, ...Object.values(SIGNS)];
  const edge = (x: number, y: number) => x < 130 || x > WORLD.width - 130 || y < 190 || y > WORLD.height - 60;
  for (let i = 0; i < 2600 && out.length < 190; i++) {
    const p = { x: Math.round(40 + rnd() * (WORLD.width - 80)), y: Math.round(90 + rnd() * (WORLD.height - 110)) };
    const roll = rnd();
    const kind = edge(p.x, p.y) || roll < 0.12 ? 'tree' : roll < 0.3 ? 'bush' : 'flower';
    if ([...HOUSES, DEN].some((h) => Math.abs(p.x - h.x) < 290 && p.y > h.y - 340 && p.y < h.y + 230)) continue;
    if (Math.abs(p.x - POND.x) < POND.rx + 80 && Math.abs(p.y - POND.y) < POND.ry + 90) continue;
    if (p.y > 540 && p.y < (kind === 'flower' ? 700 : 720)) continue;
    // The branches of the road, down to the gathering places.
    if (p.y > 540 && p.y < 910 && Object.values(ZONES).some((z) => Math.abs(p.x - z.x + 14) < (kind === 'flower' ? 62 : 95))) continue;
    if (important.some((c) => dist(c, p) < (kind === 'flower' ? 45 : 105))) continue;
    if (kind === 'tree' && important.some((c) => hides(p, c))) continue;
    if (out.some((d) => dist(d, p) < (kind === 'flower' || d.kind === 'flower' ? 55 : 125))) continue;
    out.push({ ...p, kind });
  }
  return out;
})();
