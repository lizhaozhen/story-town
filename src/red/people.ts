/** Original pictures of Little Red Riding Hood: the girl, her mother and grandmother, the badger and the wolf Ash. */
import { furry, hairs, linear, radial, shine, startRandom, stop } from '../game/pictures/brush';
import { wolf, type Pose, type WolfFace } from '../game/pictures/characters';
import { BLUSH, EYE, RIM, closed, defs, mirror, shadow } from '../magic/pictures';

export type RedFace = 'calm' | 'wave' | 'wow' | 'think';
const SKIN = radial('skin', stop(0, '#fff0e2') + stop(0.6, '#fbd3b6') + stop(1, '#e3a07f'));
const lift = (body: string, up: boolean) => `<g transform="translate(0 ${up ? -9 : 0})">${body}</g>`;
const LINE = '#5b3222';

const eyes = (face: RedFace, blink = false, y = 118, lash = true) => [95, 145].map((x, i) => blink ? closed(x, y, 11, LINE)
  : `<ellipse cx="${x}" cy="${y}" rx="10.5" ry="${face === 'wow' ? 15 : 13}" fill="url(#eye)"/>${shine(x + (face === 'think' ? 2.5 : 0), y - (face === 'think' ? 4 : 0), 11)}<path d="M${x - 12} ${y - 6}q12 -13 24 0" stroke="${LINE}" stroke-width="3" fill="none" stroke-linecap="round"/>${lash ? `<path d="M${i ? x + 12 : x - 12} ${y - 6}l${i ? 5 : -5} -4" stroke="${LINE}" stroke-width="2.6" stroke-linecap="round"/>` : ''}`).join('');
const mouths = (face: RedFace) => ({
  calm: '<path d="M106 145q14 18 28 0q-14 6 -28 0z" fill="#a8413f"/><path d="M103 144q17 9 34 0" stroke="#8a3a30" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  wave: '<path d="M104 143q16 24 32 0q-16 7 -32 0z" fill="#a8413f"/><path d="M111 152q9 8 18 0q-9 -4 -18 0z" fill="#f29a8c"/><path d="M102 142q18 9 36 0" stroke="#8a3a30" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  wow: '<ellipse cx="120" cy="150" rx="7.500" ry="9.500" fill="#a8413f"/><ellipse cx="120" cy="155" rx="4.500" ry="3.500" fill="#f29a8c"/>',
  think: '<path d="M112 149q9 -5 18 1" stroke="#8a3a30" stroke-width="3" fill="none" stroke-linecap="round"/>',
})[face];

/** 240 x 330, feet at y = 318. */
export function red(face: RedFace, { blink, step }: Pose = {}): string {
  const brows = { calm: 'M84 97q10 -7 20 -3M156 97q-10 -7 -20 -3', wave: 'M84 95q10 -8 20 -3M156 95q-10 -8 -20 -3', wow: 'M83 90q10 -9 21 -4M157 90q-10 -9 -21 -4', think: 'M84 99q10 -2 20 3M156 91q-10 -8 -20 -2' }[face];
  const foot = '<path d="M84 278v20q-16 4 -16 13q0 7 12 7h26q8 -1 7 -11l-1 -29z" fill="url(#boot)"/><path d="M84 282h28" stroke="#f0d6a8" stroke-width="5"/>';
  const armDown = '<path d="M78 206q-20 14 -24 40q0 11 11 11q10 -1 13 -12q4 -14 15 -22z" fill="url(#blouse)"/><circle cx="62" cy="258" r="11" fill="url(#skin)"/>';
  const armUp = '<path d="M156 224q46 -4 64 -42q3 -11 -7 -15q-10 -2 -15 8q-12 18 -42 24z" fill="url(#blouse)"/><circle cx="217" cy="160" r="12" fill="url(#skin)"/><path d="M210 153l-2 -9M217 150v-10M224 153l3 -9" stroke="#f3bd9c" stroke-width="5.500" stroke-linecap="round"/>';
  const up = face === 'wave' || face === 'wow';
  const basket = `<g transform="translate(${up ? 30 : 34} 246)"><path d="M6 20q0 -34 24 -34q24 0 24 34" stroke="#8a5a2c" stroke-width="5" fill="none"/><path d="M0 18h60l-7 34q-23 8 -46 0z" fill="url(#wicker)"/><path d="M3 28h54M5 39h50M15 20l3 34M30 20v36M45 20l-3 34" stroke="#8a5a2c" stroke-width="2" opacity=".65"/><path d="M0 20q14 -16 30 -9q16 -7 30 9l-9 7l-9 -6l-12 7l-12 -7l-9 6z" fill="#fff" stroke="#e3c6c0" stroke-width="1.6"/><path d="M12 17l5 5M28 13l5 6M43 16l5 5" stroke="#e8657f" stroke-width="3.4" stroke-linecap="round"/></g>`;
  const braid = '<path d="M76 158q-15 9 -11 24q-9 12 0 25q-4 11 6 18q14 -5 11 -18q8 -12 1 -25q7 -12 3 -24z" fill="url(#hair)"/><path d="M66 181q9 6 18 0M66 206q9 6 17 0" stroke="#55301a" stroke-width="2.6" fill="none"/><path d="M62 222q9 -5 19 0l-3 8q-7 3 -13 0z" fill="#ffd968"/>';
  return `${defs(EYE + BLUSH + RIM + SKIN + radial('cape', stop(0, '#ff7a63') + stop(0.5, '#d9342f') + stop(1, '#8f1a24')) + radial('hood-in', stop(0, '#a3202a') + stop(1, '#6d1019')) + linear('hair', stop(0, '#a8643a') + stop(1, '#6b3a20'))
    + linear('dress', stop(0, '#7fb6dd') + stop(1, '#3f7bb0')) + linear('blouse', stop(0, '#ffffff') + stop(1, '#d9dcea')) + linear('boot', stop(0, '#9a5f38') + stop(1, '#5b3320')) + linear('wicker', stop(0, '#e9b96c') + stop(1, '#b57a35')))}
  ${shadow(122, 316, 88, 13)}<path d="M82 176Q36 236 42 290Q120 318 198 290Q204 236 158 176z" fill="url(#cape)"/><path d="M60 226q-12 30 -12 60M180 226q12 30 12 60" stroke="#7a1420" stroke-width="4" opacity=".4" fill="none" stroke-linecap="round"/>
  ${lift(foot, step === 1)}${lift(mirror(240, foot), step === 2)}
  <path d="M88 186h64l22 92q-54 20 -108 0z" fill="url(#dress)"/><path d="M70 268q50 18 100 0" stroke="#fff" stroke-width="4" fill="none" opacity=".85"/><path d="M98 190h44l12 74q-34 12 -68 0z" fill="#fffaf0"/><path d="M92 256q28 9 56 0" stroke="#e8657f" stroke-width="2.6" stroke-dasharray="5 4" fill="none"/><path d="M120 232c-12 -10 -4 -17 0 -10c4 -7 12 0 0 10z" fill="#e8657f"/>
  ${up ? '' : mirror(240, armDown)}
  <path d="M120 14Q150 22 174 56Q206 92 198 140Q190 178 156 192Q120 204 84 192Q50 178 42 140Q34 92 66 56Q92 24 120 14z" fill="url(#cape)"/><path d="M120 14q-18 20 -20 34" stroke="#7a1420" stroke-width="4" opacity=".4" fill="none" stroke-linecap="round"/>
  <path d="M120 54q62 4 62 72q-4 54 -62 56q-58 -2 -62 -56q0 -68 62 -72z" fill="url(#hood-in)"/>
  ${braid}${mirror(240, braid)}<path d="M106 166h28v22q-14 10 -28 0z" fill="#eab08f"/><ellipse cx="120" cy="124" rx="56" ry="50" fill="url(#skin)"/>
  <path d="M62 124q-2 -62 58 -66q60 4 58 66q-10 -14 -14 -28q-22 2 -38 -18q-20 24 -50 20q-4 14 -14 26z" fill="url(#hair)"/><path d="M74 88q14 -20 42 -22M132 72q18 4 30 18" stroke="#d99a62" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".7"/>
  <circle cx="80" cy="140" r="14" fill="url(#blush)"/><circle cx="160" cy="140" r="14" fill="url(#blush)"/><path d="${brows}" stroke="#7d4526" stroke-width="4.400" stroke-linecap="round" fill="none"/>${eyes(face, blink)}<path d="M117 133q4 4 7 0" stroke="#d08a68" stroke-width="2.800" fill="none" stroke-linecap="round"/>${mouths(face)}
  <path d="M84 186q36 18 72 0l6 12q-42 20 -84 0z" fill="url(#cape)"/><path d="M120 196q-22 -14 -26 0q0 14 26 4q26 10 26 -4q-4 -14 -26 0z" fill="#ffd968" stroke="#c98f2c" stroke-width="2"/><circle cx="120" cy="198" r="5" fill="#f2b93a"/>
  ${armDown}${up ? armUp : ''}${basket}<path d="M54 92q12 -40 52 -56" stroke="url(#rim)" stroke-width="7" stroke-linecap="round" fill="none" filter="url(#soft2)"/>`;
}

/** 240 x 330, feet at y = 318: Red's mother, and her grandmother with a shawl and glasses. */
export function woman(who: 'mama' | 'grandma', blink = false): string {
  const old = who === 'grandma';
  const hair = old ? ['#f4f1f6', '#b9b2c6'] : ['#a8643a', '#6b3a20'];
  const dress = old ? ['#b9a2dc', '#765a9e'] : ['#8fc79a', '#3f8060'];
  const arm = `<path d="M76 204q-24 14 -24 42q2 12 14 10q20 -4 42 -8v-16q-16 2 -28 0q2 -10 14 -16z" fill="url(#dress)"/><ellipse cx="110" cy="244" rx="12" ry="10" fill="url(#skin)"/>`;
  return `${defs(EYE + BLUSH + RIM + SKIN + linear('hair', stop(0, hair[0]) + stop(1, hair[1])) + linear('dress', stop(0, dress[0]) + stop(1, dress[1])) + linear('shawl', stop(0, '#f7b9a8') + stop(1, '#c9655f')))}
  ${shadow(122, 316, 88, 13)}<path d="M92 300h24v12q0 6 -8 6h-22q-6 -6 6 -18zM148 300h-24v12q0 6 8 6h22q6 -6 -6 -18z" fill="#6b3f2a"/>
  <path d="M86 184h68q20 60 30 112q-64 22 -128 0q10 -52 30 -112z" fill="url(#dress)"/><path d="M92 200h56l16 88q-44 14 -88 0z" fill="#fffaf0"/><path d="M78 276q42 14 84 0" stroke="${old ? '#b9a2dc' : '#8fc79a'}" stroke-width="5" fill="none"/>
  <circle cx="120" cy="34" r="25" fill="url(#hair)"/><path d="M104 30q16 -14 32 2M106 42q14 10 28 0" stroke="${old ? '#9c95ac' : '#55301a'}" stroke-width="2.400" fill="none" opacity=".7"/>
  <path d="M120 44q68 2 66 74q-2 34 -22 48h-88q-20 -14 -22 -48q-2 -72 66 -74z" fill="url(#hair)"/><path d="M106 166h28v24q-14 10 -28 0z" fill="#eab08f"/><ellipse cx="120" cy="122" rx="56" ry="51" fill="url(#skin)"/>
  <path d="M62 122q0 -66 58 -66q58 0 58 66q-8 -12 -10 -28q-28 0 -${old ? 48 : 64} -20q${old ? -14 : -4} 20 -${old ? 32 : 26} 24q-6 12 -10 24z" fill="url(#hair)"/><path d="M76 86q12 -18 36 -21" stroke="#fff" stroke-width="3.400" fill="none" stroke-linecap="round" opacity=".45"/>
  <circle cx="82" cy="140" r="14" fill="url(#blush)"/><circle cx="158" cy="140" r="14" fill="url(#blush)"/><path d="M84 99q10 -7 20 -3M156 99q-10 -7 -20 -3" stroke="${old ? '#a8a1b6' : '#7d4526'}" stroke-width="4.400" stroke-linecap="round" fill="none"/>${eyes('calm', blink, 118, !old)}
  <path d="M117 133q4 4 7 0" stroke="#d08a68" stroke-width="2.800" fill="none" stroke-linecap="round"/>${mouths('calm')}
  ${old ? '<g fill="#eef6ff" fill-opacity=".25" stroke="#a9762a" stroke-width="3.200"><circle cx="95" cy="119" r="19"/><circle cx="145" cy="119" r="19"/><path d="M114 117q6 -5 12 0" fill="none"/></g><path d="M74 148q-4 6 -1 12M166 148q4 6 1 12" stroke="#d9a283" stroke-width="2" fill="none" stroke-linecap="round"/>' : ''}
  ${old ? '<path d="M82 182q38 22 76 0q24 20 28 52q-36 -18 -66 16q-30 -34 -66 -16q4 -32 28 -52z" fill="url(#shawl)"/><path d="M60 226q34 -10 60 18q26 -28 60 -18" stroke="#ffe3da" stroke-width="3" stroke-dasharray="6 5" fill="none"/><circle cx="120" cy="206" r="6" fill="#ffd968"/>' : '<path d="M88 186q32 22 64 0l4 12q-36 20 -72 0z" fill="#fff"/>'}
  ${arm}${mirror(240, arm)}<path d="M58 96q10 -34 46 -44" stroke="url(#rim)" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#soft2)"/>`;
}

/** 260 x 310, feet at y = 298: Uncle Badger looks after the forest. */
export function badger(blink = false): string {
  startRandom(311);
  const fur = ['#4d5460', '#c3c8cf', '#868e9a'], line = '#23262e';
  const eye = (x: number) => blink ? closed(x, 124, 9, '#f2efe8') : `<circle cx="${x}" cy="124" r="9.500" fill="#14161b"/>${shine(x, 124, 10)}`;
  const arm = '<path d="M82 200q-30 12 -34 46q2 14 15 13q12 -2 14 -15q5 -16 20 -22z" fill="url(#fur)"/><path d="M52 250v8M62 252v7" stroke="#23262e" stroke-width="2.400" stroke-linecap="round"/>';
  const foot = '<path d="M92 274q-24 6 -22 18q0 8 14 8h30q8 -1 6 -12l-4 -16z" fill="#2f333d"/>';
  const ear = '<circle cx="74" cy="70" r="17" fill="#2f333d"/><circle cx="75" cy="73" r="9" fill="#f2efe8"/>';
  return `${defs(EYE + BLUSH + RIM + radial('fur', stop(0, '#a9b0ba') + stop(0.6, '#737b87') + stop(1, '#434955')) + radial('pale', stop(0, '#ffffff') + stop(0.7, '#f0ece2') + stop(1, '#c9c3b6')) + linear('vest', stop(0, '#9cc06a') + stop(1, '#4c7336')) + linear('hat', stop(0, '#8fb35e') + stop(1, '#476b33')))}
  ${shadow(132, 296, 100, 14)}${foot}${mirror(260, foot)}<path d="${furry(130, 224, 66, 64, 42, 6)}" fill="url(#fur)"/>${hairs(130, 226, 62, 58, 180, 12, fur)}
  <path d="M74 186q56 28 112 0q18 46 6 84q-26 12 -44 8l-18 -62l-18 62q-20 4 -44 -8q-12 -38 6 -84z" fill="url(#vest)"/><path d="M84 244h24v20q-13 5 -24 0z" fill="#7da24e" stroke="#e3efc4" stroke-width="2" stroke-dasharray="4 3"/><path d="M152 214l6 11l12 2l-9 9l2 12l-11 -6l-11 6l2 -12l-9 -9l12 -2z" fill="#ffd968" stroke="#a9762a" stroke-width="2"/>
  ${arm}${mirror(260, arm)}${ear}${mirror(260, ear)}
  <path d="${furry(130, 122, 76, 62, 50, 5)}" fill="url(#pale)"/>${hairs(130, 122, 68, 54, 120, 9, ['#d6d0c2', '#ffffff'], 0.7)}
  <path d="M110 64q-34 6 -40 46q-2 32 20 46q14 -6 20 -26q10 -34 0 -66z" fill="${line}"/><path d="M150 64q34 6 40 46q2 32 -20 46q-14 -6 -20 -26q-10 -34 0 -66z" fill="${line}"/>${eye(98)}${eye(162)}
  <path d="M90 104q10 -6 18 -2M170 104q-10 -6 -18 -2" stroke="#f2efe8" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="74" cy="152" r="13" fill="url(#blush)"/><circle cx="186" cy="152" r="13" fill="url(#blush)"/>
  <path d="M115 142q15 -10 30 0q2 10 -15 18q-17 -8 -15 -18z" fill="#14161b"/><ellipse cx="124" cy="143" rx="5" ry="2.400" fill="#fff" opacity=".65"/><path d="M130 158v6M112 164q18 16 36 0" stroke="${line}" stroke-width="3.200" fill="none" stroke-linecap="round"/>
  <path d="M34 74q96 -40 192 0q-20 18 -96 14q-76 4 -96 -14z" fill="url(#hat)"/><path d="M78 66q-2 -50 52 -52q54 2 52 52q-52 12 -104 0z" fill="url(#hat)"/><path d="M78 56q52 14 104 0v12q-52 12 -104 0z" fill="#7a4a2a"/><path d="M168 54q8 -34 30 -40q2 28 -20 44z" fill="#e0633a"/>
  <path d="M84 50q4 -24 30 -30" stroke="url(#rim)" stroke-width="6" stroke-linecap="round" fill="none"/>`;
}

/** 330 x 430: Ash is a cousin of the Big Bad Wolf, with a green scarf of his own. */
export const ash = (face: WolfFace, pose: Pose = {}) => wolf(face, pose).replace('#d8674f', '#8fbf6a').replace('#8e3430', '#3d6b3a').replaceAll('#f3a07f', '#e3efc4');

/** 520 x 430: somebody is lying in Grandma's bed, and it is not Grandma. */
export function bed(): string {
  const patch = (x: number, y: number, c: string) => `<rect x="${x}" y="${y}" width="74" height="62" fill="${c}"/><path d="M${x + 5} ${y + 5}h64v52h-64z" stroke="#fff" stroke-width="2" stroke-dasharray="6 5" fill="none" opacity=".8"/>`;
  const colors = ['#e99a8a', '#f5d28a', '#a8cfa0', '#9fc3e0', '#cdb0dc'];
  let quilt = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) quilt += patch(-30 + c * 74, 246 + r * 62, colors[(c + r * 2) % 5]);
  const paw = '<path d="M96 268q-4 -34 32 -36q36 2 34 36q-4 16 -34 16q-28 0 -32 -16z" fill="#67748a"/><path d="M114 262v14M128 264v15M143 262v14" stroke="#2b3242" stroke-width="3" stroke-linecap="round"/>';
  return `<defs>${linear('wood', stop(0, '#c98f5c') + stop(1, '#7d4c26'))}<clipPath id="quilt"><path d="M34 262Q140 222 260 236Q380 222 486 262V392H34z"/></clipPath><clipPath id="above"><rect width="520" height="276"/></clipPath></defs><g transform="translate(0 32)">
  <path d="M30 392V110Q40 40 260 34Q480 40 490 110V392h-26V300H56v92z" fill="url(#wood)"/><path d="M62 116q20 -46 198 -50q178 4 198 50v150H62z" fill="#e3b27c"/><path d="M120 76v180M200 68v190M320 68v190M400 76v180" stroke="#a5673a" stroke-width="3" opacity=".6"/>
  <path d="M104 206q-10 -76 40 -80q116 -14 232 0q50 4 40 80q-10 44 -156 44q-146 0 -156 -44z" fill="#fffdf6" stroke="#dcd3c2" stroke-width="3"/>
  <g clip-path="url(#above)"><g transform="translate(95 -6)">${ash('sly')}</g></g>
  <g transform="translate(0 -30)"><path d="M166 104Q180 22 262 24Q346 26 362 112Q262 74 166 104z" fill="#f4bccb"/><path d="M262 24q70 -20 116 26q16 24 8 52q-20 -34 -60 -42z" fill="#e79fb4"/><circle cx="386" cy="108" r="14" fill="#fff"/><path d="M160 108q100 -38 206 6l-3 17q-100 -40 -200 -6z" fill="#fff" stroke="#e3c6c0" stroke-width="2"/></g>
  <path d="M176 88q-44 -44 -46 -92q52 8 84 54z" fill="url(#fur)"/><path d="M178 70q-28 -28 -32 -56q34 12 52 40z" fill="#c69a98"/><path d="M344 88q44 -44 46 -92q-52 8 -84 54z" fill="url(#dark)"/><path d="M342 70q28 -28 32 -56q-34 12 -52 40z" fill="#a27a7d"/>
  <g fill="#eef6ff" fill-opacity=".18" stroke="#a9762a" stroke-width="4" transform="translate(0 -30)"><circle cx="217" cy="171" r="25"/><circle cx="303" cy="171" r="25"/><path d="M242 168q18 -12 36 0" fill="none"/></g>
  <g clip-path="url(#quilt)">${quilt}</g><path d="M34 262Q140 222 260 236Q380 222 486 262v20Q380 242 260 256Q140 242 34 282z" fill="#fffdf6"/><g transform="translate(-10 0)">${paw}</g>${mirror(530, paw)}<path d="M22 392v-90h22v90zM476 392v-90h22v90z" fill="url(#wood)"/></g>`;
}
