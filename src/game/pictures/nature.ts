/** Plants, things to pick up, the ground of the town and the view behind the title. */
import { WORLD } from '../../core/story';
import { HOUSES, POND, ZONES, type Spot } from '../layout';
import { SHADOW, SOFT, between, blades, f, linear, pick, radial, startRandom, stop, strokes } from './brush';
import { HOUSE_DEFS } from './houses';

const defs = (more = '') => `<defs>${SHADOW}${SOFT}${more}</defs>`;
const BARK = linear('bark', stop(0, '#a27850') + stop(1, '#5b3b27'), 'x1="0" y1="0" x2="1" y2="0"');
const GRASS = ['#94c763', '#4f843c', '#6fa64b', '#b9dc80'];
type Shade = readonly [string, string, string];
const LEAVES: Shade[] = [['#3f7340', '#5b954c', '#a5d06c'], ['#47753a', '#74a84a', '#c3dc78'], ['#35694a', '#4f8f5c', '#93c78a']];

function crown(cx: number, cy: number, rx: number, ry: number, shade: Shade, k = 1): string {
  let out = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${shade[0]}"/>`;
  for (const [n, color, spread] of [[80, shade[0], 1.03], [150, shade[1], 0.93], [70, shade[2], 0.7]] as const) {
    let d = '';
    for (let i = 0; i < n * k; i++) {
      const a = between(0, Math.PI * 2), r = Math.sqrt(between(0, 1)) * spread, s = between(5, 11);
      const x = cx + Math.cos(a) * rx * r - (1 - spread) * rx * 0.9, y = cy + Math.sin(a) * ry * r - (1 - spread) * ry;
      d += `M${f(x - s)} ${f(y)}q${f(s)} ${f(-s * 1.1)} ${f(s * 2)} 0q${f(-s)} ${f(s * 1.1)} ${f(-s * 2)} 0z`;
    }
    out += `<path d="${d}" fill="${color}"/>`;
  }
  return out;
}

const treeBody = (shade: Shade) => `<path d="M85 258q10 -60 4 -130l-32 -36l8 -5l32 26l6 -40h9l0 44l26 -28l7 6l-29 40q-6 70 10 123q-22 7 -41 0z" fill="url(#bark)"/><path d="M96 248q6 -50 2 -110M107 252q0 -40 0 -70" stroke="#4e3322" stroke-width="2.4" fill="none" opacity=".6"/>
  ${crown(100, 86, 80, 74, shade)}<path d="M166 22q36 84 -62 124q-34 6 -58 -22q92 10 120 -102z" fill="#1f4030" opacity=".26" filter="url(#soft)"/>`;
/** 200 x 270, foot at y = 258. */
export function tree(kind: number): string {
  startRandom(71 + kind);
  return `${defs(BARK)}<ellipse cx="112" cy="256" rx="82" ry="13" fill="url(#shadow)"/>${treeBody(LEAVES[kind])}${kind === 1 ? [[60, 70], [92, 44], [128, 78], [84, 112], [138, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8.5" fill="#d8503f"/><circle cx="${x - 2.6}" cy="${y - 3}" r="2.4" fill="#ffd2c0"/>`).join('') : ''}${blades(26, 72, 136, 258, 264, 16, GRASS)}`;
}

/** 160 x 104. */
export function bush(): string {
  startRandom(79);
  return `${defs()}<ellipse cx="84" cy="92" rx="74" ry="11" fill="url(#shadow)"/>${crown(46, 60, 38, 32, LEAVES[0], 0.4)}${crown(114, 62, 40, 30, LEAVES[0], 0.4)}${crown(80, 48, 46, 42, LEAVES[1], 0.6)}
    ${[[40, 48], [66, 28], [96, 40], [122, 56], [76, 64], [54, 74], [104, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#e8657f"/><circle cx="${x - 1.6}" cy="${y - 2}" r="2" fill="#ffd6dc"/>`).join('')}${blades(30, 14, 146, 94, 99, 15, GRASS)}`;
}

export const FLOWERS = ['#ffffff', '#f28ba6', '#f7d25c', '#b79be0'];
const petals = (c: string) => `${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-9.5" rx="6" ry="9.5" fill="${c}" transform="rotate(${a})"/><path d="M0 -4v-9" stroke="#7a4a5a" stroke-width="1" opacity=".3" transform="rotate(${a})"/>`).join('')}<circle r="5.4" fill="#f5c542"/><circle cx="-1.4" cy="-1.6" r="1.8" fill="#fff3bf"/>`;
/** 48 x 60. */
export const flower = (c: string) => `<path d="M24 56q3 -16 0 -34" stroke="#4c7a35" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M25 46q12 -2 14 -12q-12 0 -14 12zM24 50q-12 0 -15 -10q12 -1 15 10z" fill="#6fa64b"/><g transform="translate(24 20)">${petals(c)}</g>`;

/** 128 x 128. */
export function strawBundle(): string {
  startRandom(83);
  const S = ['#a9762a', '#fbe7a0', '#e0b04a', '#c9922f'];
  return `<defs>${HOUSE_DEFS}</defs><ellipse cx="66" cy="116" rx="50" ry="9" fill="url(#shadow)"/><path d="M26 116Q52 70 22 14Q64 26 106 14Q76 70 102 116Q64 122 26 116z" fill="url(#thatch)"/>
    ${strokes(90, S, 2.4, 0.9, () => { const u = between(-1, 1), v = between(-1, 1); return `M${f(64 + u * 16)} 66L${f(64 + v * 42)} ${f(between(8, 22))}`; })}${strokes(80, S, 2.4, 0.9, () => { const u = between(-1, 1); return `M${f(64 + u * 16)} 66L${f(64 + u * 38 + between(-4, 4))} ${f(between(108, 118))}`; })}
    <path d="M43 60q21 9 42 0l1 13q-22 9 -44 0z" fill="#c4533f"/><path d="M44 65q20 8 40 0" stroke="#f3a07f" stroke-width="2" stroke-dasharray="5 4" fill="none"/><path d="M84 66q18 -8 16 6q-8 4 -16 -4l10 18l-10 -4z" fill="#b5432f"/>`;
}
/** 144 x 104. */
export function woodLog(): string {
  startRandom(89);
  return `<defs>${HOUSE_DEFS}</defs><ellipse cx="74" cy="88" rx="64" ry="10" fill="url(#shadow)"/><path d="M52 30q-6 -16 4 -22l9 4q-4 8 0 18z" fill="url(#log)"/><ellipse cx="60" cy="9" rx="6" ry="4" fill="#e3b27c"/><rect x="8" y="26" width="122" height="60" rx="29" fill="url(#log)"/>
    ${strokes(24, ['#6a3d1c', '#dba873'], 2, 0.6, () => `M${f(between(22, 68))} ${f(between(36, 78))}q12 ${f(between(-3, 3))} ${f(between(16, 34))} 0`)}<ellipse cx="108" cy="56" rx="23" ry="29.5" fill="#8a5330"/><ellipse cx="109" cy="56" rx="20" ry="26" fill="#efc48f"/><ellipse cx="109" cy="56" rx="13" ry="17" fill="none" stroke="#bd8148" stroke-width="2.4"/><ellipse cx="109" cy="56" rx="6" ry="8" fill="none" stroke="#bd8148" stroke-width="2.4"/>
    <path d="M30 30q16 -6 30 4q-14 8 -30 -4z" fill="#7dbb52"/><path d="M20 36q8 -8 20 -3" stroke="#94c763" stroke-width="5" stroke-linecap="round" fill="none"/>`;
}
/** 136 x 104. */
export function brickBlock(): string {
  startRandom(97);
  const g = linear('top', stop(0, '#f7ab87') + stop(1, '#e08c68')) + linear('front', stop(0, '#d9714f') + stop(1, '#b04d38'));
  return `${defs(g)}<ellipse cx="70" cy="92" rx="62" ry="9" fill="url(#shadow)"/><path d="M8 40q0 -5 4 -8l22 -18q4 -3 9 -3h78q8 0 4 6l-24 25z" fill="url(#top)"/><path d="M100 41l25 -25q3 -2 3 3v40q0 4 -3 7l-20 22q-5 4 -5 -3z" fill="#8f3b2c"/><rect x="7" y="38" width="96" height="52" rx="6" fill="url(#front)"/>
    ${strokes(46, ['#ffc6a4', '#8f3b2c'], 2.6, 0.5, () => `M${f(between(14, 94))} ${f(between(46, 84))}h.1`)}<path d="M14 44h70" stroke="#ffc6a4" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M44 24h46l-9 8h-46z" fill="#b04d38" opacity=".55"/>`;
}
/** 128 x 88. */
export const candy = () => `${defs(radial('sweet', stop(0, '#ff9cc4') + stop(0.6, '#ee4f8b') + stop(1, '#a92760')) + linear('wrap', stop(0, '#ffe89a') + stop(1, '#e9a93a')) + '<clipPath id="ball"><circle cx="64" cy="42" r="28"/></clipPath>')}
  <ellipse cx="66" cy="79" rx="46" ry="7" fill="url(#shadow)"/><path d="M42 42L12 16q-6 12 2 18q-10 6 -2 14q-6 10 4 20z" fill="url(#wrap)"/><path d="M86 42l30 -26q6 12 -2 18q10 6 2 14q6 10 -4 20z" fill="url(#wrap)"/><path d="M38 42L18 28M38 44L16 56M90 42l20 -14M90 44l22 12" stroke="#b87a22" stroke-width="2" stroke-linecap="round" opacity=".7"/>
  <circle cx="64" cy="42" r="28" fill="url(#sweet)"/><g clip-path="url(#ball)" stroke="#fff" stroke-width="7" fill="none" opacity=".88"><path d="M40 10q26 26 6 66M64 6q24 34 4 76M88 14q12 30 -6 58"/></g><path d="M44 34q4 -12 16 -15" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>`;

/** 640 x 220. */
export function plot(): string {
  startRandom(101);
  const stake = (x: number, y: number) => `<path d="M${x} ${y}v-40h10v40z" fill="url(#bark)"/><ellipse cx="${x + 5}" cy="${y - 40}" rx="5" ry="2.6" fill="#e3b27c"/>`;
  return `${defs(BARK + radial('soil', stop(0, '#c99e69') + stop(0.75, '#b58451') + stop(1, '#b58451', 0), '') + linear('board', stop(0, '#e6b97f') + stop(1, '#b97f48')))}
    <ellipse cx="320" cy="126" rx="312" ry="90" fill="url(#soil)"/>${strokes(170, ['#8f6238', '#e2c08e'], 3, 0.55, () => { const a = between(0, 6.3), r = Math.sqrt(between(0, 0.75)); return `M${f(320 + Math.cos(a) * 290 * r)} ${f(126 + Math.sin(a) * 82 * r)}h${f(between(1, 14))}`; })}
    <path d="M86 118Q320 62 556 118M86 128Q200 196 320 198Q450 196 556 128" stroke="#f4e6cd" stroke-width="3" fill="none"/>${stake(80, 134)}${stake(552, 134)}${stake(316, 208)}
    <path d="M308 166v-90h18v90z" fill="url(#bark)"/><rect x="238" y="24" width="160" height="78" rx="9" fill="url(#board)" stroke="#7a4a1c" stroke-width="3"/><path d="M250 48h60M320 82h64" stroke="#8c5a30" stroke-width="2" opacity=".5"/><path d="M284 88v-24l34 -26l34 26v24z" fill="#fff3d6" stroke="#7a4a1c" stroke-width="3" stroke-linejoin="round"/><path d="M274 68l44 -36l44 36" stroke="#c4533f" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M310 88v-18h16v18z" fill="#c4533f"/><circle cx="248" cy="34" r="3" fill="#7a4a1c"/><circle cx="388" cy="34" r="3" fill="#7a4a1c"/>`;
}

export const arrow = () => `${defs(linear('gold', stop(0, '#ffe27a') + stop(1, '#f0a52e')))}<path d="M16 40h40v-28l48 44l-48 44v-28h-40q-6 0 -6 -6v-20q0 -6 6 -6z" fill="#7a4a1c" opacity=".35" filter="url(#soft2)" transform="translate(2 4)"/><path d="M16 40h40v-28l48 44l-48 44v-28h-40q-6 0 -6 -6v-20q0 -6 6 -6z" fill="url(#gold)" stroke="#fff8e0" stroke-width="5" stroke-linejoin="round"/><path d="M18 48h44v-14" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/>`;
export const puff = () => `${defs(radial('air', stop(0, '#ffffff') + stop(0.7, '#e6f1f8', 0.9) + stop(1, '#bcd4e4', 0.7)))}<g filter="url(#soft2)"><path d="M32 92q-28 -8 -16 -32q-4 -32 28 -32q16 -24 40 -4q32 4 24 36q8 32 -28 32z" fill="url(#air)"/><path d="M40 64q14 -20 34 -8q10 14 -6 18" stroke="#a9c6d9" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></g>`;
export const heart = () => `${defs(radial('love', stop(0, '#ff9aa8') + stop(0.6, '#e8485f') + stop(1, '#a92440')))}<path d="M52 88Q-12 40 20 14Q42 2 52 28Q62 2 84 14Q116 40 52 88z" fill="url(#love)"/><path d="M24 34q2 -12 12 -14" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/>`;
export const glow = () => `<defs>${radial('g', stop(0, '#ffffff', 1) + stop(0.5, '#fffbe0', 0.6) + stop(1, '#fffbe0', 0), '')}</defs><circle cx="60" cy="60" r="60" fill="url(#g)"/>`;
export const cloudShade = () => `<defs>${radial('g', stop(0, '#1d3a2a', 0.2) + stop(0.6, '#1d3a2a', 0.12) + stop(1, '#1d3a2a', 0), '')}</defs><ellipse cx="150" cy="90" rx="148" ry="70" fill="url(#g)"/><ellipse cx="250" cy="80" rx="130" ry="60" fill="url(#g)"/>`;

/** A square of grass that fits against itself on every side. */
export function grass(size: number): string {
  startRandom(103);
  const patch = radial('patch', stop(0, '#a9d27a', 0.55) + stop(1, '#a9d27a', 0), '') + radial('shade', stop(0, '#4f8a3f', 0.3) + stop(1, '#4f8a3f', 0), '');
  const tufts = blades(1500, 0, size, 0, size, 15, ['#8fc263', '#6aa04a', '#79b054', '#a4d178', '#5f9544']);
  const spots = Array.from({ length: 9 }, (_, i) => `<circle cx="${f(between(0, size))}" cy="${f(between(0, size))}" r="${f(between(60, 130))}" fill="url(#${i % 2 ? 'patch' : 'shade'})"/>`).join('');
  // Repeat the drawing around itself, so whatever crosses one edge comes back in at the other.
  const around = [-size, 0, size].flatMap((x) => [-size, 0, size].map((y) => `<use href="#one" x="${x}" y="${y}"/>`)).join('');
  return `<defs>${patch}<g id="one">${spots}${tufts}</g></defs><rect width="${size}" height="${size}" fill="#7db557"/>${around}`;
}

const curve = (p: [number, number][]) => p.slice(1).reduce((d, [x, y], i) => { const [a, b] = p[i]; return `${d}C${(a + x) / 2} ${b} ${(a + x) / 2} ${y} ${x} ${y}`; }, `M${p[0][0]} ${p[0][1]}`);
/** Lies on the grass: gathering places, roads and the pond, at the places given in layout.ts. */
export function ground(): string {
  startRandom(107);
  const roads = [curve([[300, 660], [760, 640], [1200, 610], [1650, 625], [2100, 660]]), ...HOUSES.map((h) => `M${h.x} ${h.y + 20}Q${h.x + 24} 580 ${h.x} 645`), ...Object.values(ZONES).map((z) => `M${z.x} 645Q${z.x - 34} 770 ${z.x} 870`)].join('');
  const inZone = (z: Spot, k = 1) => { const a = between(0, Math.PI * 2), r = Math.sqrt(between(0, 1)) * k; return [z.x + Math.cos(a) * 335 * r, z.y + Math.sin(a) * 240 * r] as const; };
  const zone = (z: Spot, id: string) => `<ellipse cx="${z.x}" cy="${z.y}" rx="370" ry="272" fill="url(#${id})"/>`;
  const stubble = (z: Spot, n: number, colors: string[], h: number) => Array.from({ length: n }, () => { const [x, y] = inZone(z); return blades(1, x, x, y, y, h, [pick(colors)]); }).join('');
  const leaf = (z: Spot) => { const [x, y] = inZone(z, 0.95); return `<path d="M-8 0q8 -8 16 0q-8 8 -16 0z" fill="${pick(['#d08a3c', '#b8653a', '#8fae4d', '#e0b04a'])}" transform="translate(${f(x)} ${f(y)}) rotate(${f(between(0, 180))})"/>`; };
  const chip = (z: Spot) => { const [x, y] = inZone(z, 0.95); return `<rect x="-6" y="-4" width="${f(between(7, 15))}" height="${f(between(5, 9))}" rx="2.5" fill="${pick(['#c9654a', '#b9553f', '#e2b08c', '#d9c3a4'])}" transform="translate(${f(x)} ${f(y)}) rotate(${f(between(-40, 40))})"/>`; };
  const pebble = (x: number, y: number) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(between(3, 8))}" ry="${f(between(2, 4.5))}" fill="${pick(['#a98352', '#f4e3bb', '#b99768', '#d8c39a'])}" opacity=".85"/>`;
  const { x, y, rx, ry } = POND;
  const lily = (a: number, b: number, k: number, bloom = false) => `<g transform="translate(${x + a} ${y + b}) scale(${k})"><path d="M0 0L20 -7A22 12 0 1 0 21 6z" fill="#5f9f4b"/><path d="M0 0L-16 -6M0 0L-14 7M0 0L4 11" stroke="#a9d27a" stroke-width="1.6"/>${bloom ? '<g transform="translate(-4 -5) scale(.8)"><path d="M0 4q-14 -4 -10 -12q7 0 10 12zM0 4q14 -4 10 -12q-7 0 -10 12zM0 4q-7 -10 0 -17q7 7 0 17z" fill="#f7b3c6"/></g>' : ''}</g>`;
  const reed = (a: number, b: number) => `<g transform="translate(${x + a} ${y + b})">${blades(7, -14, 14, 0, 4, 44, ['#4f843c', '#6fa64b', '#3f7340'])}<path d="M-4 0q2 -26 0 -46M8 2q0 -22 4 -38" stroke="#4f843c" stroke-width="2.4" fill="none"/><path d="M-4 -44v-14M12 -36v-12" stroke="#7a4a2a" stroke-width="6" stroke-linecap="round"/></g>`;
  return `<defs>${SOFT}${radial('hay', stop(0, '#ecd07a') + stop(0.72, '#dfbd62') + stop(1, '#dfbd62', 0), '')}${radial('wood', stop(0, '#5f8f45') + stop(0.72, '#64974a') + stop(1, '#64974a', 0), '')}${radial('clay', stop(0, '#dcaa80') + stop(0.72, '#d09a70') + stop(1, '#d09a70', 0), '')}
    ${radial('water', stop(0, '#9adbe6') + stop(0.55, '#58b1cd') + stop(1, '#2f83a8'), 'cx=".42" cy=".3" r=".8"')}</defs>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${roads}" stroke="#5a7d38" stroke-width="92" opacity=".45" filter="url(#soft)"/><path d="${roads}" stroke="#b98d57" stroke-width="80"/><path d="${roads}" stroke="#dcbd87" stroke-width="70" filter="url(#soft2)"/><path d="${roads}" stroke="#ead3a0" stroke-width="40" opacity=".75" filter="url(#soft)"/></g>
    ${zone(ZONES.straw, 'hay')}${zone(ZONES.wood, 'wood')}${zone(ZONES.brick, 'clay')}
    ${stubble(ZONES.straw, 1500, ['#f6e09a', '#c9983c', '#e9c766', '#b98330'], 24)}${stubble(ZONES.wood, 800, ['#4f843c', '#7fb356', '#3f7340'], 20)}${Array.from({ length: 130 }, () => leaf(ZONES.wood)).join('')}${Array.from({ length: 190 }, () => chip(ZONES.brick)).join('')}${stubble(ZONES.brick, 160, ['#7fb356', '#94c763'], 14)}
    ${Array.from({ length: 330 }, () => { const px = between(300, 2100); return pebble(px, roadY(px) + between(-30, 30)); }).join('')}${Array.from({ length: 700 }, () => { const px = between(285, 2115), side = between(0, 1) < 0.5 ? -40 : 44; const ry2 = roadY(px) + side; return nearBranch(px) ? '' : blades(1, px, px, ry2 - 3, ry2 + 5, 20, GRASS); }).join('')}
    <ellipse cx="${x}" cy="${y + 4}" rx="${rx + 22}" ry="${ry + 18}" fill="#5a7d38" opacity=".5" filter="url(#soft)"/><ellipse cx="${x}" cy="${y}" rx="${rx + 13}" ry="${ry + 11}" fill="#d8b981"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#water)"/>
    <path d="M${x - 118} ${y - 30}q60 -44 150 -38" stroke="#e8fbff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".7" filter="url(#soft2)"/><g fill="none" stroke="#d6f3f8" stroke-width="2.4" stroke-linecap="round" opacity=".75"><path d="M${x - 60} ${y - 8}q22 -9 46 0M${x + 26} ${y + 20}q20 -8 42 0M${x - 30} ${y + 46}q18 -7 38 0M${x + 40} ${y - 30}q16 -7 34 0"/></g>
    ${Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * Math.PI * 2; return `<ellipse cx="${f(x + Math.cos(a) * (rx + 8))}" cy="${f(y + Math.sin(a) * (ry + 7))}" rx="${f(between(8, 14))}" ry="${f(between(5, 9))}" fill="${pick(['#c9c1b3', '#a9a194', '#ded7c9'])}"/>`; }).join('')}${lily(-76, 26, 1, true)}${lily(-44, 44, 0.75)}${lily(84, -16, 0.9)}${lily(64, 40, 0.8, true)}${reed(-138, 12)}${reed(-120, -34)}${reed(136, 34)}${reed(126, -30)}`;
}
/** Height of the main road; the same line as the first road above. */
function roadY(x: number): number {
  const p = [[300, 660], [760, 640], [1200, 610], [1650, 625], [2100, 660]];
  const i = Math.max(0, Math.min(3, p.findIndex((q) => q[0] > x) - 1));
  const u = Math.max(0, Math.min(1, (x - p[i][0]) / (p[i + 1][0] - p[i][0])));
  return p[i][1] + (p[i + 1][1] - p[i][1]) * u * u * (3 - 2 * u);
}
const nearBranch = (x: number) => [...HOUSES, ...Object.values(ZONES)].some((s) => Math.abs(s.x - x) < 52);

export const GROUND = { w: WORLD.width, h: WORLD.height };

/** 1180 x 760: sky, hills and a meadow, behind the title and the building game. */
export function view(): string {
  startRandom(109);
  const cloud = (x: number, y: number, k: number) => `<g transform="translate(${x} ${y}) scale(${k})" filter="url(#soft2)"><path d="M-90 20q-30 -4 -20 -26q12 -18 34 -10q8 -34 46 -30q18 -24 48 -8q18 10 16 28q36 -6 44 18q6 24 -22 28z" fill="#fff"/><path d="M-90 20q-30 -4 -20 -20q30 16 84 8q60 -6 102 2q20 -2 24 -8q0 16 -24 18z" fill="#c9d9e6" opacity=".7"/></g>`;
  const at = (x: number, y: number, k: number, shade: Shade) => `<g transform="translate(${x} ${y}) scale(${k}) translate(-105 -258)"><ellipse cx="112" cy="256" rx="82" ry="13" fill="url(#shadow)"/>${treeBody(shade)}</g>`;
  const far: Shade = ['#5f9166', '#74a673', '#9cc487'];
  return `${defs(BARK + linear('sky', stop(0, '#6fb4dc') + stop(0.6, '#cfe7ea') + stop(1, '#ffeccb')) + radial('sun', stop(0, '#fff8dc', 0.95) + stop(0.3, '#ffe9a8', 0.5) + stop(1, '#ffe9a8', 0), '')
    + linear('hill1', stop(0, '#a9c9c2') + stop(1, '#c3dcc4')) + linear('hill2', stop(0, '#86b58c') + stop(1, '#a8cd94')) + linear('hill3', stop(0, '#8fc066') + stop(0.5, '#6da24c') + stop(1, '#47753a')))}
    <rect width="1180" height="760" fill="url(#sky)"/><circle cx="210" cy="110" r="300" fill="url(#sun)"/><circle cx="210" cy="110" r="36" fill="#fffbe6"/>${cloud(540, 90, 1)}${cloud(930, 150, 0.75)}${cloud(60, 220, 0.55)}
    <path d="M0 360q160 -120 330 -40q150 -110 330 -10q180 -110 330 -10q110 -60 190 0v200H0z" fill="url(#hill1)"/><path d="M0 410q220 -90 450 -20q260 -90 480 0q140 -50 250 -10v200H0z" fill="url(#hill2)"/>
    <g opacity=".85">${[40, 120, 215, 400, 640, 705, 1010, 1085, 1150].map((x, i) => at(x, 428 + (i % 3) * 5, 0.34, far)).join('')}</g><path d="M0 450q300 -50 620 -22q320 -30 560 10v322H0z" fill="url(#hill3)"/>
    ${blades(700, 0, 1180, 450, 570, 13, ['#a2cd6f', '#5c9043', '#7fb356'])}${at(70, 560, 1.2, LEAVES[0])}${at(1110, 545, 1.1, LEAVES[1])}${blades(1700, 0, 1180, 570, 765, 25, GRASS)}
    ${Array.from({ length: 40 }, () => { const y = between(590, 745); return `<g transform="translate(${f(between(10, 1170))} ${f(y)}) scale(${f((y - 380) / 520)})">${petals(pick(FLOWERS))}</g>`; }).join('')}`;
}
