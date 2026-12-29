/**
 * All pictures in the game by name, drawn as original SVG in the pictures/ folder. To use your own
 * drawing, replace one entry with `art(width, height, inner width, inner height, svg)`.
 */
import type { Material } from '../core/story';
import * as C from './pictures/characters';
import * as H from './pictures/houses';
import * as N from './pictures/nature';
import * as P from './pictures/props';

export { HOUSE, houseParts, type HousePart, type Look } from './pictures/houses';

/** w and h: size on the map. svg: made when it is first needed. `scale`: pixels per map pixel. */
export interface Art { w: number; h: number; svg: () => string; scale: number }

/** Pictures are drawn at twice their size so they stay sharp on tablets. */
export const ART_SCALE = 2;
export const GRASS_SIZE = 512;
export const GROUND_SCALE = 1.25;

const art = (w: number, h: number, boxW: number, boxH: number, body: () => string, scale = ART_SCALE): Art => ({
  w, h, scale,
  svg: () => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${boxW} ${boxH}">${body()}</svg>`,
});

export const ART: Record<string, Art> = {
  'house-straw': art(360, 340, 360, 340, () => H.house('straw')), 'house-wood': art(360, 340, 360, 340, () => H.house('wood')), 'house-brick': art(360, 340, 360, 340, () => H.house('brick')),
  'house-home': art(360, 340, 360, 340, () => H.house('home')),
  tent: art(300, 225, 360, 270, P.tent), leaves: art(92, 69, 120, 90, P.leaves), leaf: art(20, 20, 40, 40, P.leaf), paper: art(54, 43, 80, 64, P.paper), letter: art(120, 90, 160, 120, P.letter),
  bird: art(66, 55, 120, 100, () => P.bird(true)), 'bird-down': art(66, 55, 120, 100, () => P.bird(false)), butterfly: art(40, 32, 80, 64, P.butterfly),
  duck: art(110, 89, 160, 130, P.duck), duckling: art(50, 50, 80, 80, P.duckling), hedgehog: art(66, 53, 100, 80, P.hedgehog), frog: art(62, 50, 100, 80, P.frog),
  pot: art(200, 170, 200, 170, P.pot), shutter: art(80, 80, 120, 120, P.shutter), apple: art(24, 26, 40, 42, P.apple),
  'pig-mama': art(100, 125, 240, 300, () => C.pig('mama', 'happy')),
  'pile-straw': art(300, 130, 300, 130, () => H.pile('straw')), 'pile-wood': art(300, 130, 300, 130, () => H.pile('wood')),
  plot: art(320, 110, 640, 220, N.plot),
  straw: art(64, 64, 128, 128, N.strawBundle), wood: art(72, 52, 144, 104, N.woodLog), brick: art(68, 52, 136, 104, N.brickBlock), candy: art(64, 44, 128, 88, N.candy),
  bush: art(100, 65, 160, 104, N.bush), puff: art(60, 60, 120, 120, N.puff), heart: art(52, 48, 104, 96, N.heart),
  glow: art(90, 90, 120, 120, N.glow, 1), shade: art(400, 160, 400, 160, N.cloudShade, 1),
  grass: art(GRASS_SIZE, GRASS_SIZE, GRASS_SIZE, GRASS_SIZE, () => N.grass(GRASS_SIZE)),
  ground: art(N.GROUND.w, N.GROUND.h, N.GROUND.w, N.GROUND.h, N.ground, GROUND_SCALE),
  view: art(1180, 760, 1180, 760, N.view, 1.5),
};
[0, 1, 2].forEach((i) => { ART[`tree-${i}`] = art(148, 200, 200, 270, () => N.tree(i)); });
N.FLOWERS.forEach((c, i) => { ART[`flower-${i}`] = art(30, 38, 48, 60, () => N.flower(c)); });
P.BUBBLES.forEach((b) => { ART[`bubble-${b}`] = art(58, 64, 100, 110, () => P.bubble(b)); });
[1, 2, 3].forEach((n) => { ART[`drawing-${n}`] = art(360, 220, 360, 220, () => P.drawing(n)); });
for (const [k, draw] of Object.entries(P.FOOD)) ART[k] = art(70, 70, 100, 100, draw);
for (const k of Object.keys(P.TILES) as (keyof typeof P.TILES)[]) ART[`tile-${k}`] = art(88, 64, 110, 80, () => P.tile(k));
for (const [m, box, draw] of [['straw', '0 0 128 128', N.strawBundle], ['wood', '0 -20 144 144', N.woodLog], ['brick', '0 -16 136 136', N.brickBlock]] as const) ART[`sign-${m}`] = art(77, 105, 110, 150, () => P.sign(`${box}">${draw()}`));
for (const m of ['straw', 'wood', 'brick', 'home'] as const) for (const p of H.houseParts(m)) ART[`part-${m}-${p.key}`] = art(p.w, p.h, p.w, p.h, () => H.housePart(m, p));

/** Faces seen on the map also close their eyes and walk: `otter`, `otter-blink`, `otter-step1`, `otter-step2`. */
function character(key: string, w: number, h: number, boxW: number, boxH: number, draw: (pose: C.Pose) => string, moves = true) {
  const poses: [string, C.Pose][] = [['', {}], ['-blink', { blink: true }], ['-step1', { step: 1 }], ['-step2', { step: 2 }]];
  for (const [name, pose] of moves ? poses : poses.slice(0, 1)) ART[key + name] = art(w, h, boxW, boxH, () => draw(pose));
}
const otter = (key: string, face: C.OtterFace) => character(key, 100, 137.5, 240, 330, (p) => C.otter(face, p), face === 'calm');
otter('otter', 'calm'); otter('otter-wave', 'wave'); otter('otter-wow', 'wow'); otter('otter-think', 'think');
const wolf = (key: string, face: C.WolfFace) => character(key, 160, 208.5, 330, 430, (p) => C.wolf(face, p), face === 'happy' || face === 'sly');
wolf('wolf', 'happy'); wolf('wolf-sly', 'sly'); wolf('wolf-puff', 'puff'); wolf('wolf-sorry', 'sorry');
for (const m of ['straw', 'wood', 'brick'] as Material[]) {
  character(`pig-${m}`, 100, 125, 240, 300, (p) => C.pig(m, 'happy', p));
  character(`pig-${m}-worried`, 100, 125, 240, 300, (p) => C.pig(m, 'worried', p));
}

const urls = new Map<string, string>();
export function artUrl(key: string): string {
  let url = urls.get(key);
  if (!url) urls.set(key, url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(ART[key].svg())}`);
  return url;
}

/** All pictures as canvases for Phaser. One after the other, so the title screen stays responsive. */
export async function renderArt(): Promise<Map<string, HTMLCanvasElement>> {
  const done = new Map<string, HTMLCanvasElement>();
  for (const [key, a] of Object.entries(ART)) {
    const width = Math.round(a.w * a.scale), height = Math.round(a.h * a.scale);
    const img = new Image(width, height);
    img.src = artUrl(key);
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
    done.set(key, canvas);
  }
  return done;
}
