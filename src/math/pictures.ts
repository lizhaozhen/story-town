/** Original pictures of Number Island: Millet the hamster, the islanders, Inky, the lighthouse, the sea and the islands. */
import { SHADOW, SOFT, between, f, furry, hairs, linear, radial, shine, startRandom, stop, strokes } from '../game/pictures/brush';
import { BLUSH, closed, defs, EYE, mirror, RIM, shadow } from '../magic/pictures';

export type MilletFace = 'calm' | 'wave' | 'wow' | 'think';
const LINE = '#4d3226';
const eye = (x: number, y: number, r: number) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="url(#eye)"/>${shine(x, y, r)}`;

/** 240 x 270, feet at y = 258: a hamster with a sailor's scarf and a small backpack. */
export function millet(face: MilletFace): string {
  startRandom(307);
  const fur = ['#b9773a', '#ffe0ab', '#e0a355'];
  const smile = `<path d="M106 140q14 18 28 0q-14 6 -28 0z" fill="#7c2f2c"/><path d="M112 141h16v7q-8 4 -16 0z" fill="#fffdf4"/><path d="M103 138q9 6 17 -2q8 8 17 2" stroke="${LINE}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  const mouth = {
    calm: smile, wave: smile,
    wow: `<ellipse cx="120" cy="146" rx="9" ry="11" fill="#7c2f2c"/><ellipse cx="120" cy="152" rx="6" ry="4.500" fill="#ee8a7c"/>`,
    think: `<path d="M110 142q10 7 20 -2" stroke="${LINE}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  }[face];
  const brows = { calm: 'M78 78q10 -7 20 -3M162 78q-10 -7 -20 -3', wave: 'M78 75q10 -8 20 -3M162 75q-10 -8 -20 -3', wow: 'M76 69q11 -9 22 -4M164 69q-11 -9 -22 -4', think: 'M78 80q11 -3 20 2M162 69q-11 -8 -20 -2' }[face];
  const armDown = '<path d="M70 176q-22 10 -20 34q4 12 16 8q12 -6 16 -26z" fill="url(#fur)"/><path d="M52 206q0 14 12 13q9 -2 11 -10z" fill="#f7c9b4"/>';
  const armUp = '<path d="M168 178q24 -4 36 -30q4 -12 -8 -15q-10 -1 -14 9q-8 12 -22 16z" fill="url(#fur)"/><circle cx="196" cy="140" r="11" fill="#f7c9b4"/>';
  const chin = '<path d="M172 214q18 -12 2 -34q-10 -12 -24 -16l-4 14q12 6 10 16z" fill="url(#fur)"/><circle cx="148" cy="168" r="11" fill="#f7c9b4"/>';
  const foot = '<path d="M84 238q-22 4 -22 14q0 7 14 7h24q9 -2 6 -14z" fill="#f7c9b4"/><path d="M74 251v6M86 251v7" stroke="#c98c74" stroke-width="2.200" stroke-linecap="round"/>';
  const ear = '<circle cx="62" cy="48" r="21" fill="url(#fur)"/><circle cx="63" cy="50" r="12" fill="#f0a894"/>';
  return `${defs(EYE + BLUSH + RIM + radial('fur', stop(0, '#ffd89a') + stop(0.55, '#e3a455') + stop(1, '#a9672f')) + radial('cream', stop(0, '#fffdf6') + stop(0.7, '#fdeedb') + stop(1, '#e2c6a2'))
    + linear('blue', stop(0, '#5aa3dd') + stop(1, '#2a5f9e')) + linear('red', stop(0, '#e8705a') + stop(1, '#a93a32')))}
  ${shadow(120, 257, 82, 11)}<path d="M46 156q-14 6 -14 34q0 34 18 40h24v-78z" fill="url(#red)" stroke="#8a2d28" stroke-width="2.500"/><path d="M194 156q14 6 14 34q0 34 -18 40h-24v-78z" fill="url(#red)" stroke="#8a2d28" stroke-width="2.500"/>
  ${foot}${mirror(240, foot)}<path d="${furry(120, 196, 66, 56, 44, 5)}" fill="url(#fur)"/>${hairs(120, 200, 62, 50, 140, 10, fur)}
  <path d="${furry(120, 208, 42, 42, 34, 4)}" fill="url(#cream)"/>${hairs(120, 208, 38, 36, 70, 8, ['#dcbd95', '#ffffff'], 0.6)}
  <path d="M68 166q-4 30 6 62M172 166q4 30 -6 62" stroke="#a93a32" stroke-width="9" fill="none" stroke-linecap="round"/>
  ${armDown}${face === 'wave' || face === 'wow' ? armUp : face === 'think' ? '' : mirror(240, armDown)}
  ${ear}${mirror(240, ear)}<path d="${furry(120, 100, 84, 66, 60, 5)}" fill="url(#fur)"/>${hairs(120, 90, 78, 56, 300, 11, fur)}
  <path d="M120 40q10 26 8 56q30 0 60 18q-4 46 -68 50q-64 -4 -68 -50q30 -18 60 -18q-2 -30 8 -56z" fill="url(#cream)"/>${hairs(120, 134, 58, 26, 110, 9, ['#dcbd95', '#ffffff'], 0.6)}
  <circle cx="64" cy="130" r="19" fill="url(#blush)"/><circle cx="176" cy="130" r="19" fill="url(#blush)"/>
  <path d="${brows}" stroke="${LINE}" stroke-width="4.500" stroke-linecap="round" fill="none"/>${eye(88, 104, face === 'wow' ? 14 : 12.5)}${eye(152, 104, face === 'wow' ? 14 : 12.5)}
  <path d="M112 122q8 -6 16 0q0 7 -8 11q-8 -4 -8 -11z" fill="#d9745f"/>${mouth}<path d="M94 130q-22 -4 -40 0M94 137q-20 2 -36 9M146 130q22 -4 40 0M146 137q20 2 36 9" stroke="#fffdf4" stroke-width="1.600" fill="none"/>
  <path d="M66 158q54 32 108 0q8 8 2 16q-56 30 -112 0q-6 -8 2 -16z" fill="url(#blue)"/><path d="M68 166q52 28 104 0" stroke="#fff" stroke-width="2.600" stroke-dasharray="7 5" fill="none"/><path d="M112 182l-14 26l16 -4l7 -18l7 18l16 4l-14 -26z" fill="url(#blue)"/><circle cx="121" cy="184" r="8" fill="#ffd968" stroke="#a9671b" stroke-width="2.200"/>
  ${face === 'think' ? chin : ''}<path d="M42 84q12 -40 58 -46" stroke="url(#rim)" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#soft2)"/>`;
}

/** 200 x 160: Clip the crab. */
export function crab(): string {
  const leg = '<path d="M52 108q-24 0 -32 20M58 120q-20 4 -24 24M70 128q-12 6 -12 22" stroke="#b23c2a" stroke-width="8" fill="none" stroke-linecap="round"/>';
  const claw = '<path d="M46 92q-24 -8 -24 -34" stroke="#c9472f" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M22 62q-24 -14 -14 -40q4 -10 14 -12q-2 14 4 24q6 -12 18 -14q6 12 0 26q-8 16 -22 16z" fill="url(#crab)"/>';
  const stalk = '<path d="M78 66v-24" stroke="#c9472f" stroke-width="7"/><circle cx="78" cy="34" r="15" fill="#fffdf4"/>';
  return `${defs(EYE + BLUSH + radial('crab', stop(0, '#ff9a72') + stop(0.55, '#e85a3c') + stop(1, '#a9321f')))}${shadow(100, 149, 76, 9)}${leg}${mirror(200, leg)}${claw}${mirror(200, claw)}${stalk}${mirror(200, stalk)}
  <path d="M34 104q4 -46 66 -48q62 2 66 48q-6 38 -66 40q-60 -2 -66 -40z" fill="url(#crab)"/><path d="M52 82q12 -16 34 -18" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".55"/>
  ${eye(80, 35, 8.5)}${eye(120, 35, 8.5)}<circle cx="60" cy="106" r="13" fill="url(#blush)"/><circle cx="140" cy="106" r="13" fill="url(#blush)"/><path d="M82 100q18 22 36 0q-18 7 -36 0z" fill="#7c2020" stroke="#7c2020" stroke-width="3" stroke-linejoin="round"/>
  <g fill="#ffc3a4" opacity=".8"><circle cx="86" cy="76" r="3.500"/><circle cx="102" cy="71" r="4.500"/><circle cx="118" cy="77" r="3"/></g>`;
}

/** 200 x 160: Slow the snail carries a folding ruler. */
export const snail = () => `${defs(EYE + BLUSH + radial('body', stop(0, '#ffe9bd') + stop(0.6, '#e9bd7c') + stop(1, '#b98247')) + radial('house', stop(0, '#e6b6ea') + stop(0.55, '#a56bb8') + stop(1, '#633a78')))}${shadow(100, 147, 86, 9)}
  <path d="M146 58q-4 -24 6 -38M166 58q4 -20 16 -30" stroke="#d1a062" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="153" cy="18" r="7" fill="#b98247"/><circle cx="183" cy="26" r="7" fill="#b98247"/>
  <path d="M8 146q30 -26 78 -26q34 2 40 -26q-2 -48 32 -50q34 2 32 38q-4 60 -64 64z" fill="url(#body)"/><circle cx="82" cy="80" r="54" fill="url(#house)" stroke="#54306a" stroke-width="3"/>
  <path d="M82 80q10 -10 18 2q4 20 -18 24q-30 0 -32 -28q2 -34 36 -36q40 4 40 42" stroke="#f3d3f4" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M42 54q14 -22 38 -22" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".5"/>${eye(150, 72, 7.5)}${eye(174, 72, 7.5)}<circle cx="142" cy="88" r="9" fill="url(#blush)"/><circle cx="182" cy="88" r="9" fill="url(#blush)"/>
  <path d="M153 88q9 10 18 0" stroke="${LINE}" stroke-width="3.400" fill="none" stroke-linecap="round"/><path d="M116 126l56 -10l3 14l-56 10z" fill="#ffd968" stroke="#a9671b" stroke-width="2.500"/><path d="M126 125l1 6M136 123l1 6M146 121l1 6M156 119l1 6" stroke="#a9671b" stroke-width="2.200"/>`;

/** 180 x 200: Hoo the owl. */
export function owl(): string {
  startRandom(317);
  const wing = '<path d="M34 90q-24 40 -4 84q22 -12 30 -44z" fill="url(#dark)"/>';
  return `${defs(EYE + BLUSH + radial('fur', stop(0, '#c9a27c') + stop(0.55, '#8f6848') + stop(1, '#5a3d2a')) + radial('dark', stop(0, '#9a7352') + stop(1, '#4a3122')) + radial('pale', stop(0, '#fffaf0') + stop(1, '#e3cba6')))}${shadow(90, 191, 62, 9)}
  <path d="M66 184l-8 8M72 184v9M108 184v9M114 184l8 8" stroke="#e09a34" stroke-width="7" stroke-linecap="round"/><path d="M32 62L26 14q24 6 36 22zM148 62l6 -48q-24 6 -36 22z" fill="url(#dark)"/>
  <path d="${furry(90, 110, 64, 78, 50, 5)}" fill="url(#fur)"/>${hairs(90, 100, 60, 72, 180, 11, ['#5a3d2a', '#e3c39c'])}${wing}${mirror(180, wing)}
  <path d="${furry(90, 138, 36, 42, 30, 4)}" fill="url(#pale)"/><path d="M72 122q6 8 12 0M96 122q6 8 12 0M66 138q6 8 12 0M84 138q6 8 12 0M102 138q6 8 12 0M74 154q6 8 12 0M94 154q6 8 12 0" stroke="#a98560" stroke-width="2.800" fill="none" stroke-linecap="round"/>
  <circle cx="64" cy="76" r="28" fill="url(#pale)"/><circle cx="116" cy="76" r="28" fill="url(#pale)"/>${eye(66, 77, 14)}${eye(114, 77, 14)}<circle cx="64" cy="76" r="25" fill="none" stroke="#5b4a8a" stroke-width="4.500"/><circle cx="116" cy="76" r="25" fill="none" stroke="#5b4a8a" stroke-width="4.500"/><path d="M88 72h4" stroke="#5b4a8a" stroke-width="4.500"/>
  <path d="M81 90h18l-9 18z" fill="#f0a63a" stroke="#a9671b" stroke-width="2.200" stroke-linejoin="round"/>`;
}

/** Where the eight arms of Inky end, in the box of 360 x 320. */
export const ARMS: [number, number][] = [[34, 176], [24, 246], [70, 296], [140, 300], [220, 300], [290, 296], [336, 246], [326, 176]];
/** 360 x 320: Inky, a small octopus. */
export function inky(happy: boolean): string {
  const arms = ARMS.map(([x, y], i) => { const from = 108 + i * 20.5, bend = i < 4 ? -1 : 1, low = i === 0 || i === 7 ? 40 : 14; return `<path d="M${f(from)} 196Q${f((from + x) / 2 - bend * 8)} ${f(Math.max(y, 214) + low)} ${x} ${y}" stroke="url(#arm)" stroke-width="27" fill="none" stroke-linecap="round"/><path d="M${f(from)} 200Q${f((from + x) / 2 - bend * 8)} ${f(Math.max(y, 214) + low)} ${x} ${y}" stroke="#ffd9ea" stroke-width="7" stroke-dasharray="1 14" fill="none" stroke-linecap="round"/>`; }).join('');
  const look = happy ? `${eye(148, 128, 17)}${eye(212, 128, 17)}<path d="M158 158q22 26 44 0q-22 9 -44 0z" fill="#6d2247" stroke="#6d2247" stroke-width="3" stroke-linejoin="round"/>`
    : `${eye(148, 132, 16)}${eye(212, 132, 16)}<path d="M126 104q14 -4 26 -12M234 104q-14 -4 -26 -12" stroke="#5a2a5e" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M168 168q12 -9 24 0" stroke="#5a2a5e" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return `${defs(EYE + BLUSH + radial('ink', stop(0, '#d9b0f0') + stop(0.55, '#9a66c4') + stop(1, '#5a3488')) + `<linearGradient id="arm" gradientUnits="userSpaceOnUse" x1="0" y1="170" x2="0" y2="310">${stop(0, '#8a58b8') + stop(1, '#b98adb')}</linearGradient>`)}${shadow(180, 306, 150, 11)}${arms}
  <path d="M180 20q86 2 88 92q0 40 -22 72q-22 26 -66 26q-44 0 -66 -26q-22 -32 -22 -72q2 -90 88 -92z" fill="url(#ink)"/><path d="M112 88q10 -44 54 -52" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none" opacity=".5" filter="url(#soft2)"/>
  <g fill="#e6c6f6" opacity=".65"><circle cx="216" cy="56" r="9"/><circle cx="236" cy="78" r="6"/><circle cx="196" cy="42" r="5"/></g><circle cx="120" cy="154" r="16" fill="url(#blush)"/><circle cx="240" cy="154" r="16" fill="url(#blush)"/>${look}`;
}

/** 200 x 360: the old lighthouse has a face, too. */
export function lighthouse(on: boolean): string {
  const face = on ? `${eye(82, 178, 9)}${eye(118, 178, 9)}<path d="M86 198q14 17 28 0q-14 6 -28 0z" fill="#8d3338" stroke="#8d3338" stroke-width="3" stroke-linejoin="round"/>` : `${closed(82, 176, 10, LINE)}${closed(118, 176, 10, LINE)}<path d="M92 200q8 -6 16 0" stroke="${LINE}" stroke-width="3.400" fill="none" stroke-linecap="round"/>`;
  return `${defs(EYE + BLUSH + linear('wall', stop(0, '#fffdf6') + stop(0.55, '#f6ead8') + stop(1, '#c9b497'), 'x1="0" y1="0" x2="1" y2="0"') + linear('band', stop(0, '#f07a62') + stop(0.55, '#d9503f') + stop(1, '#9a2f2a'), 'x1="0" y1="0" x2="1" y2="0"') + radial('lamp', on ? stop(0, '#fffde6') + stop(0.6, '#ffe07a') + stop(1, '#f5a83a') : stop(0, '#a9b0c4') + stop(1, '#6b7390')) + radial('halo', stop(0, '#fff3b0', 0.85) + stop(1, '#fff3b0', 0), ''))}
  ${on ? '<ellipse cx="100" cy="66" rx="98" ry="66" fill="url(#halo)"/>' : ''}${shadow(100, 348, 84, 10)}<path d="M20 350q10 -34 80 -34q70 0 80 34z" fill="#8d8a99"/><path d="M34 344q14 -18 40 -20" stroke="#c9c6d6" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M66 104h68l20 226q-54 18 -108 0z" fill="url(#wall)"/><path d="M63 132h74l3 34h-80zM55 224h90l4 40h-98zM49 296h102l3 34q-54 18 -108 0z" fill="url(#band)"/>
  <path d="M52 92h96v14h-96z" fill="#5b4a6a"/><path d="M58 92v-14M76 92v-14M124 92v-14M142 92v-14M56 78h88" stroke="#5b4a6a" stroke-width="4"/><rect x="72" y="40" width="56" height="52" rx="8" fill="url(#lamp)" stroke="#5b4a6a" stroke-width="4"/><path d="M100 40v52" stroke="#5b4a6a" stroke-width="3"/><path d="M62 42q38 -44 76 0z" fill="url(#band)" stroke="#7c2a28" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="16" r="6" fill="#ffd968"/>
  <circle cx="70" cy="196" r="10" fill="url(#blush)"/><circle cx="130" cy="196" r="10" fill="url(#blush)"/>${face}<path d="M84 334v-28q16 -20 32 0v28z" fill="#7a4a2a" stroke="#54301a" stroke-width="3"/><circle cx="109" cy="320" r="2.800" fill="#ffd968"/>`;
}

/** 80 x 80: one of the five pearls of light. */
export const pearl = () => `${defs(radial('halo', stop(0.4, '#fff3b0', 0.9) + stop(1, '#fff3b0', 0), '') + radial('pearl', stop(0, '#ffffff') + stop(0.5, '#ffeeb0') + stop(1, '#f0b050')))}<circle cx="40" cy="40" r="39" fill="url(#halo)"/><circle cx="40" cy="40" r="22" fill="url(#pearl)" stroke="#e0a040" stroke-width="1.500"/><ellipse cx="33" cy="32" rx="7" ry="5" fill="#fff"/>`;

const WICKER = linear('wicker', stop(0, '#e6b878') + stop(1, '#a9733c'));
/** 240 x 150: seen from the front; what is inside is shown over it. */
export function basket(): string {
  let weave = '';
  for (let y = 48; y < 134; y += 17) for (let x = 6 + (y % 2) * 14; x < 236; x += 28) weave += `M${x} ${y}q14 -8 28 0`;
  return `${defs(`${WICKER}<clipPath id="in"><path d="M18 34h204l-22 98q-4 10 -16 10h-128q-12 0 -16 -10z"/></clipPath>`)}${shadow(120, 142, 96, 8)}<path d="M18 34h204l-22 98q-4 10 -16 10h-128q-12 0 -16 -10z" fill="url(#wicker)" stroke="#7a4e26" stroke-width="3"/><path d="${weave}" clip-path="url(#in)" stroke="#8a5a2c" stroke-width="3.500" fill="none" opacity=".6"/><rect x="8" y="20" width="224" height="22" rx="11" fill="#d9a562" stroke="#7a4e26" stroke-width="3"/><path d="M18 31q14 -10 26 0t26 0t26 0t26 0t26 0t26 0t26 0t26 0" stroke="#8a5a2c" stroke-width="3" fill="none" opacity=".6"/>`;
}
/** 160 x 110: a straw hat that hides things. */
export const hat = () => `${defs(linear('straw', stop(0, '#ffe59a') + stop(1, '#d9a245')))}${shadow(80, 100, 74, 8)}<ellipse cx="80" cy="84" rx="76" ry="18" fill="url(#straw)" stroke="#a9772a" stroke-width="2.500"/><path d="M34 82q0 -70 46 -72q46 2 46 72q-46 14 -92 0z" fill="url(#straw)" stroke="#a9772a" stroke-width="2.500"/><path d="M35 66q45 14 90 0l1 16q-46 14 -92 0z" fill="#d8573f"/><path d="M50 40q6 -16 20 -20" stroke="#fff" stroke-width="5" opacity=".7" fill="none" stroke-linecap="round"/>`;
/** 120 x 120: a stone in the way. */
export const stone = () => `${defs(radial('rock', stop(0, '#d5d3dd') + stop(0.6, '#9a97a8') + stop(1, '#62607a')))}${shadow(60, 104, 50, 8)}<path d="M14 100q-8 -40 20 -58q26 -22 50 0q30 14 24 58q-46 12 -94 0z" fill="url(#rock)"/><path d="M36 58q10 -12 24 -12" stroke="#fff" stroke-width="5" opacity=".6" fill="none" stroke-linecap="round"/><path d="M70 62l10 14l-4 14" stroke="#62607a" stroke-width="3" fill="none"/>`;

/** 1180 x 760: the sea, by day or in a stormy night. */
export function sea(night: boolean): string {
  startRandom(night ? 331 : 337);
  const wave = (y: number, c: string) => { let d = `M-20 ${y}`; for (let x = -20; x < 1200; x += 80) d += 'q20 -22 40 0t40 0'; return `<path d="${d}V780H-20z" fill="${c}"/>`; };
  const cloud = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${night ? '#5b648c' : '#ffffff'}" opacity=".9"><ellipse cx="0" cy="0" rx="90" ry="34"/><circle cx="-34" cy="-20" r="36"/><circle cx="20" cy="-32" r="46"/></g>`;
  const tones = night ? ['#33508a', '#2a4478', '#213866', '#1a2d55'] : ['#79cde0', '#54b8d6', '#3aa2ca', '#2b8bb8'];
  return `${defs(linear('sky', night ? stop(0, '#1c2350') + stop(1, '#5a6aa2') : stop(0, '#7cc6ee') + stop(1, '#e2f5f8')))}<rect width="1180" height="760" fill="url(#sky)"/>${night ? strokes(60, ['#fff6cf'], 4, 0.9, () => `M${f(between(0, 1180))} ${f(between(0, 280))}h.1`) : '<circle cx="960" cy="130" r="58" fill="#fff0a8"/><circle cx="960" cy="130" r="96" fill="#fff0a8" opacity=".35"/>'}
  ${cloud(210, 170, 1.1)}${cloud(640, 110, 0.8)}${night ? cloud(960, 190, 1.3) : cloud(1040, 260, 0.7)}${tones.map((c, i) => wave(430 + i * 82, c)).join('')}`;
}

const tuft = (x: number, y: number) => `<path d="M${x} ${y}q-2 -14 -10 -18M${x} ${y}v-22M${x} ${y}q2 -14 10 -18" stroke="#4f8f3a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const palm = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0q-10 -60 14 -118" stroke="#9a6a3a" stroke-width="15" fill="none" stroke-linecap="round"/>${[-160, -125, -80, -40, -5].map((a) => `<path d="M14 -118q34 -24 70 6q-34 -4 -70 -6z" fill="#4f9f45" stroke="#35752f" stroke-width="2" transform="rotate(${a + 20} 14 -118)"/>`).join('')}<circle cx="10" cy="-108" r="9" fill="#8a5a2c"/><circle cx="24" cy="-106" r="9" fill="#7a4e26"/></g>`;
const pine = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 0h16v-26h-16z" fill="#7a4e26"/>${['M-52 -22L0 -92L52 -22z', 'M-42 -58L0 -122L42 -58z', 'M-30 -94L0 -146L30 -94z'].map((d) => `<path d="${d}" fill="url(#leaf)" stroke="#2f6b34" stroke-width="2.500" stroke-linejoin="round"/>`).join('')}</g>`;
const SCENERY = [
  () => `${palm(130, 174, 0.92)}${palm(436, 180, 0.8)}<g fill="#ffc9b8" stroke="#c97c6a" stroke-width="2.500"><path d="M300 176q-26 -12 -20 -34q20 -16 40 0q6 22 -20 34zM300 174l-12 -34M300 174v-40M300 174l12 -34"/><path d="M356 190q-18 -9 -14 -24q14 -11 28 0q4 15 -14 24z"/></g>`,
  () => `${pine(110, 176)}${pine(186, 158, 0.8)}${pine(440, 176, 1.05)}${pine(376, 156, 0.75)}<circle cx="372" cy="186" r="15" fill="#e8705a"/><path d="M394 200l18 -32l18 32z" fill="#f5c542"/><rect x="176" y="172" width="30" height="30" fill="#5aa3dd" transform="rotate(10 191 187)"/>`,
  () => `<ellipse cx="290" cy="176" rx="132" ry="30" fill="#4aa8cf" stroke="#8a7a4a" stroke-width="5"/><path d="M214 172q20 -8 40 0M310 184q22 -8 44 0" stroke="#fff" stroke-width="3.500" fill="none" opacity=".7"/><ellipse cx="236" cy="184" rx="24" ry="9" fill="#5fae4a"/><ellipse cx="352" cy="166" rx="22" ry="8" fill="#5fae4a"/><circle cx="352" cy="158" r="9" fill="#f7a8c4"/>${[[128, 186], [140, 192], [446, 188], [458, 182]].map(([x, y]) => `<path d="M${x} ${y}q-4 -40 4 -74" stroke="#5f8f3a" stroke-width="4.500" fill="none"/><rect x="${x - 1}" y="${y - 88}" width="10" height="30" rx="5" fill="#8a5a2c"/>`).join('')}`,
  () => `<path d="M90 180Q170 34 236 84Q300 -8 372 78Q430 74 480 180z" fill="url(#leaf)"/><path d="M286 46q14 -14 28 0l22 26q-14 10 -26 -2q-10 12 -22 2q-10 8 -20 0z" fill="#fff"/>${[0, 1, 2, 3].map((i) => `<path d="M${140 + i * 22} 178v-${26 + i * 16}" stroke="#ffd968" stroke-width="13" stroke-linecap="round"/>`).join('')}`,
  () => `<path d="M262 182q16 -56 4 -96h52q-12 44 6 96z" fill="#8a5a34" stroke="#5a3820" stroke-width="3"/><g fill="url(#leaf)"><circle cx="232" cy="80" r="42"/><circle cx="290" cy="54" r="50"/><circle cx="350" cy="80" r="42"/><circle cx="292" cy="90" r="42"/></g><path d="M272 178v-26q18 -22 36 0v26z" fill="#54301a"/><circle cx="290" cy="112" r="15" fill="#ffe28a" stroke="#5a3820" stroke-width="4"/><path d="M168 182q-6 -40 24 -40q24 6 4 24v8" stroke="#a56bb8" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="196" cy="188" r="6" fill="#a56bb8"/>`,
];
/** 580 x 300: an island with a wide beach for the levels. */
export function island(i: number): string {
  startRandom(341 + i);
  return `<defs>${SHADOW}${SOFT}${linear('sand', stop(0, '#ffeebb') + stop(1, '#e0bc78'))}${linear('grass', stop(0, '#a5d673') + stop(1, '#6faf4a'))}${radial('leaf', stop(0, '#a4d873') + stop(0.6, '#5fa84c') + stop(1, '#357a3a'))}</defs>
  <ellipse cx="290" cy="226" rx="286" ry="72" fill="#e6fbff" opacity=".55"/><ellipse cx="290" cy="220" rx="270" ry="64" fill="url(#sand)"/><path d="M58 200q30 -52 232 -54q202 2 232 54q-60 24 -232 24q-172 0 -232 -24z" fill="url(#grass)"/>
  ${SCENERY[i]()}${tuft(84, 206)}${tuft(500, 206)}${strokes(40, ['#cfa460'], 3, 0.6, () => { const a = between(0.15, Math.PI - 0.15); return `M${f(290 + Math.cos(a) * between(215, 255))} ${f(222 + Math.sin(a) * between(36, 54))}h.1`; })}`;
}
