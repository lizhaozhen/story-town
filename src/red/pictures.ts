/** Original pictures of the forest: houses, the ground, the stream, and everything in the small games. */
import { between, blades, f, linear, pick, radial, startRandom, stop, strokes } from '../game/pictures/brush';
import { BARK, FLOWERS, GRASS, LEAVES, crown, petals, treeBody, type Shade } from '../game/pictures/nature';
import { defs, shadow } from '../magic/pictures';
import { FORD, PATH, STREAM } from './layout';
import { RED_WORLD } from './story';

const WARM = linear('window', stop(0, '#fff6c4') + stop(1, '#f2b95c'));
const ROOFS = { home: ['#ef8a5c', '#a83a2c', '#ffd2b4'], grandma: ['#a08cd0', '#57458a', '#dccff5'] } as const;

/** 360 x 340: a cottage with a tiled roof; Grandma's stands under a big oak tree. */
export function cottage(who: keyof typeof ROOFS): string {
  startRandom(who === 'home' ? 401 : 409);
  const [light, dark, edge] = ROOFS[who];
  let tiles = '';
  for (let y = 84, row = 0; y < 196; y += 20, row++) for (let x = row % 2 ? 6 : 20; x < 350; x += 28) tiles += `<path d="M${x} ${y}q14 14 28 0" stroke="${row % 2 ? edge : dark}" stroke-width="2.600" fill="none" opacity=".55"/>`;
  const stones = Array.from({ length: 26 }, () => `<ellipse cx="${f(between(78, 282))}" cy="${f(between(210, 320))}" rx="${f(between(8, 14))}" ry="${f(between(5, 8))}" fill="${pick(['#e6d5b4', '#d6c19a', '#f5e8cd'])}"/>`).join('');
  const pane = (x: number) => `<circle cx="${x}" cy="246" r="25" fill="#7a4a2a"/><circle cx="${x}" cy="246" r="19" fill="url(#window)"/><path d="M${x - 19} 246h38M${x} 227v38" stroke="#7a4a2a" stroke-width="4"/><path d="M${x - 30} 274h60v12q-30 6 -60 0z" fill="#8c5a30"/>${[-20, -7, 7, 20].map((d, i) => `<circle cx="${x + d}" cy="${270 + (i % 2) * 3}" r="6" fill="${['#e8657f', '#fff', '#f6b84e', '#8fa8ea'][i]}"/>`).join('')}`;
  return `${defs(BARK + WARM + linear('roof', stop(0, light) + stop(1, dark)) + linear('wall', stop(0, '#fff6e0') + stop(1, '#dcc49a')) + linear('door', who === 'home' ? stop(0, '#6aa3cf') + stop(1, '#2f618e') : stop(0, '#8fbf6a') + stop(1, '#44713a')) + '<clipPath id="roof-cut"><path d="M180 66Q110 84 24 190Q24 208 46 206H314Q336 208 336 190Q250 84 180 66z"/></clipPath>')}${shadow(184, 328, 168, 13)}
  ${who === 'grandma' ? `<path d="M236 326q20 -130 4 -210l30 -50l44 40q-10 120 18 220q-50 12 -96 0z" fill="url(#bark)"/>${crown(238, 76, 112, 70, LEAVES[1], 1.5)}${crown(110, 64, 92, 56, LEAVES[0], 1.2)}` : '<path d="M252 130V52h38v100z" fill="#b9553f"/><path d="M246 46h50v14h-50z" fill="#d9d2c4"/><path d="M252 82h38M252 104h38M270 60v22M262 82v22" stroke="#e2cdb4" stroke-width="2.600"/>'}
  <path d="M62 190h236v132q-118 10 -236 0z" fill="url(#wall)"/>${stones}<path d="M62 190h236v22H62z" fill="#3a1f0c" opacity=".2"/>
  <path d="M180 66Q110 84 24 190Q24 208 46 206H314Q336 208 336 190Q250 84 180 66z" fill="url(#roof)"/><g clip-path="url(#roof-cut)">${tiles}</g><path d="M30 190Q112 90 176 72" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".4" fill="none"/>
  <path d="M146 324v-72q2 -36 34 -36q32 0 34 36v72z" fill="#7a4a2a"/><path d="M153 324v-71q2 -30 27 -30q25 0 27 30v71z" fill="url(#door)"/><path d="M171 226v98M189 226v98" stroke="#2f1a0c" stroke-width="2" opacity=".3"/><circle cx="198" cy="278" r="4.500" fill="#ffd968"/>${who === 'home' ? '<path d="M180 262c-13 -11 -5 -18 0 -11c5 -7 13 0 0 11z" fill="#fff3bf"/>' : '<circle cx="180" cy="250" r="12" fill="none" stroke="#5f9f43" stroke-width="6"/><circle cx="172" cy="243" r="3.400" fill="#e8657f"/><circle cx="188" cy="256" r="3.400" fill="#e8657f"/>'}
  ${pane(106)}${pane(254)}${blades(70, 20, 144, 322, 332, 18, GRASS)}${blades(70, 216, 344, 322, 332, 18, GRASS)}`;
}

/** 160 x 150: three of them, each with its own cap. */
export const mushroomHouse = (i: number) => {
  startRandom(443 + i);
  const [a, b] = [['#f48a78', '#b5332f'], ['#8fb8ea', '#3f68a8'], ['#ffd27a', '#d98a2a']][i];
  return `${defs(WARM + radial('cap', stop(0, a) + stop(1, b)) + linear('stem', stop(0, '#fffaf0') + stop(1, '#dcc9a6')))}${shadow(82, 140, 62, 9)}<path d="M50 70h60q12 44 6 68q-36 8 -72 0q-6 -24 6 -68z" fill="url(#stem)"/><path d="M8 78Q14 12 80 8Q146 12 152 78Q80 98 8 78z" fill="url(#cap)"/><g fill="#fff8ea"><circle cx="48" cy="46" r="10"/><circle cx="86" cy="30" r="8"/><circle cx="116" cy="54" r="11"/><circle cx="74" cy="66" r="7"/></g><path d="M66 139v-24q1 -14 14 -14q13 0 14 14v24z" fill="#7a4a2a"/><circle cx="88" cy="122" r="2.600" fill="#ffd968"/><circle cx="104" cy="106" r="7" fill="url(#window)" stroke="#7a4a2a" stroke-width="2.600"/>${blades(26, 30, 130, 136, 144, 13, GRASS)}`;
};

/** 48 x 64: blue bells. */
export const bellflower = () => `${defs(linear('bell', stop(0, '#b9c8ff') + stop(1, '#5a6fd0')))}${shadow(24, 59, 15, 3)}<path d="M22 60Q18 30 30 8M21 40q-10 -4 -11 -12M23 26q12 0 14 8" stroke="#4c7a35" stroke-width="3" fill="none" stroke-linecap="round"/>${[[10, 28], [37, 34], [31, 8]].map(([x, y]) => `<path d="M${x - 9} ${y + 16}q1 -17 9 -17q8 0 9 17l-4 -3l-5 4l-5 -4z" fill="url(#bell)" stroke="#4253a8" stroke-width="1.400"/><circle cx="${x}" cy="${y + 15}" r="2" fill="#ffe27a"/>`).join('')}<path d="M21 56q-14 -2 -17 -13q14 0 17 13z" fill="#6fa64b"/>`;
/** 100 x 100. */
export const bouquet = () => `${defs(linear('bell', stop(0, '#b9c8ff') + stop(1, '#5a6fd0')))}<path d="M50 92L28 44M50 92L50 36M50 92L72 44M50 92L40 38M50 92L62 38" stroke="#4c7a35" stroke-width="3.400"/>${[[24, 22], [50, 10], [76, 22], [37, 34], [63, 34]].map(([x, y]) => `<path d="M${x - 13} ${y + 22}q1 -24 13 -24q12 0 13 24l-6 -4l-7 5l-7 -5z" fill="url(#bell)" stroke="#4253a8" stroke-width="1.800"/><circle cx="${x}" cy="${y + 21}" r="3" fill="#ffe27a"/>`).join('')}<path d="M36 66h28l-6 12h-16z" fill="#e0633a"/><path d="M50 72q-18 -12 -20 0q2 12 20 0q18 12 20 0q-2 -12 -20 0z" fill="#ff9a72"/>`;
/** 80 x 80. */
export const strawberry = () => `${defs(radial('s', stop(0, '#ff9a8a') + stop(0.5, '#e2372f') + stop(1, '#9c1622')))}${shadow(41, 74, 22, 4)}<path d="M40 74Q8 54 14 30Q24 16 40 24Q56 16 66 30Q72 54 40 74z" fill="url(#s)"/><g fill="#ffe08a">${[[28, 38], [42, 36], [55, 40], [33, 50], [48, 52], [40, 63]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.900" ry="2.900"/>`).join('')}</g><path d="M40 24q-20 8 -24 -4q12 -2 15 -6q-1 -8 9 -4q10 -4 9 4q3 4 15 6q-4 12 -24 4z" fill="#5f9f43"/><path d="M40 12q0 -8 6 -9" stroke="#4c7a35" stroke-width="3.400" fill="none" stroke-linecap="round"/>`;
/** 80 x 80. */
export const ladybird = () => `${defs(radial('l', stop(0, '#ff8a72') + stop(0.6, '#d9342f') + stop(1, '#8f1a24')))}${shadow(40, 70, 28, 5)}<path d="M28 22q-6 -12 -12 -12M52 22q6 -12 12 -12" stroke="#2b1a12" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="40" cy="26" r="15" fill="#2b1a12"/><path d="M12 50q0 -26 28 -26q28 0 28 26q0 22 -28 22q-28 0 -28 -22z" fill="url(#l)"/><path d="M40 26v46" stroke="#2b1a12" stroke-width="3"/><g fill="#2b1a12"><circle cx="26" cy="42" r="5"/><circle cx="54" cy="42" r="5"/><circle cx="25" cy="58" r="4.500"/><circle cx="55" cy="58" r="4.500"/></g><circle cx="34" cy="20" r="4" fill="#fff"/><circle cx="46" cy="20" r="4" fill="#fff"/><circle cx="35" cy="21" r="2" fill="#2b1a12"/><circle cx="45" cy="21" r="2" fill="#2b1a12"/>`;

const slab = (x: number, y: number, rx = 34, ry = 20) => `<ellipse cx="${x}" cy="${y + 7}" rx="${rx}" ry="${ry}" fill="#5f5a54"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#slab)"/><path d="M${x - rx * 0.6} ${y - ry * 0.35}q${rx * 0.4} ${-ry * 0.4} ${rx * 0.8} ${-ry * 0.3}" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>`;
const SLAB = radial('slab', stop(0, '#efe9dd') + stop(0.7, '#b9b1a4') + stop(1, '#8a8378'));
/** 170 x 80: the stones in the stream on the map. */
export const ford = () => `${defs(SLAB)}${[[22, 42, 20], [56, 34, 19], [88, 46, 20], [120, 35, 19], [150, 44, 20]].map(([x, y, r]) => slab(x, y, r, 13)).join('')}`;
/** 100 x 70: one stone in the game. */
export const hopStone = () => `${defs(SLAB)}<ellipse cx="50" cy="46" rx="48" ry="22" fill="#d6f3f8" opacity=".5"/>${slab(50, 32, 42, 24)}`;
/** 200 x 130: the little bridge that Ash repairs. */
export const bridge = () => `${defs(linear('plank', stop(0, '#e6b97f') + stop(1, '#a96c38')) + BARK)}<path d="M4 76Q100 30 196 76v22Q100 54 4 98z" fill="#7a4a2a"/>${Array.from({ length: 11 }, (_, i) => { const x = 8 + i * 17, y = 76 - Math.sin(((x + 8) / 200) * Math.PI) * 23; return `<path d="M${x} ${f(y - 14)}h15v34h-15z" fill="url(#plank)" stroke="#7a4a1c" stroke-width="1.800"/>`; }).join('')}<g stroke="url(#bark)" stroke-width="8" stroke-linecap="round" fill="none"><path d="M10 82v-44M100 58v-46M190 82v-44"/></g><path d="M10 42Q100 -10 190 42" stroke="#8a5a34" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M10 102v-26M100 82v-22M190 102v-26" stroke="#5b3b27" stroke-width="8" stroke-linecap="round"/><path d="M8 98Q100 52 192 98" stroke="#c98f5c" stroke-width="5" fill="none"/>`;
/** 300 x 170: a cloth on the grass with everything for everybody. */
export const picnic = () => `${defs()}${shadow(150, 150, 140, 14)}<path d="M50 30h200l44 112q-144 18 -288 0z" fill="#fff8ee"/><g stroke="#e0554a" stroke-width="13" opacity=".7"><path d="M44 52h212M30 86h240M14 124h272"/><path d="M90 30L60 148M138 30L126 152M186 30L200 150M224 30L256 146" stroke-width="11"/></g><g transform="translate(106 22) scale(.9)">${cakeBody()}</g><circle cx="62" cy="106" r="17" fill="#fff" stroke="#c9d3e6" stroke-width="3"/><circle cx="232" cy="104" r="17" fill="#fff" stroke="#c9d3e6" stroke-width="3"/>${biscuitBody(62, 104, 9)}${biscuitBody(232, 102, 9)}`;

function cakeBody() { return '<path d="M10 52q40 -16 80 0v30q-40 16 -80 0z" fill="#f6d08c"/><path d="M10 64q40 14 80 0" stroke="#e8657f" stroke-width="6" fill="none"/><path d="M8 48q0 -20 42 -20q42 0 42 20q-2 14 -10 8q-5 -5 -9 4q-4 9 -10 0q-5 -7 -11 2q-5 9 -11 0q-5 -8 -10 0q-5 7 -9 -2q-4 -7 -8 -2q-6 2 -6 -10z" fill="#fff6f0"/><path d="M50 36q-15 -9 -11 -20q5 -6 11 -2q6 -4 11 2q4 11 -11 20z" fill="#e2372f"/><path d="M50 16q-8 2 -10 -4q7 0 10 -4q3 4 10 4q-2 6 -10 4z" fill="#5f9f43"/>'; }
function biscuitBody(x: number, y: number, r: number) { return `<circle cx="${x}" cy="${y}" r="${r}" fill="#e6ad62" stroke="#b1722f" stroke-width="${r * 0.14}"/>${[[-0.35, -0.3], [0.3, -0.35], [0.05, 0.1], [-0.4, 0.35], [0.45, 0.3]].map(([a, b]) => `<circle cx="${f(x + a * r)}" cy="${f(y + b * r)}" r="${f(r * 0.15)}" fill="#6a3d1c"/>`).join('')}`; }
/** All 100 x 100. */
export const THINGS = {
  cake: () => `${defs()}${shadow(50, 90, 44)}${cakeBody()}`,
  biscuit: () => biscuitBody(50, 50, 40),
  honey: () => `${defs(linear('h', stop(0, '#ffd76a') + stop(1, '#e08a1e')))}${shadow(50, 92, 36)}<path d="M22 34q-10 30 2 54q26 8 52 0q12 -24 2 -54z" fill="url(#h)"/><path d="M26 42q-6 20 0 38" stroke="#fff3bf" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M18 18h64v17h-64z" fill="#c4533f"/><path d="M18 35l8 8l8 -8l8 8l8 -8l8 8l8 -8l8 8l8 -8z" fill="#c4533f"/><path d="M38 54h24l8 11l-8 11h-24l-8 -11z" fill="#fff6e0" stroke="#b1722f" stroke-width="2"/>`,
  tea: () => `${defs(linear('t', stop(0, '#ffffff') + stop(1, '#c9d9ea')))}${shadow(50, 90, 42)}<path d="M76 46q22 -2 18 18q-4 14 -24 14" stroke="#c9d9ea" stroke-width="7" fill="none"/><path d="M14 40h66q2 46 -20 48h-26q-22 -2 -20 -48z" fill="url(#t)"/><ellipse cx="47" cy="40" rx="33" ry="8" fill="#d98f3a"/><path d="M34 28q-8 -8 0 -15M50 26q-8 -9 0 -18M64 28q-8 -8 0 -15" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M47 76c-15 -12 -6 -21 0 -12c6 -9 15 0 0 12z" fill="#e8657f"/>`,
  whistle: () => `${defs(linear('w', stop(0, '#ffe08a') + stop(1, '#d08a24')))}${shadow(50, 90, 34)}<path d="M62 30q-30 -34 -48 -12" stroke="#c4392c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M44 30h48v20h-20q-2 32 -32 32q-28 -2 -28 -28q2 -24 32 -24z" fill="url(#w)" stroke="#a9671b" stroke-width="2.600"/><circle cx="40" cy="55" r="12" fill="#a9671b"/><circle cx="43" cy="57" r="6.500" fill="#fff3bf"/><path d="M62 30h12v9h-12z" fill="#7a4a1c"/>`,
  basketful: () => `${defs(linear('k', stop(0, '#e9b96c') + stop(1, '#a96c2c')))}${shadow(50, 92, 42)}<path d="M18 52q0 -46 32 -46q32 0 32 46" stroke="#8a5a2c" stroke-width="7" fill="none"/><path d="M34 46q-2 -20 16 -20q18 0 16 20z" fill="#e2372f"/><path d="M8 48h84l-10 40q-32 9 -64 0z" fill="url(#k)"/><path d="M11 61h78M15 75h70M28 50l5 41M50 50v43M72 50l-5 41" stroke="#8a5a2c" stroke-width="2.600" opacity=".6"/><path d="M6 50q20 -18 44 -10q24 -8 44 10l-12 9l-14 -8l-18 9l-18 -9l-14 8z" fill="#fff" stroke="#e3c6c0" stroke-width="2"/>`,
  moonberry: () => `${defs(radial('n', stop(0, '#3e4a86') + stop(1, '#252c5c')))}<circle cx="50" cy="50" r="46" fill="url(#n)"/><path d="M62 14a34 34 0 1 0 22 52a28 28 0 0 1 -22 -52z" fill="#ffe89a"/><path d="M44 74Q26 62 30 48Q36 42 44 46Q52 42 58 48Q62 62 44 74z" fill="#e2372f"/><path d="M44 47q-10 3 -12 -3q9 -1 12 -5q3 4 12 5q-2 6 -12 3z" fill="#5f9f43"/>`,
  sunbanana: () => `${defs(radial('n', stop(0, '#bfe6f7') + stop(1, '#6fb4dc')))}<circle cx="50" cy="50" r="46" fill="url(#n)"/><circle cx="38" cy="38" r="17" fill="#ffd24a"/><path d="M38 12v-5M12 38h-5M19 19l-4 -4M57 19l4 -4" stroke="#ffd24a" stroke-width="5" stroke-linecap="round"/><path d="M34 62q24 10 40 -22l7 3q-4 44 -44 36q-10 -6 -3 -17z" fill="#ffe27a" stroke="#c98f2c" stroke-width="2.600"/>`,
  starmelon: () => `${defs(radial('n', stop(0, '#7a63b0') + stop(1, '#43356e')))}<circle cx="50" cy="50" r="46" fill="url(#n)"/><path d="M50 10l5 11l12 1l-9 8l3 12l-11 -6l-11 6l3 -12l-9 -8l12 -1z" fill="#ffe89a"/><path d="M18 54h64q-6 30 -32 30q-26 0 -32 -30z" fill="#4f8f43"/><path d="M25 54h50q-6 22 -25 22q-19 0 -25 -22z" fill="#f0604f"/><path d="M40 62v4M50 66v4M60 62v4" stroke="#2b1a12" stroke-width="3" stroke-linecap="round"/>`,
  wardrobe: () => `${defs(linear('d', stop(0, '#c98f5c') + stop(1, '#7d4c26')))}${shadow(50, 94, 40)}<path d="M16 12q34 -14 68 0v80h-68z" fill="url(#d)"/><path d="M22 20h26v64h-26zM52 20h26v64h-26z" fill="#b0733f" stroke="#6a3d1c" stroke-width="2.600"/><circle cx="45" cy="54" r="3" fill="#ffd968"/><circle cx="55" cy="54" r="3" fill="#ffd968"/><path d="M35 46c-9 -7 -3 -12 0 -7c3 -5 9 0 0 7zM65 46c-9 -7 -3 -12 0 -7c3 -5 9 0 0 7z" fill="#f5d28a"/>`,
  chest: () => `${defs(linear('d', stop(0, '#8fb8d0') + stop(1, '#3f6f90')))}${shadow(50, 88, 44)}<path d="M8 48q0 -28 42 -28q42 0 42 28z" fill="url(#d)"/><path d="M8 50h84v36h-84z" fill="url(#d)"/><path d="M8 50h84" stroke="#2c4a58" stroke-width="4"/><path d="M24 24v62M76 24v62" stroke="#ffd968" stroke-width="5"/><path d="M43 46h14v14h-14z" fill="#ffd968" stroke="#a9671b" stroke-width="2"/>`,
  clock: () => `${defs(linear('d', stop(0, '#b9683c') + stop(1, '#6a3320')))}${shadow(50, 95, 28)}<path d="M28 14q22 -16 44 0v78h-44z" fill="url(#d)"/><circle cx="50" cy="32" r="16" fill="#fff8e4" stroke="#ffd968" stroke-width="3"/><path d="M50 22v10l7 5" stroke="#4d3327" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M37 54h26v32h-26z" fill="#3b2016"/><path d="M50 54v18" stroke="#ffd968" stroke-width="2.600"/><circle cx="50" cy="75" r="6" fill="#ffd968"/>`,
  plate: () => `${defs(radial('p', stop(0, '#ffffff') + stop(1, '#c6d2e6')))}${shadow(50, 72, 46)}<ellipse cx="50" cy="60" rx="46" ry="20" fill="url(#p)"/><ellipse cx="50" cy="58" rx="31" ry="12" fill="none" stroke="#8fa8d0" stroke-width="2"/>`,
};

/** 1180 x 760: between the trees, behind the story book. */
export function forest(): string {
  startRandom(419);
  const at = (x: number, y: number, k: number, shade: Shade) => `<g transform="translate(${x} ${y}) scale(${k}) translate(-105 -258)">${treeBody(shade)}</g>`;
  const far: Shade = ['#6fa07a', '#86b58c', '#a9cf9c'];
  return `${defs(BARK + linear('sky', stop(0, '#cfeadf') + stop(1, '#fff3cf')) + linear('lawn', stop(0, '#8fc066') + stop(1, '#47753a')) + linear('way', stop(0, '#ead3a0') + stop(1, '#c9a468')))}<rect width="1180" height="760" fill="url(#sky)"/>
  <g opacity=".8">${[30, 150, 270, 400, 520, 660, 790, 910, 1040, 1150].map((x, i) => at(x, 440 + (i % 3) * 10, 0.95, far)).join('')}</g><path d="M0 430q300 -40 600 -14q320 -20 580 14v330H0z" fill="url(#lawn)"/>
  <path d="M560 426q70 60 -20 130q-130 90 -190 210h430q10 -140 -60 -210q-80 -70 -100 -130z" fill="url(#way)"/>${at(150, 590, 1.9, LEAVES[0])}${at(1040, 600, 2, LEAVES[2])}${at(360, 480, 1, LEAVES[1])}${at(850, 486, 1.05, LEAVES[0])}
  ${blades(900, 0, 400, 560, 765, 24, GRASS)}${blades(800, 790, 1180, 560, 765, 24, GRASS)}${Array.from({ length: 34 }, (_, i) => `<g transform="translate(${f(i % 2 ? between(10, 340) : between(840, 1170))} ${f(between(600, 745))}) scale(.62)">${petals(pick(FLOWERS))}</g>`).join('')}
  <path d="M380 0L250 760h210L520 0zM700 0l-20 760h170L800 0z" fill="#fffbe0" opacity=".16"/>`;
}
/** 1180 x 760: Grandma's room. */
export function bedroom(): string {
  startRandom(421);
  return `${defs(linear('w', stop(0, '#f8ead2') + stop(1, '#e9cfa6')) + linear('fl', stop(0, '#c08a55') + stop(1, '#8a5a30')) + linear('sky', stop(0, '#8fcdea') + stop(1, '#e6f5df')))}<rect width="1180" height="520" fill="url(#w)"/>${Array.from({ length: 60 }, (_, i) => `<g transform="translate(${(i % 12) * 104 + (Math.floor(i / 12) % 2) * 52} ${40 + Math.floor(i / 12) * 100}) scale(.5)" opacity=".5">${petals('#e9a3b8')}</g>`).join('')}
  <rect y="510" width="1180" height="250" fill="url(#fl)"/>${[560, 620, 690].map((y) => `<path d="M0 ${y}h1180" stroke="#6a3d1c" stroke-width="3" opacity=".5"/>`).join('')}<path d="M0 500h1180v18H0z" fill="#fffaf0"/>
  <ellipse cx="590" cy="660" rx="430" ry="76" fill="#c96f8e"/><ellipse cx="590" cy="660" rx="380" ry="62" fill="none" stroke="#ffe9ee" stroke-width="7" stroke-dasharray="20 14"/>
  <rect x="470" y="80" width="240" height="240" rx="16" fill="#fff"/><rect x="486" y="96" width="208" height="208" rx="8" fill="url(#sky)"/><path d="M486 260q100 -60 208 -6v50h-208z" fill="#8fc066"/><path d="M590 96v208M486 200h208" stroke="#fff" stroke-width="12"/><path d="M450 70h80q-6 140 -80 250zM730 70h-80q6 140 80 250z" fill="#b9a2dc"/><path d="M430 62h320" stroke="#8a5a34" stroke-width="14" stroke-linecap="round"/>`;
}

const road = `M${PATH[0].x} ${PATH[0].y}${PATH.slice(1).map((b, i) => { const a = PATH[i]; return i === PATH.length - 2 || i === 0 ? `Q${a.x + (i ? 130 : -20)} ${i ? a.y - 20 : b.y} ${b.x} ${b.y}` : `C${(a.x + b.x) / 2} ${a.y} ${(a.x + b.x) / 2} ${b.y} ${b.x} ${b.y}`; }).join('')}`;
/** Lies on the grass: the shade of the forest, the meadow, the road and the stream. */
export function forestGround(): string {
  startRandom(431);
  const { width: w, height: h } = RED_WORLD;
  const bank = (d: number) => { const edge = (y: number) => STREAM.x + d + Math.sin(y / 70) * 9; let s = ''; for (let y = -20; y <= h + 20; y += 25) s += `${s ? 'L' : 'M'}${f(edge(y))} ${y}`; return s; };
  const water = (half: number) => `${bank(-half)}${bank(half).slice(1).split('L').reverse().map((p) => `L${p}`).join('')}z`;
  return `${defs(radial('dim', stop(0, '#2f5f35', 0.5) + stop(1, '#2f5f35', 0), '') + radial('sunny', stop(0, '#e3f0a0', 0.75) + stop(0.7, '#d6ea92', 0.45) + stop(1, '#d6ea92', 0), '') + linear('water', stop(0, '#58b1cd') + stop(0.5, '#9adbe6') + stop(1, '#4a9fc0'), 'x1="0" y1="0" x2="1" y2="0"'))}
  ${Array.from({ length: 46 }, (_, i) => { const top = i % 2; return `<ellipse cx="${f(between(0, w))}" cy="${f(top ? between(0, 260) : between(h - 200, h))}" rx="${f(between(140, 240))}" ry="${f(between(80, 130))}" fill="url(#dim)"/>`; }).join('')}<ellipse cx="1090" cy="920" rx="380" ry="200" fill="url(#sunny)"/>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${road}" stroke="#47703a" stroke-width="94" opacity=".45" filter="url(#soft)"/><path d="${road}" stroke="#b98d57" stroke-width="80"/><path d="${road}" stroke="#dcbd87" stroke-width="70"/><path d="${road}" stroke="#ead3a0" stroke-width="38" opacity=".75" filter="url(#soft)"/></g>
  <path d="${water(STREAM.half + 16)}" fill="#47703a" opacity=".5"/><path d="${water(STREAM.half + 6)}" fill="#d8b981"/><path d="${water(STREAM.half - 4)}" fill="url(#water)"/>
  ${strokes(120, ['#e8fbff', '#d6f3f8'], 3, 0.7, () => { const y = between(0, h); return `M${f(STREAM.x + between(-40, 34) + Math.sin(y / 70) * 9)} ${f(y)}q4 10 0 ${f(between(14, 30))}`; })}
  ${Array.from({ length: 90 }, (_, i) => { const y = between(0, h), side = i % 2 ? 1 : -1; return Math.abs(y - FORD.y) < 60 ? '' : `<ellipse cx="${f(STREAM.x + side * (STREAM.half + between(0, 9)) + Math.sin(y / 70) * 9)}" cy="${f(y)}" rx="${f(between(8, 14))}" ry="${f(between(6, 10))}" fill="${pick(['#c9c1b3', '#a9a194', '#ded7c9'])}"/>`; }).join('')}
  ${Array.from({ length: 26 }, (_, i) => { const y = (i + 0.5) * (h / 26), side = i % 2 ? 1 : -1; return Math.abs(y - FORD.y) < 90 ? '' : blades(8, STREAM.x + side * 80 - 12, STREAM.x + side * 80 + 12, y, y + 4, 34, ['#4f843c', '#6fa64b', '#3f7340']); }).join('')}`;
}
/** The mailbox of the postman, 90 x 130. */
export const mailbox = () => `${defs(BARK + linear('m', stop(0, '#f08a62') + stop(1, '#b5432f')))}${shadow(46, 124, 26, 5)}<path d="M39 124V62h13v62z" fill="url(#bark)"/><path d="M8 66V36q0 -28 28 -28h20q26 2 26 28v30z" fill="url(#m)"/><path d="M8 66V36q0 -22 18 -22q18 0 18 22v30z" fill="#8f3b2c"/><path d="M14 40h24v6h-24z" fill="#2f1a0c"/><path d="M62 34h22v-14h-10v14" fill="#ffd968" stroke="#a9671b" stroke-width="2"/>`;
