/** Makes the questions of Number Island. Pure: chance comes in as `rnd`, so every question can be tested. */
import { t } from '../core/i18n';
import { HARD, type HardTier } from './hard';
import { isLastOfIsland, islandOf, LEVELS_PER_ISLAND } from './story';

/** 0: 3 to 4 years. 1: 5 to 6. 2: 7 to 8. */
export type Grade = 0 | 1 | 2;
/** How hard a question is: up to 2 as for that age, then hard.ts. */
export type Tier = Grade | HardTier;
export type Rnd = () => number;
export const SHAPES = ['circle', 'triangle', 'square', 'rect', 'star', 'heart', 'pentagon', 'hexagon'] as const;
export type Shape = (typeof SHAPES)[number];
export const COLORS = ['red', 'yellow', 'blue', 'green'] as const;
export type Color = (typeof COLORS)[number];
/** `size` is a share of the full size, `turn` is in degrees, `clock` in minutes, `drawing` a place in DRAWINGS. `fan`: a triangle cut into that many pieces from its tip, with so many level lines; `tri`: a large triangle with that many small ones on each side; `board`: squares, `ends` with Millet and the shell. */
export type Pic = { size?: number; turn?: number } & ({ art: string; dark?: boolean } | { shape: Shape; color: Color } | { text: string } | { clock: number } | { drawing: number } | { fan: number; rows: number } | { tri: number } | { board: [width: number, height: number]; rocks?: number[]; ends?: boolean });
/** The last `gone` pictures are leaving. `hat`: more are hidden under a hat. */
export interface Group { pics: Pic[]; gone?: number; hat?: boolean }

/** `why`: how to get to the answer, shown together with it. */
interface Base { kind: Kind; ask: string; help: string; why?: string }
export interface Choose extends Base {
  type: 'pick';
  /** Groups of pictures with signs such as + between them. */
  scene: (Group | string)[];
  /** An equation under the scene. */
  line?: string;
  /** Shown after the first mistake, when `scene` is empty. */
  reveal?: (Group | string)[];
  /** Seesaws: the heavier one first. `flip`: it sits on the right. */
  seesaws?: { heavy: Pic; light: Pic; flip: boolean }[];
  clues?: string[];
  /** The options stand next to each other in one line. */
  queue?: boolean;
  options: Pic[][];
  answer: number;
}
/** Type the answer on a number pad, so it cannot be guessed. */
export interface Enter extends Base { type: 'enter'; scene: (Group | string)[]; line?: string; clues?: string[]; answer: number }
/** Put things into the basket until there are `want`; `have` are in it already. */
export interface Give extends Base { type: 'give'; thing: Pic; pool: number; have: number; want: number }
/** Tap `pics` in the order given by `order`. */
export interface Order extends Base { type: 'order'; pics: Pic[]; order: number[]; clues?: string[] }
/** Tap every one in `right`. */
export interface Find extends Base { type: 'find'; pics: Pic[]; right: number[] }
export interface Balance extends Base { type: 'balance'; target: number; cards: number[] }
/** Squares are numbered row by row. `plan`: all steps are chosen first, then walked. */
export interface Walk extends Base { type: 'walk'; width: number; height: number; from: number; to: number; rocks: number[]; plan: boolean }
/** Every row and column has each picture once; with `boxes`, every box of that width and height too. */
export type Boxes = [width: number, height: number] | null;
export interface Sudoku extends Base { type: 'sudoku'; n: number; boxes: Boxes; grid: (number | null)[]; solution: number[]; pics: Pic[] }
export type Question = Choose | Enter | Give | Order | Find | Balance | Walk | Sudoku;

export const KINDS = ['count', 'give', 'compare', 'order', 'find', 'shadow', 'drawing', 'pattern', 'add', 'hidden', 'takeaway', 'balance', 'size', 'position', 'weigh', 'walk', 'odd', 'sudoku', 'clues', 'clock'] as const;
export type Kind = (typeof KINDS)[number];
/** Four kinds for every island; its fifth level mixes them. */
export const kindsOf = (level: number): Kind[] => {
  const first = islandOf(level) * (LEVELS_PER_ISLAND - 1);
  const four = KINDS.slice(first, first + LEVELS_PER_ISLAND - 1);
  return isLastOfIsland(level) ? four : [four[level % LEVELS_PER_ISLAND]];
};
/** Every level climbs from what a child of that age can do to what hardly anybody can. One row per age. */
const CLIMB: readonly (readonly Tier[])[] = [[0, 1, 2, 4, 5], [1, 2, 3, 4, 5], [2, 3, 4, 5, 5]];
const CLIMB_IN_MIX: readonly (readonly Tier[])[] = [[0, 1, 2, 3, 4, 5], [1, 1, 2, 3, 4, 5], [2, 2, 3, 4, 5, 5]];
export const tiersOf = (level: number, grade: Grade) => (isLastOfIsland(level) ? CLIMB_IN_MIX : CLIMB)[grade];
/** So many at the end of a level are a challenge: mistakes cost no star. */
export const CHALLENGES = 3;

const kindNames = (): Record<Kind, string> => ({
  count: t('数一数', 'Count'), give: t('装篮子', 'Fill the basket'), compare: t('比多少', 'More or fewer'), order: t('排排队', 'Numbers in a row'),
  find: t('找图形', 'Find the shapes'), shadow: t('影子是谁', 'Whose shadow?'), drawing: t('图形画', 'Shape pictures'), pattern: t('找规律', 'What comes next?'),
  add: t('合起来', 'Put together'), hidden: t('帽子下面', 'Under the hat'), takeaway: t('走掉几个', 'Take away'), balance: t('摆天平', 'Balance the scale'),
  size: t('比高矮', 'Short to tall'), position: t('第几个', 'Who is where?'), weigh: t('谁更重', 'Who is heavier?'), walk: t('走一走', 'Find the way'),
  odd: t('找不同类', 'Odd one out'), sudoku: t('图画数独', 'Picture sudoku'), clues: t('小侦探', 'Little detective'), clock: t('看时钟', 'Read the clock'),
});
export const levelName = (level: number) => (isLastOfIsland(level) ? t('光珠挑战', 'Pearl challenge') : kindNames()[kindsOf(level)[0]]);

// ---------- Helpers ----------

export const int = (r: Rnd, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
export const one = <T>(r: Rnd, all: readonly T[]): T => all[int(r, 0, all.length - 1)];
export function shuffle<T>(r: Rnd, all: readonly T[]): T[] {
  const out = [...all];
  for (let i = out.length - 1; i > 0; i--) { const j = int(r, 0, i); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
export const some = <T>(r: Rnd, all: readonly T[], n: number) => shuffle(r, all).slice(0, n);
export const times = <T>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i));
export const num = (n: number): Pic => ({ text: String(n) });

/** Numbers close to the answer, from small to large. */
function numbers(r: Rnd, answer: number, lo: number, hi: number, n: number) {
  const near = times(hi - lo + 1, (i) => lo + i).filter((x) => x !== answer).sort((a, b) => Math.abs(a - answer) - Math.abs(b - answer));
  const all = [answer, ...some(r, near.slice(0, n + 1), n - 1)].sort((a, b) => a - b);
  return { options: all.map((x) => [num(x)]), answer: all.indexOf(answer) };
}
/** The right option hidden among the others. */
function among(r: Rnd, right: Pic[], wrong: Pic[][]) {
  const options = shuffle(r, [right, ...wrong]);
  return { options, answer: options.indexOf(right) };
}

/** With the measure word in Chinese and in the plural in English. */
export const things = () => [
  { art: 'shell', name: t('个贝壳', 'shells') }, { art: 'star-candy', name: t('颗星星糖', 'star candies') }, { art: 'apple', name: t('个苹果', 'apples') }, { art: 'mushroom', name: t('个蘑菇', 'mushrooms') },
  { art: 'duckling', name: t('只小鸭子', 'ducklings') }, { art: 'butterfly', name: t('只蝴蝶', 'butterflies') }, { art: 'carrot', name: t('根胡萝卜', 'carrots') }, { art: 'candy', name: t('颗糖果', 'candies') },
];
const movers = () => [
  { art: 'duckling', name: t('只小鸭子', 'ducklings'), leave: t('游走了', 'swim away'), leaves: t('游走了', 'swims away') }, { art: 'butterfly', name: t('只蝴蝶', 'butterflies'), leave: t('飞走了', 'fly away'), leaves: t('飞走了', 'flies away') },
  { art: 'frog', name: t('只青蛙', 'frogs'), leave: t('跳走了', 'hop away'), leaves: t('跳走了', 'hops away') }, { art: 'bird', name: t('只小鸟', 'birds'), leave: t('飞走了', 'fly away'), leaves: t('飞走了', 'flies away') },
];
export const animals = () => [
  { art: 'duck', name: t('鸭子', 'the duck') }, { art: 'frog', name: t('青蛙', 'the frog') }, { art: 'hedgehog', name: t('刺猬', 'the hedgehog') }, { art: 'butterfly', name: t('蝴蝶', 'the butterfly') },
  { art: 'crab', name: t('螃蟹', 'the crab') }, { art: 'snail', name: t('蜗牛', 'the snail') }, { art: 'owl', name: t('猫头鹰', 'the owl') }, { art: 'bird', name: t('小鸟', 'the bird') },
];
const shapeNames = (): Record<Shape, string> => ({
  circle: t('圆形', 'circle'), triangle: t('三角形', 'triangle'), square: t('正方形', 'square'), rect: t('长方形', 'rectangle'), star: t('星形', 'star'), heart: t('爱心', 'heart'), pentagon: t('五边形', 'pentagon'), hexagon: t('六边形', 'hexagon'),
});
const colorNames = (): Record<Color, string> => ({ red: t('红色', 'red'), yellow: t('黄色', 'yellow'), blue: t('蓝色', 'blue'), green: t('绿色', 'green') });
export const SIDES: Partial<Record<Shape, number>> = { triangle: 3, square: 4, rect: 4, pentagon: 5, hexagon: 6 };

/** Said aloud for a picture that is a button. */
export function describe(p: Pic): string {
  if ('text' in p) return p.text;
  if ('shape' in p) return t(`${colorNames()[p.color]}${shapeNames()[p.shape]}`, `${colorNames()[p.color]} ${shapeNames()[p.shape]}`);
  if ('art' in p) return [...animals(), ...things()].find((a) => a.art === p.art)?.name ?? '';
  return '';
}

// ---------- One island after another ----------

const MOST = [5, 10, 20] as const;
type Makers = { [K in Kind]: (r: Rnd, g: Grade) => Question };

const plenty = () => t('一个一个数，数过的都有号码啦！', 'Count one by one. Now they all have a number!');

const beach: Makes<'count' | 'give' | 'compare' | 'order'> = {
  count(r, g) {
    const most = [5, 10, 15][g];
    const n = int(r, g === 0 ? 1 : g === 1 ? 4 : 8, most), thing = one(r, things());
    return { type: 'pick', kind: 'count', ask: t(`一共有几${thing.name}？`, `How many ${thing.name} are there?`), help: plenty(), scene: [{ pics: times(n, () => ({ art: thing.art })) }], ...numbers(r, n, 1, most + 2, g === 2 ? 4 : 3) };
  },
  give(r, g) {
    const thing = one(r, things()), want = int(r, g === 0 ? 2 : g === 1 ? 4 : 8, [5, 10, 15][g]);
    const have = g === 2 ? int(r, 3, want - 2) : 0;
    return {
      type: 'give', kind: 'give', thing: { art: thing.art }, have, want, pool: want - have + int(r, 2, 3),
      ask: have ? t(`篮子里已经有一些了，再放几个，一共要 ${want} ${thing.name}`, `Some are in the basket already. Add more until there are ${want} ${thing.name}`) : t(`请放 ${want} ${thing.name}到篮子里`, `Put ${want} ${thing.name} into the basket`),
      help: t('数一数篮子里有多少。点一下可以拿出来。', 'Count what is in the basket. Tap one to take it out.'),
    };
  },
  compare(r, g) {
    const thing = one(r, things()), row = (n: number): Pic[] => times(n, () => ({ art: thing.art }));
    if (g === 2) {
      const few = int(r, 2, 5), more = few + int(r, 1, 5);
      return { type: 'pick', kind: 'compare', ask: t(`上面比下面多几${thing.name}？`, `How many more ${thing.name} are in the top row?`), help: t('把上下一个对一个，看上面多出来几个。', 'Match them one to one. How many are left over on top?'), scene: [{ pics: row(more) }, { pics: row(few) }], ...numbers(r, more - few, 1, 7, 4) };
    }
    const most = r() < 0.5;
    const a = int(r, 1, g === 0 ? 3 : 7), b = a + int(r, g === 0 ? 2 : 1, g === 0 ? 2 : 3);
    const [right, wrong] = most ? [b, a] : [a, b];
    return { type: 'pick', kind: 'compare', ask: most ? t(`哪个盘子里的更多？`, `Which plate has more ${thing.name}?`) : t(`哪个盘子里的更少？`, `Which plate has fewer ${thing.name}?`), help: plenty(), scene: [], ...among(r, row(right), [row(wrong)]) };
  },
  order(r, g) {
    const n = [int(r, 3, 5), 5, 6][g], from = int(r, 1, 6 - Math.min(n, 5)), down = g > 0 && r() < 0.5;
    const pool = g === 0 ? times(n, (i) => from + i) : some(r, times([0, 10, 50][g], (i) => i + 1), n);
    const sorted = [...pool].sort((a, b) => (down ? b - a : a - b)), shown = shuffle(r, pool);
    return {
      type: 'order', kind: 'order', pics: shown.map(num), order: sorted.map((x) => shown.indexOf(x)),
      ask: down ? t('从大到小，点一点数字', 'Tap the numbers from the biggest to the smallest') : t('从小到大，点一点数字', 'Tap the numbers from the smallest to the biggest'),
      help: down ? t('剩下的数里，哪个最大？', 'Which one is the biggest of those left?') : t('剩下的数里，哪个最小？', 'Which one is the smallest of those left?'),
    };
  },
};

/** Pictures made of shapes: shape, middle x and y, width, height, color, turn; in a box of 200 x 160. */
type Part = [Shape, number, number, number, number, Color, number?];
export const DRAWINGS: { parts: Part[]; count: Shape[] }[] = [
  // A house with two trees.
  { count: ['triangle', 'circle'], parts: [['square', 100, 108, 76, 76, 'yellow'], ['triangle', 100, 47, 100, 50, 'red'], ['circle', 100, 98, 30, 30, 'blue'], ['triangle', 32, 88, 44, 70, 'green'], ['triangle', 168, 88, 44, 70, 'green'], ['circle', 26, 24, 32, 32, 'yellow']] },
  // A train.
  { count: ['circle', 'square'], parts: [['square', 46, 82, 60, 60, 'red'], ['square', 112, 88, 48, 48, 'blue'], ['square', 166, 88, 48, 48, 'green'], ['circle', 32, 124, 26, 26, 'yellow'], ['circle', 60, 124, 26, 26, 'yellow'], ['circle', 112, 126, 24, 24, 'yellow'], ['circle', 166, 126, 24, 24, 'yellow'], ['circle', 30, 38, 20, 20, 'blue']] },
  // Two fish.
  { count: ['triangle', 'circle'], parts: [['triangle', 36, 60, 44, 40, 'yellow', 90], ['circle', 84, 60, 70, 70, 'red'], ['circle', 98, 50, 14, 14, 'blue'], ['triangle', 116, 118, 34, 30, 'red', 90], ['circle', 150, 118, 50, 50, 'green'], ['circle', 160, 110, 12, 12, 'blue'], ['circle', 160, 40, 16, 16, 'blue'], ['circle', 180, 22, 12, 12, 'blue']] },
  // A rocket.
  { count: ['triangle', 'circle', 'star'], parts: [['triangle', 62, 118, 36, 44, 'yellow'], ['triangle', 138, 118, 36, 44, 'yellow'], ['rect', 100, 88, 52, 92, 'blue'], ['triangle', 100, 24, 52, 40, 'red'], ['circle', 100, 66, 26, 26, 'yellow'], ['circle', 100, 100, 26, 26, 'yellow'], ['star', 28, 36, 32, 32, 'yellow'], ['star', 170, 30, 26, 26, 'yellow'], ['star', 176, 78, 20, 20, 'yellow']] },
  // A cat.
  { count: ['triangle', 'circle'], parts: [['triangle', 62, 34, 44, 46, 'red', -12], ['triangle', 138, 34, 44, 46, 'red', 12], ['circle', 100, 88, 116, 116, 'yellow'], ['circle', 76, 76, 20, 20, 'blue'], ['circle', 124, 76, 20, 20, 'blue'], ['triangle', 100, 102, 20, 16, 'red', 180]] },
];

const SHADOWS = ['duck', 'butterfly', 'carrot', 'mushroom', 'boot', 'pumpkin', 'crab', 'snail', 'owl', 'house-straw', 'bird'];
/** Units that repeat, by age. */
const REPEATS = [['AB', 'AAB', 'ABB'], ['ABC', 'AABB', 'ABAC', 'AAB'], []];

const forest: Makes<'find' | 'shadow' | 'drawing' | 'pattern'> = {
  find(r, g) {
    const several = (n: number, make: () => { shape: Shape; color: Color }): Pic[] => times(n, () => ({ ...make(), size: 0.7 + r() * 0.3, turn: int(r, -20, 20) }));
    const n = [6, 9, 10][g], many = int(r, 2, [3, 4, 5][g]);
    const mix = (right: Pic[], wrong: Pic[]) => { const pics = shuffle(r, [...right, ...wrong]); return { pics, right: right.map((p) => pics.indexOf(p)).sort((a, b) => a - b) }; };
    if (g === 2) {
      const sides = one(r, [3, 4, 5, 6]), fits = (s: Shape) => SIDES[s] === sides;
      const ask = t(`找出所有有 ${sides} 条边的图形`, `Find all shapes with ${sides} sides`);
      return { type: 'find', kind: 'find', ask, help: t('用手指沿着边走一圈，数一数有几条边。', 'Go around the edge with your finger and count the sides.'), ...mix(several(many, () => ({ shape: one(r, SHAPES.filter(fits)), color: one(r, COLORS) })), several(n - many, () => ({ shape: one(r, SHAPES.filter((s) => SIDES[s] && !fits(s))), color: one(r, COLORS) }))) };
    }
    const shape = one(r, ['circle', 'triangle', 'square', 'rect', 'star'] as const), color = one(r, COLORS);
    // A square is a rectangle too, so they never appear in the same question.
    const others = SHAPES.slice(0, 6).filter((s) => s !== shape && !(shape === 'rect' && s === 'square') && !(shape === 'square' && s === 'rect'));
    const right = several(many, () => ({ shape, color: g ? color : one(r, COLORS) }));
    // For older children: the right shape in another color, and the right color on another shape.
    const wrong = several(n - many, () => (g && r() < 0.4 ? { shape, color: one(r, COLORS.filter((c) => c !== color)) } : { shape: one(r, others), color: one(r, COLORS) }));
    const name = shapeNames()[shape], paint = colorNames()[color];
    return { type: 'find', kind: 'find', ask: g ? t(`找出所有${paint}的${name}`, `Find every ${paint} ${name}`) : t(`找出所有的${name}`, `Find every ${name}`), help: g ? t(`颜色和形状都要对：${paint}，${name}。`, `Color and shape must both fit: ${paint}, ${name}.`) : t('慢慢看，大的小的、歪的正的都算。', 'Take your time. Big or small, straight or tilted: they all count.'), ...mix(right, wrong) };
  },
  shadow(r, g) {
    const all = some(r, SHADOWS, [3, 4, 5][g]);
    return { type: 'pick', kind: 'shadow', ask: t('这是谁的影子？', 'Whose shadow is this?'), help: t('看看影子的边：有没有尖尖的、长长的地方？', 'Look at the edge of the shadow. Is something pointed or long?'), scene: [{ pics: [{ art: all[0], dark: true, turn: g === 2 ? one(r, [90, 180, 270]) : 0 }] }], ...among(r, [{ art: all[0] }], all.slice(1).map((art) => [{ art }])) };
  },
  drawing(r, g) {
    const drawing = int(r, 0, DRAWINGS.length - 1), d = DRAWINGS[drawing], shape = one(r, d.count);
    const n = d.parts.filter((p) => p[0] === shape).length, name = shapeNames()[shape];
    return { type: 'pick', kind: 'drawing', ask: t(`这幅画里有几个${name}？`, `How many ${name}s are in this picture?`), help: t(`用手指点着数，小小的${name}也要数。`, `Point at each one while you count. Small ${name}s count too.`), scene: [{ pics: [{ drawing }] }], ...numbers(r, n, 1, 9, g ? 4 : 3) };
  },
  pattern(r, g) {
    const ask = t('接下来是什么？', 'What comes next?');
    if (g === 2) {
      const step = one(r, [2, 3, 4, 5, 10]), down = r() < 0.4, start = down ? step * 5 + int(r, 0, 9) : int(r, 1, 9);
      const row = times(5, (i) => start + (down ? -i : i) * step), next = row[4];
      const wrong = [...new Set([next + 1, next - 1, next + step, row[3], next + 2])].filter((x) => x !== next && x >= 0).slice(0, 3);
      const all = [next, ...wrong].sort((a, b) => a - b);
      return { type: 'pick', kind: 'pattern', ask, help: t('看看相邻的两个数，每次变了多少？', 'Look at two neighbours. How much does it change each time?'), scene: [{ pics: row.slice(0, 4).map(num) }, '?'], options: all.map((x) => [num(x)]), answer: all.indexOf(next) };
    }
    const unit = one(r, REPEATS[g]), shapes = some(r, ['circle', 'triangle', 'square', 'star', 'heart'] as const, 3), colors = some(r, COLORS, 3);
    const tile = (letter: string): Pic => { const i = 'ABC'.indexOf(letter); return { shape: shapes[i], color: colors[i] }; };
    const length = Math.max(5, unit.length * 2 - 1);
    const used = [...new Set([...unit, 'A', 'B', 'C'])];
    const next = unit[length % unit.length];
    return { type: 'pick', kind: 'pattern', ask, help: t('从头念一念，听听哪里在重复。', 'Say the row aloud from the start and listen for what repeats.'), scene: [{ pics: times(length, (i) => tile(unit[i % unit.length])) }, '?'], ...among(r, [tile(next)], used.filter((x) => x !== next).map((x) => [tile(x)])) };
  },
};

const pond: Makes<'add' | 'hidden' | 'takeaway' | 'balance'> = {
  add(r, g) {
    const most = MOST[g], sum = int(r, [2, 4, 9][g], most), a = int(r, 1, sum - 1), b = sum - a, thing = one(r, things());
    const groups = [{ pics: times(a, () => ({ art: thing.art })) }, '+', { pics: times(b, () => ({ art: thing.art })) }];
    return { type: 'pick', kind: 'add', ask: g === 2 ? t(`${a} 加 ${b} 等于几？`, `What is ${a} plus ${b}?`) : t(`合起来一共有几${thing.name}？`, `How many ${thing.name} are there together?`), help: g === 2 ? t('数一数图画，或者先凑成 10。', 'Count the pictures, or make a ten first.') : plenty(), scene: g === 2 ? [] : groups, reveal: g === 2 ? groups : undefined, line: g ? `${a} + ${b} = ?` : undefined, ...numbers(r, sum, 1, most + 2, g ? 4 : 3) };
  },
  hidden(r, g) {
    const all = int(r, [3, 5, 10][g], MOST[g]), seen = int(r, 1, all - 1), thing = one(r, things());
    return { type: 'pick', kind: 'hidden', ask: t(`一共有 ${all} ${thing.name}，帽子下面藏着几个？`, `There are ${all} ${thing.name} in all. How many are under the hat?`), help: t(`外面有 ${seen} 个，接着往下数，数到 ${all}。`, `You can see ${seen}. Count on from there up to ${all}.`), scene: [{ pics: times(seen, () => ({ art: thing.art })), hat: true }], line: g ? `${seen} + ? = ${all}` : undefined, ...numbers(r, all - seen, 1, MOST[g], g ? 4 : 3) };
  },
  takeaway(r, g) {
    const all = int(r, [3, 5, 10][g], MOST[g]), gone = int(r, 1, g === 0 ? all - 1 : Math.min(9, all - 1)), who = one(r, movers());
    return { type: 'pick', kind: 'takeaway', ask: t(`有 ${all} ${who.name}，${gone} 只${who.leave}，还剩几只？`, `There are ${all} ${who.name}. ${gone === 1 ? `One ${who.leaves}` : `${gone} ${who.leave}`}. How many stay?`), help: t('只数留下来的。', 'Count only those who stay.'), scene: [{ pics: times(all, () => ({ art: who.art })), gone }], line: g ? `${all} − ${gone} = ?` : undefined, ...numbers(r, all - gone, 0, MOST[g], g ? 4 : 3) };
  },
  balance(r, g) {
    const target = int(r, [3, 6, 11][g], [5, 10, 20][g]);
    const parts: number[] = [];
    if (g === 2) {
      const a = int(r, 1, 2), b = int(r, a + 1, Math.floor((target - a - 1) / 2));
      parts.push(a, b, target - a - b);
    } else { const a = int(r, 1, Math.ceil(target / 2) - 1); parts.push(a, target - a); }
    const others = some(r, times(Math.min(target - 1, 12), (i) => i + 1).filter((x) => !parts.includes(x)), [1, 2, 2][g]);
    return { type: 'balance', kind: 'balance', target, cards: shuffle(r, [...parts, ...others]), ask: t(`左边是 ${target}，右边放什么才会一样重？`, `The left side weighs ${target}. What makes the right side just as heavy?`), help: t('点一点砝码，放上去或者拿下来。', 'Tap a weight to put it on or take it off.') };
  },
};

const hill: Makes<'size' | 'position' | 'weigh' | 'walk'> = {
  size(r, g) {
    const n = [3, 4, 5][g], down = g > 0 && r() < 0.5, art = one(r, ['tree-0', 'tree-1', 'mushroom', 'carrot', 'lighthouse']);
    const step = 0.62 / (n - 1), pics: Pic[] = shuffle(r, times(n, (i) => ({ art, size: 0.38 + i * step })));
    const order = pics.map((_, i) => i).sort((a, b) => (pics[a].size! - pics[b].size!) * (down ? -1 : 1));
    return { type: 'order', kind: 'size', pics, order, ask: down ? t('从高到矮，点一点', 'Tap them from the tallest to the shortest') : t('从矮到高，点一点', 'Tap them from the shortest to the tallest'), help: down ? t('剩下的里面，哪个最高？', 'Which one is the tallest of those left?') : t('剩下的里面，哪个最矮？', 'Which one is the shortest of those left?') };
  },
  position(r, g) {
    const line = some(r, animals(), [4, 5, 6][g]), at = int(r, 0, line.length - 1), left = g === 0 || r() < 0.5;
    const options = line.map((a): Pic[] => [{ art: a.art }]), base = { type: 'pick' as const, kind: 'position' as const, scene: [], queue: true, options } satisfies Partial<Choose>;
    if (g === 2) {
      const from = int(r, 0, line.length - 1), way = from < 2 ? 1 : from > line.length - 3 ? -1 : one(r, [1, -1]), steps = int(r, 1, 2), who = line[from].name;
      return { ...base, answer: from + way * steps, ask: way > 0 ? t(`${who}的右边第 ${steps} 个是谁？`, `Who is ${steps} to the right of ${who}?`) : t(`${who}的左边第 ${steps} 个是谁？`, `Who is ${steps} to the left of ${who}?`), help: t(`先找到${who}，再往旁边数。`, `Find ${who} first, then count to the side.`) };
    }
    const nth = left ? at + 1 : line.length - at;
    return { ...base, answer: at, ask: left ? t(`从左边数，第 ${nth} 个是谁？`, `Counting from the left, who is number ${nth}?`) : t(`从右边数，第 ${nth} 个是谁？`, `Counting from the right, who is number ${nth}?`), help: left ? t('从左边第一个开始，一个一个数。', 'Start with the first one on the left and count.') : t('从右边第一个开始，一个一个数。', 'Start with the first one on the right and count.') };
  },
  weigh(r, g) {
    // From heavy to light.
    const line = some(r, animals(), [2, 3, 4][g]).map((a): Pic => ({ art: a.art }));
    const lightest = g > 0 && r() < 0.5, right = lightest ? line[line.length - 1] : line[0];
    const seesaws = shuffle(r, line.slice(1).map((light, i) => ({ heavy: line[i], light, flip: r() < 0.5 })));
    return { type: 'pick', kind: 'weigh', ask: g === 0 ? t('谁更重？', 'Who is heavier?') : lightest ? t('谁最轻？', 'Who is the lightest?') : t('谁最重？', 'Who is the heaviest?'), help: t('跷跷板上，重的那边会往下沉。', 'On a seesaw the heavier side goes down.'), scene: [], seesaws, ...among(r, [right], line.filter((x) => x !== right).map((x) => [x])) };
  },
  walk(r, g) {
    const width = [4, 4, 5][g], height = [3, 4, 5][g], size = width * height;
    for (;;) {
      const [from, to, ...rocks] = some(r, times(size, (i) => i), 2 + [2, 4, 8][g]);
      const steps = shortest({ width, height, from, to, rocks });
      if (steps === null || steps < [2, 3, 5][g] || steps > [4, 6, 9][g]) continue;
      return { type: 'walk', kind: 'walk', width, height, from, to, rocks: rocks.sort((a, b) => a - b), plan: g > 0, ask: g ? t('先排好每一步，再出发，帮米粒走到贝壳那里', 'Plan every step first, then go: bring Millet to the shell') : t('帮米粒走到贝壳那里，绕开石头', 'Bring Millet to the shell, around the stones'), help: t('石头过不去，换一条路试试。', 'Stones are in the way. Try another way around.') };
    }
  },
};

export const STEPS = { up: [0, -1], left: [-1, 0], right: [1, 0], down: [0, 1] } as const;
export type Way = keyof typeof STEPS;
type Ground = { width: number; height: number; rocks: number[] };
/** The next square, or null for a stone or the edge. */
export function step(q: Ground, at: number, way: Way): number | null {
  const x = (at % q.width) + STEPS[way][0], y = Math.floor(at / q.width) + STEPS[way][1];
  const to = y * q.width + x;
  return x < 0 || y < 0 || x >= q.width || y >= q.height || q.rocks.includes(to) ? null : to;
}
/** From where each square is reached first; squares in the order they are reached. */
function reach(q: Ground, from: number): Map<number, number> {
  const back = new Map([[from, from]]), next = [from];
  for (let at = next.shift(); at !== undefined; at = next.shift()) for (const way of Object.keys(STEPS) as Way[]) { const to = step(q, at, way); if (to !== null && !back.has(to)) { back.set(to, at); next.push(to); } }
  return back;
}
/** The squares of a shortest way, without the first; null when there is none. */
export function route(q: Ground & { from: number; to: number }): number[] | null {
  const back = reach(q, q.from), all: number[] = [];
  if (!back.has(q.to)) return null;
  for (let at = q.to; at !== q.from; at = back.get(at)!) all.unshift(at);
  return all;
}
export const shortest = (q: Ground & { from: number; to: number }): number | null => route(q)?.length ?? null;
export const farthest = (q: Ground, from: number): number => [...reach(q, from).keys()].pop()!;
/** How many ways lead from the bottom left to the top right, only right and up. */
export function routes(width: number, height: number, rocks: number[]): number {
  const ways = Array<number>(width * height).fill(0);
  for (let y = height - 1; y >= 0; y--) for (let x = 0; x < width; x++) {
    const at = y * width + x;
    if (!rocks.includes(at)) ways[at] = x === 0 && y === height - 1 ? 1 : (x ? ways[at - 1] : 0) + (y < height - 1 ? ways[at + width] : 0);
  }
  return ways[width - 1];
}

const FOODS = ['carrot', 'pumpkin', 'apple', 'blueberry', 'honey'];
const HOMES = ['house-straw', 'house-wood', 'house-brick', 'tent'];
const FLYERS = ['butterfly', 'owl', 'bird'];
const WALKERS = ['snail', 'frog', 'hedgehog', 'crab'];

/** How many ways there are to fill the grid; stops at 2. */
export function solutions(grid: (number | null)[], n: number, boxes: Boxes): number {
  // The numbers used so far in every row, column and box, as bits.
  const rows = Array<number>(n).fill(0), cols = Array<number>(n).fill(0), inBox = Array<number>(n).fill(0), all = (1 << n) - 1;
  const box = (at: number) => (boxes ? Math.floor(Math.floor(at / n) / boxes[1]) * (n / boxes[0]) + Math.floor((at % n) / boxes[0]) : 0);
  const flip = (at: number, v: number) => { const bit = 1 << v; rows[Math.floor(at / n)] ^= bit; cols[at % n] ^= bit; if (boxes) inBox[box(at)] ^= bit; };
  const open = grid.flatMap((v, at) => { if (v === null) return [at]; flip(at, v); return []; });
  const fill = (): number => {
    if (!open.length) return 1;
    // The square with the fewest choices first.
    let best = 0, free = 0, least = n + 1;
    for (let i = 0; i < open.length; i++) {
      const at = open[i], can = all & ~(rows[Math.floor(at / n)] | cols[at % n] | inBox[box(at)]);
      let many = 0;
      for (let x = can; x; x &= x - 1) many++;
      if (many < least) { least = many; best = i; free = can; }
    }
    const [at] = open.splice(best, 1);
    let found = 0;
    for (let v = 0; v < n && found < 2; v++) if (free & (1 << v)) { flip(at, v); found += fill(); flip(at, v); }
    open.splice(best, 0, at);
    return Math.min(found, 2);
  };
  return fill();
}
export function fits(grid: (number | null)[], n: number, boxes: Boxes, at: number, v: number): boolean {
  const x = at % n, y = Math.floor(at / n), part = (a: number, b: number, size: number) => Math.floor(a / size) === Math.floor(b / size);
  return grid.every((other, i) => {
    if (i === at || other !== v) return true;
    const ox = i % n, oy = Math.floor(i / n);
    return ox !== x && oy !== y && !(boxes && part(ox, x, boxes[0]) && part(oy, y, boxes[1]));
  });
}

type Card = { shape: Shape; color: Color; size: number };
interface Clue { text: string; fits: (c: Card) => boolean }
const clueShapes = ['circle', 'triangle', 'square'] as const, clueColors = ['red', 'yellow', 'blue'] as const;
const BIG = 1, SMALL = 0.55;

const tree: Makes<'odd' | 'sudoku' | 'clues' | 'clock'> = {
  odd(r, g) {
    const pack = (right: string, wrong: string[]) => among(r, [{ art: right }], wrong.map((art) => [{ art }]));
    if (g === 2) {
      const odd = r() < 0.5, row = (o: boolean) => times(20, (i) => i * 2 + (o ? 1 : 2));
      return { type: 'pick', kind: 'odd', ask: odd ? t('哪一个是单数？', 'Which one is an odd number?') : t('哪一个是双数？', 'Which one is an even number?'), help: t('双数可以两个两个分完，单数会剩下一个。', 'Even numbers can be shared out in pairs. Odd numbers leave one over.'), scene: [], ...among(r, [num(one(r, row(odd)))], some(r, row(!odd), 3).map((x) => [num(x)])) };
    }
    if (g === 1 && r() < 0.6) return { type: 'pick', kind: 'odd', ask: t('谁不会飞？', 'Who cannot fly?'), help: t('找一找谁有翅膀。', 'Look for wings.'), scene: [], ...pack(one(r, WALKERS), FLYERS) };
    const [many, few, help] = one(r, [
      [FOODS, [...WALKERS, 'duck'], t('哪些是食物？哪个是小动物？', 'Which are food? Which one is an animal?')], [[...WALKERS, 'duck'], FOODS, t('哪些是小动物？哪个是食物？', 'Which are animals? Which one is food?')],
      [HOMES, FOODS, t('哪些可以住进去？哪个是食物？', 'Which can you live in? Which one is food?')], [FOODS, HOMES, t('哪些是食物？哪个可以住进去？', 'Which are food? Which one can you live in?')],
    ] as const);
    return { type: 'pick', kind: 'odd', ask: t('哪一个和别的不是一类？', 'Which one does not belong with the others?'), help, scene: [], ...pack(one(r, few), some(r, many, 3)) };
  },
  sudoku(r, g) {
    const n = g === 0 ? 3 : 4, boxes: Boxes = g > 0 ? [2, 2] : null;
    const names = some(r, times(n, (i) => i), n);
    const base = n === 3 ? [0, 1, 2, 1, 2, 0, 2, 0, 1] : [0, 1, 2, 3, 2, 3, 0, 1, 1, 0, 3, 2, 3, 2, 1, 0];
    // Swapping two rows of one box keeps every rule.
    const swap = r() < 0.5, solution = base.map((_, i) => { const y = Math.floor(i / n), row = swap && y < 2 ? 1 - y : y; return names[base[row * n + (i % n)]]; });
    const grid: (number | null)[] = [...solution], blanks = [3, 5, 8][g];
    let empty = 0;
    for (const at of shuffle(r, solution.map((_, i) => i))) {
      if (empty === blanks) break;
      const kept = grid[at];
      grid[at] = null;
      if (solutions(grid, n, boxes) === 1) empty++; else grid[at] = kept;
    }
    return { type: 'sudoku', kind: 'sudoku', n, boxes, grid, solution, pics: some(r, ['shell', 'apple', 'star-candy', 'mushroom', 'carrot'], n).map((art) => ({ art })), ask: boxes ? t('每一行、每一列、每个粗框里，图画都不能重复', 'No picture twice in a row, a column or a thick box') : t('每一行、每一列，图画都不能重复', 'No picture twice in a row or a column'), help: t('看看这一行和这一列，已经有谁了？', 'Look along the row and the column. Who is there already?') };
  },
  clues(r, g) {
    const all: Card[] = clueShapes.flatMap((shape) => clueColors.flatMap((color) => [BIG, SMALL].map((size) => ({ shape, color, size }))));
    for (;;) {
      const cards = some(r, all, [4, 6, 8][g]), right = cards[0], pool: Clue[] = [];
      const s = shapeNames(), c = colorNames();
      pool.push({ text: t(`它是${s[right.shape]}`, `It is a ${s[right.shape]}`), fits: (x) => x.shape === right.shape }, { text: t(`它是${c[right.color]}的`, `It is ${c[right.color]}`), fits: (x) => x.color === right.color }, { text: right.size === BIG ? t('它是大的', 'It is big') : t('它是小的', 'It is small'), fits: (x) => x.size === right.size });
      if (g) for (const v of clueShapes) if (v !== right.shape) pool.push({ text: t(`它不是${s[v]}`, `It is not a ${s[v]}`), fits: (x) => x.shape !== v });
      if (g) for (const v of clueColors) if (v !== right.color) pool.push({ text: t(`它不是${c[v]}的`, `It is not ${c[v]}`), fits: (x) => x.color !== v });
      const clues = some(r, pool, [2, 2, 3][g]);
      const left = (list: Clue[]) => cards.filter((x) => list.every((k) => k.fits(x))).length;
      // Exactly one fits, and no clue is there for nothing.
      if (left(clues) !== 1 || clues.some((k) => left(clues.filter((x) => x !== k)) === 1)) continue;
      return { type: 'pick', kind: 'clues', ask: t('我说的是哪一个？', 'Which one do I mean?'), help: t('一条一条想，不对的先不看。', 'Take one clue after another and leave out what does not fit.'), clues: clues.map((k) => k.text), scene: [], ...among(r, [right], cards.slice(1).map((x) => [x])) };
    }
  },
  clock(r, g) {
    const parts = [[0], [0, 30], [0, 15, 30, 45]][g];
    const at = (h: number, m: number) => h * 60 + m;
    const time = at(int(r, 1, 12), one(r, parts));
    const all = times(12, (i) => i + 1).flatMap((h) => parts.map((m) => at(h, m)));
    // The hands mixed up, and close times, are the usual mistakes.
    const near = all.filter((x) => x !== time).sort((a, b) => Math.abs(a - time) - Math.abs(b - time));
    const wrong = some(r, near.slice(0, 6), g ? 3 : 2);
    return { type: 'pick', kind: 'clock', ask: t('现在几点了？', 'What time is it?'), help: g ? t('短针指小时，长针指分钟。长针在 6 就是半点。', 'The short hand shows the hour, the long one the minutes. At 6 it is half past.') : t('短针指着几，就是几点。', 'The short hand points at the hour.'), scene: [{ pics: [{ clock: time }] }], ...among(r, [{ text: timeName(time, g) }], wrong.map((x) => [{ text: timeName(x, g) }])) };
  },
};

export function timeName(minutes: number, g: Grade): string {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  if (g === 2) return `${h}:${String(m).padStart(2, '0')}`;
  return m ? t(`${h} 点半`, `half past ${h}`) : t(`${h} 点`, `${h} o’clock`);
}

type Makes<K extends Kind> = Record<K, (r: Rnd, g: Grade) => Question>;
const MAKERS: Makers = { ...beach, ...forest, ...pond, ...hill, ...tree };

export const makeQuestion = (kind: Kind, tier: Tier, rnd: Rnd): Question => (tier < 3 ? MAKERS[kind](rnd, tier as Grade) : HARD[kind](rnd, tier as HardTier));

/** All questions of one level, from easy to very hard; never the same one twice in a row, and hardly ever twice at all. */
export function makeLevel(level: number, grade: Grade, rnd: Rnd): Question[] {
  const kinds = kindsOf(level), tiers = tiersOf(level, grade);
  const plan = kinds.length === 1 ? Array<Kind>(tiers.length).fill(kinds[0]) : [...shuffle(rnd, kinds), ...some(rnd, kinds, tiers.length - kinds.length)];
  const seen = new Set<string>();
  return plan.map((kind, i) => {
    let q = makeQuestion(kind, tiers[i], rnd);
    for (let n = 0; n < 30 && seen.has(q.ask + key(q)); n++) q = makeQuestion(kind, tiers[i], rnd);
    seen.add(q.ask + key(q));
    return q;
  });
}
/** Two questions with the same key feel the same to a child. */
const key = (q: Question) => (q.type === 'pick' ? JSON.stringify([q.scene, q.line, q.clues, [...q.options].map((o) => JSON.stringify(o)).sort()]) : q.type === 'order' ? JSON.stringify(q.order.map((i) => q.pics[i])) : JSON.stringify(q));
