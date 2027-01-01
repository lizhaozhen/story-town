/**
 * All pictures in the game by name, drawn as original SVG in the pictures/ folder and next to each story. To use your own
 * drawing, replace one entry with `art(width, height, inner width, inner height, svg)`.
 */
import type { Material } from '../core/story';
import * as L from '../magic/lessons';
import * as D from '../magic/dragons';
import * as M from '../magic/pictures';
import { INGREDIENTS } from '../magic/potion';
import { SIGN_NAMES } from '../magic/signs';
import { MAGIC_WORLD } from '../magic/story';
import * as I from '../math/pictures';
import * as R from '../red/people';
import * as F from '../red/pictures';
import { RED_WORLD } from '../red/story';
import * as T from '../train/pictures';
import * as C from './pictures/characters';
import * as H from './pictures/houses';
import * as N from './pictures/nature';
import * as P from './pictures/props';

export { HOUSE, houseParts, type HousePart, type Look } from './pictures/houses';

/** w and h: size on the map. svg: made when it is first needed. `scale`: pixels per map pixel. `page`: only used in HTML, so no canvas is made. */
export interface Art { w: number; h: number; svg: () => string; scale: number; page?: boolean }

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

// The Cloud School.
const maple = (key: string, face: M.MapleFace) => character(key, 100, 137.5, 240, 330, (p) => M.maple(face, p), face === 'calm');
maple('maple', 'calm'); maple('maple-wave', 'wave'); maple('maple-wow', 'wow'); maple('maple-think', 'think');
Object.assign(ART, {
  moss: art(140, 167, 260, 310, () => M.moss()), 'moss-blink': art(140, 167, 260, 310, () => M.moss({ blink: true })),
  gate: art(288, 272, 360, 340, () => M.gate(false)), 'gate-awake': art(288, 272, 360, 340, () => M.gate(true)),
  school: art(460, 420, 460, 420, M.school), 'house-maple': art(360, 340, 360, 340, M.burrow),
  puddle: art(100, 46, 120, 55, M.puddle), 'star-candy': art(66, 54, 110, 90, M.starCandy), spark: art(40, 40, 64, 64, M.spark), cloudlet: art(120, 75, 160, 100, () => M.cloudlet()),
  glowleaf: art(80, 80, 120, 120, () => M.glowleaf(false)), 'glowleaf-down': art(80, 80, 120, 120, () => M.glowleaf(true)),
  sky: art(1180, 760, 1180, 760, M.sky, 1), 'magic-ground': art(MAGIC_WORLD.width, MAGIC_WORLD.height, MAGIC_WORLD.width, MAGIC_WORLD.height, M.magicGround, GROUND_SCALE),
});
for (const [key, w, h, draw] of [['button', 120, 130, L.button], ['gust', 130, 170, L.gust]] as const) for (const [name, face, blink] of [['', 'calm', false], ['-blink', 'calm', true], ['-wow', 'wow', false]] as const) ART[key + name] = art(w, h, w * 2, h * 2, () => draw(face, blink));
for (const face of ['calm', 'wow'] as const) ART[`rider${face === 'wow' ? '-wow' : ''}`] = art(167, 137.5, 400, 330, () => L.rider(face));
Object.assign(ART, {
  broom: art(100, 60, 200, 120, L.broom), cauldron: art(300, 240, 300, 240, () => L.cauldron(false)), 'cauldron-good': art(300, 240, 300, 240, () => L.cauldron(true)), spoon: art(70, 190, 70, 190, L.spoon),
  'sky-star': art(80, 80, 100, 100, L.skyStar), 'sky-cloud': art(120, 75, 160, 100, () => M.cloudlet(true)), soap: art(120, 120, 120, 120, L.soap), footprints: art(110, 45, 170, 70, L.footprints), kitchen: art(1180, 760, 1180, 760, L.kitchen, 1),
});
for (const [name, face, blink] of [['', 'calm', false], ['-blink', 'calm', true], ['-wow', 'wow', false], ['-cry', 'cry', false]] as const) ART[`drizzle${name}`] = art(107, 120, 240, 270, () => D.drizzle(face, blink));
for (const c of [0, 1, 2]) { ART[`teacup-${c}`] = art(50, 50, 100, 100, () => D.teacup(c, false)); ART[`teacup-${c}-step`] = art(50, 50, 100, 100, () => D.teacup(c, true)); }
Object.assign(ART, {
  mother: art(640, 380, 640, 380, () => D.mother(false), 1.5), 'mother-awake': art(640, 380, 640, 380, () => D.mother(true), 1.5),
  can: art(170, 144.5, 200, 170, D.can), laundry: art(190, 157, 230, 190, D.laundry), night: art(1180, 760, 1180, 760, D.night, 1), dark: art(512, 512, 512, 512, D.dark, 1),
  'light-bubble': art(80, 80, 100, 100, D.lightBubble), note: art(60, 60, 100, 100, D.note), rainbow: art(100, 100, 100, 100, D.rainbow), shell: art(56, 56, 100, 100, D.shell), raindrop: art(56, 56, 100, 100, D.raindrop),
});
for (const k of INGREDIENTS) ART[k] = art(70, 70, 100, 100, L.FOOD[k]);
for (const n of SIGN_NAMES) for (const on of [false, true]) ART[`lantern-${n}${on ? '-on' : ''}`] = art(120, 184, 150, 230, () => M.lantern(n, on));

// Number Island is played on the page.
const page = (key: string, w: number, h: number, boxW: number, boxH: number, draw: () => string) => { ART[key] = { ...art(w, h, boxW, boxH, draw), page: true }; };
for (const face of ['calm', 'wave', 'wow', 'think'] as const) page(`millet${face === 'calm' ? '' : `-${face}`}`, 120, 135, 240, 270, () => I.millet(face));
page('crab', 100, 80, 200, 160, I.crab); page('snail', 100, 80, 200, 160, I.snail); page('owl', 90, 100, 180, 200, I.owl);
page('inky', 180, 160, 360, 320, () => I.inky(false)); page('inky-happy', 180, 160, 360, 320, () => I.inky(true));
page('lighthouse', 100, 180, 200, 360, () => I.lighthouse(false)); page('lighthouse-on', 100, 180, 200, 360, () => I.lighthouse(true));
page('pearl', 80, 80, 80, 80, I.pearl); page('basket', 240, 150, 240, 150, I.basket); page('hat', 160, 110, 160, 110, I.hat); page('stone', 60, 60, 120, 120, I.stone);
page('sea', 1180, 760, 1180, 760, () => I.sea(false)); page('sea-night', 1180, 760, 1180, 760, () => I.sea(true));
[0, 1, 2, 3, 4].forEach((i) => page(`isle-${i}`, 580, 300, 580, 300, () => I.island(i)));

// So is The Number Express.
for (const face of ['calm', 'wave', 'wow', 'think'] as const) page(`chestnut${face === 'calm' ? '' : `-${face}`}`, 120, 135, 240, 270, () => T.chestnut(face));
for (const [key, draw] of Object.entries({ bunny: T.bunny, squirrel: T.squirrel, bruno: T.bruno, kitty: T.kitty, sheep: T.sheep, elephant: T.elephant })) page(key, 120, 135, 240, 270, draw);
page('fuzzy', 130, 95, 260, 190, () => T.fuzzy(false)); page('fuzzy-happy', 130, 95, 260, 190, () => T.fuzzy(true)); page('toot', 160, 115, 320, 230, T.toot);
page('lamp', 45, 105, 90, 210, () => T.lamp(false)); page('lamp-on', 45, 105, 90, 210, () => T.lamp(true));
[0, 1, 2, 3, 4, 5].forEach((g) => page(`station-${g}`, 1180, 760, 1180, 760, () => T.station(g))); page('station-foggy', 1180, 760, 1180, 760, () => T.station(0, 'fog')); page('station-rainbow', 1180, 760, 1180, 760, () => T.station(0, 'rainbow'));

// Little Red Riding Hood.
const hood = (key: string, face: R.RedFace) => character(key, 100, 137.5, 240, 330, (p) => R.red(face, p), face === 'calm');
hood('red', 'calm');
for (const face of ['wave', 'wow', 'think'] as const) page(`red-${face}`, 100, 137.5, 240, 330, () => R.red(face));
for (const [name, blink] of [['', false], ['-blink', true]] as const) {
  ART[`mama${name}`] = art(109, 150, 240, 330, () => R.woman('mama', blink)); ART[`grandma${name}`] = art(106, 146, 240, 330, () => R.woman('grandma', blink));
  ART[`badger${name}`] = art(134, 160, 260, 310, () => R.badger(blink));
}
character('ash', 138, 180, 330, 430, (p) => R.ash('happy', p)); character('ash-sly', 138, 180, 330, 430, (p) => R.ash('sly', p)); page('ash-sorry', 138, 180, 330, 430, () => R.ash('sorry'));
Object.assign(ART, {
  cottage: art(360, 340, 360, 340, () => F.cottage('home')), 'cottage-oak': art(360, 340, 360, 340, () => F.cottage('grandma')), mailbox: art(62, 90, 90, 130, F.mailbox),
  bellflower: art(42, 56, 48, 64, F.bellflower), strawberry: art(44, 44, 80, 80, F.strawberry), ford: art(170, 80, 170, 80, F.ford), bridge: art(200, 130, 200, 130, F.bridge), picnic: art(300, 170, 300, 170, F.picnic),
  'forest-ground': art(RED_WORLD.width, RED_WORLD.height, RED_WORLD.width, RED_WORLD.height, F.forestGround, GROUND_SCALE),
});
[0, 1, 2].forEach((i) => { ART[`mushroom-${i}`] = art(144, 135, 160, 150, () => F.mushroomHouse(i)); });
page('bed', 520, 430, 520, 430, R.bed); page('forest', 1180, 760, 1180, 760, F.forest); page('bedroom', 1180, 760, 1180, 760, F.bedroom);
page('bouquet', 100, 100, 100, 100, F.bouquet); page('ladybird', 80, 80, 80, 80, F.ladybird); page('hop-stone', 100, 70, 100, 70, F.hopStone);
for (const [key, draw] of Object.entries(F.THINGS)) page(key, 100, 100, 100, 100, draw);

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
    if (a.page) continue;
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
