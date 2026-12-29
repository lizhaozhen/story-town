/**
 * All pictures in the game, drawn as original SVG. To use your own drawing, replace the
 * string of one entry (keep the width and height) - nothing else has to change.
 */
import type { Material } from '../core/story';

export interface Art { w: number; h: number; svg: string }

const art = (w: number, h: number, body: string): Art => ({
  w, h,
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`,
});

const INK = '#5b4036';
const line = `stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
const eyes = (x1: number, x2: number, y: number) =>
  `<circle cx="${x1}" cy="${y}" r="4.5" fill="#3a2a25"/><circle cx="${x2}" cy="${y}" r="4.5" fill="#3a2a25"/>
   <circle cx="${x1 + 1.5}" cy="${y - 1.5}" r="1.5" fill="#fff"/><circle cx="${x2 + 1.5}" cy="${y - 1.5}" r="1.5" fill="#fff"/>`;

const otter = art(100, 130, `
  <path d="M72 104 q26 4 22 -22 q-6 -8 -10 2 q0 10 -14 8z" fill="#c9702f" ${line}/>
  <ellipse cx="38" cy="121" rx="12" ry="7" fill="#a9561f" ${line}/><ellipse cx="62" cy="121" rx="12" ry="7" fill="#a9561f" ${line}/>
  <rect x="20" y="66" width="60" height="42" rx="14" fill="#ffd23f" ${line}/>
  <ellipse cx="50" cy="92" rx="25" ry="29" fill="#ef8f45" ${line}/><ellipse cx="50" cy="97" rx="15" ry="19" fill="#ffe3c2"/>
  <path d="M33 70 v26 M67 70 v26" stroke="#e5ae12" stroke-width="6" stroke-linecap="round"/>
  <circle cx="22" cy="24" r="9" fill="#ef8f45" ${line}/><circle cx="78" cy="24" r="9" fill="#ef8f45" ${line}/>
  <ellipse cx="50" cy="42" rx="36" ry="31" fill="#ef8f45" ${line}/>
  <ellipse cx="50" cy="54" rx="22" ry="15" fill="#ffe3c2"/>
  ${eyes(35, 65, 39)}<ellipse cx="50" cy="48" rx="6" ry="4.5" fill="#3a2a25"/>
  <path d="M42 57 q4 5 8 0 q4 5 8 0" fill="none" ${line}/>
  <path d="M30 54 h-13 M31 59 l-11 4 M70 54 h13 M69 59 l11 4" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`);

const pig = (skin: string, shirt: string, extra: string) => art(100, 120, `
  <ellipse cx="37" cy="112" rx="10" ry="6" fill="#b8626d" ${line}/><ellipse cx="63" cy="112" rx="10" ry="6" fill="#b8626d" ${line}/>
  <ellipse cx="50" cy="86" rx="29" ry="26" fill="${shirt}" ${line}/>
  <path d="M22 30 l-4 -22 l22 10z M78 30 l4 -22 l-22 10z" fill="${skin}" ${line}/>
  <ellipse cx="50" cy="44" rx="37" ry="32" fill="${skin}" ${line}/>
  <circle cx="24" cy="54" r="6" fill="#ff9d9d" opacity=".7"/><circle cx="76" cy="54" r="6" fill="#ff9d9d" opacity=".7"/>
  ${eyes(34, 66, 40)}<ellipse cx="50" cy="51" rx="13" ry="9" fill="#f0909c" ${line}/>
  <ellipse cx="45.5" cy="51" rx="2.2" ry="3.4" fill="${INK}"/><ellipse cx="54.5" cy="51" rx="2.2" ry="3.4" fill="${INK}"/>
  <path d="M43 66 q7 6 14 0" fill="none" ${line}/>${extra}`);

const wolf = art(150, 170, `
  <path d="M112 128 q38 0 30 -40 q-14 6 -18 20 q-6 10 -16 8z" fill="#8792a8" ${line}/>
  <ellipse cx="56" cy="160" rx="15" ry="8" fill="#6d7890" ${line}/><ellipse cx="94" cy="160" rx="15" ry="8" fill="#6d7890" ${line}/>
  <ellipse cx="75" cy="120" rx="38" ry="38" fill="#8792a8" ${line}/><ellipse cx="75" cy="126" rx="23" ry="26" fill="#dfe4ee"/>
  <path d="M40 92 q35 22 70 0 l-3 14 q-32 16 -64 0z" fill="#4db6ac" ${line}/>
  <path d="M34 46 l-8 -40 l34 20z M116 46 l8 -40 l-34 20z" fill="#8792a8" ${line}/>
  <ellipse cx="75" cy="56" rx="47" ry="38" fill="#8792a8" ${line}/><ellipse cx="75" cy="72" rx="29" ry="19" fill="#dfe4ee" ${line}/>
  ${eyes(57, 93, 46)}<path d="M46 34 l16 5 M104 34 l-16 5" ${line}/>
  <ellipse cx="75" cy="62" rx="9" ry="6.5" fill="#3a2a25"/><path d="M58 76 q17 13 34 0" fill="none" ${line}/>
  <path d="M65 80 l3 6 l4 -4z" fill="#fff"/>`);

const COLORS: Record<Material, { a: string; b: string; roof: string; pattern: string }> = {
  straw: { a: '#f6d365', b: '#d9a52e', roof: '#e8b93f', pattern: '<path d="M4 0 v20 M12 0 v20 M18 4 v12" stroke="#d9a52e" stroke-width="2"/>' },
  wood: { a: '#c98b55', b: '#8f5a30', roof: '#a5673a', pattern: '<path d="M0 1 h20 M4 10 h9" stroke="#8f5a30" stroke-width="2"/>' },
  brick: { a: '#d9694f', b: '#f3cdb9', roof: '#7d5a8c', pattern: '<path d="M0 1 h20 M0 11 h20 M5 1 v10 M15 11 v10" stroke="#f3cdb9" stroke-width="2"/>' },
};

export interface HousePart { key: string; x: number; y: number; w: number; h: number; body: (m: Material) => string }

/** House parts in a 360 x 340 box, back to front. Straw and wood houses have no chimney. */
export const HOUSE = { w: 360, h: 340 };
const fill = 'fill="url(#p)"';
const PARTS: HousePart[] = [
  { key: 'chimney', x: 250, y: 10, w: 56, h: 110, body: () => `<rect x="6" y="14" width="44" height="94" ${fill} ${line}/><rect x="2" y="3" width="52" height="16" rx="4" fill="#8d6e63" ${line}/>` },
  { key: 'base', x: 20, y: 300, w: 320, h: 36, body: (m) => `<rect x="3" y="3" width="314" height="30" rx="10" fill="${COLORS[m].b}" ${line}/>` },
  { key: 'left', x: 40, y: 150, w: 100, h: 154, body: () => `<rect x="2" y="2" width="96" height="150" ${fill} ${line}/><circle cx="50" cy="66" r="25" fill="#bfeaff" ${line}/><path d="M50 41 v50 M25 66 h50" ${line}/>` },
  { key: 'door', x: 136, y: 150, w: 88, h: 154, body: (m) => `<rect x="2" y="2" width="84" height="150" ${fill} ${line}/><path d="M14 152 v-84 q30 -44 60 0 v84z" fill="${m === 'brick' ? '#4d9de0' : '#7bb661'}" ${line}/><circle cx="63" cy="104" r="5" fill="#ffd23f" ${line}/>` },
  { key: 'right', x: 220, y: 150, w: 100, h: 154, body: () => `<rect x="2" y="2" width="96" height="150" ${fill} ${line}/><circle cx="50" cy="66" r="25" fill="#bfeaff" ${line}/><path d="M50 41 v50 M25 66 h50" ${line}/>` },
  { key: 'roof', x: 5, y: 30, w: 350, h: 130, body: (m) => `<path d="M175 5 L344 116 q4 10 -8 10 H14 q-12 0 -8 -10z" fill="${COLORS[m].roof}" ${line}/><path d="M60 100 h230 M110 68 h130" stroke="${COLORS[m].b}" stroke-width="5" stroke-linecap="round" opacity=".8"/>` },
];
export const houseParts = (m: Material) => PARTS.filter((p) => m === 'brick' || p.key !== 'chimney');

const defs = (m: Material) =>
  `<defs><pattern id="p" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="${COLORS[m].a}"/>${COLORS[m].pattern}</pattern></defs>`;

const house = (m: Material) => art(HOUSE.w, HOUSE.h,
  defs(m) + houseParts(m).map((p) => `<g transform="translate(${p.x} ${p.y})">${p.body(m)}</g>`).join(''));

const pile = (m: Material) => art(300, 130, `${defs(m)}
  <ellipse cx="150" cy="112" rx="140" ry="16" fill="#000" opacity=".12"/>
  <path d="M10 112 Q60 50 120 60 Q170 10 220 62 Q270 60 290 112z" ${fill} ${line}/>
  <rect x="60" y="66" width="110" height="18" rx="6" transform="rotate(-18 115 75)" ${fill} ${line}/>
  <rect x="150" y="60" width="110" height="18" rx="6" transform="rotate(22 205 69)" ${fill} ${line}/>`);

export const ART: Record<string, Art> = {
  otter, wolf,
  'pig-straw': pig('#ffc2c7', '#f6d365', `<path d="M14 24 q36 -14 72 0 q-36 10 -72 0z M30 19 q4 -18 20 -18 q16 0 20 18z" fill="#f2c94c" ${line}/>`),
  'pig-wood': pig('#ffb3b0', '#7bb661', `<path d="M18 26 q32 -16 64 0" fill="none" stroke="#4d8f3a" stroke-width="8" stroke-linecap="round"/><path d="M80 22 l14 -8 l-2 16z" fill="#4d8f3a" ${line}/>`),
  'pig-brick': pig('#ffd0c9', '#4d9de0', `<path d="M22 22 q28 -34 56 0z" fill="#ef6f53" ${line}/><path d="M14 23 h72" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`),
  'house-straw': house('straw'), 'house-wood': house('wood'), 'house-brick': house('brick'),
  'pile-straw': pile('straw'), 'pile-wood': pile('wood'),
  plot: art(320, 110, `<ellipse cx="160" cy="58" rx="152" ry="46" fill="#d9b98a" stroke="#a9855a" stroke-width="4" stroke-dasharray="14 10"/><path d="M160 78 v-52" ${line}/><rect x="122" y="14" width="76" height="34" rx="6" fill="#fff3d6" ${line}/><path d="M146 38 v-10 l14 -9 l14 9 v10z" fill="#ef8f45" ${line}/>`),
  straw: art(64, 64, `<path d="M14 58 Q24 32 12 8 L32 14 L52 8 Q40 32 50 58z" fill="#f6d365" ${line}/><path d="M24 16 l3 38 M40 16 l-3 38 M32 16 v38" stroke="#d9a52e" stroke-width="3"/><path d="M19 34 h26" stroke="#d9694f" stroke-width="6" stroke-linecap="round"/>`),
  wood: art(72, 52, `<rect x="4" y="12" width="60" height="28" rx="14" fill="#a5673a" ${line}/><ellipse cx="56" cy="26" rx="11" ry="14" fill="#efc48f" ${line}/><circle cx="56" cy="26" r="5" fill="none" stroke="#a5673a" stroke-width="2"/><path d="M16 22 h18 M14 31 h14" stroke="#7a4825" stroke-width="3" stroke-linecap="round"/>`),
  brick: art(68, 52, `<path d="M4 18 l14 -12 h46 l-12 12z" fill="#ee8a70" ${line}/><path d="M52 18 l12 -12 v24 l-12 14z" fill="#b34d36" ${line}/><rect x="4" y="18" width="48" height="26" rx="2" fill="#d9694f" ${line}/>`),
  candy: art(64, 44, `<path d="M18 22 L4 8 v28z M46 22 L60 8 v28z" fill="#ffd23f" ${line}/><circle cx="32" cy="22" r="16" fill="#ff7eb6" ${line}/><path d="M24 11 q12 10 2 25 M36 8 q10 14 2 28" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`),
  tree: art(130, 170, `<ellipse cx="65" cy="158" rx="40" ry="9" fill="#000" opacity=".12"/><path d="M54 158 l4 -56 h14 l4 56z" fill="#9b6a43" ${line}/><path d="M65 6 q30 0 34 30 q28 10 18 42 q-12 30 -52 28 q-44 2 -52 -28 q-8 -32 18 -42 q4 -30 34 -30z" fill="#6fbf5f" ${line}/><path d="M42 40 q10 -14 22 -12 M34 72 q8 -8 18 -6" stroke="#a5de8f" stroke-width="6" stroke-linecap="round" fill="none"/>`),
  bush: art(100, 64, `<ellipse cx="50" cy="56" rx="42" ry="7" fill="#000" opacity=".12"/><path d="M10 54 q-8 -26 18 -28 q8 -24 32 -16 q22 -2 24 20 q14 10 4 24z" fill="#85cc6e" ${line}/><circle cx="34" cy="38" r="4" fill="#ff7eb6"/><circle cx="58" cy="28" r="4" fill="#ff7eb6"/><circle cx="72" cy="43" r="4" fill="#ff7eb6"/>`),
  flower: art(36, 44, `<path d="M18 42 v-20" stroke="#5aa54a" stroke-width="4" stroke-linecap="round"/><g fill="#fff" stroke="#e0c7d8" stroke-width="1.5"><circle cx="18" cy="8" r="6"/><circle cx="27" cy="15" r="6"/><circle cx="23" cy="25" r="6"/><circle cx="13" cy="25" r="6"/><circle cx="9" cy="15" r="6"/></g><circle cx="18" cy="17" r="5" fill="#ffd23f"/>`),
  arrow: art(56, 56, `<path d="M8 20 h20 v-14 l24 22 l-24 22 v-14 h-20z" fill="#ffd23f" ${line}/>`),
  puff: art(60, 60, `<path d="M16 46 q-14 -4 -8 -16 q-2 -16 14 -16 q8 -12 20 -2 q16 2 12 18 q4 16 -14 16z" fill="#fff" stroke="#cfe3f1" stroke-width="3"/>`),
  heart: art(52, 48, `<path d="M26 44 Q-6 20 10 7 Q21 1 26 14 Q31 1 42 7 Q58 20 26 44z" fill="#ff6b81" ${line}/>`),
};
for (const m of ['straw', 'wood', 'brick'] as const) {
  for (const p of houseParts(m)) ART[`part-${m}-${p.key}`] = art(p.w, p.h, defs(m) + p.body(m));
}

export const artUrl = (key: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(ART[key].svg)}`;

/** Pictures are drawn at twice their size so they stay sharp on tablets. */
export const ART_SCALE = 2;

export async function renderArt(): Promise<Map<string, HTMLCanvasElement>> {
  const entries = await Promise.all(Object.entries(ART).map(async ([key, a]) => {
    const img = new Image(a.w * ART_SCALE, a.h * ART_SCALE);
    img.src = artUrl(key);
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = a.w * ART_SCALE;
    canvas.height = a.h * ART_SCALE;
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return [key, canvas] as const;
  }));
  return new Map(entries);
}
