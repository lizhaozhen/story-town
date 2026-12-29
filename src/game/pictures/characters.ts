/** The five characters. Every one is original, drawn by code, and lit from the top left. */
import { SHADOW, SOFT, f, between, furry, hairs, linear, radial, shine, startRandom, stop, strokes } from './brush';

export type OtterFace = 'calm' | 'wave' | 'wow' | 'think';
export type WolfFace = 'sly' | 'puff' | 'sorry' | 'happy';
export type PigFace = 'happy' | 'worried';
export type PigKind = 'straw' | 'wood' | 'brick' | 'mama';
/** `step`: which foot is lifted while walking. */
export interface Pose { blink?: boolean; step?: 0 | 1 | 2 }

const feet = (left: string, right: string, step = 0, lift = 9) =>
  `<g transform="translate(0 ${step === 1 ? -lift : 0})">${left}</g><g transform="translate(0 ${step === 2 ? -lift : 0})">${right}</g>`;
const mirror = (width: number, body: string) => `<g transform="translate(${width} 0) scale(-1 1)">${body}</g>`;
const closedEye = (x: number, y: number, r: number, color: string) => `<path d="M${x - r} ${y}q${r} ${r * 0.75} ${r * 2} 0" stroke="${color}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;

const COMMON = SHADOW + SOFT
  + radial('nose', stop(0, '#6b5a58') + stop(0.5, '#2c2020') + stop(1, '#140d0d'))
  + radial('blush', stop(0, '#f08a6c', 0.55) + stop(1, '#f08a6c', 0), '')
  + linear('rim', stop(0, '#fff3c9', 0.85) + stop(0.4, '#fff3c9', 0), 'x1="0" y1="0" x2="1" y2=".5"');

/** 240 x 330, feet at y = 318. */
export function otter(face: OtterFace, { blink, step }: Pose = {}): string {
  startRandom(11);
  const fur = ['#6b3d24', '#d79a66', '#b06f42'];
  const eye = (x: number) => blink ? closedEye(x, 104, 13, '#4d2a1a') : `<ellipse cx="${x}" cy="104" rx="12.5" ry="${face === 'wow' ? 16 : 14}" fill="url(#eye)"/>${shine(x + (face === 'think' ? 3 : 0), face === 'think' ? 99 : 104, 13)}
    <path d="M${x - 14} 97q14 -14 28 0" stroke="#4d2a1a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const smile = '<path d="M103 145q17 24 34 0q-17 7 -34 0z" fill="#7c2f2c"/><path d="M111 153q9 9 18 0q-9 -5 -18 0z" fill="#ee8a7c"/><path d="M101 144q10 5 19 -3q9 8 19 3" stroke="#4d2a1a" stroke-width="2.8" fill="none" stroke-linecap="round"/>';
  const mouth = {
    calm: smile, wave: smile,
    wow: '<path d="M120 138v6" stroke="#4d2a1a" stroke-width="2.8"/><ellipse cx="120" cy="154" rx="9" ry="11" fill="#7c2f2c"/><ellipse cx="120" cy="160" rx="6" ry="4.5" fill="#ee8a7c"/>',
    think: '<path d="M120 138v6q8 9 18 1" stroke="#4d2a1a" stroke-width="2.8" fill="none" stroke-linecap="round"/>',
  }[face];
  const happyBrows = 'M80 78q12 -8 22 -3M160 78q-12 -8 -22 -3';
  const brows = { calm: happyBrows, wave: happyBrows, wow: 'M78 70q12 -10 24 -5M162 70q-12 -10 -24 -5', think: 'M80 80q12 -3 22 2M160 70q-12 -9 -22 -2' }[face];
  const armDown = `<path d="M76 192q-30 16 -34 50q-1 14 13 13q12 -2 14 -14q6 -18 22 -26z" fill="url(#coat)"/><path d="M43 240q12 7 26 2" stroke="#a9671b" stroke-width="3" fill="none"/>
    <path d="M42 244q-6 18 7 24q14 3 18 -11l2 -10q-14 6 -27 -3z" fill="url(#dark)"/><path d="M48 262v6M56 263v6" stroke="#3a1f13" stroke-width="2" stroke-linecap="round"/>`;
  const armUp = '<path d="M162 192q28 6 42 -28q4 -12 -8 -17q-12 -3 -17 9q-8 16 -26 18z" fill="url(#coat)"/><path d="M181 152q12 1 21 11" stroke="#a9671b" stroke-width="3" fill="none"/><path d="M184 149q-3 -22 12 -26q18 -1 17 18q-1 12 -9 20q-8 -11 -20 -12z" fill="url(#dark)"/><path d="M192 126l2 8M201 125v8M209 129l-3 7" stroke="#3a1f13" stroke-width="2" stroke-linecap="round"/>';
  const armChin = '<path d="M176 236q26 -14 14 -42q-8 -16 -30 -20l-8 16q16 8 12 20q-6 12 -16 18z" fill="url(#coat)"/><path d="M158 192q8 -4 8 -16" stroke="#a9671b" stroke-width="3" fill="none"/><path d="M166 178l-9 14q-20 -2 -22 -15q0 -12 13 -13q12 2 18 14z" fill="url(#dark)"/><path d="M137 172l8 3M139 180l8 0" stroke="#3a1f13" stroke-width="2" stroke-linecap="round"/>';
  const right = face === 'calm' ? mirror(240, armDown) : face === 'think' ? '' : armUp;
  const foot = '<path d="M78 296q-20 6 -20 15q0 7 14 7h30q8 -1 6 -12l-4 -14z" fill="url(#dark)"/><path d="M68 311l4 6M80 311l2 7" stroke="#2f180f" stroke-width="2" stroke-linecap="round"/>';
  return `<defs>${COMMON}
    ${radial('fur', stop(0, '#c98a56') + stop(0.55, '#9a5c34') + stop(1, '#653720'))}${radial('dark', stop(0, '#8d5231') + stop(1, '#4d2a1a'))}
    ${radial('cream', stop(0, '#fff6e4') + stop(0.7, '#f3dcb9') + stop(1, '#d9b78c'))}
    ${linear('coat', stop(0, '#ffd970') + stop(0.55, '#f3b23c') + stop(1, '#c67d20'))}${linear('coat-in', stop(0, '#c98a2a') + stop(1, '#9a611a'))}
    ${radial('eye', stop(0, '#7a4a2c') + stop(0.6, '#3b2016') + stop(1, '#1b0e0a'), 'cx=".5" cy=".75" r=".7"')}</defs>
  <ellipse cx="122" cy="316" rx="92" ry="13" fill="url(#shadow)"/>
  <path d="M150 290q46 14 66 -20q14 -28 2 -46q-9 -9 -15 3q-3 28 -25 32q-16 2 -34 -8z" fill="url(#fur)"/><path d="M160 288q38 6 54 -28q8 -20 2 -32" stroke="#d79a66" stroke-width="3" opacity=".45" fill="none"/>
  ${feet(foot, mirror(240, foot), step)}
  <path d="${furry(120, 236, 58, 72, 46, 5)}" fill="url(#fur)"/>${hairs(120, 250, 54, 62, 170, 11, fur)}
  <path d="${furry(120, 246, 36, 56, 34, 4)}" fill="url(#cream)"/>${hairs(120, 246, 32, 50, 90, 9, ['#cfa878', '#fffaf0'], 0.7)}
  <path d="M84 176q-28 22 -26 92q20 14 36 8q-2 -50 14 -90z" fill="url(#coat)"/><path d="M156 176q28 22 26 92q-20 14 -36 8q2 -50 -14 -90z" fill="url(#coat)"/>
  <path d="M108 188q-16 40 -14 88M132 188q16 40 14 88" stroke="#fff0b8" stroke-width="2.4" stroke-dasharray="5 5" fill="none" opacity=".85"/>
  <path d="M66 212q-4 24 -4 50M174 212q4 24 4 50" stroke="#a9671b" stroke-width="5" opacity=".35" fill="none" filter="url(#soft2)"/>
  <path d="M62 236h22v20q-12 6 -22 0z" fill="#e39f2f" stroke="#a9671b" stroke-width="1.8"/><path d="M61 236q12 5 24 0" stroke="#fff0b8" stroke-width="1.8" stroke-dasharray="4 3" fill="none"/>
  <circle cx="101" cy="214" r="4.5" fill="#7b4a22"/><circle cx="98" cy="238" r="4.5" fill="#7b4a22"/><circle cx="99.7" cy="212.6" r="1.4" fill="#e9c79a"/><circle cx="96.7" cy="236.6" r="1.4" fill="#e9c79a"/>
  ${armDown}${right}
  <path d="M76 178q44 30 88 0q8 10 2 16q-46 28 -92 0q-6 -6 2 -16z" fill="url(#coat-in)"/><path d="M72 184q48 34 96 0q6 10 -2 15q-46 26 -92 0q-8 -5 -2 -15z" fill="url(#coat)"/>
  <circle cx="62" cy="62" r="17" fill="url(#fur)"/><circle cx="63" cy="64" r="9" fill="#c98472"/><circle cx="178" cy="62" r="17" fill="url(#dark)"/><circle cx="177" cy="64" r="9" fill="#a86457"/>
  <path d="${furry(120, 106, 76, 66, 58, 5)}" fill="url(#fur)"/>${hairs(120, 104, 72, 60, 330, 12, fur)}
  <path d="M108 44q4 -18 14 -20q-4 8 0 12q6 -10 16 -8q-10 6 -10 18z" fill="#9a5c34"/>
  <path d="${furry(120, 138, 47, 31, 40, 3.5)}" fill="url(#cream)"/>${hairs(120, 142, 42, 24, 90, 8, ['#cfa878', '#fffaf0'], 0.65)}
  <circle cx="74" cy="132" r="17" fill="url(#blush)"/><circle cx="166" cy="132" r="17" fill="url(#blush)"/>
  <path d="${brows}" stroke="#4d2a1a" stroke-width="5" stroke-linecap="round" fill="none"/>${eye(92)}${eye(148)}
  <path d="M107 122q13 -9 26 0q2 9 -13 16q-15 -7 -13 -16z" fill="url(#nose)"/><ellipse cx="115" cy="122" rx="5" ry="2.4" fill="#fff" opacity=".65"/>${mouth}
  <path d="M96 138q-26 -4 -46 2M96 145q-24 2 -42 12M144 138q26 -4 46 2M144 145q24 2 42 12" stroke="#fff8ea" stroke-width="1.6" fill="none" opacity=".9"/>${face === 'think' ? armChin : ''}
  <path d="M52 84q12 -42 58 -46" stroke="url(#rim)" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#soft2)"/>`;
}

/** 330 x 430, feet at y = 416. */
export function wolf(face: WolfFace, { blink, step }: Pose = {}): string {
  startRandom(23);
  const fur = ['#4a5568', '#b7c1cf', '#8592a7'];
  const puff = face === 'puff', sorry = face === 'sorry', happy = face === 'happy';
  const eye = (x: number, side: number) => {
    if (blink) return closedEye(x, 146, 16, '#2b3242');
    const lid = sorry ? `M${x - 19} ${142 + side * 6}q17 -8 36 ${-side * 12}v-30h-38z` : happy ? '' : `M${x - 19} ${135 - side * 4}q19 -4 38 ${side * 8}v-30h-38z`;
    const at = sorry || happy ? 0 : 3, y = sorry ? 150 : 147;
    return `<ellipse cx="${x}" cy="146" rx="16" ry="${happy ? 16 : 14}" fill="#fffdf2"/><circle cx="${x + at}" cy="${y}" r="${happy ? 12 : 10.5}" fill="url(#eye)"/><circle cx="${x + at}" cy="${y}" r="${happy ? 7 : 5.4}" fill="#1c1410"/>${shine(x + 3, 147, 9)}
      ${lid && `<path d="${lid}" fill="#5f6b80" clip-path="url(#eye-${side > 0 ? 'l' : 'r'})"/>`}<path d="M${x - 17} ${sorry ? 141 + side * 6 : happy ? 138 : 133 - side * 4}q17 ${happy ? -14 : -8} 34 ${sorry ? -side * 12 : happy ? 0 : side * 8}" stroke="#2b3242" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  };
  const brow = sorry ? 'M104 122q18 -16 34 -14M226 122q-18 -16 -34 -14' : happy ? 'M102 114q18 -14 36 -6M228 114q-18 -14 -36 -6' : 'M100 108q22 0 38 14M230 104q-22 2 -38 18';
  const mouth = {
    sly: '<path d="M126 214q44 26 84 -10q-8 34 -44 34q-28 0 -40 -24z" fill="#6d2a30"/><path d="M146 231q20 -10 38 -2q-18 12 -38 2z" fill="#e58079"/><path d="M137 219l5 10l7 -7zM188 218l5 9l5 -13z" fill="#fffdf4"/><path d="M122 211q22 14 43 1q24 12 47 -12" stroke="#2b3242" stroke-width="3.4" fill="none" stroke-linecap="round"/>',
    happy: '<path d="M130 214q35 34 70 0q-35 14 -70 0z" fill="#6d2a30"/><path d="M148 227q17 9 34 0q-17 -8 -34 0z" fill="#e58079"/><path d="M124 210q20 14 41 2q21 12 41 -2" stroke="#2b3242" stroke-width="3.4" fill="none" stroke-linecap="round"/>',
    puff: '<ellipse cx="165" cy="224" rx="13" ry="12" fill="#6d2a30" stroke="#2b3242" stroke-width="3.4"/>',
    sorry: '<path d="M142 226q22 -14 46 2" stroke="#2b3242" stroke-width="3.4" fill="none" stroke-linecap="round"/>',
  }[face];
  const ears = sorry
    ? '<path d="M92 104q-46 -6 -64 32q34 10 72 4z" fill="url(#fur)"/><path d="M84 112q-28 0 -40 18q22 4 44 0z" fill="#c69a98"/><path d="M238 104q46 -6 64 32q-34 10 -72 4z" fill="url(#dark)"/><path d="M246 112q28 0 40 18q-22 4 -44 0z" fill="#a27a7d"/>'
    : '<path d="M86 116q-18 -58 -6 -100q42 22 66 66z" fill="url(#fur)"/><path d="M94 100q-10 -34 -5 -60q24 18 38 42z" fill="#c69a98"/><path d="M244 116q18 -58 6 -100q-42 22 -66 66z" fill="url(#dark)"/><path d="M236 100q10 -34 5 -60q-24 18 -38 42z" fill="#a27a7d"/>';
  const foot = '<path d="M112 380q-28 8 -28 22q0 12 18 12h38q12 -1 10 -16l-4 -26z" fill="url(#dark)"/><path d="M98 404v9M112 403v10" stroke="#1f2533" stroke-width="2.6" stroke-linecap="round"/>';
  return `<defs>${COMMON}
    ${radial('fur', stop(0, '#a9b4c4') + stop(0.55, '#738095') + stop(1, '#424c60'))}${radial('dark', stop(0, '#67748a') + stop(1, '#323a4c'))}${radial('pale', stop(0, '#fbf8f1') + stop(0.7, '#dcdcdd') + stop(1, '#a9afbb'))}
    ${linear('scarf', stop(0, '#d8674f') + stop(1, '#8e3430'))}${radial('eye', stop(0, '#ffd76a') + stop(0.7, '#d9912b') + stop(1, '#8a5315'), 'cx=".5" cy=".7" r=".7"')}
    <clipPath id="eye-l"><ellipse cx="122" cy="146" rx="16.5" ry="14.5"/></clipPath><clipPath id="eye-r"><ellipse cx="208" cy="146" rx="16.5" ry="14.5"/></clipPath></defs>
  <ellipse cx="168" cy="414" rx="126" ry="15" fill="url(#shadow)"/>
  <path d="M214 366q58 10 82 -34q22 -44 2 -92q-7 -10 -13 0q-14 26 -36 40q-28 18 -44 52z" fill="url(#fur)"/><path d="M296 238q22 40 6 78q-10 -8 -13 -21q-10 4 -20 1q18 -22 22 -53q2 -5 5 -5z" fill="url(#pale)"/>
  <path d="M232 354q36 0 52 -30M236 338q24 -4 38 -24" stroke="#b7c1cf" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/>
  ${feet(foot, mirror(330, foot), step, 12)}
  <path d="${furry(165, 316, 78, 88, 44, 9)}" fill="url(#fur)"/>${hairs(165, 324, 74, 80, 280, 16, fur)}
  <path d="${furry(165, 330, 46, 68, 32, 8)}" fill="url(#pale)"/>${hairs(165, 330, 42, 62, 140, 13, ['#a4abb8', '#ffffff'], 0.7)}
  <path d="M94 276q-40 26 -40 72q2 16 18 14q14 -2 16 -18q4 -22 24 -36z" fill="url(#fur)"/>${hairs(76, 320, 18, 36, 46, 12, fur)}
  <path d="M54 342q-10 24 6 34q22 6 28 -14l2 -18q-18 10 -36 -2z" fill="url(#dark)"/><path d="M62 368v9M73 369v9" stroke="#1f2533" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M236 276q40 26 40 72q-2 16 -18 14q-14 -2 -16 -18q-4 -22 -24 -36z" fill="url(#dark)"/>${hairs(254, 320, 18, 36, 40, 12, fur, 0.35)}
  <path d="M276 342q10 24 -6 34q-22 6 -28 -14l-2 -18q18 10 36 -2z" fill="url(#dark)"/><path d="M268 368v9M257 369v9" stroke="#1f2533" stroke-width="2.6" stroke-linecap="round"/>
  ${ears}
  <path d="M60 158l-26 14l22 4l-18 18l26 -2l-10 22l30 -10l0 20l28 -14z" fill="url(#fur)"/><path d="M270 158l26 14l-22 4l18 18l-26 -2l10 22l-30 -10l0 20l-28 -14z" fill="url(#dark)"/>
  <path d="${furry(165, 158, puff ? 112 : 104, 78, 52, 8)}" fill="url(#fur)"/>${hairs(165, 154, 98, 70, 460, 15, fur)}
  <path d="M165 84q-16 24 -9 62q9 14 18 0q7 -38 -9 -62z" fill="#424c60" opacity=".5" filter="url(#soft2)"/><path d="M146 88q4 -26 20 -34q-4 14 2 20q8 -12 20 -12q-12 12 -10 26z" fill="#738095"/>
  <path d="${furry(165, 206, puff ? 84 : 66, 40, 40, 6)}" fill="url(#pale)"/>${hairs(165, 210, 58, 30, 130, 11, ['#a4abb8', '#ffffff'], 0.65)}
  ${face !== 'sly' ? '<circle cx="92" cy="198" r="26" fill="url(#blush)"/><circle cx="238" cy="198" r="26" fill="url(#blush)"/>' : ''}
  <path d="${brow}" stroke="#2f3748" stroke-width="7.5" stroke-linecap="round" fill="none"/>${eye(122, 1)}${eye(208, -1)}
  <path d="M142 180q23 -13 46 0q4 15 -23 27q-27 -12 -23 -27z" fill="url(#nose)"/><ellipse cx="156" cy="180" rx="9" ry="3.8" fill="#fff" opacity=".6"/><path d="M165 206v8" stroke="#2b3242" stroke-width="3.4"/>${mouth}
  <path d="M88 248q78 42 154 0q12 16 4 30q-80 42 -162 0q-8 -16 4 -30z" fill="url(#scarf)"/><path d="M96 262q70 32 138 0" stroke="#f3a07f" stroke-width="3" stroke-dasharray="7 7" fill="none" opacity=".8"/>
  <path d="M206 278l34 74l-18 -4l-6 14l-12 -12l-14 8l-8 -76z" fill="url(#scarf)"/><path d="M204 314l18 -7l8 18l-18 7z" fill="#e8b65c" stroke="#fff0c8" stroke-width="1.6" stroke-dasharray="4 3"/>
  <path d="M62 142q14 -46 70 -58" stroke="url(#rim)" stroke-width="7" stroke-linecap="round" fill="none" filter="url(#soft2)"/>`;
}

const PIGS = {
  straw: { skin: ['#ffe0d6', '#f4ab9f', '#c8736e'], cloth: ['#ffe9a6', '#e9b949', '#a87524'], seam: '#8f611c' },
  wood: { skin: ['#ffd5cb', '#ee9c92', '#bd6763'], cloth: ['#a9cf7c', '#699c4a', '#3d6a33'], seam: '#dcefb5' },
  brick: { skin: ['#ffe6da', '#f2b5a4', '#c67f73'], cloth: ['#7fb0d8', '#467fb0', '#2a5380'], seam: '#f4d08a' },
  mama: { skin: ['#ffe3da', '#f3aea2', '#c4756e'], cloth: ['#e9a3b8', '#c96f8e', '#8e4463'], seam: '#ffe9ee' },
} as const;

/** 240 x 300, feet at y = 288. */
export function pig(kind: PigKind, face: PigFace, { blink, step }: Pose = {}): string {
  startRandom({ straw: 31, wood: 37, brick: 41, mama: 43 }[kind]);
  const { skin, cloth, seam } = PIGS[kind];
  const line = '#7a3b3d';
  const worried = face === 'worried';
  const eye = (x: number, side: number) => {
    if (blink) return closedEye(x, 108, 12, '#4a2526');
    const sleepy = kind === 'straw' && !worried;
    return `<ellipse cx="${x}" cy="106" rx="11" ry="${worried ? 14.5 : 13}" fill="url(#eye)"/>${shine(x, 106, 12)}
      ${sleepy ? `<path d="M${x - 13} 101q13 -9 26 0v-13q-13 -9 -26 0z" fill="${skin[1]}"/>` : ''}<path d="M${x - 13} ${sleepy ? 102 : 100}q13 ${sleepy ? -9 : -14} 26 0" stroke="#4a2526" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="${worried ? `M${x - 12} ${84 + side * 4}q12 -6 24 ${-side * 8}` : `M${x - 11} ${sleepy ? 83 : 86}q11 -8 22 0`}" stroke="${line}" stroke-width="4.4" fill="none" stroke-linecap="round" opacity=".8"/>`;
  };
  const mouth = worried ? '<path d="M106 170q14 -13 28 0" stroke="#7a3b3d" stroke-width="3.2" fill="none" stroke-linecap="round"/>'
    : '<path d="M104 160q2 20 16 20q14 0 16 -20q-16 6 -32 0z" fill="#8d3338"/><path d="M110 174q10 -8 20 0q-10 11 -20 0z" fill="#f08e85"/><path d="M98 158q22 10 44 0" stroke="#7a3b3d" stroke-width="3" fill="none" stroke-linecap="round"/>';
  const armDown = `<path d="M70 196q-26 12 -30 42q0 12 12 11q11 -2 13 -13q5 -13 18 -20z" fill="url(#${kind === 'wood' ? 'skin' : 'cloth'})"/><path d="M40 236q-3 16 9 20q13 1 15 -12l1 -8q-12 7 -25 0z" fill="url(#skin)"/><path d="M50 248l1 7" stroke="${line}" stroke-width="2" stroke-linecap="round"/>`;
  const armFace = `<path d="M66 214q-26 -8 -18 -34q6 -10 16 -6q8 6 6 16q0 6 10 8z" fill="url(#${kind === 'wood' ? 'skin' : 'cloth'})"/><path d="M48 180q-2 -18 12 -20q14 1 12 18l-4 8q-8 -10 -20 -6z" fill="url(#skin)"/>`;
  const arms = worried ? armFace + mirror(240, armFace) : armDown + mirror(240, armDown);
  const foot = '<path d="M80 262q-16 8 -16 18q0 8 12 8h30q9 -1 7 -11l-3 -17z" fill="url(#hoof)"/><path d="M84 276v11" stroke="#4d2a2a" stroke-width="2.4" stroke-linecap="round"/>';
  const clothes = {
    straw: `<path d="M60 206q60 -20 120 0q8 62 -24 70q-36 8 -72 0q-32 -8 -24 -70z" fill="url(#cloth)"/><path d="M60 214q60 20 120 0M62 238q58 20 116 0M74 260q46 14 92 0" stroke="#fff3cf" stroke-width="6" fill="none" opacity=".75"/><path d="M120 184v88" stroke="${seam}" stroke-width="2" opacity=".6"/><circle cx="120" cy="206" r="4.4" fill="#8a4f24"/><circle cx="120" cy="230" r="4.4" fill="#8a4f24"/><circle cx="120" cy="253" r="4.4" fill="#8a4f24"/>`,
    wood: `<path d="M60 210q60 22 120 0q8 58 -24 66q-36 8 -72 0q-32 -8 -24 -66z" fill="url(#cloth)"/><path d="M88 182l-8 36M152 182l8 36" stroke="#5c8f42" stroke-width="13" stroke-linecap="round"/><path d="M92 210h56v34q-28 10 -56 0z" fill="#7fb05a" stroke="${seam}" stroke-width="2" stroke-dasharray="5 4"/><circle cx="82" cy="216" r="5" fill="#f3cf6b"/><circle cx="158" cy="216" r="5" fill="#f3cf6b"/><path d="M112 228q8 -12 18 -10q0 12 -18 10z" fill="#dcefb5"/>`,
    brick: `<path d="M60 206q60 20 120 0q8 62 -24 70q-36 8 -72 0q-32 -8 -24 -70z" fill="url(#cloth)"/><path d="M88 180l-6 34M152 180l6 34" stroke="#3a6d9b" stroke-width="13" stroke-linecap="round"/><path d="M90 206h60v40q-30 10 -60 0z" fill="#5a91bf" stroke="${seam}" stroke-width="2" stroke-dasharray="5 4"/><path d="M128 208v-16" stroke="#e9b949" stroke-width="5"/><path d="M128 192l3 -8l-6 0z" fill="#4a2526"/><path d="M100 222h40v16q-20 6 -40 0z" fill="#467fb0" stroke="${seam}" stroke-width="1.6"/><circle cx="83" cy="212" r="5" fill="#f3cf6b"/><circle cx="157" cy="212" r="5" fill="#f3cf6b"/>`,
    mama: `<path d="M60 206q60 -20 120 0q14 66 -14 72q-46 9 -92 0q-28 -6 -14 -72z" fill="url(#cloth)"/><path d="M88 200q32 12 64 0q12 40 4 66q-36 10 -72 0q-8 -26 4 -66z" fill="#fff6e6" stroke="${seam}" stroke-width="2"/><path d="M120 236c-14 -12 -5 -20 0 -12c5 -8 14 0 0 12z" fill="#e8657f"/>`,
  }[kind];
  const hat = {
    straw: `<path d="M34 62q86 -30 172 0q-20 20 -86 20q-66 0 -86 -20z" fill="url(#hat)"/><path d="M76 58q4 -44 44 -46q40 2 44 46q-44 12 -88 0z" fill="url(#hat)"/><path d="M76 50q44 14 88 0v11q-44 14 -88 0z" fill="#c4533f"/>
      ${strokes(120, ['#a9762a', '#fff0b4', '#c9922f'], 1.5, 0.75, () => { const x = between(82, 158); const y = between(16, 40) + Math.abs(x - 120) * 0.35; return `M${f(x)} ${f(y)}l${f((x - 120) / 9)} ${f(between(6, 13))}`; })}
      ${strokes(130, ['#a9762a', '#fff0b4', '#c9922f'], 1.5, 0.7, () => { const x = between(46, 194); return `M${f(x)} ${f(between(66, 74) - Math.abs(x - 120) * 0.05)}l${f((x - 120) / 7)} ${f(between(1, 4))}`; })}<path d="M34 62q-9 1 -11 -5M206 62q8 3 12 -3M194 68q6 5 11 3" stroke="#c9922f" stroke-width="2" fill="none"/>`,
    wood: '<path d="M42 82q78 -44 156 0l3 14q-80 -44 -162 0z" fill="#4f8a3c"/><path d="M44 86q76 -40 152 0" stroke="#dcefb5" stroke-width="2.4" stroke-dasharray="6 5" fill="none"/><path d="M178 72q8 -36 40 -34q-2 34 -40 34z" fill="#7dbb52"/><path d="M180 70q16 -10 30 -26" stroke="#3d6a33" stroke-width="2.4" fill="none"/><path d="M174 74q-20 -20 -8 -38q20 12 8 38z" fill="#5f9f43"/>',
    brick: '<path d="M54 70q2 -56 66 -58q64 2 66 58q-66 20 -132 0z" fill="url(#hat)"/><path d="M108 13q12 -5 24 0l4 60q-16 4 -32 0z" fill="#f08a62"/><path d="M40 70q80 24 160 0q6 10 -4 14q-76 22 -152 0q-10 -4 -4 -14z" fill="#b5432f"/><path d="M68 54q6 -28 32 -34" stroke="#ffd2b0" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8" filter="url(#soft2)"/>',
    mama: `<path d="M50 72q70 -46 140 0q-12 -50 -70 -52q-58 2 -70 52z" fill="#fff6e6"/><path d="M50 72q70 -46 140 0" stroke="#c96f8e" stroke-width="6" fill="none"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="168" cy="32" rx="7" ry="11" fill="#f28ba6" transform="rotate(${a} 168 43)"/>`).join('')}<circle cx="168" cy="43" r="6.5" fill="#f5c542"/>`,
  }[kind];
  return `<defs>${COMMON}${radial('skin', stop(0, skin[0]) + stop(0.6, skin[1]) + stop(1, skin[2]))}${linear('cloth', stop(0, cloth[0]) + stop(0.55, cloth[1]) + stop(1, cloth[2]))}
    ${linear('hat', kind === 'brick' ? stop(0, '#f4865c') + stop(1, '#b5432f') : stop(0, '#f8dd8c') + stop(1, '#c08a34'))}${linear('hoof', stop(0, '#a8605f') + stop(1, '#6d3a3b'))}
    ${radial('eye', stop(0, '#8a5a3a') + stop(0.6, '#3b2016') + stop(1, '#1b0e0a'), 'cx=".5" cy=".75" r=".7"')}${radial('snout', stop(0, '#ffc9bd') + stop(0.6, '#ee9489') + stop(1, '#c4625f'))}</defs>
  <ellipse cx="122" cy="286" rx="88" ry="12" fill="url(#shadow)"/>
  <path d="M176 236q22 4 24 -12q0 -14 -12 -12q-10 4 -4 13q10 8 24 -4" stroke="${skin[1]}" stroke-width="6" fill="none" stroke-linecap="round"/>
  ${feet(foot, mirror(240, foot), step)}
  <ellipse cx="120" cy="222" rx="62" ry="56" fill="url(#skin)"/>${clothes}<path d="M66 212q-2 34 16 52" stroke="#3b1f16" stroke-width="8" opacity=".14" fill="none" filter="url(#soft2)"/><path d="M178 206q6 40 -20 64" stroke="#3b1f16" stroke-width="12" opacity=".2" fill="none" filter="url(#soft2)"/>
  <ellipse cx="120" cy="186" rx="52" ry="12" fill="#5a2a22" opacity=".28" filter="url(#soft2)"/>${worried ? '' : arms}
  <path d="M62 84q-34 -22 -30 -54q34 0 62 28z" fill="url(#skin)"/><path d="M62 74q-20 -16 -20 -34q22 4 38 22z" fill="#e58e86" opacity=".8"/>${mirror(240, `<path d="M62 84q-34 -22 -30 -54q34 0 62 28z" fill="${skin[2]}"/><path d="M62 74q-20 -16 -20 -34q22 4 38 22z" fill="#b9605e" opacity=".8"/>`)}
  <ellipse cx="120" cy="118" rx="84" ry="70" fill="url(#skin)"/>${hairs(120, 112, 78, 64, 150, 6, ['#fff1ea', skin[2]], 0.3)}
  <circle cx="60" cy="142" r="21" fill="url(#blush)"/><circle cx="180" cy="142" r="21" fill="url(#blush)"/>${eye(84, 1)}${eye(156, -1)}
  <ellipse cx="120" cy="147" rx="30" ry="6" fill="${skin[2]}" opacity=".5" filter="url(#soft2)"/><ellipse cx="120" cy="134" rx="29" ry="20" fill="url(#snout)"/><ellipse cx="110" cy="134" rx="4.6" ry="7.5" fill="#8d3f42"/><ellipse cx="130" cy="134" rx="4.6" ry="7.5" fill="#8d3f42"/><path d="M99 126q9 -9 24 -9" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".55" fill="none"/>
  ${mouth}${kind === 'brick' ? '<g fill="#dff1ff" fill-opacity=".22" stroke="#5a3a2c" stroke-width="3.6"><circle cx="84" cy="106" r="21"/><circle cx="156" cy="106" r="21"/><path d="M105 103q15 -8 30 0" fill="none"/></g>' : ''}
  ${hat}${worried ? arms : ''}<path d="M44 104q4 -26 22 -36" stroke="url(#rim)" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#soft2)"/>`;
}
