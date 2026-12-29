/** The three houses, piece by piece, and what is left when the wolf has blown. */
import type { Material } from '../../core/story';
import { SHADOW, SOFT, between, blades, f, linear, pick, radial, startRandom, stop, strokes } from './brush';

export interface HousePart { key: string; x: number; y: number; w: number; h: number; body: (m: Material, look: Look) => string }
/** House parts in a 360 x 340 box, back to front. Straw and wood houses have no chimney. */
export const HOUSE = { w: 360, h: 340 };

const STRAW = ['#a9762a', '#fbe7a0', '#e0b04a', '#c9922f'];
const BRICKS = ['#c9654a', '#d77a5a', '#b9553f', '#e08c68', '#c25c46', '#a94b3a'];

export const HOUSE_DEFS = SHADOW + SOFT
  + linear('straw', stop(0, '#e9bf5c') + stop(1, '#b98330')) + linear('thatch', stop(0, '#f4d680') + stop(0.6, '#d8a544') + stop(1, '#a06f27'))
  + linear('log', stop(0, '#c98f5c') + stop(0.35, '#b0733f') + stop(1, '#70421f')) + linear('window', stop(0, '#fff6c4') + stop(1, '#f2b95c'))
  + linear('green-door', stop(0, '#7fa568') + stop(1, '#4d7547')) + linear('red-door', stop(0, '#cf6a4c') + stop(1, '#8f3b2c')) + linear('blue-door', stop(0, '#6aa3cf') + stop(1, '#2f618e'))
  + linear('eaves', stop(0, '#3a1f0c', 0.55) + stop(1, '#3a1f0c', 0)) + linear('side', stop(0, '#3a1f0c', 0) + stop(1, '#3a1f0c', 0.32), 'x1="0" y1="0" x2="1" y2="0"')
  + radial('stone', stop(0, '#d9d2c4') + stop(1, '#8f877b'));

const strawLines = (count: number, x0: number, x1: number, y0: number, y1: number, len: number, lean: (x: number) => number) =>
  strokes(count, STRAW, 2, 0.8, () => { const x = between(x0, x1), l = len * between(0.5, 1.1); return `M${f(x)} ${f(between(y0, y1))}l${f(lean(x) * l + between(-2, 2))} ${f(l)}`; });

function brickwork(w: number, h: number): string {
  let out = `<rect width="${w}" height="${h}" fill="#e2cdb4"/>`;
  for (let y = 0, row = 0; y < h; y += 17, row++) {
    for (let x = row % 2 ? -18 : 0; x < w; x += 36) {
      out += `<rect x="${x + 1.5}" y="${y + 1.5}" width="33" height="14" rx="3" fill="${pick(BRICKS)}"/><path d="M${x + 5} ${y + 4}h${f(between(10, 25))}" stroke="#ffd2b4" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`;
    }
  }
  return out;
}

function logs(w: number, h: number): string {
  let out = '';
  for (let y = 0; y < h; y += 22) {
    out += `<rect x="-6" y="${y}" width="${w + 12}" height="22" rx="8" fill="url(#log)"/>`;
    out += strokes(7, ['#6a3d1c', '#dba873'], 1.5, 0.55, () => { const x = between(0, w - 24), l = between(16, 46); return `M${f(x)} ${f(y + between(5, 17))}q${f(l / 2)} ${f(between(-3, 3))} ${f(l)} 0`; });
    if (rarely()) { const x = between(12, w - 12); out += `<ellipse cx="${f(x)}" cy="${y + 11}" rx="6" ry="4" fill="none" stroke="#6a3d1c" stroke-width="1.6"/><ellipse cx="${f(x)}" cy="${y + 11}" rx="2.4" ry="1.6" fill="#6a3d1c"/>`; }
  }
  return out;
}
const rarely = () => between(0, 1) < 0.3;

/** A piece of wall, cut to its box, with the shade of the roof on it. */
function wall(m: Material, key: string, w: number, h: number, dark = false): string {
  const inside = m === 'brick' ? brickwork(w, h) : m === 'wood' ? logs(w, h)
    : `<rect width="${w}" height="${h}" fill="url(#straw)"/>${strawLines(w * 3, 0, w, -20, h, 32, () => 0.02)}<path d="M0 48h${w}M0 112h${w}" stroke="#8c4f28" stroke-width="7"/><path d="M0 46h${w}M0 110h${w}" stroke="#d39a5c" stroke-width="2" stroke-dasharray="6 5"/>`;
  return `<clipPath id="cut-${key}"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="3"/></clipPath><g clip-path="url(#cut-${key})">${inside}<rect width="${w}" height="34" fill="url(#eaves)"/>${dark ? `<rect width="${w}" height="${h}" fill="url(#side)"/>` : ''}</g>`;
}

const WOODEN = { straw: '#6b3f1f', wood: '#4e2c14', brick: '#f4e6cd' };
const flowerBox = (m: Material) => `<path d="M16 94h68v14q-34 6 -68 0z" fill="${m === 'brick' ? '#7a4a2a' : '#8c5a30'}"/>${blades(26, 18, 82, 95, 98, 13, ['#5c9043', '#7fb356', '#3f7340'])}
  ${[24, 37, 50, 63, 76].map((x, i) => `<circle cx="${x}" cy="${88 + (i % 2) * 4}" r="6.4" fill="${['#e8657f', '#f6b84e', '#fff'][i % 3]}"/><circle cx="${x}" cy="${88 + (i % 2) * 4}" r="2.2" fill="#fff3bf"/>`).join('')}`;
const roundWindow = (m: Material) => `<circle cx="50" cy="64" r="31" fill="#2f1a0c" opacity=".3" filter="url(#soft2)"/><circle cx="50" cy="62" r="29" fill="${WOODEN[m]}"/><circle cx="50" cy="62" r="22.5" fill="url(#window)"/>
  <path d="M34 54q6 -10 16 -11" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8" fill="none"/><path d="M50 40v44M28 62h44" stroke="${WOODEN[m]}" stroke-width="4.6"/>${flowerBox(m)}`;
const door = (m: Material) => `<path d="M10 154v-82q0 -44 34 -44q34 0 34 44v82z" fill="${WOODEN[m]}"/><path d="M17 154v-80q0 -38 27 -38q27 0 27 38v80z" fill="url(#${m === 'straw' ? 'green' : m === 'wood' ? 'red' : 'blue'}-door)"/>
  <path d="M35 154v-116M53 154v-116" stroke="#2f1a0c" stroke-width="2" opacity=".35"/><path d="M20 70q2 -28 20 -31" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".35" fill="none"/>
  <path d="M44 62c-12 -10 -4 -17 0 -10c4 -7 12 0 0 10z" fill="#fff3bf" opacity=".9"/><circle cx="62" cy="104" r="5" fill="#f3cf6b" stroke="#7a4a1c" stroke-width="1.6"/><circle cx="60.5" cy="102.5" r="1.5" fill="#fff"/>`;

function base(m: Material): string {
  if (m === 'straw') return `<path d="M6 8q154 -10 308 0q8 12 0 24q-154 8 -308 0q-8 -12 0 -24z" fill="url(#straw)"/>${strokes(330, STRAW, 2, 0.8, () => `M${f(between(6, 290))} ${f(between(8, 31))}l${f(between(10, 26))} ${f(between(-3, 3))}`)}${[50, 120, 200, 270].map((x) => `<path d="M${x} 5q6 14 0 28" stroke="#8c4f28" stroke-width="5" fill="none"/>`).join('')}`;
  if (m === 'wood') return `<rect x="2" y="4" width="316" height="29" rx="13" fill="url(#log)"/>${strokes(28, ['#6a3d1c', '#dba873'], 1.6, 0.6, () => `M${f(between(24, 260))} ${f(between(10, 28))}h${f(between(16, 50))}`)}${[17, 303].map((x) => `<ellipse cx="${x}" cy="18" rx="12" ry="14" fill="#e3b27c"/><ellipse cx="${x}" cy="18" rx="7.5" ry="9" fill="none" stroke="#a5673a" stroke-width="2"/><ellipse cx="${x}" cy="18" rx="3" ry="4" fill="#a5673a"/>`).join('')}`;
  let stones = '<rect x="4" y="6" width="312" height="27" rx="9" fill="#6f675d"/>';
  for (let x = 6; x < 300; x += 28) stones += `<rect x="${x}" y="${f(between(5, 8))}" width="26" height="${f(between(23, 26))}" rx="8" fill="url(#stone)"/>`;
  return stones;
}

const ROOF = { straw: 'M3 118Q92 86 122 14Q175 -6 228 14Q258 86 347 118Q262 128 175 128Q88 128 3 118z', wood: 'M175 4L346 112Q349 124 336 126H14Q1 124 4 112z', brick: 'M112 8Q175 0 238 8Q286 60 346 114Q346 126 334 126H16Q4 126 4 114Q64 60 112 8z' };
function roof(m: Material): string {
  let inside = '';
  if (m === 'straw') inside = `<rect width="350" height="130" fill="url(#thatch)"/>${strawLines(780, -5, 355, -16, 116, 40, (x) => (x - 175) / 190)}<path d="M228 14Q258 86 347 118L240 130Q236 60 200 6z" fill="#6f4313" opacity=".24"/>`;
  if (m === 'wood') {
    for (let y = 104, row = 0; y > -24; y -= 21, row++) for (let x = row % 2 ? -14 : 0; x < 350; x += 28) {
      inside += `<path d="M${x} ${y - 6}h27v24q0 8 -8 8h-11q-8 0 -8 -8z" fill="${pick(['#9c6238', '#8a5330', '#ad7245', '#7b4728', '#a56b3f'])}"/><path d="M${x + 7} ${y}v14M${x + 17} ${y - 2}v18" stroke="#5a321a" stroke-width="1.4" opacity=".5"/><path d="M${x + 1} ${y + 18}q0 7 8 7h11q8 0 8 -7" stroke="#43230f" stroke-width="2" fill="none" opacity=".6"/>`;
    }
    inside = `<rect width="350" height="130" fill="#5a321a"/>${inside}<path d="M175 0L350 130H215z" fill="#2f1608" opacity=".22"/>`;
  }
  if (m === 'brick') {
    for (let y = -6, row = 0; y < 132; y += 19, row++) for (let x = row % 2 ? -13 : 0; x < 350; x += 26) {
      inside = `<path d="M${x} ${y - 8}h26v18q0 13 -13 13q-13 0 -13 -13z" fill="${pick(['#4f7d8c', '#5b8b98', '#456f7f', '#6799a3', '#3f6675'])}" stroke="#2c4a58" stroke-width="1.4"/><path d="M${x + 5} ${y + 8}q1 8 6 10" stroke="#c6e2e4" stroke-width="2" stroke-linecap="round" fill="none" opacity=".55"/>${inside}`;
    }
    inside += '<path d="M238 8Q286 60 346 114V130H226z" fill="#142833" opacity=".25"/>';
  }
  const top = m === 'straw' ? `<path d="M118 14Q175 -8 232 14l4 14Q175 6 114 28z" fill="#c78a35"/><path d="M118 21Q175 0 232 21" stroke="#8c4f28" stroke-width="5" stroke-dasharray="10 5" fill="none"/>${blades(80, 6, 344, 116, 122, -13, ['#d9a53f', '#b57f2b', '#f3d27a'])}`
    : m === 'wood' ? '<path d="M175 6L6 117M175 6L344 117" stroke="#4e2c14" stroke-width="11" stroke-linecap="round"/><path d="M172 5L6 113" stroke="#c98f5c" stroke-width="3.6" stroke-linecap="round"/><path d="M175 60c-14 -12 -5 -20 0 -12c5 -8 14 0 0 12z" fill="#f3cf6b"/>'
      : '<path d="M110 9Q175 -1 240 9" stroke="#2c4a58" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M112 6Q165 0 210 4" stroke="#a9cdd2" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M8 124H342" stroke="#f4e6cd" stroke-width="6" stroke-linecap="round"/>';
  return `<clipPath id="cut-roof"><path d="${ROOF[m]}"/></clipPath><g clip-path="url(#cut-roof)">${inside}</g>${top}`;
}

const PARTS: HousePart[] = [
  { key: 'chimney', x: 250, y: 10, w: 56, h: 110, body: () => `<g transform="translate(8 12)">${wall('brick', 'chimney', 40, 98, true)}</g><rect x="2" y="3" width="52" height="16" rx="5" fill="url(#stone)"/><path d="M8 7h26" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>` },
  { key: 'base', x: 20, y: 300, w: 320, h: 36, body: (m, look) => (look === 'home' ? `<clipPath id="cut-base"><rect x="2" y="1" width="316" height="34" rx="5"/></clipPath><g clip-path="url(#cut-base)">${brickwork(320, 36)}</g>` : base(m)) },
  { key: 'left', x: 40, y: 150, w: 100, h: 154, body: (m) => wall(m, 'left', 100, 154) + roundWindow(m) },
  { key: 'door', x: 136, y: 150, w: 88, h: 154, body: (m) => wall(m, 'door', 88, 154) + door(m) },
  { key: 'right', x: 220, y: 150, w: 100, h: 154, body: (m) => wall(m, 'right', 100, 154, true) + roundWindow(m) },
  { key: 'roof', x: 5, y: 30, w: 350, h: 130, body: roof },
];
export const houseParts = (m: Look) => PARTS.filter((p) => m === 'brick' || m === 'home' || p.key !== 'chimney');
/** The wolf's home is made of everybody's best: bricks below, wooden walls, a roof of straw. */
export type Look = Material | 'home';
const HOME: Record<string, Material> = { chimney: 'brick', base: 'brick', roof: 'straw' };
const made = (look: Look, p: HousePart): Material => (look === 'home' ? HOME[p.key] ?? 'wood' : look);
const seeds = { straw: 51, wood: 53, brick: 59 };
export const housePart = (look: Look, p: HousePart) => { const m = made(look, p); startRandom(seeds[m] + p.x); return `<defs>${HOUSE_DEFS}</defs>${p.body(m, look)}`; };

export function house(look: Look): string {
  const parts = houseParts(look).map((p) => { const m = made(look, p); startRandom(seeds[m] + p.x); return `<g transform="translate(${p.x} ${p.y})">${p.body(m, look)}</g>`; }).join('');
  return `<defs>${HOUSE_DEFS}</defs><ellipse cx="186" cy="326" rx="172" ry="13" fill="url(#shadow)"/>${parts}${blades(70, 14, 150, 335, 339, 17, ['#5c9043', '#7fb356', '#94c763'])}${blades(70, 214, 350, 335, 339, 17, ['#5c9043', '#7fb356', '#4f843c'])}`;
}

export function pile(m: 'straw' | 'wood'): string {
  startRandom(61);
  const ground = `<defs>${HOUSE_DEFS}</defs><ellipse cx="152" cy="112" rx="144" ry="16" fill="url(#shadow)"/>`;
  if (m === 'straw') {
    const heap = 'M8 114Q40 66 96 62Q146 14 196 52Q262 58 292 114Q150 124 8 114z';
    return `${ground}<clipPath id="heap"><path d="${heap}"/></clipPath><path d="${heap}" fill="url(#thatch)"/><g clip-path="url(#heap)">${strokes(620, STRAW, 2.2, 0.85, () => `M${f(between(0, 290))} ${f(between(20, 116))}l${f(between(-24, 24))} ${f(between(6, 26))}`)}</g>
      <g transform="translate(196 34) rotate(24)"><path d="M0 74v-46q0 -26 22 -26q22 0 22 26v46z" fill="#6b3f1f"/><path d="M5 74v-45q0 -21 17 -21q17 0 17 21v45z" fill="url(#green-door)"/><circle cx="33" cy="46" r="3.4" fill="#f3cf6b"/></g>${strokes(90, STRAW, 2.4, 0.95, () => `M${f(between(6, 280))} ${f(between(88, 118))}l${f(between(-20, 20))} ${f(between(-8, 8))}`)}`;
  }
  const log = (x: number, y: number, w: number, angle: number) => `<g transform="translate(${x} ${y}) rotate(${angle})"><rect width="${w}" height="22" rx="10" fill="url(#log)"/>${strokes(8, ['#6a3d1c', '#dba873'], 1.5, 0.6, () => `M${f(between(12, w - 50))} ${f(between(5, 18))}h${f(between(14, 34))}`)}<ellipse cx="${w - 8}" cy="11" rx="8" ry="10.5" fill="#e3b27c"/><ellipse cx="${w - 8}" cy="11" rx="4" ry="6" fill="none" stroke="#a5673a" stroke-width="1.8"/></g>`;
  return ground + log(20, 92, 170, -2) + log(130, 94, 152, 3) + log(40, 72, 150, -9) + log(120, 60, 146, 13) + log(78, 36, 130, 22) + log(92, 84, 128, -34)
    + `<g transform="translate(214 40) rotate(16)"><path d="M0 70v-42q0 -26 21 -26q21 0 21 26v42z" fill="#4e2c14"/><path d="M5 70v-41q0 -21 16 -21q16 0 16 21v41z" fill="url(#red-door)"/><circle cx="31" cy="44" r="3.4" fill="#f3cf6b"/></g>`;
}
