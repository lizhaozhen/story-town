/** Original pictures of the Cloud School: Maple the fox, Grandma Moss, the gate, the school and its lanterns. */
import { SHADOW, SOFT, between, f, furry, hairs, linear, pick, radial, rnd, shine, startRandom, stop, strokes } from '../game/pictures/brush';
import { MAGIC_WORLD } from './story';
import { signLine, type SignName } from './signs';

/** `ride`: sitting on a broom, with no ground below. */
interface Pose { blink?: boolean; step?: 0 | 1 | 2; ride?: boolean }
export type MapleFace = 'calm' | 'wave' | 'wow' | 'think';

export const defs = (more = '') => `<defs>${SHADOW}${SOFT}${more}</defs>`;
export const mirror = (width: number, body: string) => `<g transform="translate(${width} 0) scale(-1 1)">${body}</g>`;
const lift = (body: string, up: boolean, by = 9) => `<g transform="translate(0 ${up ? -by : 0})">${body}</g>`;
export const closed = (x: number, y: number, r: number, color: string) => `<path d="M${x - r} ${y}q${r} ${r * 0.75} ${r * 2} 0" stroke="${color}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
export const shadow = (cx: number, cy: number, rx: number, ry = rx * 0.15) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#shadow)"/>`;
export const EYE = radial('eye', stop(0, '#7a4a2c') + stop(0.6, '#3b2016') + stop(1, '#1b0e0a'), 'cx=".5" cy=".75" r=".7"');
export const BLUSH = radial('blush', stop(0, '#f27f62', 0.55) + stop(1, '#f27f62', 0), '');
export const RIM = linear('rim', stop(0, '#fff3c9', 0.85) + stop(0.4, '#fff3c9', 0), 'x1="0" y1="0" x2="1" y2=".5"');

/** One leaf of a maple tree, around 0,0 and about 44 high; its stalk points down. */
const MAPLE = 'M0 -24l5 11l8 -5l-1 11l12 -3l-5 9l5 5l-14 5l1 6l-11 -3l-11 3l1 -6l-14 -5l5 -5l-5 -9l12 3l-1 -11l8 5z';

/** 240 x 330, feet at y = 318. */
export function maple(face: MapleFace, { blink, step, ride }: Pose = {}): string {
  startRandom(211);
  const fur = ['#a8471b', '#ffb877', '#e07a35'];
  const line = '#5a2a18';
  const eye = (x: number) => blink ? closed(x, 112, 13, line) : `<ellipse cx="${x}" cy="112" rx="12.5" ry="${face === 'wow' ? 16.5 : 14.5}" fill="url(#eye)"/>${shine(x + (face === 'think' ? 3 : 0), face === 'think' ? 107 : 112, 13)}
    <path d="M${x - 14} 105q14 -15 28 0" stroke="${line}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  const smile = `<path d="M104 153q16 21 32 0q-16 7 -32 0z" fill="#7c2f2c"/><path d="M112 160q8 8 16 0q-8 -4 -16 0z" fill="#ee8a7c"/><path d="M101 152q10 5 19 -3q9 8 19 3" stroke="${line}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  const mouth = {
    calm: smile, wave: smile,
    wow: `<path d="M120 145v5" stroke="${line}" stroke-width="2.8"/><ellipse cx="120" cy="160" rx="8.5" ry="10" fill="#7c2f2c"/><ellipse cx="120" cy="165" rx="5.5" ry="4" fill="#ee8a7c"/>`,
    think: `<path d="M120 145v5q8 8 17 1" stroke="${line}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
  }[face];
  const brows = { calm: 'M78 88q12 -8 22 -3M162 88q-12 -8 -22 -3', wave: 'M78 86q12 -8 22 -3M162 86q-12 -8 -22 -3', wow: 'M76 79q12 -10 24 -5M164 79q-12 -10 -24 -5', think: 'M78 88q12 -3 22 2M162 79q-12 -9 -22 -2' }[face];
  const ear = `<path d="M54 92Q28 34 44 8Q88 18 112 60z" fill="url(#fur)"/><path d="M44 8Q38 19 38 34Q52 24 66 21Q55 12 44 8z" fill="#5a2a18"/><path d="M62 80Q46 48 52 29Q76 38 92 62z" fill="#ffe2c4"/>${strokes(16, ['#fffaf0', '#f3c394'], 1.8, 0.9, () => { const x = between(58, 80); return `M${f(x)} ${f(between(60, 76))}l${f(between(-5, 1))} ${f(between(-14, -8))}`; })}`;
  const armDown = '<path d="M80 200q-28 14 -34 46q-1 13 12 13q12 -1 15 -14q5 -17 20 -25z" fill="url(#knit)"/><path d="M46 240q12 8 27 3" stroke="#d6f0e6" stroke-width="5" fill="none"/><path d="M45 247q-6 17 7 23q14 3 18 -10l2 -9q-14 5 -27 -4z" fill="#5a2a18"/>';
  const armUp = '<path d="M150 232q40 -14 52 -62q3 -12 -9 -16q-12 -2 -16 10q-7 18 -31 26z" fill="url(#knit)"/><path d="M178 158q12 1 21 11" stroke="#d6f0e6" stroke-width="5" fill="none"/><path d="M181 154q-3 -21 12 -25q17 -1 16 17q-1 12 -8 20q-8 -11 -20 -12z" fill="#5a2a18"/>';
  const foot = '<path d="M80 290q-20 9 -20 20q0 8 14 8h30q8 -1 6 -12l-3 -18z" fill="#5a2a18"/><path d="M72 311l3 6M84 311l2 7" stroke="#2f140b" stroke-width="2" stroke-linecap="round"/>';
  return `${defs(EYE + BLUSH + RIM
    + radial('fur', stop(0, '#ffae66') + stop(0.55, '#e8793a') + stop(1, '#a8471b')) + radial('cream', stop(0, '#fffdf6') + stop(0.7, '#fbead2') + stop(1, '#dfbf98'))
    + linear('knit', stop(0, '#6cc3b4') + stop(0.55, '#3a9488') + stop(1, '#236259')) + radial('nose', stop(0, '#6b5a58') + stop(0.5, '#2c2020') + stop(1, '#140d0d')) + linear('chin', stop(0.35, '#8a3c18', 0.6) + stop(0.85, '#8a3c18', 0)))}
  ${ride ? '' : shadow(122, 316, 92, 13)}
  <path d="M146 288q58 10 78 -32q18 -40 -2 -86q-6 -10 -13 0q-6 28 -28 48q-26 20 -46 44z" fill="url(#fur)"/><path d="M222 170q20 44 4 82q-9 -6 -14 -17q-9 6 -20 4q17 -26 19 -64q5 -13 11 -5z" fill="url(#cream)"/>${hairs(196, 236, 26, 44, 90, 13, fur)}
  ${lift(foot, step === 1)}${lift(mirror(240, foot), step === 2)}
  <path d="${furry(120, 244, 54, 62, 44, 5)}" fill="url(#fur)"/>${hairs(120, 270, 48, 34, 90, 11, fur)}
  <path d="M72 198q48 -24 96 0q14 40 6 74q-54 20 -108 0q-8 -34 6 -74z" fill="url(#knit)"/>
  ${strokes(150, ['#2b7a6e', '#8fdccd'], 1.5, 0.55, () => { const x = between(72, 168), y = between(200, 268); return `M${f(x)} ${f(y)}l3 5l3 -5`; })}
  <path d="M66 266q54 20 108 0l-1 11q-53 19 -106 0z" fill="#d6f0e6"/><path d="M176 212q8 32 -6 58" stroke="#12433c" stroke-width="12" opacity=".22" fill="none" filter="url(#soft2)"/>
  ${armDown}${face === 'wave' || face === 'wow' ? armUp : mirror(240, armDown)}
  <path d="M86 156h68q-1 24 12 38q-46 28 -92 0q13 -14 12 -38z" fill="#dd7434"/><path d="M99 160h42q-1 24 7 42q-28 9 -56 0q8 -18 7 -42z" fill="#fbead2"/>${hairs(120, 190, 34, 12, 60, 9, ['#e2bd92', '#ffffff', '#ffb877'], 0.7)}
  <path d="M86 156h68q-1 24 12 38q-46 28 -92 0q13 -14 12 -38z" fill="url(#chin)"/>
  <path d="M74 190q46 28 92 0q8 8 2 15q-48 26 -96 0q-6 -7 2 -15z" fill="#d6f0e6"/><g transform="translate(120 226) rotate(-8) scale(.62)"><path d="${MAPLE}" fill="#f4a72f" stroke="#a9601a" stroke-width="2.4" stroke-linejoin="round"/><path d="M0 -16v36" stroke="#a9601a" stroke-width="2.6"/></g>
  ${ear}${mirror(240, ear)}
  <path d="${furry(120, 114, 76, 62, 56, 5)}" fill="url(#fur)"/>${hairs(120, 104, 70, 54, 300, 12, fur)}
  <path d="M42 122q20 4 38 18q14 14 40 -4q26 18 40 4q18 -14 38 -18l-6 18l-12 4l2 11l-14 2l-3 9l-14 -2q-31 24 -62 0l-14 2l-3 -9l-14 -2l2 -11l-12 -4z" fill="url(#cream)"/>${hairs(120, 152, 50, 18, 90, 8, ['#e2bd92', '#ffffff'], 0.6)}
  <path d="M106 58q5 -18 14 -22q-3 9 1 14q6 -9 14 -8q-8 7 -9 17z" fill="#e8793a"/>
  <circle cx="70" cy="138" r="16" fill="url(#blush)"/><circle cx="170" cy="138" r="16" fill="url(#blush)"/>
  <path d="${brows}" stroke="${line}" stroke-width="5" stroke-linecap="round" fill="none"/>${eye(91)}${eye(149)}
  <path d="M108 131q12 -8 24 0q2 8 -12 15q-14 -7 -12 -15z" fill="url(#nose)"/><ellipse cx="115.500" cy="131" rx="4.600" ry="2.200" fill="#fff" opacity=".65"/>${mouth}
  <path d="M48 98q10 -40 54 -46" stroke="url(#rim)" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#soft2)"/>`;
}

/** A round paper lantern hanging from 0,0. */
const paperLantern = (r: number, on = true) => `<path d="M0 0v${r * 0.5}" stroke="#5b3b27" stroke-width="2.4"/><ellipse cx="0" cy="${r * 1.35}" rx="${r}" ry="${r * 0.9}" fill="${on ? 'url(#lamp)' : '#8d94b4'}"/><path d="M${-r * 0.5} ${r * 0.58}h${r}M${-r * 0.5} ${r * 2.12}h${r}" stroke="#7a4a2a" stroke-width="3.4" stroke-linecap="round"/>`;
const LAMP = radial('lamp', stop(0, '#fffbe0') + stop(0.5, '#ffd968') + stop(1, '#f0962e'), 'cx=".5" cy=".5" r=".6"');

/** 260 x 310, feet at y = 298: Grandma Moss with small lanterns growing on her shell. */
export function moss({ blink }: Pose = {}): string {
  startRandom(223);
  const line = '#33452a';
  const plate = (x: number, y: number, s = 1) => `<path d="M0 -20l19 10v20l-19 10l-19 -10v-20z" transform="translate(${x} ${y}) scale(${s})" fill="#8a7440" stroke="#5a4a26" stroke-width="3" stroke-linejoin="round"/>`;
  const eye = (x: number) => blink ? closed(x, 104, 10, line) : `<ellipse cx="${x}" cy="102" rx="9.5" ry="11" fill="url(#eye)"/>${shine(x, 102, 10)}<path d="M${x - 12} 98q12 -10 24 0v-9q-12 -8 -24 0z" fill="#8fb46a"/><path d="M${x - 12} 98q12 -10 24 0" stroke="${line}" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M${x - 8} 117q8 4 16 0" stroke="${line}" stroke-width="1.8" fill="none" opacity=".5"/>`;
  const arm = '<path d="M78 206q-34 8 -36 40q2 14 16 13q12 -2 13 -14q4 -12 18 -16z" fill="url(#skin)"/><path d="M50 250v7M60 251v7" stroke="#4d6a38" stroke-width="2.4" stroke-linecap="round"/>';
  const foot = '<path d="M84 268q-24 8 -22 22q0 9 14 9h26q10 -1 8 -12l-4 -19z" fill="url(#skin)"/><path d="M74 291v7M86 291v8" stroke="#4d6a38" stroke-width="2.4" stroke-linecap="round"/>';
  const stalk = (x: number, y: number, tip: number, r: number) => `<path d="M${x} ${y}q${tip * 0.2} -34 ${tip} -36" stroke="#5f7d3c" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${x + tip}" cy="${y - 36 + r * 1.35}" r="${r * 2.3}" fill="url(#halo)"/><g transform="translate(${x + tip} ${y - 36})">${paperLantern(r)}</g>`;
  return `${defs(EYE + BLUSH + RIM + LAMP + radial('halo', stop(0, '#fff0a0', 0.75) + stop(1, '#fff0a0', 0), '')
    + radial('skin', stop(0, '#cfe3a0') + stop(0.55, '#93b86c') + stop(1, '#567a42')) + radial('shell', stop(0, '#b59d5a') + stop(0.6, '#7d6a38') + stop(1, '#4b3f20'))
    + radial('belly', stop(0, '#fff6d6') + stop(1, '#dcc48a')) + linear('shawl', stop(0, '#b98ad0') + stop(1, '#6f4690')))}
  ${shadow(132, 296, 108, 14)}<path d="M130 74q104 6 104 116q-2 86 -104 90q-102 -4 -104 -90q0 -110 104 -116z" fill="url(#shell)"/>
  ${plate(52, 164)}${plate(208, 164)}${plate(46, 208, 0.9)}${plate(214, 208, 0.9)}${plate(78, 122, 0.95)}${plate(182, 122, 0.95)}
  ${strokes(170, ['#6f9a45', '#93bd5c', '#4f7a34'], 2.4, 0.9, () => { const a = between(Math.PI * 1.02, Math.PI * 1.98); const r = between(0.9, 1.01); return `M${f(130 + Math.cos(a) * 103 * r)} ${f(184 + Math.sin(a) * 109 * r)}l${f(between(-3, 3))} ${f(between(-9, -3))}`; })}
  ${stalk(52, 118, -18, 11)}${stalk(208, 118, 18, 11)}${stalk(86, 90, -12, 9)}${stalk(176, 90, 14, 9)}
  ${foot}${mirror(260, foot)}<ellipse cx="130" cy="226" rx="58" ry="58" fill="url(#belly)"/><path d="M82 246q48 16 96 0M92 268q38 12 76 0" stroke="#c4a767" stroke-width="3" fill="none"/>
  ${arm}${mirror(260, arm)}<path d="M66 178q64 40 128 0q18 24 10 44q-30 -8 -74 26q-44 -34 -74 -26q-8 -20 10 -44z" fill="url(#shawl)"/>
  <path d="M60 212q30 -4 70 26q40 -30 70 -26" stroke="#ecd3f7" stroke-width="3" stroke-dasharray="6 5" fill="none"/><circle cx="130" cy="214" r="8" fill="#ffd968" stroke="#a9671b" stroke-width="2.4"/>
  <path d="M104 140h52l6 50q-32 18 -64 0z" fill="url(#skin)"/><path d="M106 160q24 9 48 0M104 174q26 9 52 0" stroke="#567a42" stroke-width="2.6" fill="none" opacity=".7"/>
  <path d="M130 48q62 0 64 54q-2 50 -64 50q-62 0 -64 -50q2 -54 64 -54z" fill="url(#skin)"/>${strokes(60, ['#6f9a45', '#e2f0ba'], 2, 0.5, () => { const x = between(88, 172); return `M${f(x)} ${f(between(56, 74))}l3 1`; })}
  <path d="M78 80q16 -16 34 -7q-14 0 -20 10q-8 -4 -14 -3zM182 80q-16 -16 -34 -7q14 0 20 10q8 -4 14 -3z" fill="#fffdf2"/>
  <circle cx="84" cy="124" r="15" fill="url(#blush)"/><circle cx="176" cy="124" r="15" fill="url(#blush)"/>${eye(104)}${eye(156)}
  <path d="M125 112v3M135 112v3" stroke="${line}" stroke-width="3" stroke-linecap="round"/><path d="M108 126q22 18 44 0" stroke="${line}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <path d="M76 88q10 -30 42 -34" stroke="url(#rim)" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#soft2)"/>`;
}

const STONE = linear('stone', stop(0, '#fff8ee') + stop(0.6, '#e3d6ea') + stop(1, '#b3a3cc'));
/** 360 x 340: the school gate has a face over its doors. */
export function gate(awake: boolean): string {
  startRandom(227);
  const face = awake
    ? `<ellipse cx="146" cy="72" rx="11" ry="13" fill="url(#eye)"/>${shine(146, 72, 12)}<ellipse cx="214" cy="72" rx="11" ry="13" fill="url(#eye)"/>${shine(214, 72, 12)}<path d="M156 96q24 26 48 0q-24 9 -48 0z" fill="#8d3338" stroke="#5a3a5e" stroke-width="3" stroke-linejoin="round"/>`
    : `${closed(146, 74, 13, '#5a3a5e')}${closed(214, 74, 13, '#5a3a5e')}<ellipse cx="180" cy="100" rx="8" ry="7" fill="#8d3338" stroke="#5a3a5e" stroke-width="3"/>`;
  const door = `<path d="M104 330v-112q0 -66 74 -72v184z" fill="url(#door)" stroke="#5e3415" stroke-width="4"/><path d="M128 178v150M153 154v174" stroke="#5e3415" stroke-width="2.6" opacity=".55"/><path d="M104 226h48M104 296h48" stroke="#4a4468" stroke-width="8" stroke-linecap="round"/><circle cx="164" cy="250" r="6.500" fill="#ffd968" stroke="#a9671b" stroke-width="2"/>`;
  const pillar = '<path d="M50 332v-150h54v150z" fill="url(#stone)"/><path d="M50 222h54M50 262h54M50 300h54M78 182v40M66 222v40M88 262v38" stroke="#a293bd" stroke-width="2.6"/><path d="M42 332v-14h70v14z" fill="#c9bbdc"/>';
  return `${defs(STONE + EYE + BLUSH + LAMP + linear('door', stop(0, '#c98a4e') + stop(1, '#8a5128')))}${shadow(180, 331, 156, 12)}
  ${awake ? '' : door + mirror(360, door)}${pillar}${mirror(360, pillar)}
  <path d="M50 192V126q0 -108 130 -112q130 4 130 112v66h-54q0 -58 -76 -62q-76 4 -76 62z" fill="url(#stone)"/><path d="M104 192q0 -58 76 -62q76 4 76 62" stroke="#a293bd" stroke-width="4" fill="none"/><path d="M62 126q4 -86 106 -98" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7" fill="none" filter="url(#soft2)"/>
  <circle cx="120" cy="98" r="15" fill="url(#blush)"/><circle cx="240" cy="98" r="15" fill="url(#blush)"/>${face}
  ${strokes(46, ['#5f9f43', '#7dbb52', '#3f7a34'], 6, 0.95, () => { const left = rnd() < 0.5; const y = between(110, 260); return `M${f((left ? 52 : 308) + between(-7, 7))} ${f(y)}l${f(between(-4, 4))} 5`; })}
  <g transform="translate(180 6)"><path d="${MAPLE}" fill="#f4a72f" stroke="#a9601a" stroke-width="2.400" transform="translate(0 16) scale(.8)"/></g>`;
}

/** 460 x 420: the school, with roofs like folded leaves. */
export function school(): string {
  startRandom(229);
  const window = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="#a293bd"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#lamp)"/><path d="M${x - r} ${y}h${r * 2}M${x} ${y - r}v${r * 2}" stroke="#a9671b" stroke-width="2.6"/>`;
  const tower = (x: number, top: number, w: number, roof: string, h: number) => `<path d="M${x - w / 2} 404V${top}h${w}V404z" fill="url(#stone)"/><path d="M${x + w * 0.24} ${top + 8}h${w * 0.26}V404h${-w * 0.26}z" fill="#8c7ab0" opacity=".25"/>
    ${strokes(Math.round(w / 6), ['#b3a3cc'], 2.4, 0.8, () => `M${f(x + between(-0.42, 0.3) * w)} ${f(between(top + 24, 390))}h${f(between(8, 18))}`)}
    <path d="M${x} ${top - h}Q${x + w * 0.34} ${top - h * 0.42} ${x + w * 0.72} ${top + 14}Q${x} ${top + 34} ${x - w * 0.72} ${top + 14}Q${x - w * 0.34} ${top - h * 0.42} ${x} ${top - h}z" fill="url(#${roof})"/><path d="M${x} ${top - h + 8}V${top + 20}M${x} ${top - h * 0.5}l${w * 0.24} ${h * 0.3}M${x} ${top - h * 0.5}l${-w * 0.24} ${h * 0.3}M${x} ${top - h * 0.2}l${w * 0.4} ${h * 0.22}M${x} ${top - h * 0.2}l${-w * 0.4} ${h * 0.22}" stroke="#fff" stroke-width="2.6" opacity=".45" fill="none" stroke-linecap="round"/>`;
  return `${defs(STONE + LAMP + linear('teal', stop(0, '#7ccfc0') + stop(1, '#2d7d74')) + linear('coral', stop(0, '#ffa27a') + stop(1, '#c4533f')) + linear('door', stop(0, '#c98a4e') + stop(1, '#8a5128')))}${shadow(232, 404, 210, 14)}
  ${tower(92, 216, 108, 'coral', 104)}${tower(368, 196, 108, 'coral', 104)}${tower(230, 158, 176, 'teal', 146)}
  ${window(92, 284, 17)}${window(368, 264, 17)}${window(368, 332, 14)}${window(230, 214, 24)}${window(182, 282, 15)}${window(278, 282, 15)}
  <path d="M194 404v-62q2 -38 36 -40q34 2 36 40v62z" fill="url(#door)" stroke="#5e3415" stroke-width="4"/><path d="M230 304v98" stroke="#5e3415" stroke-width="3"/><circle cx="220" cy="358" r="4" fill="#ffd968"/><circle cx="240" cy="358" r="4" fill="#ffd968"/>
  <path d="M182 404q48 -14 96 0v6h-96z" fill="#c9bbdc"/><path d="M230 14v-10" stroke="#5b3b27" stroke-width="3"/>`;
}

const signPath = (name: SignName) => { const { points, closed: end } = signLine(name); return `M${points.map((p) => `${f(p.x)} ${f(p.y)}`).join('L')}${end ? 'z' : ''}`; };
/** 150 x 230: a lantern as tall as the fox, with its sign on it. */
export const lantern = (name: SignName, on: boolean) => `${defs(LAMP + radial('halo', stop(0, '#fff0a0', 0.8) + stop(1, '#fff0a0', 0), '') + linear('bark', stop(0, '#a27850') + stop(1, '#5b3b27'), 'x1="0" y1="0" x2="1" y2="0"') + radial('off', stop(0, '#b9bfd8') + stop(1, '#6d7396')))}
  ${shadow(36, 220, 32, 7)}<path d="M28 222q4 -110 2 -168q2 -40 48 -36" stroke="url(#bark)" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M30 108q-16 -4 -18 -20q18 0 18 20z" fill="#7dbb52"/><path d="M80 18v20" stroke="#5b3b27" stroke-width="3.4"/>
  ${on ? '<circle cx="82" cy="88" r="68" fill="url(#halo)"/>' : ''}<ellipse cx="82" cy="88" rx="47" ry="45" fill="url(#${on ? 'lamp' : 'off'})"/><path d="M48 58q34 14 68 0M36 88q46 14 92 0M48 118q34 12 68 0" stroke="${on ? '#d98a2a' : '#565c80'}" stroke-width="1.8" fill="none" opacity=".55"/>
  <path d="M60 44h44M60 132h44" stroke="#7a4a2a" stroke-width="7" stroke-linecap="round"/><path d="M82 134v20M76 152l6 14l6 -14" stroke="#c4533f" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="${signPath(name)}" transform="translate(49 55) scale(.22)" stroke="${on ? '#b9501f' : '#e6e9f7'}" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

export const puddle = () => `${defs(radial('w', stop(0, '#d8f2fb') + stop(0.7, '#7fbfe0') + stop(1, '#4f8fbb')))}<path d="M10 34q0 -20 36 -22q14 -12 38 -4q32 2 28 22q-6 20 -52 20q-50 0 -50 -16z" fill="url(#w)"/><path d="M30 28q12 -8 26 -7M70 20q10 0 16 4" stroke="#fff" stroke-width="3.400" stroke-linecap="round" fill="none" opacity=".85"/>`;
/** 120 x 120: the leaf that brings the invitation and shows the way. */
export const glowleaf = (down: boolean) => `${defs(radial('halo', stop(0, '#fff6b0', 0.95) + stop(0.45, '#ffe07a', 0.45) + stop(1, '#ffe07a', 0), '') + radial('l', stop(0, '#fff3a6') + stop(0.6, '#ffb938') + stop(1, '#e0772a')))}<circle cx="60" cy="60" r="58" fill="url(#halo)"/><g transform="translate(60 58) rotate(${down ? 26 : -20}) scale(${down ? 1.15 : 1.3} 1.3)"><path d="M0 18q2 10 -4 17" stroke="#c4602a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="${MAPLE}" fill="url(#l)" stroke="#e0772a" stroke-width="1.600" stroke-linejoin="round"/><path d="M0 -15v34M0 6l-13 -10M0 6l13 -10" stroke="#e0772a" stroke-width="1.800" fill="none" stroke-linecap="round"/></g>`;
const STAR = 'M55 12l10 22l24 3l-18 16l5 24l-21 -12l-21 12l5 -24l-18 -16l24 -3z';
/** 110 x 90: a star wrapped like a candy. */
export const starCandy = () => `${defs(linear('c', stop(0, '#fff2a8') + stop(1, '#f5a63a')))}${shadow(55, 82, 30, 6)}<path d="M28 46L6 32q-4 14 2 26zM82 46l22 -14q4 14 -2 26z" fill="#b98ad0" stroke="#7d529c" stroke-width="2"/><path d="${STAR}" fill="url(#c)" stroke="#c4762a" stroke-width="3" stroke-linejoin="round"/><path d="M46 44q2 -8 8 -12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>`;
export const spark = () => `<path d="${STAR}" transform="translate(-20 -12) scale(.8)" fill="#ffe27a" stroke="#fff8d8" stroke-width="3" stroke-linejoin="round"/>`;
/** 160 x 100: a small cloud that is asleep on the grass. */
export const cloudlet = (air = false) => `${defs(linear('c', stop(0, '#ffffff') + stop(1, '#cfc6ea')) + BLUSH)}${air ? '' : shadow(80, 90, 66, 8)}<path d="M28 88q-24 -2 -22 -24q4 -18 24 -18q4 -30 34 -32q24 0 34 18q20 -8 32 8q24 0 26 24q0 22 -24 24z" fill="url(#c)"/>${closed(66, 62, 7, '#6b5a8c')}${closed(98, 62, 7, '#6b5a8c')}<path d="M77 70q5 5 10 0" stroke="#6b5a8c" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="54" cy="70" r="9" fill="url(#blush)"/><circle cx="110" cy="70" r="9" fill="url(#blush)"/>`;
/** 360 x 340: the tree Maple lives under. */
export function burrow(): string {
  startRandom(233);
  let leaves = '';
  for (let i = 0; i < 130; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
    leaves += `<path d="${MAPLE}" fill="${pick(['#e8793a', '#f4a72f', '#d4552e', '#ffc65a'])}" transform="translate(${f(180 + Math.cos(a) * 152 * r)} ${f(110 + Math.sin(a) * 86 * r)}) rotate(${f(between(-60, 60))}) scale(${f(between(0.7, 1.2))})"/>`;
  }
  return `${defs(LAMP + linear('bark', stop(0, '#a27850') + stop(1, '#5b3b27'), 'x1="0" y1="0" x2="1" y2="0"') + linear('door', stop(0, '#6cc3b4') + stop(1, '#236259')))}${shadow(184, 330, 160, 12)}
  <path d="M100 330q34 -60 36 -160h92q0 100 38 160z" fill="url(#bark)"/><ellipse cx="180" cy="112" rx="150" ry="84" fill="#b8482a"/>${leaves}
  <path d="M146 330v-62q2 -36 36 -38q34 2 36 38v62z" fill="url(#door)" stroke="#5b3b27" stroke-width="7"/><circle cx="206" cy="288" r="4.500" fill="#ffd968"/><circle cx="182" cy="262" r="12" fill="url(#lamp)" stroke="#5b3b27" stroke-width="3"/>`;
}

const cloudPuffs = (all: [number, number, number][], fill: string) => all.map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"/>`).join('');
const stars = (n: number, w: number, h: number) => Array.from({ length: n }, () => `<circle cx="${f(between(0, w))}" cy="${f(between(0, h))}" r="${f(between(1, 2.8))}" fill="#fffbe0" opacity="${f(between(0.4, 0.95))}"/>`).join('');

/** 1180 x 760: evening sky with the school far away, behind the story book. */
export function sky(): string {
  startRandom(239);
  const row = (y: number, n: number, r: number): [number, number, number][] => Array.from({ length: n }, (_, i) => [(i / (n - 1)) * 1180, y + between(-22, 22), r * between(0.8, 1.2)]);
  return `${defs(linear('s', stop(0, '#4d5a9c') + stop(0.5, '#9d8ac9') + stop(1, '#f7c5b0')))}<rect width="1180" height="760" fill="url(#s)"/>${stars(110, 1180, 380)}
  <circle cx="980" cy="130" r="62" fill="#fff4c4" opacity=".25"/><circle cx="980" cy="130" r="44" fill="#fff4c4"/>
  ${cloudPuffs(row(600, 14, 80), '#d9c4e6')}${cloudPuffs(row(690, 13, 100), '#f3e6f4')}${cloudPuffs(row(770, 12, 100), '#ffffff')}`;
}

/** The garden on the cloud. The hedge with the gate is at y = 900. */
export function magicGround(): string {
  startRandom(241);
  const { width: w, height: h } = MAGIC_WORLD;
  const rim: [number, number, number][] = [];
  for (let i = 0; i < 74; i++) {
    const a = (i / 74) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    // A round-cornered rectangle.
    const k = 1 / (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** 0.2;
    rim.push([w / 2 + c * k * (w / 2 - 105), h / 2 + s * k * (h / 2 - 105), between(66, 96)]);
  }
  const path = 'M850 1220V880Q846 720 850 590M850 640Q640 660 430 590M850 640Q1060 700 1310 660M900 600Q1210 560 1280 330M850 600V430';
  return `${defs(linear('s', stop(0, '#6a72b8') + stop(1, '#c9a5cf')) + radial('lawn', stop(0, '#a9d3a4') + stop(0.7, '#86bd98') + stop(1, '#6ea592'), ''))}<rect width="${w}" height="${h}" fill="url(#s)"/>${stars(120, w, h)}
  <g opacity=".5">${cloudPuffs(rim.map(([x, y, r]) => [x + 6, y + 16, r]), '#5b5a94')}</g>${cloudPuffs(rim, '#ece2f5')}${cloudPuffs(rim.map(([x, y, r]) => [x - 8, y - 12, r * 0.82]), '#ffffff')}
  <rect x="120" y="120" width="${w - 240}" height="${h - 240}" rx="120" fill="#ffffff"/><rect x="138" y="138" width="${w - 276}" height="${h - 276}" rx="108" fill="url(#lawn)" filter="url(#soft)"/>
  ${strokes(2600, ['#6fa98c', '#c4e6b4', '#5d9684'], 2.4, 0.5, () => `M${f(between(170, w - 170))} ${f(between(170, h - 170))}l${f(between(-3, 3))} ${f(between(-11, -5))}`)}
  <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${path}" stroke="#8f7fb0" stroke-width="86" opacity=".35"/><path d="${path}" stroke="#f3e8f2" stroke-width="74"/></g>
  <circle cx="850" cy="600" r="118" fill="#f3e8f2"/><circle cx="850" cy="600" r="96" fill="none" stroke="#cdbbdd" stroke-width="5" stroke-dasharray="20 14"/>`;
}
