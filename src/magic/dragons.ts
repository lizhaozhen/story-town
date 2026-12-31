/** Original pictures for the night, the big signal and the teacups: Drizzle, his mother, the shadows, the gifts. */
import { between, f, linear, radial, rnd, shine, startRandom, stop, strokes } from '../game/pictures/brush';
import { BLUSH, EYE, closed, defs, mirror, shadow } from './pictures';

const LINE = '#2b4a78';
/** 240 x 270, feet at y = 258: a small round dragon. */
export function drizzle(face: 'calm' | 'wow' | 'cry', blink = false): string {
  const eye = (x: number) => blink || (face === 'cry' && x < 0) ? closed(x, 104, 11, LINE)
    : `<ellipse cx="${x}" cy="102" rx="13" ry="${face === 'wow' ? 17 : 15}" fill="url(#eye)"/>${shine(x, 102, 13)}`;
  const mouth = face === 'wow' ? '<ellipse cx="120" cy="144" rx="10" ry="11" fill="#7c2f4c"/><ellipse cx="120" cy="150" rx="6" ry="4" fill="#ee8a9c"/>'
    : face === 'cry' ? `<path d="M104 146q16 -12 32 0" stroke="${LINE}" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : `<path d="M100 136q20 24 40 0q-20 7 -40 0z" fill="#7c2f4c"/><path d="M98 135q22 10 44 0" stroke="${LINE}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M106 138l4 7l4 -6z" fill="#fff"/>`;
  const wing = '<path d="M66 168Q22 154 10 112Q30 118 36 130Q38 112 50 106Q58 126 80 146z" fill="url(#wing)" stroke="#5a8fc8" stroke-width="3" stroke-linejoin="round"/><path d="M36 130q12 18 28 26M50 108q4 20 20 34" stroke="#5a8fc8" stroke-width="2.6" fill="none"/>';
  const horn = '<path d="M86 48Q72 34 76 12Q96 20 104 42z" fill="url(#horn)" stroke="#d6a94e" stroke-width="2.6" stroke-linejoin="round"/>';
  const ear = '<path d="M62 84Q34 78 28 54Q56 50 72 68z" fill="url(#body)" stroke="#4a83c0" stroke-width="2.6"/><path d="M58 78q-14 -4 -18 -16q14 0 22 10z" fill="#f5b3c8"/>';
  const arm = face === 'wow' ? '<path d="M76 186q-26 -6 -36 -28q2 -14 15 -9q12 16 28 18z" fill="url(#body)" stroke="#4a83c0" stroke-width="2.4"/>' : '<path d="M78 180q-24 8 -24 32q6 12 18 4q4 -14 16 -20z" fill="url(#body)" stroke="#4a83c0" stroke-width="2.4"/>';
  const foot = '<ellipse cx="90" cy="248" rx="27" ry="13" fill="url(#body)" stroke="#4a83c0" stroke-width="2.4"/><path d="M76 250v6M88 252v6" stroke="#4a83c0" stroke-width="2.6" stroke-linecap="round"/>';
  const cloud = '<path d="M84 30q-20 -2 -18 -18q4 -14 20 -12q6 -16 28 -14q18 0 24 12q18 -4 24 10q2 20 -18 22z" fill="url(#rain)"/><path d="M84 38l-4 12M108 38l-4 12M132 38l-4 12M156 38l-4 12" stroke="#8fd0f5" stroke-width="5" stroke-linecap="round"/>';
  const tears = '<path d="M84 122q-10 14 -3 20q9 3 9 -6zM156 122q10 14 3 20q-9 3 -9 -6z" fill="#c8f0ff" stroke="#6bb8e0" stroke-width="2"/>';
  return `${defs(EYE + BLUSH + radial('body', stop(0, '#cbeaff') + stop(0.55, '#7fb8ec') + stop(1, '#4a7fc4')) + radial('belly', stop(0, '#fffbe6') + stop(1, '#f0d9a8')) + linear('wing', stop(0, '#e6f4ff') + stop(1, '#a9c8f2')) + linear('horn', stop(0, '#fff6d2') + stop(1, '#f0c670')) + linear('rain', stop(0, '#f1f3fb') + stop(1, '#9aa4cc')))}
  ${shadow(120, 257, 88, 11)}${face === 'cry' ? '<g transform="translate(24 52) scale(.8)">' : ''}<path d="M176 226q46 14 50 -26q-14 6 -18 -6q-2 -14 14 -18q22 14 14 42q-14 34 -62 24z" fill="url(#body)" stroke="#4a83c0" stroke-width="2.6"/>
  ${wing}${mirror(240, wing)}${foot}${mirror(240, foot)}<ellipse cx="120" cy="196" rx="60" ry="58" fill="url(#body)"/><ellipse cx="120" cy="206" rx="40" ry="46" fill="url(#belly)"/><path d="M86 190q34 10 68 0M82 208q38 12 76 0M88 228q32 10 64 0" stroke="#d6b981" stroke-width="2.6" fill="none" opacity=".8"/>
  ${arm}${mirror(240, arm)}${horn}${mirror(240, horn)}${ear}${mirror(240, ear)}
  <path d="M120 36q68 0 70 68q-2 60 -70 60q-68 0 -70 -60q2 -68 70 -68z" fill="url(#body)"/><path d="M120 20q12 12 8 24q-8 5 -16 0q-4 -12 8 -24z" fill="#5f8fd6"/><ellipse cx="120" cy="136" rx="36" ry="22" fill="#e3f4ff" opacity=".75"/>
  <circle cx="70" cy="128" r="15" fill="url(#blush)"/><circle cx="170" cy="128" r="15" fill="url(#blush)"/><path d="M70 62q14 -16 34 -18" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".55"/>
  ${face === 'cry' ? `<path d="M80 82q10 -10 22 -8M160 82q-10 -10 -22 -8" stroke="${LINE}" stroke-width="4" fill="none" stroke-linecap="round"/>` : ''}${eye(94)}${eye(146)}<circle cx="112" cy="124" r="2.600" fill="${LINE}"/><circle cx="128" cy="124" r="2.600" fill="${LINE}"/>${mouth}${face === 'cry' ? `${tears}</g><g transform="translate(0 22)">${cloud}</g>` : ''}`;
}

/** 640 x 380: asleep she looks like an ordinary cloud. */
export function mother(awake: boolean): string {
  startRandom(281);
  const puffs: [number, number, number][] = [[110, 250, 74], [190, 190, 88], [300, 150, 108], [410, 180, 92], [500, 240, 84], [560, 290, 54], [80, 300, 50], [250, 274, 84], [370, 272, 90], [470, 306, 64], [170, 306, 60]];
  const all = (dy: number, k: number, fill: string) => puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y + dy}" r="${f(r * k)}" fill="${fill}"/>`).join('');
  const horn = '<path d="M226 78Q196 52 206 10Q246 26 262 66z" fill="url(#horn)" stroke="#d6a94e" stroke-width="4" stroke-linejoin="round"/>';
  const ear = '<path d="M196 128Q132 118 116 64Q178 60 216 104z" fill="url(#c)" stroke="#a9bce6" stroke-width="4"/><path d="M186 116q-34 -8 -46 -36q32 0 54 24z" fill="#f5b3c8"/>';
  const eye = (x: number) => (awake ? `<ellipse cx="${x}" cy="196" rx="20" ry="23" fill="url(#eye)"/>${shine(x, 196, 20)}<path d="M${x - 22} 176q22 -16 44 0" stroke="#5f7bb5" stroke-width="5" fill="none" stroke-linecap="round"/>` : closed(x, 200, 16, '#8a86b8'));
  return `${defs(EYE + BLUSH + linear('c', stop(0, '#ffffff') + stop(1, '#c8d3f2')) + linear('horn', stop(0, '#fff6d2') + stop(1, '#f0c670')))}
  ${awake ? `<path d="M530 300q84 6 80 -62q-4 -44 -44 -40" stroke="#aab8e2" stroke-width="32" fill="none" stroke-linecap="round"/><path d="M530 298q84 6 80 -62q-4 -44 -44 -40" stroke="#f1f4ff" stroke-width="24" fill="none" stroke-linecap="round"/>${horn}<g transform="translate(600 0) scale(-1 1)">${horn}${ear}</g>${ear}` : ''}${all(8, 1, '#aab8e2')}${all(0, 0.98, 'url(#c)')}${all(-10, 0.74, '#ffffff')}<ellipse cx="300" cy="226" rx="190" ry="62" fill="#ffffff"/>
  <path d="M150 262q30 22 60 4M420 268q30 20 60 0M250 312q34 20 70 0" stroke="#c3cdec" stroke-width="6" fill="none" stroke-linecap="round"/>
  ${eye(250)}${eye(350)}<circle cx="212" cy="234" r="24" fill="url(#blush)"/><circle cx="388" cy="234" r="24" fill="url(#blush)"/>
  ${awake ? '<circle cx="290" cy="228" r="4" fill="#5f7bb5"/><circle cx="310" cy="228" r="4" fill="#5f7bb5"/><path d="M262 244q38 40 76 0q-38 14 -76 0z" fill="#8d3358"/>' : ''}<path d="M264 244q36 ${awake ? 16 : 12} 72 0" stroke="#5f7bb5" stroke-width="5" fill="none" stroke-linecap="round"/>`;
}

/** 200 x 170: from the side, in the dark, it could be a beast with a long nose. */
export const can = () => `${defs(linear('g', stop(0, '#a9e0d2') + stop(1, '#3f8f86')))}${shadow(110, 160, 78, 9)}<path d="M66 70h92l10 90h-112z" fill="url(#g)" stroke="#2d6d66" stroke-width="4" stroke-linejoin="round"/><path d="M62 138L20 56" stroke="#3f8f86" stroke-width="17" stroke-linecap="round"/><path d="M2 62l34 -22l6 12l-32 22z" fill="#8fd0c4" stroke="#2d6d66" stroke-width="4" stroke-linejoin="round"/><path d="M158 84q44 -4 38 34q-4 26 -34 26M78 70q2 -46 36 -46q34 0 36 46" stroke="#2d6d66" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M62 90h98" stroke="#e4f7f0" stroke-width="5" opacity=".7"/><path d="M112 106l6 12l13 2l-10 9l3 13l-12 -6l-12 6l3 -13l-10 -9l13 -2z" fill="#ffd968"/>`;
/** 230 x 190: two sheets on a line, like a ghost with big arms. */
export const laundry = () => `${defs(linear('a', stop(0, '#fff') + stop(1, '#c9d4f2')) + linear('b', stop(0, '#ffd2c2') + stop(1, '#ee8f86')))}${shadow(115, 182, 100, 7)}<path d="M14 184V22M216 184V22" stroke="#8a5a30" stroke-width="9" stroke-linecap="round"/><path d="M14 30q100 26 202 0" stroke="#6b4a33" stroke-width="4" fill="none"/>
  <path d="M34 36q34 8 72 10q4 60 -4 112q-12 -12 -24 -2q-10 12 -22 0q-12 -8 -24 4q6 -62 2 -124z" fill="url(#a)" stroke="#a3b0d6" stroke-width="3"/><path d="M124 46h64l12 34l-20 6l-2 48h-46l-2 -48l-18 -8z" fill="url(#b)" stroke="#c4605c" stroke-width="3" stroke-linejoin="round"/><path d="M142 46q14 14 28 0" stroke="#c4605c" stroke-width="3" fill="none"/>${[44, 98, 132, 180].map((x) => `<path d="M${x} 34v18" stroke="#e8b45a" stroke-width="8" stroke-linecap="round"/>`).join('')}<path d="M50 60q-2 40 0 70M74 64q3 40 0 70" stroke="#fff" stroke-width="5" fill="none" opacity=".8"/>`;

/** 100 x 100: a cup on short legs. */
export function teacup(color: number, step: boolean): string {
  const [top, low, dark] = [['#ffd9e4', '#ef8fae', '#b8557a'], ['#fff0b8', '#f2bd4e', '#b57f24'], ['#d3efff', '#7fb8e6', '#4378ab']][color];
  const leg = (x: number, up: boolean) => `<path d="M${x} 74v${up ? 10 : 17}" stroke="${dark}" stroke-width="5" stroke-linecap="round"/><ellipse cx="${x - 3}" cy="${up ? 85 : 92}" rx="8" ry="5" fill="${dark}"/>`;
  return `${defs(EYE + BLUSH + linear('t', stop(0, top) + stop(1, low)))}${shadow(48, 95, 30, 4)}${leg(38, step)}${leg(60, false)}<path d="M76 38q20 -4 18 14q-2 16 -24 14" stroke="${low}" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M14 26h70q2 52 -35 54q-37 -2 -35 -54z" fill="url(#t)" stroke="${dark}" stroke-width="3"/><ellipse cx="49" cy="26" rx="35" ry="9" fill="#fff6ea" stroke="${dark}" stroke-width="3"/><ellipse cx="49" cy="28" rx="26" ry="5" fill="#b9733c"/>
  <circle cx="38" cy="50" r="5" fill="url(#eye)"/><circle cx="60" cy="50" r="5" fill="url(#eye)"/><circle cx="36.500" cy="48" r="1.600" fill="#fff"/><circle cx="58.500" cy="48" r="1.600" fill="#fff"/><circle cx="29" cy="59" r="6" fill="url(#blush)"/><circle cx="69" cy="59" r="6" fill="url(#blush)"/><path d="M43 59q6 7 12 0" stroke="${dark}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}

/** 100 x 100 each. */
export const lightBubble = () => `${defs(radial('s', stop(0, '#fffbd0', 0.95) + stop(0.45, '#ffe27a', 0.55) + stop(0.8, '#bfe9f7', 0.25) + stop(1, '#d7a9ec', 0.8), ''))}<circle cx="50" cy="50" r="46" fill="url(#s)" stroke="#e9fbff" stroke-width="2.600"/><path d="M50 26l7.500 15l16.500 2.300l-12 11.700l3 16.500l-15 -8l-15 8l3 -16.500l-12 -11.700l16.500 -2.300z" fill="#ffd34a" stroke="#e8a02a" stroke-width="2.600" stroke-linejoin="round"/><path d="M20 38q6 -14 20 -20" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>`;
export const note = () => `${defs(linear('n', stop(0, '#fff3a6') + stop(1, '#ffab3d')))}<path d="M36 74V22l42 -10v52" stroke="#e08a2a" stroke-width="8" fill="none" stroke-linejoin="round"/><path d="M36 34l42 -10" stroke="#e08a2a" stroke-width="8"/><ellipse cx="26" cy="76" rx="15" ry="11" fill="url(#n)" stroke="#e08a2a" stroke-width="3"/><ellipse cx="68" cy="66" rx="15" ry="11" fill="url(#n)" stroke="#e08a2a" stroke-width="3"/>`;
export const RAINBOW = ['#f27a6a', '#ffb04d', '#ffe27a', '#8fd07a', '#7fb8ec'];
export const rainbow = () => `${RAINBOW.map((c, i) => `<path d="M${8 + i * 8} 78a${42 - i * 8} ${42 - i * 8} 0 0 1 ${84 - i * 16} 0" stroke="${c}" stroke-width="8.600" fill="none"/>`).join('')}<path d="M2 86q-4 -14 10 -15q6 -10 17 -4q12 0 11 12q-2 9 -11 9h-19q-7 0 -8 -2zM60 86q-4 -14 10 -15q6 -10 17 -4q12 0 11 12q-2 9 -11 9h-19q-7 0 -8 -2z" fill="#fff" stroke="#cfc6ea" stroke-width="2.400"/>`;
/** What Drizzle brings: a shell that sings, or a drop with a rainbow inside. */
export const shell = () => `${defs(radial('p', stop(0, '#fff6ea') + stop(0.5, '#ffc2b0') + stop(1, '#d9748a')))}${shadow(50, 92, 36, 5)}<path d="M50 90L12 52Q10 16 50 12Q90 16 88 52z" fill="url(#p)" stroke="#b8557a" stroke-width="3.400" stroke-linejoin="round"/><path d="M50 88L26 24M50 88V13M50 88L74 24M50 88L13 44M50 88L87 44" stroke="#b8557a" stroke-width="2.800" opacity=".65"/><path d="M34 88h32l-6 -12h-20z" fill="#ffd9c8" stroke="#b8557a" stroke-width="3"/>`;
export const raindrop = () => `${defs(linear('r', RAINBOW.map((c, i) => stop(0.3 + i * 0.14, c)).join('')))}${shadow(50, 93, 28, 5)}<path d="M50 6Q84 48 80 64Q74 90 50 90Q26 90 20 64Q16 48 50 6z" fill="url(#r)" stroke="#e9fbff" stroke-width="4"/><path d="M34 62q0 14 12 18" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>`;

/** 1180 x 760: the garden after dark, blue and cosy. */
export function night(): string {
  startRandom(283);
  const tree = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 0q8 -50 4 -90h14q-2 44 6 90z" fill="#4b3d66"/><circle cx="0" cy="-130" r="58" fill="#3c6a7a"/><circle cx="-42" cy="-104" r="40" fill="#35606f"/><circle cx="42" cy="-106" r="42" fill="#447686"/><circle cx="-14" cy="-150" r="30" fill="#447686"/>${strokes(230, ['#2f5866', '#5a96a0', '#6fb0ae', '#3f7382'], 7, 0.75, () => { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()); return `M${f(Math.cos(a) * 82 * r)} ${f(-122 + Math.sin(a) * 58 * r)}l${f(between(-7, 7))} ${f(between(2, 9))}`; })}</g>`;
  const lamp = (x: number, y: number) => `<path d="M${x} ${y}v-120" stroke="#4b3d66" stroke-width="9" stroke-linecap="round"/><circle cx="${x}" cy="${y - 140}" r="56" fill="url(#halo)"/><ellipse cx="${x}" cy="${y - 140}" rx="24" ry="26" fill="#ffd968"/><path d="M${x - 14} ${y - 166}h28M${x - 14} ${y - 114}h28" stroke="#7a4a2a" stroke-width="6" stroke-linecap="round"/>`;
  const dots = Array.from({ length: 90 }, () => `<circle cx="${f(between(0, 1180))}" cy="${f(between(0, 330))}" r="${f(between(1, 3))}" fill="#fffbe0" opacity="${f(between(0.4, 1))}"/>`).join('');
  return `${defs(linear('s', stop(0, '#2c3677') + stop(0.6, '#5a5aa6') + stop(1, '#8c7cc0')) + linear('g', stop(0, '#5f9a92') + stop(1, '#3d7480')) + radial('halo', stop(0, '#ffe9a0', 0.8) + stop(1, '#ffe9a0', 0), ''))}
  <rect width="1180" height="760" fill="url(#s)"/>${dots}<circle cx="590" cy="110" r="62" fill="#fff4c4" opacity=".22"/><circle cx="590" cy="110" r="44" fill="#fff4c4"/>
  <path d="M0 400Q200 320 420 380T820 370T1180 390V760H0z" fill="#48678f"/><path d="M0 450Q300 390 620 430T1180 430V760H0z" fill="url(#g)"/>
  ${tree(130, 470, 1.1)}${tree(330, 440, 0.8)}${tree(1060, 460, 1.15)}${tree(850, 436, 0.75)}
  <path d="M490 760Q560 620 506 545Q480 470 588 428L600 428Q560 480 596 540Q660 630 640 760z" fill="#a99fd0" opacity=".6"/>${lamp(460, 590)}
  ${strokes(800, ['#7fc0ac', '#356a72', '#5da296'], 3, 0.5, () => `M${f(between(0, 1180))} ${f(between(460, 752))}l${f(between(-4, 4))} ${f(between(-14, -6))}`)}
  ${Array.from({ length: 46 }, () => { const x = f(between(20, 1160)), y = f(between(480, 745)); return `<circle cx="${x}" cy="${y}" r="5" fill="${rnd() < 0.5 ? '#f2c6e6' : '#fff0b8'}"/><circle cx="${x}" cy="${y}" r="2" fill="#e8912a"/>`; }).join('')}`;
}
/** 512 x 512: dark blue with a round hole; it is drawn very large. */
export const dark = () => `${defs(radial('d', [[0, 0], [0.045, 0.02], [0.06, 0.2], [0.079, 0.5], [0.095, 0.62], [1, 0.62]].map(([at, a]) => stop(at, '#1e2558', a)).join(''), 'cx=".5" cy=".5" r=".5"'))}<rect width="512" height="512" fill="url(#d)"/>`;
