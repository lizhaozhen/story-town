/**
 * Art proposal, not used by the game yet: one scene, the otter and the wolf in the new style.
 * Open http://localhost:5180/samples/art-sample.html. Everything is original SVG drawn by code.
 */
type Otter = 'happy' | 'wow' | 'think';
type Wolf = 'sly' | 'puff' | 'sorry';

let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const between = (a: number, b: number) => a + rnd() * (b - a);
const pick = <T>(all: readonly T[]) => all[Math.floor(rnd() * all.length)];
const f = (n: number) => n.toFixed(1);

/** An ellipse whose edge is made of small tufts of fur, pointing slightly downwards. */
function furry(cx: number, cy: number, rx: number, ry: number, tufts: number, depth: number): string {
  let d = '';
  for (let i = 0; i <= tufts; i++) {
    const a = (i / tufts) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    if (!i) { d = `M${f(x)} ${f(y)}`; continue; }
    const m = a - Math.PI / tufts;
    const k = depth * between(0.55, 1.15);
    const tx = cx + Math.cos(m) * (rx + k), ty = cy + Math.sin(m) * (ry + k) + k * 0.6;
    d += `Q${f(tx)} ${f(ty)} ${f(x)} ${f(y)}`;
  }
  return `${d}z`;
}

/** Short hairs inside an ellipse, flowing away from the top centre. */
function hairs(cx: number, cy: number, rx: number, ry: number, count: number, length: number, colors: readonly string[], opacity = 0.5): string {
  const paths = new Map<string, string>();
  for (let i = 0; i < count; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.95;
    const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
    const flow = Math.atan2(y - (cy - ry * 1.3), (x - cx) * 1.3) + between(-0.25, 0.25);
    const l = length * between(0.6, 1.2);
    const c = pick(colors);
    paths.set(c, `${paths.get(c) ?? ''}M${f(x)} ${f(y)}q${f(Math.cos(flow) * l * 0.5 + 1)} ${f(Math.sin(flow) * l * 0.5)} ${f(Math.cos(flow) * l)} ${f(Math.sin(flow) * l)}`);
  }
  return [...paths].map(([c, d]) => `<path d="${d}" stroke="${c}" stroke-width="1.3" stroke-linecap="round" fill="none" opacity="${opacity}"/>`).join('');
}

const stop = (o: number, c: string, a = 1) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`;
const radial = (id: string, stops: string, at = 'cx=".38" cy=".25" r=".85"') => `<radialGradient id="${id}" ${at}>${stops}</radialGradient>`;
const linear = (id: string, stops: string, at = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${at}>${stops}</linearGradient>`;

export const DEFS = `<defs>
  ${radial('o-fur', stop(0, '#c98a56') + stop(0.55, '#9a5c34') + stop(1, '#653720'))}
  ${radial('o-dark', stop(0, '#8d5231') + stop(1, '#4d2a1a'))}
  ${radial('o-cream', stop(0, '#fff6e4') + stop(0.7, '#f3dcb9') + stop(1, '#d9b78c'))}
  ${linear('coat', stop(0, '#ffd970') + stop(0.55, '#f3b23c') + stop(1, '#c67d20'))}
  ${linear('coat-in', stop(0, '#c98a2a') + stop(1, '#9a611a'))}
  ${radial('w-fur', stop(0, '#a9b4c4') + stop(0.55, '#738095') + stop(1, '#424c60'))}
  ${radial('w-dark', stop(0, '#67748a') + stop(1, '#323a4c'))}
  ${radial('w-pale', stop(0, '#fbf8f1') + stop(0.7, '#dcdcdd') + stop(1, '#a9afbb'))}
  ${linear('scarf', stop(0, '#d8674f') + stop(1, '#8e3430'))}
  ${radial('eye-o', stop(0, '#7a4a2c') + stop(0.6, '#3b2016') + stop(1, '#1b0e0a'), 'cx=".5" cy=".75" r=".7"')}
  ${radial('eye-w', stop(0, '#ffd76a') + stop(0.7, '#d9912b') + stop(1, '#8a5315'), 'cx=".5" cy=".7" r=".7"')}
  <clipPath id="eye-l"><ellipse cx="122" cy="146" rx="16.5" ry="14.5"/></clipPath><clipPath id="eye-r"><ellipse cx="208" cy="146" rx="16.5" ry="14.5"/></clipPath>
  ${radial('nose', stop(0, '#6b5a58') + stop(0.5, '#2c2020') + stop(1, '#140d0d'))}
  ${radial('blush', stop(0, '#f08a6c', 0.55) + stop(1, '#f08a6c', 0), '')}
  ${radial('ground-shadow', stop(0, '#2c3a24', 0.5) + stop(1, '#2c3a24', 0), '')}
  ${linear('rim', stop(0, '#fff3c9', 0.85) + stop(0.4, '#fff3c9', 0), 'x1="0" y1="0" x2="1" y2=".5"')}
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="soft2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2"/></filter>
</defs>`;

const shine = (x: number, y: number, r: number) =>
  `<circle cx="${x - r * 0.3}" cy="${y - r * 0.38}" r="${r * 0.32}" fill="#fff"/><circle cx="${x + r * 0.35}" cy="${y + r * 0.35}" r="${r * 0.15}" fill="#fff" opacity=".7"/>`;

/** 240 x 330, feet at y = 318. */
export function otter(face: Otter): string {
  seed = 11;
  const fur = ['#6b3d24', '#d79a66', '#b06f42'];
  const eye = (x: number) => `<ellipse cx="${x}" cy="104" rx="12.5" ry="${face === 'wow' ? 16 : 14}" fill="url(#eye-o)"/>${shine(x + (face === 'think' ? 3 : 0), face === 'think' ? 99 : 104, 13)}
    <path d="M${x - 14} 97q14 -14 28 0" stroke="#4d2a1a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const mouth = {
    happy: '<path d="M103 145q17 24 34 0q-17 7 -34 0z" fill="#7c2f2c"/><path d="M111 153q9 9 18 0q-9 -5 -18 0z" fill="#ee8a7c"/><path d="M101 144q10 5 19 -3q9 8 19 3" stroke="#4d2a1a" stroke-width="2.8" fill="none" stroke-linecap="round"/>',
    wow: '<path d="M120 138v6" stroke="#4d2a1a" stroke-width="2.8"/><ellipse cx="120" cy="154" rx="9" ry="11" fill="#7c2f2c"/><ellipse cx="120" cy="160" rx="6" ry="4.5" fill="#ee8a7c"/>',
    think: '<path d="M120 138v6q8 9 18 1" stroke="#4d2a1a" stroke-width="2.8" fill="none" stroke-linecap="round"/>',
  }[face];
  const brows = { happy: ['M80 78q12 -8 22 -3', 'M160 78q-12 -8 -22 -3'], wow: ['M78 70q12 -10 24 -5', 'M162 70q-12 -10 -24 -5'], think: ['M80 80q12 -3 22 2', 'M160 70q-12 -9 -22 -2'] }[face];
  const leftArm = `<g><path d="M76 192q-30 16 -34 50q-1 14 13 13q12 -2 14 -14q6 -18 22 -26z" fill="url(#coat)"/><path d="M43 240q12 7 26 2" stroke="#a9671b" stroke-width="3" fill="none"/>
    <path d="M42 244q-6 18 7 24q14 3 18 -11l2 -10q-14 6 -27 -3z" fill="url(#o-dark)"/><path d="M48 262v6M56 263v6" stroke="#3a1f13" stroke-width="2" stroke-linecap="round"/></g>`;
  const wave = face === 'happy' || face === 'wow';
  const rightArm = wave
    ? `<g><path d="M162 192q28 6 42 -28q4 -12 -8 -17q-12 -3 -17 9q-8 16 -26 18z" fill="url(#coat)"/><path d="M181 152q12 1 21 11" stroke="#a9671b" stroke-width="3" fill="none"/><path d="M184 149q-3 -22 12 -26q18 -1 17 18q-1 12 -9 20q-8 -11 -20 -12z" fill="url(#o-dark)"/><path d="M192 126l2 8M201 125v8M209 129l-3 7" stroke="#3a1f13" stroke-width="2" stroke-linecap="round"/></g>`
    : `<g><path d="M176 236q26 -14 14 -42q-8 -16 -30 -20l-8 16q16 8 12 20q-6 12 -16 18z" fill="url(#coat)"/><path d="M158 192q8 -4 8 -16" stroke="#a9671b" stroke-width="3" fill="none"/><path d="M166 178l-9 14q-20 -2 -22 -15q0 -12 13 -13q12 2 18 14z" fill="url(#o-dark)"/><path d="M137 172l8 3M139 180l8 0" stroke="#3a1f13" stroke-width="2" stroke-linecap="round"/></g>`;
  return `
  <ellipse cx="122" cy="316" rx="92" ry="13" fill="url(#ground-shadow)"/>
  <g class="tail left"><path d="M150 290q46 14 66 -20q14 -28 2 -46q-9 -9 -15 3q-3 28 -25 32q-16 2 -34 -8z" fill="url(#o-fur)"/><path d="M160 288q38 6 54 -28q8 -20 2 -32" stroke="#d79a66" stroke-width="3" opacity=".45" fill="none"/></g>
  <g class="breathe">
    <path d="M78 300q-20 2 -20 11q0 7 14 7h30q8 -1 6 -12l-4 -12z" fill="url(#o-dark)"/><path d="M162 300q20 2 20 11q0 7 -14 7h-30q-8 -1 -6 -12l4 -12z" fill="url(#o-dark)"/>
    <path d="M68 311l4 6M80 311l2 7M172 311l-4 6M160 311l-2 7" stroke="#2f180f" stroke-width="2" stroke-linecap="round"/>
    <path d="${furry(120, 236, 58, 72, 46, 5)}" fill="url(#o-fur)"/>${hairs(120, 250, 54, 62, 170, 11, fur)}
    <path d="${furry(120, 246, 36, 56, 34, 4)}" fill="url(#o-cream)"/>${hairs(120, 246, 32, 50, 90, 9, ['#cfa878', '#fffaf0'], 0.7)}
    <path d="M84 176q-28 22 -26 92q20 14 36 8q-2 -50 14 -90z" fill="url(#coat)"/><path d="M156 176q28 22 26 92q-20 14 -36 8q2 -50 -14 -90z" fill="url(#coat)"/>
    <path d="M108 188q-16 40 -14 88M132 188q16 40 14 88" stroke="#fff0b8" stroke-width="2.4" stroke-dasharray="5 5" fill="none" opacity=".85"/>
    <path d="M66 212q-4 24 -4 50M174 212q4 24 4 50" stroke="#a9671b" stroke-width="5" opacity=".35" fill="none" filter="url(#soft2)"/>
    <path d="M62 236h22v20q-12 6 -22 0z" fill="#e39f2f" stroke="#a9671b" stroke-width="1.8"/><path d="M61 236q12 5 24 0" stroke="#fff0b8" stroke-width="1.8" stroke-dasharray="4 3" fill="none"/>
    <circle cx="101" cy="214" r="4.5" fill="#7b4a22"/><circle cx="98" cy="238" r="4.5" fill="#7b4a22"/><circle cx="99.7" cy="212.6" r="1.4" fill="#e9c79a"/><circle cx="96.7" cy="236.6" r="1.4" fill="#e9c79a"/>
    ${leftArm}${wave ? rightArm : ''}
    <path d="M76 178q44 30 88 0q8 10 2 16q-46 28 -92 0q-6 -6 2 -16z" fill="url(#coat-in)"/><path d="M72 184q48 34 96 0q6 10 -2 15q-46 26 -92 0q-8 -5 -2 -15z" fill="url(#coat)"/>
    <g><circle cx="62" cy="62" r="17" fill="url(#o-fur)"/><circle cx="63" cy="64" r="9" fill="#c98472"/><circle cx="178" cy="62" r="17" fill="url(#o-dark)"/><circle cx="177" cy="64" r="9" fill="#a86457"/></g>
    <path d="${furry(120, 106, 76, 66, 58, 5)}" fill="url(#o-fur)"/>${hairs(120, 104, 72, 60, 330, 12, fur)}
    <path d="M108 44q4 -18 14 -20q-4 8 0 12q6 -10 16 -8q-10 6 -10 18z" fill="#9a5c34"/>
    <path d="${furry(120, 138, 47, 31, 40, 3.5)}" fill="url(#o-cream)"/>${hairs(120, 142, 42, 24, 90, 8, ['#cfa878', '#fffaf0'], 0.65)}
    <circle cx="74" cy="132" r="17" fill="url(#blush)"/><circle cx="166" cy="132" r="17" fill="url(#blush)"/>
    <path d="${brows[0]}M0 0${brows[1]}" stroke="#4d2a1a" stroke-width="5" stroke-linecap="round" fill="none"/>
    <g class="blink">${eye(92)}${eye(148)}</g>
    <path d="M107 122q13 -9 26 0q2 9 -13 16q-15 -7 -13 -16z" fill="url(#nose)"/><ellipse cx="115" cy="122" rx="5" ry="2.4" fill="#fff" opacity=".65"/>
    ${mouth}
    <path d="M96 138q-26 -4 -46 2M96 145q-24 2 -42 12M144 138q26 -4 46 2M144 145q24 2 42 12" stroke="#fff8ea" stroke-width="1.6" fill="none" opacity=".9"/>
    ${wave ? '' : rightArm}
    <path d="M52 84q12 -42 58 -46" stroke="url(#rim)" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#soft2)"/>
  </g>`;
}

/** 330 x 430, feet at y = 416. */
export function wolf(face: Wolf): string {
  seed = 23;
  const fur = ['#4a5568', '#b7c1cf', '#8592a7'];
  const puff = face === 'puff';
  const eye = (x: number, side: number) => {
    const lid = face === 'sorry' ? `M${x - 19} ${142 + side * 6}q17 -8 36 ${-side * 12}v-30h-38z` : `M${x - 19} ${135 - side * 4}q19 -4 38 ${side * 8}v-30h-38z`;
    return `<ellipse cx="${x}" cy="146" rx="16" ry="14" fill="#fffdf2"/><circle cx="${x + (face === 'sorry' ? 0 : 3)}" cy="${face === 'sorry' ? 150 : 147}" r="10.5" fill="url(#eye-w)"/>
      <circle cx="${x + (face === 'sorry' ? 0 : 3)}" cy="${face === 'sorry' ? 150 : 147}" r="5.4" fill="#1c1410"/>${shine(x + 3, 147, 9)}
      <path d="${lid}" fill="#5f6b80" clip-path="url(#eye-${side > 0 ? 'l' : 'r'})"/><path d="M${x - 17} ${face === 'sorry' ? 141 + side * 6 : 133 - side * 4}q17 -8 34 ${face === 'sorry' ? -side * 12 : side * 8}" stroke="#2b3242" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  };
  const brow = face === 'sorry' ? 'M104 122q18 -16 34 -14M226 122q-18 -16 -34 -14' : 'M100 108q22 0 38 14M230 104q-22 2 -38 18';
  const mouth = {
    sly: '<path d="M126 214q44 26 84 -10q-8 34 -44 34q-28 0 -40 -24z" fill="#6d2a30"/><path d="M146 231q20 -10 38 -2q-18 12 -38 2z" fill="#e58079"/><path d="M137 219l5 10l7 -7zM188 218l5 9l5 -13z" fill="#fffdf4"/><path d="M122 211q22 14 43 1q24 12 47 -12" stroke="#2b3242" stroke-width="3.4" fill="none" stroke-linecap="round"/>',
    puff: '<ellipse cx="165" cy="224" rx="13" ry="12" fill="#6d2a30"/><ellipse cx="165" cy="224" rx="13" ry="12" fill="none" stroke="#2b3242" stroke-width="3.4"/>',
    sorry: '<path d="M142 226q22 -14 46 2" stroke="#2b3242" stroke-width="3.4" fill="none" stroke-linecap="round"/>',
  }[face];
  const ears = face === 'sorry'
    ? `<path d="M92 104q-46 -6 -64 32q34 10 72 4z" fill="url(#w-fur)"/><path d="M84 112q-28 0 -40 18q22 4 44 0z" fill="#c69a98"/><path d="M238 104q46 -6 64 32q-34 10 -72 4z" fill="url(#w-dark)"/><path d="M246 112q28 0 40 18q-22 4 -44 0z" fill="#a27a7d"/>`
    : `<path d="M86 116q-18 -58 -6 -100q42 22 66 66z" fill="url(#w-fur)"/><path d="M94 100q-10 -34 -5 -60q24 18 38 42z" fill="#c69a98"/><path d="M244 116q18 -58 6 -100q-42 22 -66 66z" fill="url(#w-dark)"/><path d="M236 100q10 -34 5 -60q-24 18 -38 42z" fill="#a27a7d"/>`;
  return `
  <ellipse cx="168" cy="414" rx="126" ry="15" fill="url(#ground-shadow)"/>
  <g class="tail left"><path d="M214 366q58 10 82 -34q22 -44 2 -92q-7 -10 -13 0q-14 26 -36 40q-28 18 -44 52z" fill="url(#w-fur)"/><path d="M296 238q22 40 6 78q-10 -8 -13 -21q-10 4 -20 1q18 -22 22 -53q2 -5 5 -5z" fill="url(#w-pale)"/>
    <path d="M232 354q36 0 52 -30M236 338q24 -4 38 -24" stroke="#b7c1cf" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/></g>
  <g class="breathe">
    <path d="M112 384q-28 4 -28 18q0 12 18 12h38q12 -1 10 -16l-4 -22z" fill="url(#w-dark)"/><path d="M218 384q28 4 28 18q0 12 -18 12h-38q-12 -1 -10 -16l4 -22z" fill="url(#w-dark)"/>
    <path d="M98 404v9M112 403v10M232 404v9M218 403v10" stroke="#1f2533" stroke-width="2.6" stroke-linecap="round"/>
    <path d="${furry(165, 316, 78, 88, 44, 9)}" fill="url(#w-fur)"/>${hairs(165, 324, 74, 80, 280, 16, fur)}
    <path d="${furry(165, 330, 46, 68, 32, 8)}" fill="url(#w-pale)"/>${hairs(165, 330, 42, 62, 140, 13, ['#a4abb8', '#ffffff'], 0.7)}
    <path d="M94 276q-40 26 -40 72q2 16 18 14q14 -2 16 -18q4 -22 24 -36z" fill="url(#w-fur)"/>${hairs(76, 320, 18, 36, 46, 12, fur)}
    <path d="M54 342q-10 24 6 34q22 6 28 -14l2 -18q-18 10 -36 -2z" fill="url(#w-dark)"/><path d="M62 368v9M73 369v9" stroke="#1f2533" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M236 276q40 26 40 72q-2 16 -18 14q-14 -2 -16 -18q-4 -22 -24 -36z" fill="url(#w-dark)"/>${hairs(254, 320, 18, 36, 40, 12, fur, 0.35)}
    <path d="M276 342q10 24 -6 34q-22 6 -28 -14l-2 -18q18 10 36 -2z" fill="url(#w-dark)"/><path d="M268 368v9M257 369v9" stroke="#1f2533" stroke-width="2.6" stroke-linecap="round"/>
    ${ears}
    <path d="M60 158l-26 14l22 4l-18 18l26 -2l-10 22l30 -10l0 20l28 -14z" fill="url(#w-fur)"/><path d="M270 158l26 14l-22 4l18 18l-26 -2l10 22l-30 -10l0 20l-28 -14z" fill="url(#w-dark)"/>
    <path d="${furry(165, 158, puff ? 112 : 104, 78, 52, 8)}" fill="url(#w-fur)"/>${hairs(165, 154, 98, 70, 460, 15, fur)}
    <path d="M165 84q-16 24 -9 62q9 14 18 0q7 -38 -9 -62z" fill="#424c60" opacity=".5" filter="url(#soft2)"/>
    <path d="M146 88q4 -26 20 -34q-4 14 2 20q8 -12 20 -12q-12 12 -10 26z" fill="#738095"/>
    <path d="${furry(165, 206, puff ? 84 : 66, 40, 40, 6)}" fill="url(#w-pale)"/>${hairs(165, 210, 58, 30, 130, 11, ['#a4abb8', '#ffffff'], 0.65)}
    ${puff || face === 'sorry' ? '<circle cx="92" cy="198" r="26" fill="url(#blush)"/><circle cx="238" cy="198" r="26" fill="url(#blush)"/>' : ''}
    <path d="${brow}" stroke="#2f3748" stroke-width="7.5" stroke-linecap="round" fill="none"/>
    <g class="blink">${eye(122, 1)}${eye(208, -1)}</g>
    <path d="M142 180q23 -13 46 0q4 15 -23 27q-27 -12 -23 -27z" fill="url(#nose)"/><ellipse cx="156" cy="180" rx="9" ry="3.8" fill="#fff" opacity=".6"/><path d="M165 206v8" stroke="#2b3242" stroke-width="3.4"/>
    ${mouth}
    <path d="M88 248q78 42 154 0q12 16 4 30q-80 42 -162 0q-8 -16 4 -30z" fill="url(#scarf)"/><path d="M96 262q70 32 138 0" stroke="#f3a07f" stroke-width="3" stroke-dasharray="7 7" fill="none" opacity=".8"/>
    <path d="M206 278l34 74l-18 -4l-6 14l-12 -12l-14 8l-8 -76z" fill="url(#scarf)"/><path d="M204 314l18 -7l8 18l-18 7z" fill="#e8b65c" stroke="#fff0c8" stroke-width="1.6" stroke-dasharray="4 3"/>
    <path d="M62 142q14 -46 70 -58" stroke="url(#rim)" stroke-width="7" stroke-linecap="round" fill="none" filter="url(#soft2)"/>
  </g>`;
}

const blades = (count: number, x0: number, x1: number, y0: number, y1: number, h: number, colors: readonly string[]) => {
  const paths = new Map<string, string>();
  for (let i = 0; i < count; i++) {
    const x = between(x0, x1), y = between(y0, y1), l = h * between(0.5, 1.2), c = pick(colors), tip = between(-9, 9);
    paths.set(c, `${paths.get(c) ?? ''}M${f(x)} ${f(y)}q${f(between(-3, 3))} ${f(-l * 0.6)} ${f(tip)} ${f(-l)}q${f(-tip * 0.6 + 1)} ${f(l * 0.4)} ${f(3.4 - tip)} ${f(l)}z`);
  }
  return [...paths].map(([c, d]) => `<path d="${d}" fill="${c}"/>`).join('');
};

function tree(x: number, y: number, k: number, shade: readonly [string, string, string]): string {
  let leaves = '';
  for (const [n, color, spread] of [[80, shade[0], 1], [150, shade[1], 0.92], [70, shade[2], 0.72]] as const) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * spread;
      const px = Math.cos(a) * 78 * r - (1 - spread) * 70, py = -190 + Math.sin(a) * 74 * r - (1 - spread) * 80, s = between(5, 11);
      d += `M${f(px - s)} ${f(py)}q${f(s)} ${f(-s * 1.1)} ${f(s * 2)} 0q${f(-s)} ${f(s * 1.1)} ${f(-s * 2)} 0z`;
    }
    leaves += `<path d="${d}" fill="${color}"/>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="14" cy="2" rx="88" ry="13" fill="url(#ground-shadow)"/><path d="M-15 2q10 -60 4 -130l-32 -36l8 -5l32 26l6 -40h9l0 44l26 -28l7 6l-29 40q-6 70 10 123q-22 7 -41 0z" fill="url(#bark)"/>
    <path d="M-4 -8q6 -50 2 -110M7 -4q0 -40 0 -70" stroke="#4e3322" stroke-width="2.4" fill="none" opacity=".6"/><ellipse cx="0" cy="-186" rx="76" ry="70" fill="${shade[0]}"/>${leaves}<path d="M66 -240q36 84 -62 124q-34 6 -58 -22q92 10 120 -102z" fill="#1f4030" opacity=".28" filter="url(#soft)"/></g>`;
}

function strawHouse(x: number, y: number): string {
  const straw = (count: number, box: [number, number, number, number], lean: (x: number) => number, len: number) => {
    let out = '';
    for (const c of ['#a9762a', '#fbe7a0', '#e0b04a', '#c9922f']) {
      let d = '';
      for (let i = 0; i < count / 4; i++) {
        const px = between(box[0], box[1]), py = between(box[2], box[3]), l = len * between(0.5, 1.1);
        d += `M${f(px)} ${f(py)}l${f(lean(px) * l + between(-2, 2))} ${f(l)}`;
      }
      out += `<path d="${d}" stroke="${c}" stroke-width="2" stroke-linecap="round" opacity=".8" fill="none"/>`;
    }
    return out;
  };
  return `<g transform="translate(${x} ${y})">
    <ellipse cx="20" cy="4" rx="230" ry="26" fill="url(#ground-shadow)"/>
    <path d="M-140 0l8 -150h264l8 150q-140 14 -280 0z" fill="url(#straw)"/><g clip-path="url(#wall)">${straw(620, [-145, 145, -160, -12], () => 0.02, 34)}</g>
    <path d="M132 -150l8 150q-40 5 -80 6l6 -156z" fill="#6f4313" opacity=".22"/>
    <path d="M-139 -104q140 12 278 0M-142 -40q142 14 284 0" stroke="#8c4f28" stroke-width="7" fill="none"/><path d="M-139 -106q140 12 278 0M-142 -42q142 14 284 0" stroke="#d39a5c" stroke-width="2" stroke-dasharray="6 5" fill="none"/>
    <path d="M-42 8v-86q0 -44 42 -44q42 0 42 44v86q-42 5 -84 0z" fill="#5a3218"/><path d="M-34 6v-82q0 -38 34 -38q34 0 34 38v82q-34 4 -68 0z" fill="url(#door)"/><path d="M-12 8v-120M12 8v-120" stroke="#5a3218" stroke-width="2.4" opacity=".6"/><circle cx="22" cy="-50" r="5" fill="#f3cf6b" stroke="#7a4a1c"/>
    <g transform="translate(-92 -78)"><circle r="27" fill="#6b3f1f"/><circle r="21" fill="url(#window)"/><path d="M0 -21v42M-21 0h42" stroke="#6b3f1f" stroke-width="4"/><path d="M-30 22h60v9q-30 5 -60 0z" fill="#8c5a30"/><circle cx="-18" cy="18" r="6" fill="#e8657f"/><circle cx="-4" cy="16" r="6" fill="#f6b84e"/><circle cx="10" cy="17" r="6" fill="#e8657f"/><circle cx="20" cy="19" r="5" fill="#fff"/></g>
    <g transform="translate(92 -78)"><circle r="27" fill="#5c3519"/><circle r="21" fill="url(#window)"/><path d="M0 -21v42M-21 0h42" stroke="#5c3519" stroke-width="4"/></g>
    <path d="M-168 -132q70 14 168 14q98 0 168 -14l-4 20q-70 14 -164 14q-94 0 -164 -14z" fill="#4e2d0c" opacity=".35" filter="url(#soft)"/>
    <path d="M-182 -126q88 -44 128 -150q54 -20 108 0q40 106 128 150q-90 20 -182 20q-92 0 -182 -20z" fill="url(#thatch)"/><g clip-path="url(#roof)">${straw(900, [-180, 180, -285, -118], (px) => px / 190, 46)}</g>
    <path d="M54 -276q40 106 128 150q-50 12 -102 17q-10 -90 -50 -172z" fill="#6f4313" opacity=".25"/>
    <path d="M-60 -272q60 -24 120 0l4 20q-64 -20 -128 0z" fill="#c78a35"/><path d="M-60 -262q60 -20 120 0" stroke="#8c4f28" stroke-width="5" stroke-dasharray="10 5" fill="none"/>
    ${blades(90, -182, 182, -108, -98, -16, ['#d9a53f', '#b57f2b', '#f3d27a'])}
  </g>`;
}

export function scene(): string {
  seed = 5;
  const flower = (x: number, y: number, c: string, k: number) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})"><path d="M0 0q2 -12 0 -24" stroke="#4c7a35" stroke-width="3" fill="none"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-32" rx="4.6" ry="7.5" fill="${c}" transform="rotate(${a} 0 -25)"/>`).join('')}<circle cy="-25" r="4" fill="#f5c542"/><circle cx="-1" cy="-26" r="1.4" fill="#fff3bf"/></g>`;
  const cloud = (x: number, y: number, k: number) => `<g transform="translate(${x} ${y}) scale(${k})" filter="url(#soft2)"><path d="M-90 20q-30 -4 -20 -26q12 -18 34 -10q8 -34 46 -30q18 -24 48 -8q18 10 16 28q36 -6 44 18q6 24 -22 28z" fill="#fff"/><path d="M-90 20q-30 -4 -20 -20q30 16 84 8q60 -6 102 2q20 -2 24 -8q0 16 -24 18z" fill="#c9d9e6" opacity=".7"/></g>`;
  const flowers = Array.from({ length: 34 }, () => { const y = between(560, 740); return { x: between(10, 1170), y, c: pick(['#fff', '#f28ba6', '#f7d25c', '#b79be0']) }; })
    .filter((p) => Math.abs(p.x - (560 + (740 - p.y) * 0.1)) > 150).map((p) => flower(p.x, p.y, p.c, (p.y - 380) / 330)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1180 760">${DEFS}<defs>
    ${linear('sky', stop(0, '#6fb4dc') + stop(0.6, '#cfe7ea') + stop(1, '#ffeccb'))}
    ${radial('sun', stop(0, '#fff8dc', 0.95) + stop(0.3, '#ffe9a8', 0.5) + stop(1, '#ffe9a8', 0), '')}
    ${linear('hill1', stop(0, '#a9c9c2') + stop(1, '#c3dcc4'))}${linear('hill2', stop(0, '#86b58c') + stop(1, '#a8cd94'))}${linear('hill3', stop(0, '#8fc066') + stop(0.5, '#6da24c') + stop(1, '#47753a'))}
    ${linear('path', stop(0, '#ead3a0') + stop(1, '#c39a62'))}${linear('bark', stop(0, '#a27850') + stop(1, '#5b3b27'), 'x1="0" y1="0" x2="1" y2="0"')}
    ${linear('straw', stop(0, '#e9bf5c') + stop(1, '#b98330'))}${linear('thatch', stop(0, '#f4d680') + stop(0.6, '#d8a544') + stop(1, '#a06f27'))}
    ${linear('door', stop(0, '#7fa568') + stop(1, '#4d7547'))}${linear('window', stop(0, '#fff3b8') + stop(1, '#f2b95c'))}
    <clipPath id="wall"><path d="M-140 0l8 -150h264l8 150q-140 14 -280 0z"/></clipPath><clipPath id="roof"><path d="M-182 -126q88 -44 128 -150q54 -20 108 0q40 106 128 150q-90 20 -182 20q-92 0 -182 -20z"/></clipPath>
    <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .27  0 0 0 0 .18  0 0 0 .5 -.16"/></filter></defs>
    <rect width="1180" height="760" fill="url(#sky)"/><circle cx="210" cy="110" r="300" fill="url(#sun)"/><circle cx="210" cy="110" r="36" fill="#fffbe6"/>
    ${cloud(520, 100, 1)}${cloud(930, 150, 0.75)}${cloud(60, 220, 0.55)}
    <path d="M0 360q160 -120 330 -40q150 -110 330 -10q180 -110 330 -10q110 -60 190 0v200H0z" fill="url(#hill1)"/>
    <path d="M0 410q220 -90 450 -20q260 -90 480 0q140 -50 250 -10v200H0z" fill="url(#hill2)"/>
    <g opacity=".85">${[40, 120, 215, 640, 705, 1010, 1085, 1150].map((x, i) => tree(x, 428 + (i % 3) * 5, 0.34, ['#5f9166', '#74a673', '#9cc487'])).join('')}</g>
    <path d="M0 450q300 -50 620 -22q320 -30 560 10v322H0z" fill="url(#hill3)"/>${blades(500, 0, 1180, 450, 560, 13, ['#a2cd6f', '#5c9043', '#7fb356'])}
    <path d="M480 486q-14 54 40 100q76 66 -10 174h330q-6 -120 -170 -184q-92 -36 -106 -90z" fill="url(#path)"/><path d="M482 490q-10 52 44 98q72 66 -6 172" stroke="#8a6a3f" stroke-width="7" opacity=".3" fill="none" filter="url(#soft2)"/>
    ${Array.from({ length: 42 }, () => { const y = between(560, 750); const x = 590 + (y - 560) * 0.45 + between(-90, 90) * ((y - 480) / 270); return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(between(3, 9))}" ry="${f(between(2, 5))}" fill="${pick(['#a98352', '#f4e3bb', '#b99768'])}" opacity=".8"/>`; }).join('')}
    ${tree(80, 540, 1.25, ['#3f7340', '#5b954c', '#a5d06c'])}${tree(1090, 520, 1.1, ['#3f7340', '#5b954c', '#93c25f'])}
    ${strawHouse(520, 484)}
    ${blades(1300, 0, 480, 520, 750, 26, ['#94c763', '#4f843c', '#6fa64b', '#b9dc80'])}${blades(1000, 830, 1180, 520, 750, 26, ['#94c763', '#4f843c', '#6fa64b', '#b9dc80'])}${flowers}
    <g transform="translate(196 372) scale(1.02)" class="otter">${otter('happy')}</g>
    <g transform="translate(752 268) scale(1.02)" class="wolf">${wolf('sly')}</g>
    <g filter="url(#soft2)">${blades(160, -10, 330, 765, 775, 80, ['#2f5a30', '#3d6f37', '#4c8140'])}${blades(130, 900, 1190, 765, 775, 84, ['#2f5a30', '#3d6f37', '#4c8140'])}</g>
    <path d="M150 0L0 0L0 200L420 760H760z" fill="#fff4c4" opacity=".09"/><rect width="1180" height="760" filter="url(#paper)" opacity=".32"/>
  </svg>`;
}

document.getElementById('scene')!.innerHTML = scene();
const figure = (w: number, h: number, body: string, name: string) => `<figure><svg viewBox="0 0 ${w} ${h}">${body}</svg>${name}</figure>`;
document.getElementById('faces')!.innerHTML = [
  figure(240, 330, `<g class="otter">${otter('happy')}</g>`, '小水獭 · 开心'), figure(240, 330, otter('wow'), '小水獭 · 惊讶'), figure(240, 330, otter('think'), '小水獭 · 思考'),
  figure(330, 430, wolf('sly'), '大灰狼 · 得意'), figure(330, 430, wolf('puff'), '大灰狼 · 鼓气'), figure(330, 430, wolf('sorry'), '大灰狼 · 道歉'),
].join('');
