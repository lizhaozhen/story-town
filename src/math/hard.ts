/** The hard half of every kind of question: tier 3 is hard at school, 4 is for math contests, 5 makes grown-ups think. Every question has an answer and says how to get there (`why`). */
import { t } from '../core/i18n';
import { animals, int, num, one, routes, shortest, shuffle, solutions, some, things, times, timeName, farthest, type Choose, type Enter, type Find, type Kind, type Order, type Pic, type Question, type Rnd, type Sudoku } from './questions';

export type HardTier = 3 | 4 | 5;
type Extra = Partial<Pick<Enter, 'scene' | 'line' | 'clues'>>;
const enter = (kind: Kind, ask: string, help: string, why: string, answer: number, extra: Extra = {}): Enter => ({ type: 'enter', kind, ask, help, why, answer, scene: [], ...extra });
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (...all: number[]) => all.reduce((a, b) => (a * b) / gcd(a, b));
const isPrime = (n: number) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const range = (lo: number, hi: number) => times(hi - lo + 1, (i) => lo + i);
/** Try again until it fits. */
function until<T>(make: () => T | null): T { for (;;) { const x = make(); if (x !== null) return x; } }
function permutations<T>(all: T[]): T[][] { return all.length < 2 ? [all] : all.flatMap((x, i) => permutations([...all.slice(0, i), ...all.slice(i + 1)]).map((rest) => [x, ...rest])); }

/** Clues about a line from tall to short; `line` holds the numbers of the animals. */
interface LineClue { text: string; fits: (line: number[]) => boolean }
function lineClues(r: Rnd, names: string[], right: number[], tier: HardTier): string[] {
  const n = right.length, pool: LineClue[] = [], lines = permutations(range(0, n - 1));
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const a = right[i], b = right[j];
    if (i < j && (tier === 3 ? j === i + 1 : tier === 4 || j > i + 1)) pool.push({ text: r() < 0.5 ? t(`${names[a]}比${names[b]}高`, `${cap(names[a])} is taller than ${names[b]}`) : t(`${names[b]}比${names[a]}矮`, `${cap(names[b])} is shorter than ${names[a]}`), fits: (x) => x.indexOf(a) < x.indexOf(b) });
    if (tier > 3 && i !== j && a < b) { const d = Math.abs(i - j); pool.push({ text: d === 1 ? t(`按高矮排队，${names[a]}和${names[b]}挨在一起`, `In order of height, ${names[a]} and ${names[b]} are next to each other`) : t(`按高矮排队，${names[a]}和${names[b]}中间隔着 ${d - 1} 个`, `In order of height, there ${d === 2 ? 'is 1 animal' : `are ${d - 1} animals`} between ${names[a]} and ${names[b]}`), fits: (x) => Math.abs(x.indexOf(a) - x.indexOf(b)) === d }); }
  }
  if (tier > 3) for (const a of right.slice(1, -1)) pool.push({ text: t(`${names[a]}不是最高的，也不是最矮的`, `${cap(names[a])} is neither the tallest nor the shortest`), fits: (x) => x.indexOf(a) > 0 && x.indexOf(a) < n - 1 });
  const left = (list: LineClue[]) => lines.filter((x) => list.every((c) => c.fits(x))).length;
  let used: LineClue[] = [];
  for (const c of shuffle(r, pool)) { used.push(c); if (left(used) === 1) break; }
  for (const c of [...used]) { const less = used.filter((x) => x !== c); if (left(less) === 1) used = less; }
  return shuffle(r, used).map((c) => c.text);
}

/** Who did it? Each says one thing, and only `truths` of them are right. `of`: an animal, or for `lies` one who spoke before. */
export interface Saying { what: 'is' | 'not' | 'lies'; of: number }
export function honest(all: Saying[], culprit: number): boolean[] {
  const out: boolean[] = [];
  for (const s of all) out.push(s.what === 'is' ? culprit === s.of : s.what === 'not' ? culprit !== s.of : !out[s.of]);
  return out;
}

const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 35, 37], [9, 40, 41], [28, 45, 53], [11, 60, 61], [33, 56, 65], [16, 63, 65], [48, 55, 73], [36, 77, 85], [13, 84, 85], [39, 80, 89], [65, 72, 97], [20, 99, 101], [60, 91, 109]];
const isRight = ([a, b, c]: number[]) => a * a + b * b === c * c;
/** From the logarithm to base 10: ` ≈ 1.85×10¹⁵`. */
const roughly = (log: number) => ` ≈ ${(10 ** (log % 1)).toFixed(2)}×10${sup(Math.floor(log))}`;
const sup = (n: number) => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);

/** A full grid with its rows, columns and numbers mixed up, then as many numbers taken out as still leave one solution. */
function hardSudoku(r: Rnd, n: number, boxes: [number, number], blanks: number): { grid: (number | null)[]; solution: number[] } {
  const [w, h] = boxes;
  const mixed = (size: number) => shuffle(r, range(0, n / size - 1)).flatMap((b) => shuffle(r, range(0, size - 1)).map((i) => b * size + i));
  return until(() => {
    const rows = mixed(h), cols = mixed(w), names = shuffle(r, range(0, n - 1));
    const solution = rows.flatMap((y) => cols.map((x) => names[((y % h) * w + Math.floor(y / h) + x) % n]));
    const grid: (number | null)[] = [...solution];
    let empty = 0;
    for (const at of shuffle(r, range(0, n * n - 1))) {
      if (empty === blanks) break;
      const kept = grid[at];
      grid[at] = null;
      if (solutions(grid, n, boxes) === 1) empty++; else grid[at] = kept;
    }
    return empty === blanks ? { grid, solution } : null;
  });
}

export const HARD: Record<Kind, (r: Rnd, tier: HardTier) => Question> = {
  // ---------- Shell Beach ----------
  count(r, g) {
    if (g === 3) {
      const a = int(r, 6, 9), b = int(r, 4, 9), c = int(r, 2, 5);
      return enter('count', t(`贝壳排得整整齐齐：每排 ${a} 个，有 ${b} 排。海浪卷走了 ${c} 个，还有几个？`, `Shells lie in ${b} rows of ${a}. A wave takes ${c} away. How many are left?`), t('先算一共有几个，再减去卷走的。', 'First find out how many there were, then take away.'), `${b} × ${a} − ${c} = ${b * a - c}`, a * b - c);
    }
    if (g === 4) {
      const [a, b] = one(r, [[2, 3], [3, 4], [3, 5], [4, 6], [4, 5], [6, 9], [5, 7]]), n = int(r, 50, 150), both = lcm(a, b), f = (d: number) => Math.floor(n / d), answer = f(a) + f(b) - f(both);
      return enter('count', t(`从 1 数到 ${n}，有几个数是 ${a} 的倍数，或者是 ${b} 的倍数？`, `From 1 to ${n}, how many numbers are multiples of ${a} or of ${b}?`), t('两种都是的数，不能数两次。', 'Do not count those that are both twice.'), t(`${a} 的倍数 ${f(a)} 个，${b} 的倍数 ${f(b)} 个，两种都是的（${both} 的倍数）${f(both)} 个：${f(a)} + ${f(b)} − ${f(both)} = ${answer}`, `${f(a)} multiples of ${a}, ${f(b)} multiples of ${b}, and ${f(both)} that are both (multiples of ${both}): ${f(a)} + ${f(b)} − ${f(both)} = ${answer}`), answer);
    }
    const [a, b, c] = one(r, [[2, 3, 5], [2, 3, 7], [2, 5, 7], [3, 5, 7], [3, 4, 5]]), n = int(r, 200, 999), f = (...d: number[]) => Math.floor(n / lcm(...d));
    const single = f(a) + f(b) + f(c), two = f(a, b) + f(a, c) + f(b, c), three = f(a, b, c), answer = n - single + two - three;
    return enter('count', t(`从 1 数到 ${n}，有几个数既不是 ${a} 的倍数，也不是 ${b} 的倍数，也不是 ${c} 的倍数？`, `From 1 to ${n}, how many numbers are not a multiple of ${a}, nor of ${b}, nor of ${c}?`), t('先减去每一种倍数，减重复的要加回来，三种都是的再想一想。', 'Take away the multiples of each. What was taken away twice comes back. And those that are all three?'), t(`${n} − ${single}（单独的倍数）+ ${two}（两种都是）− ${three}（三种都是）= ${answer}`, `${n} − ${single} (multiples of each) + ${two} (of two) − ${three} (of all three) = ${answer}`), answer);
  },
  give(r, g) {
    const thing = one(r, things());
    if (g === 3) {
      const a = int(r, 4, 9), b = int(r, 6, 9), have = int(r, 11, a * b - 5);
      return enter('give', t(`有 ${a} 个篮子，每个都要装 ${b} ${thing.name}。现在一共只有 ${have} 个，还差几个？`, `Each of ${a} baskets needs ${b} ${thing.name}. There are only ${have} so far. How many are missing?`), t('先算一共需要几个。', 'First find out how many are needed in all.'), `${a} × ${b} − ${have} = ${a * b - have}`, a * b - have);
    }
    const sizes = one(r, g === 4 ? [[3, 5], [4, 7], [5, 7], [5, 8], [7, 9], [6, 11]] : [[3, 5, 7], [4, 5, 7], [5, 7, 9], [5, 7, 8], [7, 9, 11], [5, 8, 11]]);
    const rest = until(() => { const x = sizes.map((s) => int(r, 1, s - 1)); return new Set(x).size > 1 ? x : null; });
    const fits = (x: number, k = sizes.length) => sizes.slice(0, k).every((s, i) => x % s === rest[i]);
    const answer = range(1, lcm(...sizes)).find((x) => fits(x))!, first = range(1, answer).filter((x) => fits(x, sizes.length - 1)).slice(0, 4);
    const tries = sizes.map((s, i) => t(`每篮装 ${s} 个，多出 ${rest[i]} 个`, `in baskets of ${s}, ${rest[i]} ${rest[i] === 1 ? 'is' : 'are'} left over`)).join(t('；', '; '));
    return enter('give', t(`有一堆${thing.name.slice(1)}：${tries}。这一堆最少有几个？`, `A pile of ${thing.name}: ${tries}. What is the smallest number there can be?`), t('先写出符合前面条件的数，再一个一个试最后一个条件。', 'Write down numbers that fit the first rules, then test them with the last one.'),
      t(`符合前面条件的数有 ${first.join('、')}……一直试到 ${answer}，才符合最后一个条件。`, `The first rules are met by ${first.join(', ')} … Going on, ${answer} is the first that meets the last rule too.`), answer);
  },
  compare(r, g) {
    if (g === 3) {
      const a = int(r, 6, 20), b = int(r, 3, 12), k = int(r, 2, 4), answer = k * (a + b) - a;
      return enter('compare', t(`米粒有 ${a} 个贝壳，夹夹比米粒多 ${b} 个，刺刺的贝壳是夹夹的 ${k} 倍。刺刺比米粒多几个？`, `Millet has ${a} shells. Clip has ${b} more than Millet. Prickle has ${k} times as many as Clip. How many more than Millet does Prickle have?`), t('一个一个算：先夹夹，再刺刺。', 'One after another: first Clip, then Prickle.'), t(`夹夹 ${a + b} 个，刺刺 ${k * (a + b)} 个，${k * (a + b)} − ${a} = ${answer}`, `Clip has ${a + b}, Prickle ${k * (a + b)}, and ${k * (a + b)} − ${a} = ${answer}`), answer);
    }
    if (g === 4) {
      const half = int(r, 15, 60), d = int(r, 2, 10), x = int(r, 4, 12), sum = 2 * half + d, answer = half + d + x;
      return enter('compare', t(`米粒和夹夹一共有 ${sum} 个贝壳。米粒给了夹夹 ${x} 个以后，还比夹夹多 ${d} 个。米粒原来有几个？`, `Millet and Clip have ${sum} shells together. After giving Clip ${x}, Millet still has ${d} more than Clip. How many did Millet have at first?`), t('先算给完以后，米粒有几个。', 'First find out how many Millet has afterwards.'), t(`给完以后，米粒有 (${sum} + ${d}) ÷ 2 = ${half + d} 个；加上给出去的 ${x} 个，原来有 ${answer} 个。`, `Afterwards Millet has (${sum} + ${d}) ÷ 2 = ${half + d}. With the ${x} given away, that was ${answer}.`), answer);
    }
    const k = int(r, 1, 9), who = int(r, 0, 2), names = [t('米粒', 'Millet'), t('夹夹', 'Clip'), t('刺刺', 'Prickle')], start = [13 * k, 7 * k, 4 * k];
    return enter('compare', t(`三个朋友分贝壳。米粒先给另外两个朋友，让他们的贝壳都变成原来的 2 倍；然后夹夹也这样做；最后刺刺也这样做。现在每人正好 ${8 * k} 个。${names[who]}一开始有几个？`, `Three friends share shells. First Millet gives the other two enough to double what each of them has. Then Clip does the same, and then Prickle. Now each has exactly ${8 * k}. How many did ${names[who]} have at the start?`), t('从最后往前倒着想：翻倍以前，是一半。', 'Think backwards: before doubling, it was half.'),
      t(`按米粒、夹夹、刺刺的顺序倒着推：${8 * k}、${8 * k}、${8 * k} ← ${4 * k}、${4 * k}、${16 * k} ← ${2 * k}、${14 * k}、${8 * k} ← ${start.join('、')}。`, `Backwards, in the order Millet, Clip, Prickle: ${8 * k}, ${8 * k}, ${8 * k} ← ${4 * k}, ${4 * k}, ${16 * k} ← ${2 * k}, ${14 * k}, ${8 * k} ← ${start.join(', ')}.`), start[who]);
  },
  order(r, g) {
    // `log` is enough to compare them, also for numbers that are much too big to write down.
    const card = g === 3 ? () => { const a = int(r, 3, 12), b = int(r, 3, 12); return { text: `${a}×${b}`, log: Math.log(a * b) }; }
      : g === 4 ? () => { const b = int(r, 3, 13), a = int(r, 1, b - 1); return gcd(a, b) > 1 ? null : { text: `${a}/${b}`, log: Math.log(a / b) }; }
        : () => { const a = int(r, 2, 9), b = int(r, 10, 60); return { text: `${a}${sup(b)}`, log: b * Math.log(a) }; };
    const n = [5, 6, 6][g - 3], gap = [0.01, 0.03, 0.7][g - 3];
    const cards = until(() => { const all = times(n, () => until(card)), logs = all.map((c) => c.log).sort((a, b) => a - b); return logs.every((x, i) => !i || x - logs[i - 1] > gap) && (g < 5 || logs[n - 1] - logs[0] < 25) ? all : null; });
    const down = r() < 0.5, order = range(0, n - 1).sort((a, b) => (cards[a].log - cards[b].log) * (down ? -1 : 1));
    const tell = (i: number) => cards[i].text + (g === 3 ? ` = ${Math.round(Math.exp(cards[i].log))}` : g === 4 ? ` ≈ ${Math.exp(cards[i].log).toFixed(2)}` : roughly(cards[i].log / Math.LN10));
    return { type: 'order', kind: 'order', pics: cards.map((c) => ({ text: c.text })), order, ask: down ? t('从大到小，点一点', 'Tap them from the biggest to the smallest') : t('从小到大，点一点', 'Tap them from the smallest to the biggest'),
      help: g === 3 ? t('先把每一个算出来。', 'Work out each one first.') : g === 4 ? t('两个两个比：交叉相乘，看哪边大。', 'Compare two at a time: multiply crosswise.') : t('右上角的小数字，是说有几个这样的数连着乘。试试把它们变成一样多次。', 'The small number says how often the big one is multiplied by itself. Try to make the small numbers equal.'), why: order.map(tell).join(t('，', ', ')) } satisfies Order;
  },

  // ---------- Shape Forest ----------
  find(r, g) {
    const good = until(() => {
      const many = int(r, 2, 4), sides = (): number[] => {
        if (g === 3) { const a = int(r, 2, 12), b = int(r, a, 14); return [a, b, int(r, b, a + b - 1)]; }
        const k = g === 4 ? int(r, 1, 4) : 1;
        return one(r, g === 4 ? TRIPLES.slice(0, 4) : TRIPLES.slice(4)).map((x) => x * k);
      };
      const all = times(many, sides);
      return new Set(all.map(String)).size === many ? all : null;
    });
    const bad = until(() => {
      const all = times(8 - good.length, () => until(() => {
        if (g === 3) { const a = int(r, 2, 9), b = int(r, a, 12); return [a, b, a + b + int(r, 0, 2)]; }
        const near = one(r, g === 4 ? TRIPLES.slice(0, 4) : TRIPLES.slice(4)), k = g === 4 ? int(r, 1, 3) : 1, x = near.map((v) => v * k);
        x[int(r, 0, 2)] += one(r, [-2, -1, 1, 2]);
        x.sort((a, b) => a - b);
        return x[0] > 1 && x[0] + x[1] > x[2] && !isRight(x) ? x : null;
      }));
      return new Set(all.map(String)).size === all.length ? all : null;
    });
    const cards = shuffle(r, [...good, ...bad]), right = good.map((x) => cards.indexOf(x)).sort((a, b) => a - b);
    const list = right.map((i) => cards[i].join(', ')).join(t('；', '; '));
    return { type: 'find', kind: 'find', pics: cards.map((x) => ({ text: x.join(', ') })), right,
      ask: g === 3 ? t('每张卡是三根小棒的长度。找出所有能拼成三角形的', 'Each card shows the lengths of three sticks. Find all that can make a triangle') : t('每张卡是三角形三条边的长度。找出所有有直角的三角形', 'Each card shows the three sides of a triangle. Find all that have a right angle'),
      help: g === 3 ? t('两根短的接起来，要比最长的那根还长。', 'The two short ones together must be longer than the longest one.') : t('最长边乘自己，要等于另外两条边各乘自己再加起来。', 'The longest side times itself must equal the other two, each times itself, added up.'),
      why: g === 3 ? t(`短的两根加起来比最长的长：${list}`, `The two short ones are longer than the longest: ${list}`) : t(`两条短边的平方和等于长边的平方：${list}`, `The squares of the short sides add up to the square of the long one: ${list}`) } satisfies Find;
  },
  shadow(r, g) {
    if (g === 3) {
      const a = int(r, 2, 5), b = until(() => { const x = int(r, 2, 7); return x === a ? null : x; }), k = int(r, 3, 9);
      return enter('shadow', t(`太阳下，${a} 米高的杆子影子长 ${b} 米。大树的影子长 ${b * k} 米，大树高几米？`, `In the sun, a pole ${a} meters tall has a shadow of ${b} meters. A tree has a shadow of ${b * k} meters. How tall is the tree?`), t('大树的影子是杆子影子的几倍？', 'How many times as long is the shadow of the tree?'), t(`影子是 ${b * k} ÷ ${b} = ${k} 倍，所以高 ${a} × ${k} = ${a * k} 米。`, `The shadow is ${b * k} ÷ ${b} = ${k} times as long, so the tree is ${a} × ${k} = ${a * k} meters tall.`), a * k);
    }
    if (g === 4) {
      const a = int(r, 2, 4), b = until(() => { const x = int(r, 3, 7); return x === a ? null : x; }), k = int(r, 2, 6), wall = int(r, 2, 6), answer = a * k + wall;
      return enter('shadow', t(`太阳下，${a} 米高的杆子影子长 ${b} 米。大树的影子先在地上走了 ${b * k} 米，碰到一面墙，又在墙上往上爬了 ${wall} 米。大树高几米？`, `In the sun, a pole ${a} meters tall has a shadow of ${b} meters. The shadow of a tree runs ${b * k} meters along the ground to a wall, and then ${wall} meters up the wall. How tall is the tree?`), t('墙上的影子没有变长也没有变短，它有多高就是多高。', 'The part on the wall is neither stretched nor shrunk: it is as high as it looks.'), t(`地上的部分：${b * k} ÷ ${b} × ${a} = ${a * k} 米；加上墙上的 ${wall} 米，是 ${answer} 米。`, `The part on the ground stands for ${b * k} ÷ ${b} × ${a} = ${a * k} meters. With ${wall} on the wall that is ${answer}.`), answer);
    }
    const h = int(r, 8, 15), more = int(r, 4, 12), m = int(r, 3, 9), s = int(r, 10, 30), answer = h * (1 + m);
    return enter('shadow', t(`晚上，路灯下的米粒高 ${h} 厘米，影子长 ${s} 厘米。他背着路灯再往前走 ${more * m} 厘米，影子变成 ${s + more} 厘米。路灯高几厘米？`, `At night Millet, ${h} cm tall, stands near a street lamp, and has a shadow of ${s} cm. Going ${more * m} cm farther away from the lamp makes the shadow ${s + more} cm long. How high is the lamp?`), t('走远的距离，和影子变长的部分，比例是固定的。画一画灯、头顶和影子尖，它们在一条直线上。', 'Draw it: the lamp, the top of the head and the tip of the shadow lie on one line.'),
      t(`影子长了 ${more} 厘米，走了 ${more * m} 厘米，是 ${m} 倍。所以灯比米粒高出 ${m} 个米粒：${h} × (1 + ${m}) = ${answer} 厘米。`, `The shadow grew by ${more} cm over ${more * m} cm: ${m} times as far. So the lamp is ${m} Millets higher than Millet: ${h} × (1 + ${m}) = ${answer} cm.`), answer);
  },
  drawing(r, g) {
    if (g === 3) {
      const n = int(r, 3, 7), rows = int(r, 1, 3), single = ((n + 1) * n) / 2, answer = single * rows;
      return enter('drawing', t('这幅画里，大大小小一共有几个三角形？', 'How many triangles, small and large, are in this picture?'), t('几个小三角形拼在一起，也是三角形。', 'Small triangles next to each other make a larger one.'), t(`每条横线上：1 块宽的 ${n} 个，2 块宽的 ${n - 1} 个……最宽的 1 个，加起来 ${single} 个。横线有 ${rows} 条：${single} × ${rows} = ${answer}`, `On each level line: ${n} one piece wide, ${n - 1} two pieces wide, and so on down to the widest: ${single}. There are ${rows} such lines: ${single} × ${rows} = ${answer}`), answer, { scene: [{ pics: [{ fan: n, rows }] }] });
    }
    if (g === 4) {
      const w = int(r, 3, 6), h = int(r, 2, 5), a = (w * (w + 1)) / 2, b = (h * (h + 1)) / 2;
      return enter('drawing', t('这幅画里，大大小小一共有几个长方形？正方形也算长方形。', 'How many rectangles, small and large, are in this picture? Squares count too.'), t('先只看一行：里面有几个长方形？再想有几种高度。', 'Look at one row first: how many are in it? Then think of the heights.'), t(`横着有 ${a} 种选法，竖着有 ${b} 种选法，${a} × ${b} = ${a * b}`, `${a} ways to choose from left to right, ${b} from top to bottom: ${a} × ${b} = ${a * b}`), a * b, { scene: [{ pics: [{ board: [w, h] }] }] });
    }
    const n = int(r, 4, 9), up = (n * (n + 1) * (n + 2)) / 6, all = Math.floor((n * (n + 2) * (2 * n + 1)) / 8), down = r() < 0.5, answer = down ? all - up : all;
    return enter('drawing', down ? t('这幅画里，尖朝下的三角形，大大小小一共有几个？', 'How many triangles in this picture, small and large, point down?') : t('这幅画里，大大小小一共有几个三角形？倒着的也算。', 'How many triangles, small and large, are in this picture? Upside down ones count too.'), t('按大小分开数，正着的和倒着的也分开数。', 'Count each size on its own, and those upside down on their own.'), t(`尖朝上的 ${up} 个，尖朝下的 ${all - up} 个，一共 ${all} 个。`, `${up} point up and ${all - up} point down: ${all} together.`), answer, { scene: [{ pics: [{ tri: n }] }] });
  },
  pattern(r, g) {
    const ask = t('接下来是几？', 'Which number comes next?');
    const give = (row: number[], help: string, why: string) => enter('pattern', ask, help, why, row[row.length - 1], { scene: [{ pics: row.slice(0, -1).map(num) }, '?'] });
    if (g === 3) {
      const a = int(r, 1, 9), d = int(r, 1, 5), k = int(r, 1, 4), row = [a];
      for (let i = 0; i < 5; i++) row.push(row[i] + d + i * k);
      return give(row, t('把相邻两个数的差写下来，差也有规律。', 'Write down the differences. They have a pattern too.'), t(`差是 ${range(0, 4).map((i) => d + i * k).join('、')}，每次多 ${k}，所以是 ${row[4]} + ${d + 4 * k} = ${row[5]}`, `The differences are ${range(0, 4).map((i) => d + i * k).join(', ')}: ${k} more each time. So ${row[4]} + ${d + 4 * k} = ${row[5]}`));
    }
    if (g === 4) {
      // Two rows in one: one is multiplied, the other goes up or down in steps.
      const k = int(r, 2, 3), a = int(r, 1, 5), b = int(r, 40, 70), d = int(r, 3, 9);
      const row = range(0, 8).map((i) => (i % 2 ? b - d * ((i - 1) / 2) : a * k ** (i / 2)));
      return give(row, t('隔一个看一个：这里藏着两排数。', 'Look at every other number: two rows are hidden in here.'), t(`第 1、3、5、7 个数每次乘 ${k}，所以是 ${row[6]} × ${k} = ${row[8]}`, `The 1st, 3rd, 5th and 7th number are multiplied by ${k} each time: ${row[6]} × ${k} = ${row[8]}`));
    }
    const [p, q] = one(r, [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]]), row = [int(r, 1, 4), int(r, 1, 5)];
    for (let i = 2; i < 7; i++) row.push(p * row[i - 1] + q * row[i - 2]);
    const say = (n: number, x: number) => (n === 1 ? `${x}` : `${n} × ${x}`);
    return give(row, t('每个数都由它前面的两个数算出来，可能还要先乘一乘。', 'Each number is made from the two before it, perhaps multiplied first.'), t(`规律是前一个数的 ${p} 倍，加上再前一个数的 ${q} 倍：`, `${p} times the number before, plus ${q} times the one before that: `) + `${say(p, row[5])} + ${say(q, row[4])} = ${row[6]}`);
  },

  // ---------- Plus-Minus Pond ----------
  add(r, g) {
    if (g === 3) {
      const [a, b, c] = times(3, () => int(r, 26, 98));
      return enter('add', t('一共是几？', 'How much is it together?'), t('先加两个，再加第三个。', 'Add two of them first, then the third.'), `${a} + ${b} + ${c} = ${a + b} + ${c} = ${a + b + c}`, a + b + c, { line: `${a} + ${b} + ${c} = ?` });
    }
    if (g === 4) {
      const a = int(r, 1, 9), d = int(r, 2, 7), n = int(r, 10, 40), last = a + (n - 1) * d, answer = ((a + last) * n) / 2;
      return enter('add', t('每次多一样多，一直加到最后，是几？', 'Each number is larger by the same step. What is the sum of them all?'), t('第一个和最后一个配成一对，第二个和倒数第二个配成一对……', 'Pair the first with the last, the second with the last but one, and so on.'), t(`一共 ${n} 个数，(${a} + ${last}) × ${n} ÷ 2 = ${answer}`, `There are ${n} numbers: (${a} + ${last}) × ${n} ÷ 2 = ${answer}`), answer, { line: `${a} + ${a + d} + ${a + 2 * d} + … + ${last} = ?` });
    }
    const n = int(r, 9, 30), squares = r() < 0.5, answer = squares ? (n * (n + 1) * (2 * n + 1)) / 6 : (n * (n + 1) * (n + 2)) / 3;
    return enter('add', t('按规律一直加到最后，是几？', 'Follow the pattern to the end. What is the sum?'), t('先算前 1 个、前 2 个、前 3 个加起来是几，找找规律。', 'Work out the sum of the first one, two and three parts and look for a pattern.'),
      squares ? `${n} × ${n + 1} × ${2 * n + 1} ÷ 6 = ${answer}` : `${n} × ${n + 1} × ${n + 2} ÷ 3 = ${answer}`, answer, { line: squares ? `1×1 + 2×2 + 3×3 + … + ${n}×${n} = ?` : `1×2 + 2×3 + 3×4 + … + ${n}×${n + 1} = ?` });
  },
  hidden(r, g) {
    if (g === 3) {
      const x = int(r, 4, 15), a = int(r, 3, 9), b = int(r, 5, 30), all = a * x + b;
      return enter('hidden', t(`帽子下面藏着一个数。它乘 ${a}，再加 ${b}，等于 ${all}。它是几？`, `A number hides under the hat. Times ${a}, plus ${b}, it makes ${all}. Which number is it?`), t('倒着算：先减，再除。', 'Go backwards: first subtract, then divide.'), `(${all} − ${b}) ÷ ${a} = ${x}`, x, { scene: [{ pics: [], hat: true }] });
    }
    if (g === 4) {
      const frogs = int(r, 5, 25), ducks = int(r, 5, 25), heads = frogs + ducks, legs = 4 * frogs + 2 * ducks;
      return enter('hidden', t(`帽子下面有青蛙和鸭子，一共 ${heads} 个头，${legs} 条腿。有几只青蛙？`, `Frogs and ducks sit under the hat: ${heads} heads and ${legs} legs. How many are frogs?`), t('假如全都是鸭子，会有几条腿？少了几条？', 'If all of them were ducks, how many legs would there be? How many are missing?'), t(`全是鸭子有 ${2 * heads} 条腿，少了 ${legs - 2 * heads} 条；每只青蛙多 2 条：${legs - 2 * heads} ÷ 2 = ${frogs}`, `All ducks would have ${2 * heads} legs. ${legs - 2 * heads} are missing, and a frog has 2 more: ${legs - 2 * heads} ÷ 2 = ${frogs}`), frogs, { scene: [{ pics: [], hat: true }] });
    }
    const a = int(r, 3, 12), b = int(r, 3, 12), c = int(r, 3, 12), heads = a + b + c, legs = 8 * a + 6 * (b + c), wings = 2 * b + c;
    return enter('hidden', t(`帽子下面有蜘蛛（8 条腿，没有翅膀）、蜻蜓（6 条腿，2 对翅膀）和蝉（6 条腿，1 对翅膀）。一共 ${heads} 只，${legs} 条腿，${wings} 对翅膀。有几只蜻蜓？`, `Under the hat are spiders (8 legs, no wings), dragonflies (6 legs, 2 pairs of wings) and cicadas (6 legs, 1 pair of wings): ${heads} animals, ${legs} legs and ${wings} pairs of wings. How many are dragonflies?`), t('先用腿算出有几只蜘蛛，再用翅膀分开蜻蜓和蝉。', 'Use the legs to find the spiders first, then the wings to tell the others apart.'),
      t(`蜘蛛：(${legs} − 6 × ${heads}) ÷ 2 = ${a} 只；剩下 ${b + c} 只，如果都是蝉有 ${b + c} 对翅膀，多出 ${wings} − ${b + c} = ${b} 对，就是 ${b} 只蜻蜓。`, `Spiders: (${legs} − 6 × ${heads}) ÷ 2 = ${a}. If the other ${b + c} were all cicadas, they would have ${b + c} pairs of wings. ${wings} − ${b + c} = ${b} more, so there are ${b} dragonflies.`), b, { scene: [{ pics: [], hat: true }] });
  },
  takeaway(r, g) {
    if (g === 3) {
      const all = int(r, 120, 400), a = int(r, 25, 60), b = int(r, 15, 50), c = int(r, 10, 40), answer = all - a - b + c;
      return enter('takeaway', t(`池塘里有 ${all} 只青蛙。先跳走 ${a} 只，又跳走 ${b} 只，后来回来了 ${c} 只。现在有几只？`, `There are ${all} frogs in the pond. ${a} hop away, then ${b} more, and then ${c} come back. How many are there now?`), t('一步一步算，回来的要加上。', 'One step after another. Add those who come back.'), `${all} − ${a} − ${b} + ${c} = ${answer}`, answer);
    }
    if (g === 4) {
      const days = int(r, 3, 6), left = int(r, 1, 5), back = [left];
      for (let i = 0; i < days; i++) back.push((back[i] + 1) * 2);
      return enter('takeaway', t(`呱呱有一堆桃子，每天吃掉一半，再多吃 1 个。这样吃了 ${days} 天，还剩 ${left} 个。一开始有几个？`, `Croak has a pile of peaches, and every day eats half of them and then 1 more. After ${days} days ${left === 1 ? '1 is' : `${left} are`} left. How many were there at first?`), t('倒着想：加上 1 个，再乘 2，就是前一天的。', 'Backwards: add 1, then double it, and you have the day before.'), t(`倒着推：${back.join(' → ')}`, `Backwards: ${back.join(' → ')}`), back[days]);
    }
    const n = int(r, 3, 5), over = int(r, 1, n - 1), rest = r() < 0.5 ? 0 : over;
    const nights = (x: number) => { const all = [x]; for (let i = 0; i < n; i++) { const y = all[i]; if (y % n !== over) return null; all.push(((y - over) / n) * (n - 1)); } return all[n] > rest && all[n] % n === rest ? all : null; };
    let answer = n + over;
    while (!nights(answer)) answer++;
    const morning = rest ? t(`早上大家一起再平均分成 ${n} 份，还是多出 ${rest} 颗。`, `In the morning they make ${n} equal parts of the rest, and again ${rest} ${rest === 1 ? 'is' : 'are'} left over.`) : t(`早上剩下的正好能平均分成 ${n} 份。`, `In the morning the rest can be shared out equally among all ${n}.`);
    return enter('takeaway', t(`${n} 只青蛙有一堆莲子。夜里第 1 只醒来，平均分成 ${n} 份，多出 ${over} 颗丢进水里，藏起自己的 1 份。后来每一只都醒来，把剩下的也这样做一遍，每次都正好多出 ${over} 颗。${morning}这堆莲子最少有几颗？`, `${n} frogs have a pile of lotus seeds. At night the first wakes up, makes ${n} equal parts, throws the ${over} left over into the water and hides one part. Then each of the others wakes up and does the same with what is there, always with ${over} left over. ${morning} What is the smallest number of seeds there can have been?`), t('从早上倒着推，每一步都必须是整数。', 'Go backwards from the morning. Every step must be a whole number.'),
      t(`${answer} 颗，每次醒来以后剩下：${nights(answer)!.slice(1).join(' → ')}。更小的数，总有一步分不成。`, `${answer}. What is left after each one: ${nights(answer)!.slice(1).join(' → ')}. With any smaller number, one of the steps does not work.`), answer);
  },
  balance(r, g) {
    const [cards, parts, lo, hi, most] = ([[6, 3, 4, 25, 2], [8, 4, 12, 75, 2], [10, 5, 35, 250, 1]] as const)[g - 3];
    return until((): Question | null => {
      const all = some(r, range(lo, hi), cards), target = all.slice(0, parts).reduce((a, b) => a + b);
      let ways = 0;
      for (let m = 1; m < 2 ** cards; m++) if (all.reduce((a, c, i) => a + (m & (1 << i) ? c : 0), 0) === target) ways++;
      if (ways > most || all.includes(target)) return null;
      return { type: 'balance', kind: 'balance', target, cards: shuffle(r, all), ask: t(`左边是 ${target}，右边放什么才会一样重？`, `The left side weighs ${target}. What makes the right side just as heavy?`), help: t('先放一个大的，再看还差多少。', 'Start with a heavy one, then see how much is missing.'), why: `${all.slice(0, parts).join(' + ')} = ${target}` };
    });
  },

  // ---------- Measure Hill ----------
  size(r, g) {
    const who = some(r, animals(), g + 1), names = who.map((a) => a.name), order = shuffle(r, range(0, g));
    return { type: 'order', kind: 'size', clues: lineClues(r, names, order, g), pics: who.map((a): Pic => ({ art: a.art })), order, ask: t('按线索想一想，从最高到最矮，点一点', 'Use the clues. Tap them from the tallest to the shortest'), help: t('拿一张纸画格子，一条线索一条线索地排除。', 'Draw places on paper and rule things out, one clue after another.'), why: t(`从高到矮：${order.map((i) => names[i]).join('、')}`, `From tall to short: ${order.map((i) => names[i]).join(', ')}`) } satisfies Order;
  },
  position(r, g) {
    const [x, y] = some(r, animals(), 2).map((a) => a.name);
    if (g === 3) {
      const a = int(r, 5, 25), b = int(r, 5, 25);
      return enter('position', t(`小动物排成一排。从左边数，${x}是第 ${a} 个；从右边数，${x}是第 ${b} 个。一共有几只？`, `Animals stand in a row. ${cap(x)} is number ${a} from the left and number ${b} from the right. How many animals are there?`), t(`${x}自己被数了两次。`, `${cap(x)} was counted twice.`), `${a} + ${b} − 1 = ${a + b - 1}`, a + b - 1);
    }
    if (g === 4) {
      // They have passed each other: the two counts overlap.
      const n = int(r, 20, 60), b = int(r, 3, n - 10), a = int(r, b + 2, n - 1), fromRight = n + 1 - b, answer = a - b - 1;
      return enter('position', t(`${n} 只小动物排成一排。从左边数，${x}是第 ${a} 个；从右边数，${y}是第 ${fromRight} 个。${x}和${y}中间有几只？`, `${n} animals stand in a row. ${cap(x)} is number ${a} from the left, and ${y} is number ${fromRight} from the right. How many animals are between them?`), t(`先算${y}从左边数是第几个。`, `First find out which number ${y} is from the left.`), t(`${y}从左边数是第 ${n} + 1 − ${fromRight} = ${b} 个，中间有 ${a} − ${b} − 1 = ${answer} 只。`, `From the left, ${y} is number ${n} + 1 − ${fromRight} = ${b}. Between them: ${a} − ${b} − 1 = ${answer}.`), answer);
    }
    const n = int(r, 9, 24), k = int(r, 3, 7), circle = range(1, n), out: number[] = [];
    for (let i = 0; circle.length > 1;) { i = (i + k - 1) % circle.length; out.push(...circle.splice(i, 1)); }
    return enter('position', t(`${n} 只小动物围成一圈，编成 1 到 ${n} 号。从 1 号开始报数，报到 ${k} 的离开，下一只再从 1 报起。最后留下的是几号？`, `${n} animals stand in a circle, numbered 1 to ${n}. Starting with number 1 they count aloud. Whoever says ${k} leaves, and the next one starts again from 1. Which number stays to the end?`), t('在纸上把号码写成一圈，一个一个划掉。', 'Write the numbers in a circle and cross them out one by one.'), t(`离开的顺序是 ${out.join('、')}，留下 ${circle[0]} 号。`, `They leave in this order: ${out.join(', ')}. Number ${circle[0]} stays.`), circle[0]);
  },
  weigh(r, g) {
    if (g === 3) {
      const a = int(r, 2, 6), b = int(r, 3, 8), c = int(r, 2, 6);
      return enter('weigh', t(`1 只猫头鹰和 ${a} 只青蛙一样重，1 只青蛙和 ${b} 只蜗牛一样重。${c} 只猫头鹰和几只蜗牛一样重？`, `1 owl weighs as much as ${a} frogs, and 1 frog as much as ${b} snails. How many snails weigh as much as ${c} owls?`), t('先把 1 只猫头鹰换成蜗牛。', 'First trade 1 owl for snails.'), `${c} × ${a} × ${b} = ${a * b * c}`, a * b * c);
    }
    if (g === 4) {
      const [x, y, z] = some(r, animals(), 3).map((k) => k.name), [a, b, c] = times(3, () => int(r, 5, 40)), sum = a + b + c;
      const pair = (p: string, q: string, n: number) => t(`${p}和${q}一共重 ${n} 克`, `${cap(p)} and ${q} weigh ${n} grams together`);
      return enter('weigh', t(`${x}重几克？`, `How many grams does ${x} weigh?`), t('三条线索加在一起，每只动物都算了两次。', 'Add all three clues: every animal is in there twice.'), t(`三只一共重 (${a + b} + ${b + c} + ${a + c}) ÷ 2 = ${sum} 克，${sum} − ${b + c} = ${a}`, `All three weigh (${a + b} + ${b + c} + ${a + c}) ÷ 2 = ${sum} grams, and ${sum} − ${b + c} = ${a}`), a, { clues: shuffle(r, [pair(x, y, a + b), pair(y, z, b + c), pair(x, z, a + c)]) });
    }
    const kinds = some(r, things().slice(0, 4), 3), w = times(3, () => int(r, 3, 25));
    const rows = until(() => { const m = times(3, () => times(3, () => int(r, 2, 5))), [[a, b, c], [d, e, f], [k, l, n]] = m; return a * (e * n - f * l) - b * (d * n - f * k) + c * (d * l - e * k) ? m : null; });
    return enter('weigh', t(`1 ${kinds[0].name}重几克？`, `How many grams does one of the ${kinds[0].name} weigh?`), t('把线索乘几倍再相减，让一种东西消失。', 'Multiply the clues and subtract them, so that one of the things disappears.'), t(`1 ${kinds[0].name} ${w[0]} 克，1 ${kinds[1].name} ${w[1]} 克，1 ${kinds[2].name} ${w[2]} 克。放回每条线索里，都对。`, `One of the ${kinds[0].name}: ${w[0]} grams, of the ${kinds[1].name}: ${w[1]}, of the ${kinds[2].name}: ${w[2]}. Put them back into the clues, and every one is right.`), w[0],
      { clues: rows.map((m) => `${m.map((k, i) => `${k} ${kinds[i].name}`).join(' + ')} = ${m.reduce((a, k, i) => a + k * w[i], 0)} ${t('克', 'grams')}`) });
  },
  walk(r, g) {
    if (g === 3) return until((): Question | null => {
      const width = 7, height = 7, [from, ...rocks] = some(r, range(0, 48), 18), to = farthest({ width, height, rocks }, from), steps = shortest({ width, height, rocks, from, to })!;
      return steps < 11 || steps > 18 ? null : { type: 'walk', kind: 'walk', width, height, from, to, rocks: rocks.sort((a, b) => a - b), plan: true, ask: t('先排好每一步，再出发，帮米粒走到贝壳那里', 'Plan every step first, then go: bring Millet to the shell'), help: t('从贝壳倒着往回找路。', 'Look for the way backwards, from the shell.'), why: t(`最短的路要走 ${steps} 步。`, `The shortest way takes ${steps} steps.`) };
    });
    return until(() => {
      const width = int(r, 4, g === 4 ? 6 : 7), height = int(r, g === 4 ? 3 : 4, 6), ends = [(height - 1) * width, width - 1];
      const rocks = g === 4 ? [] : some(r, range(0, width * height - 1).filter((x) => !ends.includes(x)), int(r, 2, 4)).sort((a, b) => a - b), answer = routes(width, height, rocks);
      if (answer < 8) return null;
      return enter('walk', g === 4 ? t('米粒只能往右走或者往上走。走到贝壳，一共有几种走法？', 'Millet may only go right or up. How many ways lead to the shell?') : t('米粒只能往右走或者往上走，石头不能踩。走到贝壳，一共有几种走法？', 'Millet may only go right or up, and not onto stones. How many ways lead to the shell?'), t('在每一格里写上走到这里有几种走法：左边的加下面的。', 'Write into each square how many ways lead there: the one on its left plus the one below.'), t(`每一格 = 左边一格 + 下面一格，石头是 0，一直写到贝壳，是 ${answer}。`, `Each square is the one on its left plus the one below; stones are 0. At the shell that makes ${answer}.`), answer, { scene: [{ pics: [{ board: [width, height], rocks, ends: true }] }] });
    });
  },

  // ---------- Riddle Tree ----------
  odd(r, g) {
    const make = (ask: string, help: string, why: string, odd: number, rest: number[]): Choose => { const all = shuffle(r, [odd, ...rest]); return { type: 'pick', kind: 'odd', ask, help, why, scene: [], options: all.map((x) => [num(x)]), answer: all.indexOf(odd) }; };
    if (g === 3) {
      const k = int(r, 6, 9), odd = until(() => { const x = int(r, 30, 160); return x % k ? x : null; });
      return make(t(`哪一个不是 ${k} 的倍数？`, `Which one is not a multiple of ${k}?`), t(`一个一个除以 ${k}，看看有没有剩下的。`, `Divide each one by ${k} and see if something is left over.`), t(`${odd} ÷ ${k} 还剩 ${odd % k}`, `${odd} ÷ ${k} leaves ${odd % k}`), odd, some(r, range(4, 18), 5).map((x) => x * k));
    }
    if (g === 4) {
      const [a, b] = until(() => { const x = [one(r, [7, 11, 13, 17, 19, 23]), one(r, [13, 17, 19, 23, 29, 31, 37])]; return x[0] < x[1] ? x : null; });
      return make(t('质数只能被 1 和它自己整除。哪一个不是质数？', 'A prime number can only be divided by 1 and by itself. Which one is not a prime number?'), t('用 7、11、13、17、19、23 一个一个去除。', 'Try to divide by 7, 11, 13, 17, 19 and 23.'), `${a * b} = ${a} × ${b}`, a * b, some(r, range(90, 800).filter(isPrime), 7));
    }
    const k = one(r, [7, 11, 13, 17, 19]), rest = int(r, 0, k - 1), other = (rest + int(r, 1, k - 1)) % k, x = (left: number) => k * int(r, 60, 500) + left;
    const same = until(() => { const all = new Set(times(7, () => x(rest))); return all.size === 7 ? [...all] : null; }), odd = x(other);
    return make(t(`除以 ${k}，只有一个数剩下的和别的不一样。是哪一个？`, `Divided by ${k}, only one of them leaves a different rest. Which one?`), t(`两个数相减，如果差是 ${k} 的倍数，剩下的就一样。`, `Subtract two of them: if the difference is a multiple of ${k}, they leave the same rest.`), t(`${odd} 除以 ${k} 剩 ${other}，别的都剩 ${rest}。`, `${odd} leaves ${other}, all the others leave ${rest}.`), odd, same);
  },
  sudoku(r, g) {
    const [n, boxes, blanks] = ([[4, [2, 2], 11], [6, [3, 2], 23], [9, [3, 3], 52]] as [number, [number, number], number][])[g - 3];
    return { type: 'sudoku', kind: 'sudoku', n, boxes, ...hardSudoku(r, n, boxes, blanks), pics: g === 3 ? some(r, ['shell', 'apple', 'star-candy', 'mushroom', 'carrot'], n).map((art) => ({ art })) : range(1, n).map(num),
      ask: g === 3 ? t('每一行、每一列、每个粗框里，图画都不能重复', 'No picture twice in a row, a column or a thick box') : t(`每一行、每一列、每个粗框里，都要有 1 到 ${n}，不能重复`, `Every row, column and thick box has each number from 1 to ${n} once`), help: t('先找只剩一种可能的格子。', 'Look for a place where only one fits.'), why: t('这是唯一的答案。', 'This is the only solution.') } satisfies Sudoku;
  },
  clues(r, g) {
    if (g === 3) {
      const a = int(r, 2, 9), b = int(r, 1, a - 1), swap = r() < 0.5, x = swap ? b * 10 + a : a * 10 + b;
      return enter('clues', t('我想了一个两位数，是几？', 'I am thinking of a number with two digits. Which one?'), t('先想哪两个数字加起来对，再看它们差多少。', 'Which two digits have the right sum? Then look at the difference.'), t(`两个数字是 ${a} 和 ${b}，所以是 ${x}。`, `The digits are ${a} and ${b}, so it is ${x}.`), x, { clues: [t(`两个数字加起来是 ${a + b}`, `Its digits add up to ${a + b}`), t(`两个数字相差 ${a - b}`, `The difference of its digits is ${a - b}`), swap ? t('个位上的数字比较大', 'The last digit is the larger one') : t('十位上的数字比较大', 'The first digit is the larger one')] });
    }
    const n = g === 4 ? 4 : 6, who = some(r, animals(), n), names = who.map((a) => a.name);
    const [all, truths, culprit] = until((): [Saying[], number, number] | null => {
      const list = times(n, (i): Saying => { const what = one(r, i > 0 ? (['is', 'not', 'lies'] as const) : (['is', 'not'] as const)); return { what, of: what === 'lies' ? int(r, 0, i - 1) : int(r, 0, n - 1) }; });
      if (new Set(list.map((s) => JSON.stringify(s))).size < n || list.some((s, i) => s.what === 'is' && s.of === i) || list.filter((s) => s.what === 'lies').length < g - 3) return null;
      const k = g === 4 ? 1 : int(r, 2, 4), fit = range(0, n - 1).filter((c) => honest(list, c).filter(Boolean).length === k);
      return fit.length === 1 ? [list, k, fit[0]] : null;
    });
    const say = (s: Saying, i: number) => (s.what === 'is' ? t(`是${names[s.of]}拿的`, `It was ${names[s.of]}`) : s.what === 'lies' ? t(`${names[s.of]}在说谎`, `${cap(names[s.of])} is lying`) : s.of === i ? t('不是我拿的', 'It was not me') : t(`不是${names[s.of]}拿的`, `It was not ${names[s.of]}`));
    const right = honest(all, culprit).flatMap((x, i) => (x ? [names[i]] : []));
    return { type: 'pick', kind: 'clues', ask: t(`有人拿走了星星糖。${n} 个小动物里，只有 ${truths} 个说了真话。是谁拿的？`, `Somebody took the star candy. Of these ${n} animals, only ${truths} ${truths === 1 ? 'tells' : 'tell'} the truth. Who took it?`), help: t('假设是其中一个拿的，数一数有几个说了真话。不对就换一个。', 'Suppose it was one of them, and count who tells the truth. If it does not fit, try the next one.'), clues: all.map((s, i) => t(`${names[i]}说：“${say(s, i)}。”`, `${cap(names[i])} says: “${say(s, i)}.”`)), scene: [],
      why: t(`如果是${names[culprit]}拿的，说真话的正好 ${truths} 个：${right.join('、')}。换成别人，数目都不对。`, `If it was ${names[culprit]}, exactly ${truths} ${truths === 1 ? 'tells' : 'tell'} the truth: ${right.join(', ')}. With anybody else the number is wrong.`), options: who.map((a) => [{ art: a.art }]), answer: culprit } satisfies Choose;
  },
  clock(r, g) {
    if (g === 3) {
      const from = int(r, 7, 9) * 60 + int(r, 1, 11) * 5, long = int(r, 14, 38) * 5;
      return enter('clock', t(`从 ${timeName(from, 2)} 到 ${timeName(from + long, 2)}，一共有几分钟？`, `How many minutes are there from ${timeName(from, 2)} to ${timeName(from + long, 2)}?`), t('先走到整点，再一小时一小时数。1 小时是 60 分钟。', 'Go to the full hour first, then hour by hour. An hour has 60 minutes.'), t(`${Math.floor(long / 60)} 小时 ${long % 60} 分钟，就是 ${long} 分钟。`, `${Math.floor(long / 60)} h ${long % 60} min are ${long} minutes.`), long);
    }
    if (g === 4) {
      const [time, answer] = until(() => { const h = int(r, 1, 12), m = int(r, 1, 29) * 2, d = Math.abs(30 * (h % 12) - 5.5 * m), a = Math.min(d, 360 - d); return a && a !== 180 ? [h * 60 + m, a] : null; });
      const m = time % 60, h = Math.floor(time / 60) % 12;
      return enter('clock', t(`${timeName(time, 2)} 的时候，时针和分针之间较小的角是几度？`, `At ${timeName(time, 2)}, how many degrees is the smaller angle between the two hands?`), t('一圈是 360 度。分针走的时候，时针也在慢慢走。', 'Once around is 360 degrees. While the long hand moves, the short one moves a little too.'), t(`分针在 6 × ${m} = ${6 * m} 度，时针在 30 × ${h} + ${m} ÷ 2 = ${30 * h + m / 2} 度，较小的角是 ${answer} 度。`, `The long hand is at 6 × ${m} = ${6 * m} degrees, the short one at 30 × ${h} + ${m} ÷ 2 = ${30 * h + m / 2}. The smaller angle is ${answer} degrees.`), answer, { scene: [{ pics: [{ clock: time }] }] });
    }
    const k = one(r, [4, 5, 6, 10, 12, 15]), part = 60 / gcd(60, k), long = part * int(r, Math.ceil(150 / part), Math.floor(540 / part)), shown = long + (long * k) / 60;
    return enter('clock', t(`慢慢的钟每小时会快 ${k} 分钟。中午 12 点时对准了。下午，这个钟显示 ${timeName(shown, 2)}，真正过去了几分钟？`, `Slowpoke’s clock gains ${k} minutes every hour. It was set right at noon. In the afternoon it shows ${timeName(shown, 2)}. How many minutes have really passed?`), t(`真正过 60 分钟，这个钟走了 ${60 + k} 分钟。`, `While 60 minutes pass, this clock moves ${60 + k}.`), t(`这个钟走了 ${shown} 分钟，${shown} ÷ ${60 + k} × 60 = ${long}`, `The clock has moved ${shown} minutes, and ${shown} ÷ ${60 + k} × 60 = ${long}`), long);
  },
};
