/** Original pictures for the potion and the flying lesson: Button the hedgehog, Auntie Gust the goose, the kitchen, the broom. */
import { between, f, furry, hairs, linear, pick, radial, shine, startRandom, stop, strokes } from '../game/pictures/brush';
import { BLUSH, EYE, RIM, closed, defs, maple, mirror, shadow, type MapleFace } from './pictures';
import type { Ingredient } from './potion';

/** 240 x 260, feet at y = 250. */
export function button(face: 'calm' | 'wow', blink = false): string {
  startRandom(251);
  const line = '#4a3023';
  let spines = '';
  for (const [r, n, color] of [[1, 34, '#4d3324'], [0.88, 30, '#6d4a33'], [0.74, 26, '#8d6545']] as const) {
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (0.86 + (i / (n - 1)) * 1.28) + between(-0.03, 0.03);
      const x = 120 + Math.cos(a) * 78 * r, y = 122 + Math.sin(a) * 76 * r, l = 32 * between(0.85, 1.15);
      const px = -Math.sin(a) * 9, py = Math.cos(a) * 9;
      spines += `<path d="M${f(x + px)} ${f(y + py)}L${f(x + Math.cos(a) * l)} ${f(y + Math.sin(a) * l)}L${f(x - px)} ${f(y - py)}z" fill="${color}" stroke="${pick(['#3b261a', '#5a3d2a'])}" stroke-width="1.2"/>`;
    }
  }
  const eye = (x: number) => blink ? closed(x, 124, 10, line) : `<ellipse cx="${x}" cy="124" rx="10.5" ry="${face === 'wow' ? 14 : 12.5}" fill="url(#eye)"/>${shine(x, 124, 11)}`;
  const mouth = face === 'wow' ? '<ellipse cx="120" cy="164" rx="9" ry="10" fill="#7c2f2c"/><ellipse cx="120" cy="169" rx="6" ry="4" fill="#ee8a7c"/>'
    : `<path d="M104 157q16 20 32 0q-16 6 -32 0z" fill="#7c2f2c"/><path d="M101 156q10 5 19 -2q9 7 19 2" stroke="${line}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  const arm = face === 'wow' ? '<path d="M74 200q-30 -8 -36 -36q2 -14 15 -11q8 3 9 14q4 12 22 16z" fill="url(#skin)"/>' : '<path d="M76 192q-28 10 -28 34q3 12 15 9q9 -3 10 -11q3 -9 14 -12z" fill="url(#skin)"/>';
  const foot = '<ellipse cx="94" cy="243" rx="23" ry="11" fill="#c99768"/><path d="M84 243l2 7M96 244v7" stroke="#8a5f3c" stroke-width="2" stroke-linecap="round"/>';
  return `${defs(EYE + BLUSH + RIM + radial('skin', stop(0, '#fff0d8') + stop(0.6, '#f0cfa4') + stop(1, '#c99768')) + linear('apron', stop(0, '#ffe28a') + stop(1, '#eda93b')) + radial('berry', stop(0, '#a9b8f5') + stop(0.5, '#5767c4') + stop(1, '#2c3680')) + linear('hat', stop(0, '#fff') + stop(1, '#d9d4ea')))}
  ${shadow(120, 247, 84, 11)}${foot}${mirror(240, foot)}<ellipse cx="120" cy="190" rx="66" ry="54" fill="#5f412d"/>${spines}<ellipse cx="120" cy="112" rx="68" ry="62" fill="#7a5539"/>
  <ellipse cx="120" cy="196" rx="52" ry="50" fill="url(#skin)"/>${arm}${mirror(240, arm)}
  <path d="M82 186q38 16 76 0l8 42q-46 22 -92 0z" fill="url(#apron)"/><path d="M98 212h44v10q-22 14 -44 0z" fill="#fff3c4" stroke="#c98a2a" stroke-width="2.4" stroke-dasharray="5 4"/><path d="M78 230q42 20 84 0" stroke="#fff3c4" stroke-width="4" fill="none"/>
  <path d="${furry(120, 132, 62, 50, 40, 4)}" fill="url(#skin)"/>${hairs(120, 128, 54, 42, 120, 8, ['#d9ae7f', '#fffaf0'], 0.6)}
  <circle cx="60" cy="108" r="13" fill="url(#skin)"/><circle cx="60" cy="108" r="7" fill="#e89a86"/><circle cx="180" cy="108" r="13" fill="url(#skin)"/><circle cx="180" cy="108" r="7" fill="#e89a86"/>
  <path d="M82 90q-4 -20 10 -26q-10 -24 14 -30q16 -14 32 0q22 6 12 30q14 8 8 26q-38 -14 -76 0z" fill="url(#hat)" stroke="#b9b0d0" stroke-width="2.4"/><path d="M84 88q36 -14 74 0" stroke="#e58f6c" stroke-width="7" fill="none" stroke-linecap="round"/>
  <circle cx="80" cy="144" r="13" fill="url(#blush)"/><circle cx="160" cy="144" r="13" fill="url(#blush)"/>
  <path d="${face === 'wow' ? 'M82 102q10 -8 20 -4M158 102q-10 -8 -20 -4' : 'M84 106q9 -6 17 -2M156 106q-9 -6 -17 -2'}" stroke="${line}" stroke-width="4" fill="none" stroke-linecap="round"/>${eye(94)}${eye(146)}
  <ellipse cx="120" cy="145" rx="11" ry="8.500" fill="#3a2420"/><ellipse cx="116" cy="142" rx="4" ry="2.200" fill="#fff" opacity=".7"/>${mouth}
  <circle cx="204" cy="74" r="11" fill="url(#berry)"/><path d="M200 68l4 3l4 -3l-1 5l4 2" stroke="#2c3680" stroke-width="2" fill="none"/><path d="M34 82q-2 -18 18 -20q2 18 -18 20z" fill="#7dbb52" stroke="#4d8a38" stroke-width="2"/>`;
}

/** 260 x 340, feet at y = 328: a goose with flying goggles. */
export function gust(face: 'calm' | 'wow', blink = false): string {
  startRandom(257);
  const line = '#3c4258';
  const eye = (x: number) => blink ? closed(x, 82, 8, line) : `<ellipse cx="${x}" cy="82" rx="8.5" ry="${face === 'wow' ? 11.5 : 10}" fill="url(#eye)"/>${shine(x, 82, 9)}`;
  const wing = face === 'wow'
    ? '<path d="M78 218Q22 196 8 134Q34 142 42 160Q40 142 48 130Q64 152 70 172Q92 188 98 212z" fill="url(#wing)" stroke="#a7b4d2" stroke-width="2.6" stroke-linejoin="round"/><path d="M26 152q14 26 40 44M50 148q8 22 26 40" stroke="#a7b4d2" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
    : '<path d="M82 192Q36 202 32 268Q48 268 54 260Q54 276 66 276Q72 272 76 262Q96 248 98 214z" fill="url(#wing)" stroke="#a7b4d2" stroke-width="2.6" stroke-linejoin="round"/><path d="M54 260q4 -24 16 -36M76 262q2 -18 10 -28" stroke="#a7b4d2" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  const foot = '<path d="M104 286v28" stroke="#d9772e" stroke-width="9" stroke-linecap="round"/><path d="M104 308q-28 6 -34 18q12 6 20 0q8 8 16 0q10 6 18 -1q-4 -12 -20 -17z" fill="#f29a45" stroke="#c4672a" stroke-width="2.6" stroke-linejoin="round"/>';
  const beak = face === 'wow'
    ? '<path d="M104 104q26 -20 52 0q-4 14 -26 14q-22 0 -26 -14z" fill="url(#beak)" stroke="#c4672a" stroke-width="2.4"/><path d="M110 116q20 8 40 0q-2 28 -20 28q-18 0 -20 -28z" fill="#8a3338"/><path d="M118 136q12 -8 24 0q-5 8 -12 8q-7 0 -12 -8z" fill="#ee8a7c"/><path d="M110 116q-2 32 20 34q22 -2 20 -34" stroke="#f29a45" stroke-width="6" fill="none" stroke-linecap="round"/>'
    : '<path d="M100 106q30 -24 60 0q-6 24 -30 26q-24 -2 -30 -26z" fill="url(#beak)" stroke="#c4672a" stroke-width="2.4"/><path d="M104 112q26 12 52 0" stroke="#a9501f" stroke-width="3" fill="none" stroke-linecap="round"/>';
  return `${defs(EYE + BLUSH + RIM + radial('white', stop(0, '#ffffff') + stop(0.65, '#eef1fa') + stop(1, '#b4bfda')) + linear('wing', stop(0, '#ffffff') + stop(1, '#c3cde6')) + linear('beak', stop(0, '#ffc168') + stop(1, '#ea8433')) + linear('scarf', stop(0, '#f27a6a') + stop(1, '#b93a49')) + radial('glass', stop(0, '#eafaff') + stop(0.6, '#8fd0e8') + stop(1, '#4f8fb5')))}
  ${shadow(130, 326, 88, 12)}${foot}${mirror(260, foot)}<path d="M196 262q34 -4 44 -34q-26 -6 -46 8z" fill="url(#wing)" stroke="#a7b4d2" stroke-width="2.6"/>
  <path d="${furry(130, 238, 72, 62, 44, 5)}" fill="url(#white)"/><path d="M98 80h64q-2 74 22 124q-54 30 -108 0q24 -50 22 -124z" fill="url(#white)"/>${strokes(90, ['#c3cde6', '#ffffff'], 2.4, 0.8, () => `M${f(between(86, 174))} ${f(between(206, 284))}q5 5 10 0`)}
  ${wing}${mirror(260, wing)}
  <path d="M130 30q46 0 46 48q0 48 -46 48q-46 0 -46 -48q0 -48 46 -48z" fill="url(#white)"/><path d="M118 34q-6 -16 4 -26q2 10 8 14q4 -10 12 -12q-2 12 -4 24z" fill="#fff" stroke="#a7b4d2" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M84 58q46 -14 92 0" stroke="#6b4a33" stroke-width="10" fill="none"/><circle cx="108" cy="50" r="17" fill="url(#glass)" stroke="#a9743f" stroke-width="6"/><circle cx="152" cy="50" r="17" fill="url(#glass)" stroke="#a9743f" stroke-width="6"/><path d="M98 48q4 -9 12 -9M142 48q4 -9 12 -9" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round"/>
  ${eye(108)}${eye(152)}<circle cx="94" cy="100" r="11" fill="url(#blush)"/><circle cx="166" cy="100" r="11" fill="url(#blush)"/>${beak}
  <path d="M90 160q40 22 80 0l8 20q-48 24 -96 0z" fill="url(#scarf)"/><path d="M152 180q30 10 34 58l-14 -6l-10 10q0 -36 -22 -54z" fill="url(#scarf)"/><path d="M92 170q38 20 78 1" stroke="#ffd0c4" stroke-width="3" stroke-dasharray="7 6" fill="none"/>`;
}

const BROOM = `<path d="M96 262L386 246" stroke="url(#stick)" stroke-width="13" stroke-linecap="round"/><path d="M112 246Q60 226 8 232q8 12 0 20q12 8 2 20q14 6 6 20q52 6 98 -16z" fill="url(#straw)"/>`;
/** 400 x 330: Maple rides to the right. */
export function rider(face: MapleFace): string {
  const twigs = Array.from({ length: 9 }, (_, i) => `M108 ${f(250 + i * 2.6)}L${f(16 + (i % 3) * 8)} ${f(236 + i * 6.4)}`).join('');
  return `${defs(linear('stick', stop(0, '#b98350') + stop(1, '#7a4a2a')) + linear('straw', stop(0, '#ffdf8a') + stop(1, '#d9983a')))}
  <g transform="translate(90 0)">${mirror(240, maple(face, { ride: true }))}</g>${BROOM}<path d="${twigs}" stroke="#a96f28" stroke-width="2.600" fill="none"/><path d="M106 242l8 40M96 240l8 44" stroke="#c4533f" stroke-width="6" stroke-linecap="round"/>
  <circle cx="267" cy="254" r="14" fill="#5a2a18"/>${face === 'calm' ? '<circle cx="153" cy="260" r="14" fill="#5a2a18"/>' : ''}`;
}
/** 200 x 120: the broom alone, leaning on nothing. */
export const broom = () => `${defs(linear('stick', stop(0, '#b98350') + stop(1, '#7a4a2a')) + linear('straw', stop(0, '#ffdf8a') + stop(1, '#d9983a')))}<g transform="translate(0 -76) scale(.5)">${BROOM}<path d="M106 242l8 40M96 240l8 44" stroke="#c4533f" stroke-width="6" stroke-linecap="round"/></g>`;

/** 100 x 100 each. */
export const FOOD: Record<Ingredient, () => string> = {
  blueberry: () => `${defs(radial('b', stop(0, '#b9c6fb') + stop(0.45, '#5f70cf') + stop(1, '#2c3680')))}<circle cx="50" cy="54" r="32" fill="url(#b)"/><path d="M38 34l7 5l5 -9l5 9l8 -5l-3 10q-10 6 -19 0z" fill="#2c3680"/><path d="M28 52q2 -12 10 -16" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>`,
  mint: () => `${defs(linear('m', stop(0, '#b7e89a') + stop(1, '#3f9a5c')))}<path d="M50 92V44" stroke="#3f7a44" stroke-width="5" stroke-linecap="round"/><path d="M50 60Q14 66 8 34Q42 24 50 60zM50 60Q86 66 92 34Q58 24 50 60zM50 48Q28 26 50 6Q72 26 50 48z" fill="url(#m)" stroke="#3f7a44" stroke-width="2.600" stroke-linejoin="round"/><path d="M48 57Q30 50 18 40M52 57Q70 50 82 40M50 44V18" stroke="#e4f7cf" stroke-width="2.400" fill="none"/>`,
  honey: () => `${defs(linear('h', stop(0, '#ffe07a') + stop(1, '#e8912a')))}<path d="M50 8Q86 52 78 70Q70 92 50 92Q30 92 22 70Q14 52 50 8z" fill="url(#h)" stroke="#c4702a" stroke-width="3"/><path d="M34 66q0 12 12 16" stroke="#fff6cf" stroke-width="6" stroke-linecap="round" fill="none"/>`,
  feather: () => `${defs(linear('g', stop(0, '#ffffff') + stop(1, '#a9bce6')))}<path d="M22 90Q8 40 74 8Q92 52 44 78L38 70L36 82z" fill="url(#g)" stroke="#7f92c4" stroke-width="2.800" stroke-linejoin="round"/><path d="M20 94Q34 54 70 18" stroke="#7f92c4" stroke-width="3.400" fill="none" stroke-linecap="round"/>`,
  moondrop: () => `${defs(radial('n', stop(0, '#fffbe0') + stop(0.7, '#ffe27a') + stop(1, '#e8b23a')) + radial('halo', stop(0, '#fff3a6', 0.8) + stop(1, '#fff3a6', 0), ''))}<circle cx="50" cy="50" r="48" fill="url(#halo)"/><path d="M62 14Q26 18 26 52Q28 84 64 86Q44 72 44 50Q44 28 62 14z" fill="url(#n)" stroke="#c99327" stroke-width="3" stroke-linejoin="round"/><circle cx="68" cy="44" r="5" fill="#fff3a6"/><circle cx="76" cy="62" r="3.500" fill="#fff3a6"/>`,
};

/** 300 x 240: a round pot; the potion changes its colour. */
export function cauldron(good: boolean): string {
  return `${defs(linear('pot', stop(0, '#7d86b8') + stop(1, '#363c66')) + radial('brew', good ? stop(0, '#e9fbff') + stop(0.6, '#8fd8ee') + stop(1, '#b98ad0') : stop(0, '#ecffd0') + stop(0.6, '#9fd66a') + stop(1, '#4f9a5a'), ''))}${shadow(150, 226, 116, 12)}
  <path d="M84 206l-16 22M216 206l16 22" stroke="#363c66" stroke-width="16" stroke-linecap="round"/><path d="M40 78Q-6 220 150 220Q306 220 260 78z" fill="url(#pot)"/><path d="M50 112q-10 56 34 82" stroke="#c3cbf0" stroke-width="9" stroke-linecap="round" fill="none" opacity=".6"/>
  <ellipse cx="150" cy="76" rx="124" ry="36" fill="#2b3056"/><ellipse cx="150" cy="78" rx="110" ry="28" fill="url(#brew)"/><circle cx="104" cy="74" r="9" fill="#fff" opacity=".65"/><circle cx="196" cy="84" r="7" fill="#fff" opacity=".65"/><circle cx="168" cy="66" r="5" fill="#fff" opacity=".65"/>
  <path d="M150 140l9 18l20 3l-15 14l4 20l-18 -10l-18 10l4 -20l-15 -14l20 -3z" fill="#ffd968" opacity=".9"/>`;
}
/** 70 x 190, the bowl of the spoon at the bottom. */
export const spoon = () => `${defs(linear('w', stop(0, '#d9a56c') + stop(1, '#8a5a30')))}<path d="M35 12v130" stroke="url(#w)" stroke-width="13" stroke-linecap="round"/><path d="M35 8v136" stroke="#a9743f" stroke-width="12" stroke-linecap="round"/><ellipse cx="35" cy="158" rx="22" ry="27" fill="#a9743f"/><ellipse cx="35" cy="160" rx="14" ry="18" fill="#7a4a2a"/>`;
/** 120 x 120. */
export const soap = () => `${defs(radial('s', stop(0, '#ffffff', 0.1) + stop(0.7, '#bfe9f7', 0.25) + stop(0.92, '#d7a9ec', 0.6) + stop(1, '#8fd0e8', 0.8), ''))}<circle cx="60" cy="60" r="55" fill="url(#s)" stroke="#e9fbff" stroke-width="2.600"/><path d="M26 46q8 -20 28 -25" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="82" cy="86" r="5" fill="#fff" opacity=".8"/>`;
/** 100 x 100: a star in the sky, to catch from the broom. */
export const skyStar = () => `${defs(radial('halo', stop(0, '#fff6b0', 0.9) + stop(1, '#fff6b0', 0), '') + linear('c', stop(0, '#fffbd0') + stop(1, '#ffc531')))}<circle cx="50" cy="50" r="49" fill="url(#halo)"/><path d="M50 16l10.500 21.500l23.500 3.200l-17 16.500l4.200 23.500l-21.200 -11.300l-21.200 11.300l4.200 -23.500l-17 -16.500l23.500 -3.200z" fill="url(#c)" stroke="#e8a02a" stroke-width="3.400" stroke-linejoin="round"/><circle cx="42" cy="51" r="3.400" fill="#7a4a1c"/><circle cx="58" cy="51" r="3.400" fill="#7a4a1c"/><path d="M44 59q6 6 12 0" stroke="#7a4a1c" stroke-width="2.800" fill="none" stroke-linecap="round"/>`;
/** 170 x 70: small wet steps that lead away. */
export const footprints = () => `<g fill="#6fb6dc" opacity=".85">${[[14, 48], [42, 26], [72, 46], [102, 22], [132, 40]].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(72)"><ellipse cx="0" cy="6" rx="7" ry="8"/><circle cx="-7" cy="-5" r="3.200"/><circle cx="0" cy="-8" r="3.400"/><circle cx="7" cy="-5" r="3.200"/></g>`).join('')}</g>`;

/** 1180 x 760: the school kitchen in the evening. */
export function kitchen(): string {
  startRandom(263);
  const jar = (x: number, y: number, color: string, h = 58) => `<path d="M${x} ${y - h + 10}q0 -8 8 -8h28q8 0 8 8v${h - 14}q0 4 -4 4h-36q-4 0 -4 -4z" fill="${color}" opacity=".9"/><path d="M${x + 4} ${y - h}h36v-9h-36z" fill="#a9743f"/><path d="M${x + 9} ${y - h + 18}v${h - 32}" stroke="#fff" stroke-width="5" opacity=".6" stroke-linecap="round"/>`;
  const shelf = (x: number, y: number, w: number) => `<path d="M${x} ${y}h${w}v14h${-w}z" fill="#9a6238"/><path d="M${x} ${y + 14}h${w}" stroke="#6b3f22" stroke-width="4"/>`;
  const herbs = (x: number) => `<path d="M${x} 40v40" stroke="#8a5a30" stroke-width="4"/>${strokes(26, ['#5f9f43', '#8fc46a', '#b98ad0'], 6, 0.95, () => `M${x} 74l${f(between(-26, 26))} ${f(between(28, 62))}`)}`;
  return `${defs(linear('wall', stop(0, '#7d6fb0') + stop(1, '#c9a5cf')) + linear('floor', stop(0, '#c98f5e') + stop(1, '#9a6238')) + linear('night', stop(0, '#36417e') + stop(1, '#8b7cc2')) + radial('warm', stop(0, '#ffe9a8', 0.75) + stop(1, '#ffe9a8', 0), ''))}
  <rect width="1180" height="760" fill="url(#wall)"/>${strokes(240, ['#ffffff', '#5b4f8c'], 3, 0.14, () => `M${f(between(0, 1140))} ${f(between(10, 540))}h${f(between(20, 50))}`)}
  <rect y="560" width="1180" height="200" fill="url(#floor)"/><path d="M0 616h1180M0 684h1180M140 560v56M420 560v56M700 560v56M980 560v56M280 616v68M560 616v68M840 616v68M1100 616v68M150 684v76M440 684v76M720 684v76M1000 684v76" stroke="#7a4a2a" stroke-width="3" opacity=".5"/><rect y="548" width="1180" height="16" fill="#6b3f22"/>
  <path d="M470 400V190q0 -110 120 -114q120 4 120 114v210z" fill="url(#night)" stroke="#9a6238" stroke-width="18"/><path d="M590 82v318M470 250h240" stroke="#9a6238" stroke-width="9"/><circle cx="650" cy="160" r="26" fill="#fff4c4"/>${[[516, 170], [540, 220], [620, 300], [680, 330], [510, 330]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.600" fill="#fff8d8"/>`).join('')}<path d="M452 402h276v16h-276z" fill="#9a6238"/>
  ${shelf(70, 210, 310)}${shelf(70, 340, 310)}${shelf(800, 210, 310)}${shelf(800, 340, 310)}
  ${jar(92, 210, '#8fd0e8')}${jar(156, 210, '#f2a0b0', 74)}${jar(222, 210, '#ffd968', 50)}${jar(300, 210, '#9fd66a', 66)}${jar(110, 340, '#b98ad0', 70)}${jar(186, 340, '#f4a72f')}${jar(276, 340, '#8fd0e8', 76)}
  ${jar(826, 210, '#9fd66a', 72)}${jar(896, 210, '#b98ad0', 52)}${jar(970, 210, '#f4a72f', 66)}${jar(1044, 210, '#8fd0e8')}${jar(822, 340, '#ffd968', 56)}${jar(906, 340, '#f2a0b0', 76)}${jar(1010, 340, '#9fd66a', 60)}
  <path d="M400 40h380" stroke="#6b3f22" stroke-width="8" stroke-linecap="round"/>${herbs(430)}${herbs(760)}<circle cx="590" cy="470" r="330" fill="url(#warm)"/>`;
}
