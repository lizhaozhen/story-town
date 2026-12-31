/** Where everything stands in the garden of the Cloud School. All positions are in world pixels. */
import type { Spot } from '../game/WalkScene';
import { CUPS, STAR_TOTAL } from './story';
import type { SignName } from './signs';

export const GATE: Spot = { x: 850, y: 900 };
/** Half the width of the way through the gate. */
export const GATE_WAY = 60;
export const SCHOOL: Spot = { x: 850, y: 400 };
export const MOSS: Spot = { x: 850, y: 590 };
/** Button cooks to the left of the school, Auntie Gust waits with the broom on the right. */
export const BUTTON: Spot = { x: 620, y: 470 };
export const GUST: Spot = { x: 1070, y: 480 };
/** Drizzle waits here once he is no longer hiding, and keeps what he brought. */
export const DRIZZLE: Spot = { x: 1130, y: 630 };
export const GIFT: Spot = { x: 1195, y: 655 };
export const LANTERNS: Record<SignName, Spot> = { circle: { x: 400, y: 600 }, wave: { x: 1340, y: 670 }, star: { x: 1270, y: 340 } };

/** The hedge left and right of the gate. */
export const HEDGE: Spot[] = [];
for (let x = 105; x <= 700; x += 74) HEDGE.push({ x, y: 902 + (x % 5) }, { x: 1700 - x, y: 904 + (x % 3) });

export const STARS: (Spot & { id: string })[] = ([
  [260, 1120], [1450, 1110], [270, 790], [620, 760], [1060, 780], [1500, 830], [210, 420], [540, 300], [1110, 220], [1500, 260],
  [175, 985], [520, 985], [1185, 1165], [1545, 985], [690, 680], [1010, 690], [1400, 800], [175, 260], [1230, 520], [690, 1060],
] as const).map(([x, y], i) => ({ id: `star-${i}`, x, y }));
if (STARS.length !== STAR_TOTAL) throw new Error('star candies');

/** A teacup runs from the first place to the second when Maple comes near for the first time. */
export const CUP_SPOTS: { id: string; from: Spot; to: Spot }[] = [
  { id: CUPS[0], from: { x: 240, y: 550 }, to: { x: 440, y: 840 } },
  { id: CUPS[1], from: { x: 1170, y: 420 }, to: { x: 1420, y: 500 } },
  { id: CUPS[2], from: { x: 710, y: 770 }, to: { x: 1180, y: 730 } },
];

export const CLOUDLETS: Spot[] = [{ x: 330, y: 1040 }, { x: 1300, y: 1090 }, { x: 490, y: 430 }, { x: 1530, y: 520 }, { x: 330, y: 270 }];
export const FLOWERS: Spot[] = ([
  [560, 1080], [610, 1130], [1090, 1040], [1140, 1090], [1190, 1010], [440, 1150], [200, 640], [240, 690], [470, 720], [520, 680], [1420, 570], [1470, 600],
  [1210, 800], [1260, 840], [380, 380], [430, 350], [1420, 430], [1400, 200], [700, 830], [980, 830], [180, 850], [1540, 700], [560, 540], [1100, 330],
] as const).map(([x, y]) => ({ x, y }));

/** Clues that stay in the garden: wet little steps by the pot, and a line of light seen from the broom. */
export const FOOTPRINTS: Spot = { x: 735, y: 500 };
export const TRAIL: Spot[] = Array.from({ length: 9 }, (_, i) => ({ x: 1390 + i * 17, y: 690 + Math.round(Math.sin(i * 0.8) * 22) + i * 9 }));

/** The way to a place on the other side of the hedge leads through the gate. */
export function via(from: Spot, to: Spot): Spot {
  const hedge = GATE.y - 14;
  const beyond = { x: GATE.x, y: to.y > hedge ? GATE.y + 60 : GATE.y - 70 };
  // Between the pillars: straight on, until the hedge is behind.
  if (Math.abs(from.y - hedge) < 46 && Math.abs(from.x - GATE.x) < GATE_WAY) return beyond;
  if (from.y > hedge === to.y > hedge) return to;
  return Math.abs(from.x - GATE.x) > 30 ? { x: GATE.x, y: from.y > hedge ? GATE.y + 60 : GATE.y - 70 } : beyond;
}
