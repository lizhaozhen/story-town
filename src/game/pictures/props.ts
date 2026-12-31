/** Small animals and things for the story: guide bird, ducks, signs, the torn drawing, soup and patterns. */
import { SHADOW, SOFT, between, f, linear, pick, radial, startRandom, stop, strokes } from './brush';

const defs = (more = '') => `<defs>${SHADOW}${SOFT}${more}</defs>`;
const WOOD = linear('board', stop(0, '#e6b97f') + stop(1, '#b97f48')) + linear('bark', stop(0, '#a27850') + stop(1, '#5b3b27'), 'x1="0" y1="0" x2="1" y2="0"');
const eye = (x: number, y: number, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b1a12"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.4}" r="${r * 0.36}" fill="#fff"/>`;
const shadow = (cx: number, cy: number, rx: number, ry = rx * 0.17) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#shadow)"/>`;

/** 120 x 100. */
export const bird = (up: boolean) => `${defs(radial('blue', stop(0, '#a5d8f3') + stop(0.6, '#4a9cd0') + stop(1, '#2a5f92')))}<path d="M30 58L4 48l8 14l-8 12z" fill="#2a5f92"/><ellipse cx="60" cy="58" rx="36" ry="27" fill="url(#blue)"/><ellipse cx="66" cy="68" rx="24" ry="15" fill="#fff3d8"/><circle cx="86" cy="42" r="21" fill="url(#blue)"/><path d="M105 40l13 5l-13 6z" fill="#f0a52e"/>${eye(92, 38, 4.4)}<circle cx="84" cy="50" r="5" fill="#f28ba6" opacity=".6"/>
  <path d="${up ? 'M44 56Q26 24 40 4Q66 22 70 54z' : 'M44 52Q24 74 30 94Q58 86 70 58z'}" fill="#2f77ad"/><path d="${up ? 'M48 44q-8 -16 -6 -28M57 46q-2 -14 -8 -24' : 'M44 66q-6 10 -8 18M54 66q-4 10 -10 16'}" stroke="#a5d8f3" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;

const ducky = (body: string, dark: string, light: string) => radial('duck', stop(0, light) + stop(0.6, body) + stop(1, dark));
/** 160 x 130: Mother Duck on the water. */
export const duck = () => `${defs(ducky('#f3ead9', '#b9a88c', '#ffffff'))}<ellipse cx="78" cy="112" rx="66" ry="12" fill="#1d6a8c" opacity=".35"/><path d="M12 72Q4 58 10 48Q24 58 36 62Q70 54 98 74Q120 90 104 106Q60 122 26 104Q10 92 12 72z" fill="url(#duck)"/><path d="M36 82q24 -14 46 2q-10 18 -30 16q-12 -4 -16 -18z" fill="#dccdb1"/><path d="M44 86q12 8 26 4" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>
  <path d="M88 82Q84 52 96 36h22q8 30 -6 50z" fill="url(#duck)"/><circle cx="108" cy="36" r="24" fill="url(#duck)"/><path d="M128 34q18 0 22 8q-8 8 -24 4z" fill="#f0962e"/>${eye(114, 30, 4.4)}<path d="M90 60q14 8 28 0v8q-14 7 -30 0z" fill="#e8657f"/><circle cx="104" cy="44" r="5" fill="#f28ba6" opacity=".55"/><path d="M18 112q14 6 30 4M92 114q16 0 26 -6" stroke="#d6f3f8" stroke-width="3" stroke-linecap="round" fill="none"/>`;
/** 80 x 80. */
export const duckling = () => `${defs(ducky('#ffd64f', '#d99a22', '#fff0a8'))}${shadow(40, 73, 26)}<path d="M28 66l-6 8h10zM46 66l-2 8h10z" fill="#f0962e"/><path d="M10 48q-2 -8 4 -12q8 8 16 8q22 -4 32 8q2 16 -20 18q-28 2 -32 -22z" fill="url(#duck)"/><path d="M24 50q10 -6 20 0q-4 10 -14 10q-6 -2 -6 -10z" fill="#f0b838"/><circle cx="50" cy="28" r="18" fill="url(#duck)"/><path d="M48 11q0 -8 6 -9q-2 5 3 9z" fill="#ffd64f"/><path d="M66 26q10 1 12 6q-6 5 -14 2z" fill="#f0962e"/>${eye(55, 24, 3.6)}<circle cx="47" cy="34" r="4" fill="#f28ba6" opacity=".6"/>`;

/** 120 x 90: a pile of leaves with something in it, perhaps. */
export function leaves(): string {
  startRandom(131);
  const colors = ['#d08a3c', '#b8653a', '#e0b04a', '#c9772f', '#a4562f', '#e9c766'];
  let out = '';
  for (let i = 0; i < 150; i++) {
    const u = between(-1, 1), top = (1 - u * u) * 56, y = 78 - between(0, 1) * top;
    out += `<path d="M-9 0q9 -9 18 0q-9 9 -18 0z" fill="${pick(colors)}" transform="translate(${f(60 + u * 50)} ${f(y)}) rotate(${f(between(0, 180))})"/>`;
  }
  return `${defs()}${shadow(62, 79, 56, 9)}<path d="M8 78Q30 26 60 24Q92 26 112 78z" fill="#a4562f"/>${out}`;
}
export const leaf = () => '<path d="M4 20q16 -20 32 0q-16 20 -32 0z" fill="#d08a3c"/><path d="M4 20h30" stroke="#8c4f28" stroke-width="2"/>';
/** 100 x 80. */
export function hedgehog(): string {
  startRandom(137);
  return `${defs()}${shadow(50, 72, 40)}<path d="M8 62Q8 20 48 18Q82 20 84 60z" fill="#6b4a33"/>${strokes(130, ['#3f2a1c', '#a27850', '#d9b78c'], 2.4, 0.9, () => { const x = between(12, 74), y = between(26, 62); return `M${f(x)} ${f(y)}l${f((x - 62) / 6)} ${f(-9 + (62 - x) / 14)}`; })}<path d="M58 66Q56 40 76 40Q88 44 96 58Q94 68 82 68z" fill="#f0d2ab"/><circle cx="95" cy="58" r="4.4" fill="#2b1a12"/>${eye(79, 52, 3.8)}<circle cx="74" cy="60" r="4" fill="#f28ba6" opacity=".6"/><path d="M26 66h12v7h-12zM66 66h12v7h-12z" fill="#d9b78c"/>`;
}
/** 100 x 80. */
export const frog = () => `${defs(radial('frog', stop(0, '#c0e07a') + stop(0.6, '#7bb548') + stop(1, '#45792f')))}${shadow(50, 72, 40)}<ellipse cx="22" cy="62" rx="17" ry="11" fill="#5f9f3c"/><ellipse cx="78" cy="62" rx="17" ry="11" fill="#5f9f3c"/><ellipse cx="50" cy="50" rx="33" ry="24" fill="url(#frog)"/><circle cx="32" cy="24" r="12" fill="url(#frog)"/><circle cx="68" cy="24" r="12" fill="url(#frog)"/>${eye(32, 23, 6)}${eye(68, 23, 6)}<path d="M30 48q20 16 40 0" stroke="#2f5a30" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="26" cy="46" r="5" fill="#f28ba6" opacity=".6"/><circle cx="74" cy="46" r="5" fill="#f28ba6" opacity=".6"/>`;
/** 80 x 64. */
export const butterfly = () => `${defs(radial('wing', stop(0, '#ffe08a') + stop(0.6, '#f2a24a') + stop(1, '#d0603a')))}<path d="M40 34Q16 -6 6 16Q4 34 40 38zM40 34Q64 -6 74 16Q76 34 40 38z" fill="url(#wing)"/><path d="M40 38Q14 40 18 56Q32 62 40 42zM40 38Q66 40 62 56Q48 62 40 42z" fill="url(#wing)"/><circle cx="18" cy="20" r="4" fill="#fff6cf"/><circle cx="62" cy="20" r="4" fill="#fff6cf"/><path d="M40 24v26" stroke="#4d3327" stroke-width="5" stroke-linecap="round"/><path d="M40 24q-2 -10 -9 -13M40 24q2 -10 9 -13" stroke="#4d3327" stroke-width="2" fill="none"/>`;

/** 100 x 110: a white bubble with a small picture in it. */
const ICONS = {
  talk: '<g fill="#b9501f"><circle cx="30" cy="42" r="7"/><circle cx="50" cy="42" r="7"/><circle cx="70" cy="42" r="7"/></g>',
  build: '<path d="M46 34l10 8l-24 30l-10 -8z" fill="#a27850"/><path d="M36 22l12 -8l30 22l-9 13l-13 -9l-8 -8q-6 -2 -12 -10z" fill="#8f9bb0"/>',
  alert: '<path d="M50 16v32" stroke="#c4392c" stroke-width="13" stroke-linecap="round"/><circle cx="50" cy="69" r="7.5" fill="#c4392c"/>',
  home: '<path d="M50 72C6 42 26 10 50 32C74 10 94 42 50 72z" fill="#e8485f"/>',
  draw: '<path d="M22 66Q34 30 46 48T72 34" stroke="#f0962e" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M76 10l3 8l8 3l-8 3l-3 8l-3 -8l-8 -3l8 -3z" fill="#f5c542"/>',
  duck: '<g transform="translate(16 6) scale(.86)"><path d="M10 48q-2 -8 4 -12q8 8 16 8q22 -4 32 8q2 16 -20 18q-28 2 -32 -22z" fill="#f7c93e"/><circle cx="50" cy="28" r="18" fill="#ffd64f"/><path d="M66 26q10 1 12 6q-6 5 -14 2z" fill="#f0962e"/><circle cx="55" cy="24" r="3.6" fill="#2b1a12"/></g>',
};
export type BubbleIcon = keyof typeof ICONS;
export const BUBBLES = Object.keys(ICONS) as BubbleIcon[];
export const bubble = (icon: BubbleIcon) => `${defs()}<path d="M50 6Q94 6 94 44Q94 80 62 82L50 104L40 82Q6 80 6 44Q6 6 50 6z" fill="#3b2818" opacity=".3" filter="url(#soft2)" transform="translate(1 3)"/><path d="M50 4Q94 4 94 42Q94 78 62 80L50 100L40 80Q6 78 6 42Q6 4 50 4z" fill="#fffaf0" stroke="#d9b97f" stroke-width="3"/>${ICONS[icon]}`;

/** 110 x 150: a board with what is found down the road. */
export const sign = (picture: string) => `${defs(WOOD)}${shadow(56, 143, 34)}<path d="M48 144v-80h14v80z" fill="url(#bark)"/><rect x="6" y="8" width="98" height="70" rx="10" fill="url(#board)" stroke="#7a4a1c" stroke-width="3"/><path d="M16 22h34M58 66h36" stroke="#8c5a30" stroke-width="2" opacity=".5"/><svg x="25" y="13" width="60" height="60" viewBox="${picture}</svg><circle cx="14" cy="16" r="2.6" fill="#7a4a1c"/><circle cx="96" cy="16" r="2.6" fill="#7a4a1c"/>`;

/** 360 x 270: the wolf's old tent, patched and with a hole. */
export const tent = () => `${defs(WOOD + linear('cloth', stop(0, '#a9b3a0') + stop(1, '#68756a')) + linear('in', stop(0, '#2c2a2e') + stop(1, '#4b423c')))}${shadow(184, 252, 160, 15)}<path d="M180 22L34 246h292z" fill="url(#cloth)"/><path d="M180 22L250 246h76z" fill="#3c4a45" opacity=".3"/><path d="M180 78Q172 180 128 246h104Q188 180 180 78z" fill="url(#in)"/><path d="M180 78Q160 180 104 246h24Q172 180 180 78zM180 78Q200 180 256 246h-24Q188 180 180 78z" fill="#c8cfbd"/>
  <path d="M172 34L196 4M188 34L164 4" stroke="url(#bark)" stroke-width="9" stroke-linecap="round"/><path d="M34 246L10 262M326 246L350 262" stroke="#a27850" stroke-width="5" stroke-linecap="round"/><g stroke="#fff3cf" stroke-width="2.4" stroke-dasharray="6 5"><path d="M92 176l34 -8l6 30l-34 8z" fill="#c4533f"/><path d="M252 142l28 10l-8 28l-28 -10z" fill="#e8b65c"/></g><path d="M226 116l12 4l-4 12l8 6l-14 2l-10 -10z" fill="#2c2a2e"/>
  <g fill="#6b4a33" opacity=".6"><ellipse cx="180" cy="258" rx="8" ry="5"/><circle cx="171" cy="250" r="3"/><circle cx="180" cy="248" r="3"/><circle cx="189" cy="250" r="3"/></g>`;

/** 80 x 64: one torn piece of paper on the ground. */
export const paper = () => `${defs()}${shadow(42, 56, 30, 6)}<path d="M10 12l44 -8l6 9l10 1l2 30l-12 4l-6 -3l-8 7l-28 2l-3 -9l-7 -4z" fill="#fff6dd" stroke="#d9b97f" stroke-width="2"/><path d="M22 36v-12l12 -9l12 9v12z" fill="none" stroke="#e0633a" stroke-width="3" stroke-linejoin="round"/><path d="M52 36q6 -8 10 0" stroke="#4a78b0" stroke-width="3" fill="none"/>`;
/** 360 x 220: the same drawing with 1, 2 or 3 of its pieces. */
export function drawing(pieces: number): string {
  const edge = [122, 240, 356][pieces - 1];
  const crayon = 'fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"';
  return `${defs()}<rect x="4" y="4" width="352" height="212" rx="6" fill="#4d3327" opacity=".08"/><path d="M4 4h${edge - 4}l-9 26l11 28l-12 30l12 30l-10 32l10 28l-8 38h-${edge - 14}z" fill="#fff9e6" stroke="#d9b97f" stroke-width="2"/><clipPath id="cut"><rect width="${edge - 10}" height="220"/></clipPath><g clip-path="url(#cut)" ${crayon}>
    <path d="M8 196q80 -10 172 0t172 -2" stroke="#6fae4a"/><path d="M26 190v-72h72v72z" stroke="#e0633a"/><path d="M14 122l48 -50l48 50" stroke="#c4392c"/><path d="M52 190v-32h20v32" stroke="#8a5a34"/><path d="M34 138h14v14h-14z" stroke="#4a78b0"/>
    <path d="M150 190v-46q0 -14 28 -14q28 0 28 14v46M150 100l-6 -34l20 16h28l20 -16l-6 34q0 28 -28 28q-28 0 -28 -28zM206 160q26 4 22 -28" stroke="#66738a"/><path d="M166 98v2M190 98v2M166 112q12 10 24 0" stroke="#2f3748"/><path d="M156 134h44" stroke="#c4533f"/>
    <circle cx="272" cy="126" r="16" stroke="#e889a0"/><path d="M272 142v44M258 160h28" stroke="#e889a0"/><circle cx="316" cy="132" r="15" stroke="#a9683c"/><path d="M316 147v40M302 164h28" stroke="#a9683c"/><path d="M294 60c-24 -20 -8 -34 0 -20c8 -14 24 0 0 20z" stroke="#e8485f"/><circle cx="246" cy="34" r="14" stroke="#f0b12e"/></g>`;
}
/** 160 x 120. */
export const letter = () => `${defs(linear('env', stop(0, '#fffaf0') + stop(1, '#efd9ae')))}${shadow(82, 110, 66, 8)}<rect x="10" y="14" width="140" height="92" rx="8" fill="url(#env)" stroke="#c9a468" stroke-width="3"/><path d="M12 18l68 54l68 -54M12 102l50 -46M148 102l-50 -46" stroke="#c9a468" stroke-width="3" fill="none"/><circle cx="80" cy="66" r="17" fill="#c4392c"/><path d="M80 76c-14 -12 -5 -20 0 -12c5 -8 14 0 0 12z" fill="#ffd9d2"/>`;

const food = (body: string, more = '') => `${defs(more)}${shadow(50, 90, 36)}${body}`;
export const FOOD = {
  carrot: () => food('<path d="M46 28q-10 -20 -20 -20q2 14 16 22zM50 28q-2 -22 8 -26q8 12 -2 28zM54 30q10 -16 22 -14q-4 14 -18 18z" fill="#5f9f43"/><path d="M30 34q20 -14 40 0q2 26 -20 56q-22 -30 -20 -56z" fill="url(#c)"/><path d="M34 46h12M54 56h12M42 68h10" stroke="#c9601f" stroke-width="3" stroke-linecap="round"/>', radial('c', stop(0, '#ffc07a') + stop(0.6, '#f08a35') + stop(1, '#c05a1a'))),
  mushroom: () => food('<path d="M38 52h24q6 26 2 36q-14 6 -28 0q-4 -10 2 -36z" fill="#f6e6cb"/><path d="M10 54q2 -40 40 -42q38 2 40 42q-40 14 -80 0z" fill="url(#m)"/><g fill="#fff6e6"><circle cx="34" cy="34" r="6"/><circle cx="56" cy="24" r="5"/><circle cx="66" cy="42" r="7"/><circle cx="46" cy="48" r="4"/></g>', radial('m', stop(0, '#e9a071') + stop(0.6, '#b9683c') + stop(1, '#7c3f22'))),
  pumpkin: () => food('<path d="M46 26q-2 -16 10 -20l6 6q-6 4 -4 14z" fill="#5f8f3c"/><ellipse cx="50" cy="58" rx="42" ry="32" fill="url(#p)"/><path d="M50 27v62M32 31q-14 28 0 54M68 31q14 28 0 54" stroke="#b9581c" stroke-width="3" fill="none" opacity=".7"/>', radial('p', stop(0, '#ffc46b') + stop(0.6, '#ee8f2c') + stop(1, '#b4561a'))),
  boot: () => food('<path d="M30 10h30v46q26 4 28 22v10h-58z" fill="url(#b)"/><path d="M28 80h60v9h-60z" fill="#3a2418"/><path d="M34 18h22M40 34h16M40 46h16" stroke="#e9c79a" stroke-width="3" stroke-linecap="round"/>', linear('b', stop(0, '#a5673a') + stop(1, '#6a3d1c'))),
  stone: () => food('<path d="M12 72q0 -34 32 -44q34 2 44 40q2 20 -36 21q-40 0 -40 -17z" fill="url(#s)"/><path d="M30 50q8 -10 20 -11" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6" fill="none"/>', radial('s', stop(0, '#dcd6ca') + stop(1, '#827b70'))),
};
/** 200 x 170. */
export const pot = () => `${defs(linear('pot', stop(0, '#6f7a8c') + stop(1, '#2f3748')) + radial('soup', stop(0, '#ffd27a') + stop(1, '#e08a35')))}${shadow(102, 158, 84, 10)}<path d="M60 160l14 -20M140 160l-14 -20M100 164v-16" stroke="#7a4a2a" stroke-width="11" stroke-linecap="round"/><path d="M76 150q-8 -14 6 -24q0 10 10 8q-2 -12 10 -20q2 14 12 20q6 -2 6 -8q12 14 0 26z" fill="#f29a35"/><path d="M18 56h164q4 84 -52 88h-60q-56 -4 -52 -88z" fill="url(#pot)"/><path d="M30 76q2 38 26 54" stroke="#b7c1cf" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6"/><ellipse cx="100" cy="56" rx="84" ry="19" fill="#262d3b"/><ellipse cx="100" cy="58" rx="74" ry="14" fill="url(#soup)"/><circle cx="76" cy="56" r="5" fill="#fff0c0"/><circle cx="122" cy="60" r="6" fill="#fff0c0"/><path d="M70 34q-10 -12 0 -24M102 30q-10 -12 0 -24M134 34q-10 -12 0 -24" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".75"/>`;

/** 110 x 80: a brick with a picture pressed into it. */
export const TILES = {
  star: '<path d="M55 14l8 17l19 2l-14 13l4 19l-17 -9l-17 9l4 -19l-14 -13l19 -2z" fill="#ffe08a"/>',
  heart: '<path d="M55 64C15 38 32 10 55 28C78 10 95 38 55 64z" fill="#ffb3c0"/>',
  leaf: '<path d="M24 56Q26 16 86 18Q86 62 40 62Q50 42 70 32Q44 38 32 64z" fill="#cbe88f"/>',
};
export const tile = (k: keyof typeof TILES) => `${defs(linear('front', stop(0, '#d9714f') + stop(1, '#a94b3a')))}<rect x="4" y="6" width="102" height="70" rx="10" fill="#6d2e20"/><rect x="4" y="3" width="102" height="68" rx="10" fill="url(#front)"/><path d="M14 10h70" stroke="#ffc6a4" stroke-width="4" stroke-linecap="round" opacity=".7"/>${TILES[k]}`;
/** 120 x 120: shutters blown open by the wind. */
export const shutter = () => `${defs()}<circle cx="60" cy="60" r="34" fill="#26303f"/><g fill="#8c5a30" stroke="#4e2c14" stroke-width="3"><path d="M26 32L4 20v80l22 -12zM94 32l22 -12v80l-22 -12z"/></g><path d="M34 52q16 -14 28 -2q8 12 -6 14M40 70q22 -8 38 0q8 8 -4 12" stroke="#d6f3f8" stroke-width="6" stroke-linecap="round" fill="none"/>`;
export const apple = () => `${defs(radial('a', stop(0, '#f59a85') + stop(0.5, '#d8503f') + stop(1, '#8f2a22')))}<path d="M20 12q-10 -8 -16 4q-4 14 8 22q8 4 16 0q12 -8 8 -22q-6 -12 -16 -4z" fill="url(#a)"/><path d="M20 12q0 -8 5 -10" stroke="#6a3d1c" stroke-width="3" fill="none"/>`;
