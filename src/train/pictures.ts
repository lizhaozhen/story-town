/** Original pictures of The Number Express: Chestnut, the friends at the stations, Toot, Fuzzy the cloud and the six stations. */
import { between, f, furry, hairs, linear, radial, shine, startRandom, stop, strokes } from '../game/pictures/brush';
import { BLUSH, closed, defs, EYE, mirror, RIM, shadow } from '../magic/pictures';

const LINE = '#4d3226';
const eye = (x: number, y: number, r: number) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="url(#eye)"/>${shine(x, y, r)}`;
export type Face = 'calm' | 'wave' | 'wow' | 'think';

interface Look {
  seed: number;
  /** Light, middle and dark. */
  fur: [string, string, string];
  hair: string[];
  cream: [string, string, string];
  scarf: [string, string];
  /** Left ear; the right one is its mirror image. */
  ear: string;
  /** Behind the body. */
  back?: string;
  /** On the face, under the eyes. */
  mask?: string;
  /** On top of everything. */
  over?: string;
  paw?: string;
  nose?: string;
  face?: Face;
  /** Long ears: everything a little smaller, so they fit. */
  tall?: boolean;
  /** The mouth cannot be seen. */
  trunk?: boolean;
}
/** 240 x 270, feet at y = 258. Everybody at the stations is built like this; ears, fur and things make the difference. */
function critter({ seed, fur, hair, cream, scarf, ear, back = '', mask = '', over = '', paw = cream[1], nose = '#7a4438', face = 'calm', tall, trunk }: Look): string {
  startRandom(seed);
  const mouth = trunk ? '' : {
    calm: `<path d="M103 139q9 7 17 -2q8 9 17 2" stroke="${LINE}" stroke-width="2.800" fill="none" stroke-linecap="round"/>`,
    wave: `<path d="M106 139q14 20 28 0q-14 6 -28 0z" fill="#7c2f2c" stroke="${LINE}" stroke-width="2"/>`,
    wow: '<ellipse cx="120" cy="147" rx="9" ry="11" fill="#7c2f2c"/><ellipse cx="120" cy="153" rx="6" ry="4.500" fill="#ee8a7c"/>',
    think: `<path d="M110 143q10 6 20 -2" stroke="${LINE}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  }[face];
  const armDown = `<path d="M70 176q-22 10 -20 34q4 12 16 8q12 -6 16 -26z" fill="url(#fur)"/><ellipse cx="61" cy="213" rx="11" ry="8" fill="${paw}"/>`;
  const armUp = `<path d="M168 178q24 -4 36 -30q4 -12 -8 -15q-10 -1 -14 9q-8 12 -22 16z" fill="url(#fur)"/><circle cx="196" cy="140" r="11" fill="${paw}"/>`;
  const chin = `<path d="M172 214q18 -12 2 -34q-10 -12 -24 -16l-4 14q12 6 10 16z" fill="url(#fur)"/><circle cx="148" cy="168" r="11" fill="${paw}"/>`;
  const foot = `<path d="M84 236q-24 4 -24 16q0 7 14 7h26q9 -2 6 -14z" fill="${paw}"/>`;
  const r = face === 'wow' ? 14 : 12.5;
  return `${tall ? '<g transform="translate(10 24) scale(.91)">' : ''}${defs(EYE + BLUSH + RIM + radial('fur', stop(0, fur[0]) + stop(0.55, fur[1]) + stop(1, fur[2])) + radial('cream', stop(0, cream[0]) + stop(0.7, cream[1]) + stop(1, cream[2])) + linear('scarf', stop(0, scarf[0]) + stop(1, scarf[1])))}
  ${shadow(120, 257, 82, 11)}${back}${foot}${mirror(240, foot)}<path d="${furry(120, 196, 64, 56, 44, 5)}" fill="url(#fur)"/>${hairs(120, 200, 60, 50, 140, 10, hair)}
  <path d="${furry(120, 210, 40, 40, 34, 4)}" fill="url(#cream)"/>${armDown}${face === 'wave' || face === 'wow' ? armUp : face === 'think' ? '' : mirror(240, armDown)}
  ${ear}${mirror(240, ear)}<path d="${furry(120, 102, 82, 64, 60, 5)}" fill="url(#fur)"/>${hairs(120, 92, 76, 54, 260, 11, hair)}${mask}
  <ellipse cx="120" cy="134" rx="32" ry="24" fill="url(#cream)"/><circle cx="62" cy="132" r="19" fill="url(#blush)"/><circle cx="178" cy="132" r="19" fill="url(#blush)"/>
  ${eye(86, 106, r)}${eye(154, 106, r)}<path d="M111 122q9 -6 18 0q0 7 -9 11q-9 -4 -9 -11z" fill="${nose}"/>${mouth}
  <path d="M66 160q54 32 108 0q8 8 2 16q-56 30 -112 0q-6 -8 2 -16z" fill="url(#scarf)"/><path d="M68 168q52 28 104 0" stroke="#fff" stroke-width="2.400" stroke-dasharray="7 5" fill="none"/>
  ${face === 'think' ? chin : ''}${over}<path d="M44 84q12 -38 56 -44" stroke="url(#rim)" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#soft2)"/>${tall ? '</g>' : ''}`;
}

/** Chestnut, a red panda with a conductor's cap. */
export const chestnut = (face: Face) => critter({
  seed: 401, face, fur: ['#f0925a', '#c9582c', '#8a3318'], hair: ['#8a3318', '#ffc08f', '#d9703c'], cream: ['#fffdf6', '#fdeedb', '#e2c6a2'], scarf: ['#4f9f93', '#24645c'], paw: '#4a2a22', nose: '#2f1a16',
  back: '<path d="M176 244q52 2 56 -46q2 -30 -16 -42q-18 0 -18 22q2 34 -32 40z" fill="url(#fur)"/><path d="M232 190q-16 -10 -33 0M228 214q-14 -12 -30 -4M213 232q-8 -12 -22 -8" stroke="#ffd9b0" stroke-width="8" fill="none" stroke-linecap="round"/>',
  ear: '<path d="M44 78q-20 -44 2 -54q24 0 42 26z" fill="url(#fur)"/><path d="M50 68q-12 -26 1 -34q14 2 24 18z" fill="#fdeedb"/>',
  mask: '<path d="M60 88q10 -20 32 -16q10 8 2 18q-20 2 -34 -2zM180 88q-10 -20 -32 -16q-10 8 -2 18q20 2 34 -2z" fill="#fdeedb"/><path d="M76 118q-8 22 -26 34q24 12 44 -4zM164 118q8 22 26 34q-24 12 -44 -4z" fill="#8a3318" opacity=".55"/><path d="M42 122q12 20 32 26q-22 8 -30 -4zM198 122q-12 20 -32 26q22 8 30 -4z" fill="#fdeedb"/>',
  over: '<path d="M62 58q4 -40 58 -42q54 2 58 42q-58 -20 -116 0z" fill="#2f5f8f"/><path d="M58 60q62 -22 124 0q4 12 -4 14q-58 -18 -116 0q-8 -4 -4 -14z" fill="#234a72"/><path d="M76 70q44 -14 88 0q-8 16 -44 15q-36 1 -44 -15z" fill="#1b3552"/><circle cx="120" cy="38" r="12" fill="#ffd968" stroke="#a9671b" stroke-width="2.500"/><path d="M120 31v14M113 38h14" stroke="#a9671b" stroke-width="2.500"/>',
});
/** Cotton the rabbit, with an apple. */
export const bunny = () => critter({
  seed: 409, tall: true, fur: ['#ffffff', '#f3ebe4', '#c9b8ad'], hair: ['#d8c8bd', '#ffffff'], cream: ['#ffffff', '#fff7f0', '#e9d8cb'], scarf: ['#f0788a', '#b5405a'], paw: '#f7cfc4', nose: '#e07f88',
  ear: '<path d="M70 60Q40 6 62 -2Q92 0 102 48z" fill="url(#fur)"/><path d="M76 52Q56 14 66 8Q84 14 92 46z" fill="#f4b5b0"/>',
  over: '<path d="M150 206q-2 -24 22 -20q24 -6 22 20q-6 26 -22 20q-18 6 -22 -20z" fill="#e0483c" stroke="#8f2420" stroke-width="2.500"/><path d="M172 188q0 -10 6 -14" stroke="#6a4020" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M176 180q10 -10 18 -2q-8 8 -18 2z" fill="#74b34a"/><path d="M158 200q2 -8 8 -9" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/>',
});
/** Bean the squirrel, with a pinecone. */
export const squirrel = () => critter({
  seed: 419, tall: true, fur: ['#d99a62', '#a9673a', '#6a3a20'], hair: ['#6a3a20', '#efbd8c'], cream: ['#fffdf6', '#fbe6cc', '#d9b88c'], scarf: ['#f2b53c', '#b5741a'],
  back: '<path d="M170 246q62 6 62 -60q2 -30 -18 -54q-22 -18 -36 4q-4 16 12 20q16 6 8 34q-6 22 -36 26z" fill="url(#fur)"/><path d="M208 150q18 34 -2 66" stroke="#efbd8c" stroke-width="9" fill="none" stroke-linecap="round" opacity=".6"/>',
  ear: '<path d="M52 66q-14 -44 2 -60q24 8 36 42z" fill="url(#fur)"/><path d="M54 12l-6 -14M58 12l2 -14" stroke="#6a3a20" stroke-width="5" stroke-linecap="round"/><path d="M58 56q-6 -24 0 -34q12 8 20 24z" fill="#f0b898"/>',
  over: '<path d="M150 210q0 -30 20 -34q20 4 20 34q-6 18 -20 18q-14 0 -20 -18z" fill="#8a5a34" stroke="#4f2e18" stroke-width="2.500"/><path d="M153 198q8 8 17 0q9 8 17 0M151 210q9 8 19 0q10 8 19 0M158 187q6 6 12 0q6 6 12 0" stroke="#d9a468" stroke-width="3" fill="none" stroke-linecap="round"/>',
});
/** Bruno the bear, with a helmet and a brick. */
export const bruno = () => critter({
  seed: 421, fur: ['#a97a52', '#7a5032', '#4a2e1c'], hair: ['#4a2e1c', '#c79a70'], cream: ['#f6e2c4', '#dcb98c', '#a98658'], scarf: ['#5a9fd4', '#2d6296'], nose: '#2f1a16',
  ear: '<circle cx="56" cy="54" r="22" fill="url(#fur)"/><circle cx="57" cy="56" r="12" fill="#dcb98c"/>',
  over: '<path d="M60 62q2 -48 60 -50q58 2 60 50z" fill="#ffcf4a" stroke="#b07a1a" stroke-width="2.500"/><path d="M104 14h32v40h-32z" fill="#ffe08a"/><path d="M48 60q72 -16 144 0q2 12 -6 12q-66 -14 -132 0q-8 0 -6 -12z" fill="#eeb52e" stroke="#b07a1a" stroke-width="2.500"/><path d="M148 190h50v28h-50z" fill="#d0654a" stroke="#7d2f20" stroke-width="3" stroke-linejoin="round"/><path d="M153 195h22" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>',
});
/** Snowball the cat, an explorer with a woolly hat. */
export const kitty = () => critter({
  seed: 431, fur: ['#e6ecf5', '#b3bfd2', '#77859f'], hair: ['#77859f', '#ffffff'], cream: ['#ffffff', '#f5f7fb', '#cfd8e6'], scarf: ['#e8705a', '#a93a32'], nose: '#e08a90',
  ear: '<path d="M46 82q-8 -52 4 -66q26 8 42 34z" fill="url(#fur)"/><path d="M54 62q-4 -24 2 -32q14 8 22 22z" fill="#f4b5b0"/>',
  mask: '<path d="M50 128q-22 -4 -40 0M50 137q-20 2 -36 9M190 128q22 -4 40 0M190 137q20 2 36 9" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
  over: '<path d="M66 62q2 -42 54 -46q52 4 54 46z" fill="#3f78b5"/><path d="M82 30q38 -22 76 0" stroke="#fff" stroke-width="7" stroke-dasharray="9 9" fill="none"/><path d="M58 58q62 -18 124 0q6 16 -4 18q-58 -16 -116 0q-10 -4 -4 -18z" fill="#f6f8fc" stroke="#aab8cf" stroke-width="2"/><circle cx="120" cy="14" r="13" fill="#f6f8fc" stroke="#aab8cf" stroke-width="2"/>',
});
/** Curly the sheep, with a toy windmill. */
export function sheep() {
  startRandom(433);
  const curls = (cx: number, cy: number, rx: number, ry: number, n: number, r: number) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return `<circle cx="${f(cx + Math.cos(a) * rx)}" cy="${f(cy + Math.sin(a) * ry)}" r="${f(r * between(0.9, 1.15))}"/>`; }).join('');
  return critter({
    seed: 439, fur: ['#fff3e2', '#ecd2b6', '#b99672'], hair: ['#d3b18c', '#ffffff'], cream: ['#fffdf8', '#fdf0e0', '#dcc3a4'], scarf: ['#8a78c4', '#54428c'], paw: '#6a4a3c', nose: '#8a5a50',
    back: `<g fill="#fffaf0" stroke="#d9c6ab" stroke-width="2">${curls(120, 198, 62, 46, 13, 21)}</g><ellipse cx="120" cy="198" rx="62" ry="48" fill="#fffaf0"/>`,
    ear: '<path d="M44 92q-36 -8 -40 12q8 20 42 12z" fill="url(#fur)"/><path d="M38 98q-18 -4 -24 6q8 8 26 4z" fill="#f4b5b0"/>',
    over: `<g fill="#fffaf0" stroke="#d9c6ab" stroke-width="2">${curls(120, 50, 48, 16, 9, 17)}</g><ellipse cx="120" cy="50" rx="46" ry="18" fill="#fffaf0"/><path d="M180 232v-58" stroke="#8a5a2c" stroke-width="5" stroke-linecap="round"/>${[0, 90, 180, 270].map((a) => `<path d="M180 172q4 -20 22 -24q2 16 -22 24z" fill="${a % 180 ? '#ffd968' : '#e8705a'}" stroke="#8a4a2a" stroke-width="2" transform="rotate(${a} 180 172)"/>`).join('')}<circle cx="180" cy="172" r="5" fill="#fff" stroke="#8a4a2a" stroke-width="2"/>`,
  });
}
/** Bo the elephant, with a star on his scarf. */
export const elephant = () => critter({
  seed: 443, trunk: true, fur: ['#c3cfe6', '#8e9fc2', '#566689'], hair: ['#566689', '#dfe7f5'], cream: ['#dbe3f2', '#b4c1db', '#7f90b3'], scarf: ['#3f4a94', '#232b62'], nose: '#8e9fc2',
  ear: '<path d="M66 62q-58 -34 -64 26q0 54 34 54q28 -4 36 -30z" fill="url(#fur)"/><path d="M56 74q-38 -18 -42 18q2 34 22 36q18 -6 24 -26z" fill="#eab4b6" opacity=".8"/>',
  over: '<path d="M102 116q18 -10 36 0q2 30 -4 50q0 16 14 14q10 -4 8 -14l14 -2q4 26 -18 32q-34 4 -40 -30q-2 -26 -10 -50z" fill="url(#fur)" stroke="#566689" stroke-width="2.500" stroke-linejoin="round"/><path d="M107 134q12 6 27 0M109 148q10 6 24 0M111 162q8 6 22 1" stroke="#566689" stroke-width="2.500" fill="none" stroke-linecap="round" opacity=".7"/><path d="M84 176l5 10l11 2l-8 8l2 11l-10 -5l-10 5l2 -11l-8 -8l11 -2z" fill="#ffd968" stroke="#a9671b" stroke-width="2"/>',
});

/** 260 x 190: Fuzzy, a small cloud full of questions. */
export function fuzzy(happy: boolean): string {
  const c = happy ? ['#ffffff', '#e4f2fb', '#a9cfe8'] : ['#eef0f5', '#c2c8d6', '#858ea6'];
  const look = happy ? `${closed(92, 104, 12, LINE)}${closed(144, 104, 12, LINE)}<path d="M106 122q12 16 24 0q-12 6 -24 0z" fill="#7c2f2c" stroke="#7c2f2c" stroke-width="3" stroke-linejoin="round"/>`
    : `${eye(104, 106, 11)}${eye(156, 106, 11)}<path d="M88 86q12 -2 20 -8M172 86q-12 -2 -20 -8" stroke="${LINE}" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M120 134q10 -8 20 0" stroke="${LINE}" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M170 122q-7 12 0 16q8 -3 0 -16z" fill="#6fb7e8"/>`;
  const marks = happy ? '' : ['M20 56', 'M224 40', 'M128 24'].map((p, i) => `<g transform="translate(${p.slice(1)}) rotate(${i * 16 - 14})"><path d="M-7 -8q0 -9 8 -9q9 1 8 9q-2 5 -8 8v5" stroke="#6f7894" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="1" cy="14" r="3.500" fill="#6f7894"/></g>`).join('');
  const rain = happy ? '<path d="M70 168l-4 14M104 170l-4 14M138 170l-4 14M172 168l-4 14" stroke="#6fb7e8" stroke-width="5" stroke-linecap="round"/>' : '';
  return `${defs(EYE + BLUSH + radial('cloud', stop(0, c[0]) + stop(0.6, c[1]) + stop(1, c[2])))}${marks}${rain}<path d="M50 160q-34 -4 -34 -36q4 -30 36 -30q6 -42 54 -46q44 0 56 34q40 -6 50 30q28 2 30 26q-4 22 -32 22z" fill="url(#cloud)"/>
  <path d="M68 92q8 -24 34 -28" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>${happy ? '<circle cx="74" cy="122" r="14" fill="url(#blush)"/><circle cx="162" cy="122" r="14" fill="url(#blush)"/>' : '<circle cx="84" cy="126" r="13" fill="url(#blush)"/>'}${look}`;
}

/** 320 x 230: Toot, an old engine with a friendly face. */
export function toot(): string {
  const wheel = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3a3f55" stroke="#20243a" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${f(r * 0.62)}" fill="#ffd968"/><path d="M${f(x - r * 0.6)} ${y}h${f(r * 1.2)}M${x} ${f(y - r * 0.6)}v${f(r * 1.2)}" stroke="#a9671b" stroke-width="4"/><circle cx="${x}" cy="${y}" r="5" fill="#a9671b"/>`;
  return `${defs(EYE + BLUSH + linear('red', stop(0, '#f28a6e') + stop(0.5, '#d8503c') + stop(1, '#8f2a24')) + linear('blue', stop(0, '#6fb0e0') + stop(1, '#2f659c')) + radial('front', stop(0, '#fff6e2') + stop(0.7, '#f6dcae') + stop(1, '#c99f62')))}${shadow(160, 220, 146, 9)}
  <path d="M86 34q-14 -22 6 -28q16 -2 18 12q18 -6 22 10q-2 14 -18 12q-20 4 -28 -6z" fill="#fff" opacity=".85"/><path d="M80 92V58h-8q-4 -12 6 -14h36q10 2 6 14h-8v34z" fill="#3a3f55"/><path d="M142 92q-2 -26 18 -28q20 2 18 28z" fill="#ffd968" stroke="#a9671b" stroke-width="3"/>
  <path d="M200 36h104q8 0 8 10h-120q0 -10 8 -10z" fill="url(#blue)" stroke="#234a72" stroke-width="3"/><path d="M206 46h94v130h-94z" fill="url(#red)" stroke="#7a2420" stroke-width="3"/><rect x="222" y="62" width="60" height="50" rx="8" fill="#cfeaf6" stroke="#7a2420" stroke-width="4"/><path d="M230 72q10 -4 20 -4" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
  <rect x="62" y="88" width="148" height="86" rx="20" fill="url(#red)" stroke="#7a2420" stroke-width="3"/><path d="M132 90v82M176 90v82" stroke="#ffd968" stroke-width="7"/><path d="M140 104h28" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>
  <circle cx="66" cy="130" r="48" fill="url(#front)" stroke="#7a2420" stroke-width="5"/>${eye(48, 122, 9.5)}${eye(82, 122, 9.5)}<circle cx="36" cy="142" r="11" fill="url(#blush)"/><circle cx="96" cy="142" r="11" fill="url(#blush)"/><path d="M52 143q13 18 26 0q-13 6 -26 0z" fill="#7c2f2c" stroke="#7c2f2c" stroke-width="3" stroke-linejoin="round"/>
  <path d="M20 174h292v16h-292z" fill="#3a3f55"/><path d="M4 210l20 -34h22v34z" fill="#ffd968" stroke="#a9671b" stroke-width="3" stroke-linejoin="round"/>${wheel(84, 196, 20)}${wheel(136, 196, 20)}${wheel(254, 188, 30)}<path d="M84 196h170" stroke="#c9ccd9" stroke-width="7" stroke-linecap="round"/>`;
}

/** 90 x 210: the signal lamp of a station. */
export const lamp = (on: boolean) => `${defs(radial('halo', stop(0, '#fff3b0', 0.95) + stop(1, '#ffe27a', 0), '') + radial('light', on ? stop(0, '#ffffff') + stop(0.5, '#ffe98f') + stop(1, '#f0a93a') : stop(0, '#aab0c0') + stop(1, '#5c6376')))}${shadow(45, 202, 32, 6)}<path d="M40 92h10v108h-10z" fill="#3a3f55"/><path d="M26 196h38v8h-38z" fill="#20243a"/>${on ? '<circle cx="45" cy="52" r="45" fill="url(#halo)"/>' : ''}<path d="M22 28h46l-4 66h-38z" fill="#3a3f55"/><circle cx="45" cy="58" r="18" fill="url(#light)" stroke="#20243a" stroke-width="3"/><path d="M16 30l29 -20l29 20z" fill="#d8503c" stroke="#7a2420" stroke-width="2.500" stroke-linejoin="round"/>`;

const SKIES = [['#8fd0ee', '#fdf3d3'], ['#f6c07a', '#fdeec8'], ['#86c5ea', '#e6f5ee'], ['#7fa9dc', '#eaf3fb'], ['#f0a98a', '#fbe6c0'], ['#161c48', '#5d5aa0']] as const;
const HILLS = [['#a5d673', '#7dbb55', '#5b9c45'], ['#e0a24e', '#c27a38', '#8f9a45'], ['#bfd978', '#8fc25e', '#62a04e'], ['#dfe9f6', '#c3d4ea', '#f4f8fd'], ['#f0cf6a', '#dfb04a', '#8fb452'], ['#3b3f80', '#2c3068', '#23305a']] as const;
const house = (x: number, y: number, s: number, wall: string, roof: string) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-130 0V-110H130V0z" fill="${wall}" stroke="#6a4630" stroke-width="4"/><path d="M-160 -104L-110 -176H110L160 -104z" fill="${roof}" stroke="#6a3a2a" stroke-width="4" stroke-linejoin="round"/><path d="M-26 0v-72q26 -24 52 0v72z" fill="#8a5a34"/><path d="M-102 -82h48v40h-48zM54 -82h48v40h-48z" fill="#fff0b0" stroke="#6a4630" stroke-width="4"/><path d="M-78 -82v40M78 -82v40" stroke="#6a4630" stroke-width="3"/></g>`;
const fir = (x: number, y: number, s: number, c: string, snow = '') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0h18v-30h-18z" fill="#6a4426"/><path d="M-62 -24L0 -110L62 -24zM-50 -72L0 -150L50 -72zM-36 -116L0 -184L36 -116z" fill="${c}"/>${snow ? `<path d="M-36 -116L0 -184L36 -116q-18 10 -36 0q-18 10 -36 0zM-26 -106L-50 -72q14 8 26 -2z" fill="${snow}"/>` : ''}</g>`;
const apple = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0q6 -60 -4 -100h36q-10 40 -2 100z" fill="#8a5a34"/><g fill="#5fa84c"><circle cx="-46" cy="-120" r="48"/><circle cx="46" cy="-120" r="48"/><circle cx="0" cy="-164" r="58"/></g><circle cx="-20" cy="-178" r="30" fill="#8fcb66"/>${[[-56, -112], [-16, -132], [30, -108], [62, -136], [6, -184], [-38, -160]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="11" fill="#e0483c"/>`).join('')}</g>`;
const mill = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 0L-28 -170H28L46 0z" fill="#fff6e2" stroke="#8a6a4a" stroke-width="4"/><path d="M-34 -166Q0 -224 34 -166z" fill="#c9583c"/><path d="M-14 0v-44q14 -16 28 0v44z" fill="#8a5a34"/>${[20, 110, 200, 290].map((a) => `<g transform="translate(0 -172) rotate(${a})"><path d="M0 0V-136" stroke="#6a4630" stroke-width="6"/><path d="M4 -24h32v-106h-32z" fill="#fffaf0" stroke="#8a6a4a" stroke-width="3"/><path d="M4 -56h32M4 -92h32" stroke="#8a6a4a" stroke-width="2"/></g>`).join('')}<circle cx="0" cy="-172" r="9" fill="#6a4630"/></g>`;
const blocks = (x: number, y: number) => [['#e8705a', 0, 0], ['#ffd25a', 74, 0], ['#5aa3dd', 148, 0], ['#8fcb66', 37, -70], ['#b48ad4', 111, -70], ['#f0925a', 74, -140]].map(([c, a, b]) => `<rect x="${x + Number(a)}" y="${y - 70 + Number(b)}" width="70" height="66" rx="8" fill="${c}" stroke="#4d3226" stroke-width="3"/><path d="M${x + Number(a) + 10} ${y - 58 + Number(b)}h26" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>`).join('');
const SCENE = [
  () => apple(140, 560, 1.2) + apple(330, 520, 0.85) + apple(1060, 570, 1.3) + house(740, 540, 1, '#ffeed0', '#d8604a'),
  () => fir(120, 570, 1.5, '#8a6a2a') + fir(280, 540, 1.05, '#a98236') + fir(1060, 575, 1.6, '#7a6a30') + fir(930, 535, 0.9, '#b0883c') + house(620, 540, 0.95, '#f3d3a0', '#8a4a2a'),
  () => blocks(70, 580) + house(660, 540, 1, '#f6d9b8', '#3f78b5') + fir(1040, 560, 1.2, '#4f9a4a'),
  () => fir(130, 580, 1.5, '#4a7a7a', '#ffffff') + fir(1060, 575, 1.5, '#4a7a7a', '#ffffff') + fir(930, 540, 0.9, '#5a8a8a', '#ffffff') + house(560, 545, 0.95, '#d9b48a', '#f4f8fd'),
  () => mill(190, 560, 1.35) + mill(1030, 560, 1.15) + mill(860, 500, 0.6) + house(560, 540, 0.9, '#fff0d4', '#b5504a'),
  () => `<g transform="translate(640 540)"><path d="M-130 0v-110h260v110z" fill="#c9cfe8" stroke="#3a3f6a" stroke-width="4"/><path d="M-140 -108a140 130 0 0 1 280 0z" fill="#8f9ad0" stroke="#3a3f6a" stroke-width="4"/><path d="M-20 -236L30 -226L60 -150L10 -130z" fill="#232b62"/><path d="M14 -150L96 -292L140 -268L60 -128z" fill="#ffd968" stroke="#7a5a1a" stroke-width="4"/><path d="M-26 0v-66q26 -22 52 0v66z" fill="#4a4f88"/></g>${fir(140, 570, 1.3, '#26406a')}${fir(1060, 570, 1.4, '#26406a')}`,
];
/** 1180 x 760: one station, perhaps in the fog or after the rain. */
export function station(g: number, weather?: 'fog' | 'rainbow'): string {
  startRandom(461 + g);
  const [hi, lo] = SKIES[g], [far, mid, near] = HILLS[g], night = g === 5;
  const cloud = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${night ? 0.14 : 0.85}"><ellipse rx="90" ry="32"/><circle cx="-34" cy="-20" r="34"/><circle cx="20" cy="-30" r="44"/></g>`;
  const peaks = g === 3 ? '<path d="M-20 470L190 150L330 330L520 90L760 400L900 210L1200 480z" fill="#a9bfdd"/><path d="M190 150L120 256q30 24 62 -4q28 26 62 2zM520 90L424 210q40 28 84 -4q44 32 104 2zM900 210L838 290q32 20 62 -2q32 22 66 2z" fill="#fff"/>' : '';
  const stars = night ? strokes(110, ['#fff6cf', '#cfe0ff'], 4, 0.9, () => `M${f(between(0, 1180))} ${f(between(0, 380))}h.1`) + '<path d="M232 76a54 54 0 1 0 50 74a46 46 0 1 1 -50 -74z" fill="#fff3c4"/>' : '';
  const sleepers = Array.from({ length: 21 }, (_, i) => `M${i * 60 - 12} 690l-10 34h26l6 -34z`).join('');
  const arch = weather === 'rainbow' ? ['#e8604c', '#f2a03c', '#ffe06a', '#7cc46a', '#5aa3dd', '#8a78c4'].map((c, i) => `<circle cx="590" cy="560" r="${470 - i * 22}" stroke="${c}" stroke-width="23" fill="none" opacity=".8"/>`).join('') : '';
  const mist = weather === 'fog' ? `<rect width="1180" height="760" fill="#cfd4e0" opacity=".55"/><g fill="#eef0f5" opacity=".7">${[[120, 420], [420, 500], [760, 430], [1040, 520], [260, 640], [640, 650], [960, 680]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="210" ry="56"/>`).join('')}</g>` : '';
  return `${defs(linear('sky', stop(0, hi) + stop(1, lo)))}<rect width="1180" height="760" fill="url(#sky)"/>${stars}${cloud(260, 150, night ? 0.1 : 1)}${cloud(880, 110, 1.2)}${arch}${peaks}
  <path d="M-10 470Q180 340 420 440T860 400T1200 440V770H-10z" fill="${far}"/><path d="M-10 540Q260 430 560 510T1200 490V770H-10z" fill="${mid}"/>${SCENE[g]()}<path d="M-10 590Q300 540 620 574T1200 560V770H-10z" fill="${near}"/>
  <path d="M-10 672H1200V740H-10z" fill="#b9a58c"/>${strokes(90, ['#94826c', '#d6c6b0'], 6, 0.8, () => `M${f(between(0, 1180))} ${f(between(680, 734))}h.1`)}<path d="${sleepers}" fill="#7a5233"/><path d="M-10 696H1200M-10 718H1200" stroke="#5c6376" stroke-width="7"/><path d="M-10 694H1200M-10 716H1200" stroke="#c9ccd9" stroke-width="2.500"/>${mist}`;
}
