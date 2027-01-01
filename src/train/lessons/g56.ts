/** Grades 5 and 6. Every text stands in Chinese and English; numbers come by chance. */
import { t } from '../../core/i18n';
import { fill, fix, fracAnswer, gcd, int, lcm, options, pick, simple, type Lesson } from '../lesson';

const cm = () => t('厘米', 'cm'), m = () => t('米', 'm'), sqcm = () => t('平方厘米', 'square cm'), sqm = () => t('平方米', 'square m'), cucm = () => t('立方厘米', 'cubic cm'), yuan = () => t('元', 'yuan');
/** All factors of a number, in order. */
export const factors = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0);

export const grade5 = (): Lesson[] => [
  {
    name: t('小数乘法', 'Multiplying decimals'),
    story: [
      t('风车站的绵羊卷卷在卖面粉，每千克 2.4 元。一位客人要买 1.5 千克。', 'At Windmill Station, Curly the sheep sells flour for 2.4 yuan a kilogram. A customer wants 1.5 kilograms.'),
      t('雾一来，小数点全飘走了！卷卷算出 360 元，客人吓得转身就跑。栗子喊：“等等！先当整数算，再把小数点请回来！”', 'But the fog has blown the decimal points away! Curly works out 360 yuan, and the customer runs. “Wait!” calls Chestnut. “Multiply as whole numbers, then bring the point back!”'),
    ],
    teach: [
      { say: t('先假装没有小数点，算 24 × 15。', 'Pretend there are no points and work out 24 × 15.'), lines: ['2.4 × 1.5 = ?', '24 × 15 = 360'] },
      { say: t('2.4 变成 24，扩大了 10 倍；1.5 变成 15，也扩大了 10 倍。积一共扩大了 100 倍。', 'From 2.4 to 24 is 10 times as much, and so is 1.5 to 15. So the result became 100 times too big.'), lines: ['10 × 10 = 100'], ask: { q: '360 ÷ 100 =', value: 3.6, after: yuan() } },
      { say: t('更快的办法：数一数两个数一共有几位小数，积就有几位小数。', 'The quick way: count the decimal places in both numbers together. The result has just as many.'), lines: [t('2.4 有 1 位，1.5 有 1 位，一共 2 位', '2.4 has 1 place, 1.5 has 1 place: 2 in all'), '360 → 3.60 = 3.6'] },
      { say: t('看一眼合不合理：一个数乘比 1 小的数，积会变小。0.5 × 0.3 比 0.5 还小。', 'Check if it makes sense: multiplying by a number below 1 makes it smaller. 0.5 × 0.3 is less than 0.5.'), fig: { k: 'hundred', n: 50, over: 30 }, lines: ['5 × 3 = 15', '0.5 × 0.3 = 0.15'] },
    ],
    tip: t('当整数乘，再数小数位，点上小数点。', 'Multiply as whole numbers, count the places, then put in the point.'),
    make: (tier, r) => {
      const two = tier > 0, x = pick(r, tier ? [6, 7, 12, 13, 14, 16, 17, 18, 21, 23, 24, 26, 28, 32, 34, 36, 38] : [2, 3, 4, 5, 6, 7, 8, 9]), y = two ? int(r, 2, 9) * 10 + int(r, 1, 9) : int(r, 3, 9), a = x / 10, b = two ? y / 10 : y, c = fix(a * b), by = two ? 100 : 10;
      const why = [`${x} × ${y} = ${x * y}`, t(`一共 ${two ? 2 : 1} 位小数`, `${two ? '2 decimal places' : '1 decimal place'} in all`), `${x * y} ÷ ${by} = ${c}`];
      const hint = t(`先算 ${x} × ${y}，再点小数点。`, `Work out ${x} × ${y} first, then put in the point.`);
      if (tier < 2) return { ask: t('算一算。', 'Work it out.'), answer: fill(c, '', `${a} × ${b} =`), hint, why };
      return { ask: t(`面粉每千克 ${a} 元，客人买了 ${b} 千克。要付多少元？`, `Flour costs ${a} yuan a kilogram. A customer buys ${b} kilograms. How much is that?`), answer: fill(c, yuan()), hint, why };
    },
  },
  {
    name: t('简易方程', 'Simple equations'),
    story: [
      t('卷卷的天平上放着 2 袋一样重的面粉和一个 3 千克的砝码，另一边是 11 千克，正好平衡。可是面粉袋上的字被雾擦掉了。', 'On Curly’s scale there are 2 equal bags of flour and a weight of 3 kg. 11 kg on the other side balance it. But the fog has wiped the numbers off the bags.'),
      t('“不知道的数，就先给它起个名字，”栗子写下一个字母，“叫它 x，再把它找出来！”', '“If you do not know a number, give it a name,” says Chestnut and writes a letter. “Call it x. Then hunt it down!”'),
    ],
    teach: [
      { say: t('一袋面粉重 x 千克，两袋就是 2x。天平平衡，左右两边相等，这就是方程。', 'One bag weighs x kg, two bags 2x. The scale is level, so both sides are equal. That is an equation.'), fig: { k: 'scale', left: ['x', 'x', '3'], right: ['11'] }, lines: ['2x + 3 = 11'] },
      { say: t('两边同时拿走 3 千克，天平还是平衡的。', 'Take 3 kg off both sides, and the scale stays level.'), fig: { k: 'scale', left: ['x', 'x'], right: ['8'] }, lines: ['2x + 3 − 3 = 11 − 3', '2x = 8'] },
      { say: t('两边同时除以 2，就知道一袋多重了。', 'Divide both sides by 2, and you know the weight of one bag.'), fig: { k: 'scale', left: ['x'], right: ['?'] }, lines: ['2x ÷ 2 = 8 ÷ 2'], ask: { q: 'x =', value: 4 } },
      { say: t('最后检查：把 4 放回去，2 乘 4 加 3，正好是 11。', 'Check at the end: put the 4 back in. 2 times 4 plus 3 is 11. Right!'), lines: ['2 × 4 + 3 = 11'] },
    ],
    tip: t('等式两边做同样的事，天平就一直平衡。', 'Do the same on both sides, and the scale stays level.'),
    make: (tier, r) => {
      const x = int(r, 3, 15), a = int(r, 2, 9), b = int(r, 3, 20);
      if (tier === 0) return r() < 0.5
        ? { ask: t(`解方程：x + ${b} = ${x + b}`, `Solve: x + ${b} = ${x + b}`), fig: { k: 'scale', left: ['x', String(b)], right: [String(x + b)] }, answer: fill(x, '', 'x ='), hint: t(`两边同时减去 ${b}。`, `Take ${b} from both sides.`), why: [`x = ${x + b} − ${b}`, `${x + b} − ${b} = ${x}`] }
        : { ask: t(`解方程：x − ${b} = ${x}`, `Solve: x − ${b} = ${x}`), answer: fill(x + b, '', 'x ='), hint: t(`两边同时加上 ${b}。`, `Add ${b} to both sides.`), why: [`x = ${x} + ${b}`, `${x} + ${b} = ${x + b}`] };
      if (tier === 1) return { ask: t(`解方程：${a}x + ${b} = ${a * x + b}`, `Solve: ${a}x + ${b} = ${a * x + b}`), answer: fill(x, '', 'x ='), hint: t(`先两边减 ${b}，再两边除以 ${a}。`, `Take ${b} from both sides, then divide both by ${a}.`), why: [`${a * x + b} − ${b} = ${a * x}`, `${a * x} ÷ ${a} = ${x}`, t(`检查：${a} × ${x} + ${b} = ${a * x + b}`, `Check: ${a} × ${x} + ${b} = ${a * x + b}`)] };
      return { ask: t(`卷卷买了 ${a} 个面包，又买了一瓶 ${b} 元的牛奶，一共花了 ${a * x + b} 元。每个面包多少元？（设每个面包 x 元）`, `Curly buys ${a} loaves of bread and a bottle of milk for ${b} yuan. Together that is ${a * x + b} yuan. How much is one loaf? (Call it x.)`), answer: fill(x, yuan(), 'x ='), hint: t(`列出方程：${a}x + ${b} = ${a * x + b}。`, `Write the equation: ${a}x + ${b} = ${a * x + b}.`), why: [`${a}x + ${b} = ${a * x + b}`, `${a * x + b} − ${b} = ${a * x}`, `${a * x} ÷ ${a} = ${x}`] };
    },
  },
  {
    name: t('多边形的面积', 'Areas of polygons'),
    story: [
      t('四片风车叶子被吹破了，要补新帆布：有平行四边形的、三角形的，还有梯形的。', 'The sails of the windmill are torn. The new ones have all kinds of shapes: a parallelogram, a triangle and a trapezium.'),
      t('“我只会算长方形！”卷卷急得转圈。栗子咔嚓一剪刀，把平行四边形的尖角移到另一边：“瞧，它变成长方形了！”', '“I can only do rectangles!” Curly runs in circles. Snip! Chestnut cuts the corner off the parallelogram and moves it to the other side: “Look, now it is a rectangle!”'),
    ],
    teach: [
      { say: t('沿着高剪下平行四边形的一角，移到另一边，就拼成了长方形，面积没有变。', 'Cut a corner off a parallelogram along its height and move it to the other side. It becomes a rectangle with the same area.'), fig: { k: 'shape', shape: 'parallelogram', b: 8, h: 5, cut: true }, lines: [t('平行四边形面积 = 底 × 高', 'Parallelogram = base × height'), '8 × 5 = 40'] },
      { say: t('两个一样的三角形能拼成一个平行四边形，所以三角形是它的一半。', 'Two equal triangles make a parallelogram, so one triangle is half of it.'), fig: { k: 'shape', shape: 'triangle', b: 8, h: 5, cut: true }, lines: [t('三角形面积 = 底 × 高 ÷ 2', 'Triangle = base × height ÷ 2')], ask: { q: '8 × 5 ÷ 2 =', value: 20 } },
      { say: t('两个一样的梯形也能拼成平行四边形，它的底是上底加下底。', 'Two equal trapeziums make a parallelogram too. Its base is the top plus the bottom.'), fig: { k: 'shape', shape: 'trapezoid', a: 4, b: 8, h: 5, cut: true }, lines: [t('梯形面积 = (上底 + 下底) × 高 ÷ 2', 'Trapezium = (top + bottom) × height ÷ 2'), '(4 + 8) × 5 ÷ 2 = 30'] },
    ],
    tip: t('把新图形剪一剪、拼一拼，变成会算的图形。三角形和梯形别忘了除以 2。', 'Cut and move until it is a shape you know. For triangles and trapeziums, do not forget to halve.'),
    make: (tier, r) => {
      const h = int(r, 3, 9), b = int(r, 5, 14), a = int(r, 2, b - 1);
      if (tier === 0) return { ask: t('这个平行四边形的面积是多少？', 'What is the area of this parallelogram?'), fig: { k: 'shape', shape: 'parallelogram', b, h }, answer: fill(b * h, sqcm()), hint: t('底乘高，不是底乘斜边。', 'Base times height, not base times the slanted side.'), why: [`${b} × ${h} = ${b * h}`] };
      if (tier === 1) return { ask: t('这个三角形的面积是多少？', 'What is the area of this triangle?'), fig: { k: 'shape', shape: 'triangle', b, h }, answer: fill((b * h) / 2, sqcm()), hint: t('底乘高以后，还要除以 2。', 'After base times height, divide by 2.'), why: [`${b} × ${h} = ${b * h}`, `${b * h} ÷ 2 = ${(b * h) / 2}`] };
      return { ask: t(`一片帆布是梯形：上底 ${a} 米，下底 ${b} 米，高 ${h} 米。它的面积是多少？`, `A sail is a trapezium: ${a} m at the top, ${b} m at the bottom and ${h} m high. What is its area?`), answer: fill(((a + b) * h) / 2, sqm()), hint: t('上底加下底，乘高，再除以 2。', 'Top plus bottom, times the height, divided by 2.'), why: [`${a} + ${b} = ${a + b}`, `${a + b} × ${h} = ${(a + b) * h}`, `${(a + b) * h} ÷ 2 = ${((a + b) * h) / 2}`] };
    },
  },
  {
    name: t('因数与倍数', 'Factors and multiples'),
    story: [
      t('风车站有两座钟：大钟每 6 分钟响一次，小钟每 4 分钟响一次。两座钟一起响的时候，雾就会散开一小会儿。', 'Windmill Station has two bells. The big one rings every 6 minutes, the small one every 4. When both ring together, the fog opens for a moment.'),
      t('“下一次一起响是什么时候？”卷卷竖起耳朵。栗子写下两排数字：“找找两排里都有的数！”', '“When will that be?” Curly pricks up his ears. Chestnut writes two rows of numbers. “Find the number that is in both!”'),
    ],
    teach: [
      { say: t('12 能被哪些数整除？1、2、3、4、6、12，它们是 12 的因数。成对地找，就不会漏。', 'Which numbers divide 12 evenly? 1, 2, 3, 4, 6 and 12 are its factors. Look for them in pairs, and you miss none.'), fig: { k: 'array', rows: 3, cols: 4 }, lines: ['1 × 12 = 12', '2 × 6 = 12', '3 × 4 = 12'] },
      { say: t('12 和 18 都有的因数叫公因数，最大的那个是最大公因数。', 'Factors that 12 and 18 share are common factors. The biggest is the greatest common factor.'), lines: [t('12 的因数：1, 2, 3, 4, 6, 12', 'Factors of 12: 1, 2, 3, 4, 6, 12'), t('18 的因数：1, 2, 3, 6, 9, 18', 'Factors of 18: 1, 2, 3, 6, 9, 18')], ask: { q: t('最大公因数 =', 'Greatest common factor ='), value: 6 } },
      { say: t('倍数是往上乘出来的。大钟在 6、12、18 分钟响，小钟在 4、8、12 分钟响。', 'Multiples come from multiplying on and on. The big bell rings at 6, 12, 18 minutes, the small one at 4, 8, 12.'), lines: [t('6 的倍数：6, 12, 18, 24……', 'Multiples of 6: 6, 12, 18, 24...'), t('4 的倍数：4, 8, 12, 16……', 'Multiples of 4: 4, 8, 12, 16...')] },
      { say: t('两排里都有的最小的数是 12，它是最小公倍数。12 分钟后，两座钟一起响！', 'The smallest number in both rows is 12, the least common multiple. After 12 minutes both bells ring together!'), lines: ['6 × 2 = 12', '4 × 3 = 12'] },
    ],
    tip: t('因数往小里找，倍数往大里找；分东西找最大公因数，再相遇找最小公倍数。', 'Factors are small, multiples are big. Sharing out: greatest common factor. Meeting again: least common multiple.'),
    make: (tier, r) => {
      if (tier === 0) {
        const n = pick(r, [12, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48]), all = factors(n), right = pick(r, all.slice(1, -1)), not = Array.from({ length: n - 2 }, (_, i) => i + 2).filter((x) => n % x), at = int(r, 0, not.length - 3);
        return { ask: t(`哪个数是 ${n} 的因数？`, `Which number is a factor of ${n}?`), answer: options(r, String(right), ...not.slice(at, at + 3).map(String)), hint: t(`用 ${n} 除以它，没有余数的就是因数。`, `Divide ${n} by it. No remainder means it is a factor.`), why: [`${n} ÷ ${right} = ${n / right}`, t(`没有余数，所以 ${right} 是 ${n} 的因数`, `No remainder, so ${right} is a factor of ${n}`)] };
      }
      const g = int(r, 2, 9), [p, q] = pick(r, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]), a = g * p, b = g * q;
      if (tier === 1) return { ask: t(`${a} 和 ${b} 的最大公因数是多少？`, `What is the greatest common factor of ${a} and ${b}?`), answer: fill(g), hint: t(`写出 ${a} 的所有因数，从大的开始试 ${b}。`, `List the factors of ${a} and try the biggest ones on ${b} first.`), why: [t(`${a} 的因数：${factors(a).join(', ')}`, `Factors of ${a}: ${factors(a).join(', ')}`), t(`${b} 的因数：${factors(b).join(', ')}`, `Factors of ${b}: ${factors(b).join(', ')}`), t(`都有的最大的数是 ${g}`, `The biggest in both is ${g}`)] };
      const [x, y] = pick(r, [[6, 8], [6, 9], [4, 6], [8, 12], [10, 15], [9, 12], [5, 8], [10, 12], [3, 7]]), l = lcm(x, y);
      return { ask: t(`大钟每 ${y} 分钟响一次，小钟每 ${x} 分钟响一次。两座钟刚刚一起响过，再过多少分钟会再次一起响？`, `The big bell rings every ${y} minutes, the small one every ${x}. They have just rung together. In how many minutes will they do so again?`), answer: fill(l, t('分钟', 'minutes')), hint: t(`数一数 ${y} 的倍数，哪个最先也是 ${x} 的倍数？`, `Count in steps of ${y}. Which number is the first multiple of ${x} too?`), why: [`${y} × ${l / y} = ${l}`, `${x} × ${l / x} = ${l}`, t(`最小公倍数是 ${l}`, `The least common multiple is ${l}`)] };
    },
  },
  {
    name: t('异分母分数加减法', 'Adding unlike fractions'),
    story: [
      t('该修最后一架风车了。卷卷上午修好了 1/2，下午修好了 1/3。“一共修好了几分之几？1/2 加 1/3，是 2/5 吗？”', 'One windmill is left to repair. Curly did 1/2 in the morning and 1/3 in the afternoon. “How much is that? 1/2 plus 1/3, is it 2/5?”'),
      t('栗子画了两条一样长的纸带：“2/5 比 1/2 还小呢，越修越少？份的大小不一样，不能直接加！”', 'Chestnut draws two strips of the same length. “2/5 is less than 1/2! Did you repair it backwards? The parts have different sizes, so you cannot just add them.”'),
    ],
    teach: [
      { say: t('1/2 的一份大，1/3 的一份小，不能直接数份数。', 'A half is a big part, a third a smaller one. You cannot simply count them together.'), fig: { k: 'bars', bars: [[1, 2], [1, 3]] }, lines: ['1/2 + 1/3 = ?'] },
      { say: t('把它们切成一样大的份。2 和 3 的最小公倍数是 6，所以都切成 6 份，这叫通分。', 'Cut both into parts of the same size. The least common multiple of 2 and 3 is 6, so make sixths.'), fig: { k: 'bars', bars: [[3, 6], [2, 6]] }, lines: ['1/2 = 3/6', '1/3 = 2/6'] },
      { say: t('现在份一样大了，3 份加 2 份是几份？', 'Now the parts are equal. What are 3 parts and 2 parts?'), fig: { k: 'bars', bars: [[3, 6], [2, 6], [5, 6]] }, lines: ['3/6 + 2/6 = ?/6'], ask: { q: '3 + 2 =', value: 5 } },
      { say: t('算完看看能不能约分：分子分母同时除以最大公因数，就是最简分数。', 'At the end, try to simplify: divide top and bottom by their greatest common factor.'), fig: { k: 'bars', bars: [[4, 6], [2, 3]] }, lines: ['4/6 = 2/3'] },
    ],
    tip: t('先通分，再加减，最后约分。', 'Same bottom number first, then add or subtract, then simplify.'),
    make: (tier, r) => {
      const [b, d] = pick(r, tier === 0 ? [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7]] : [[3, 4], [4, 6], [6, 9], [2, 6], [5, 10], [3, 8], [6, 8]]);
      const l = lcm(b, d);
      let a = 1, c = 1;
      if (tier) { const tops = (n: number) => Array.from({ length: n - 1 }, (_, i) => i + 1).filter((x) => gcd(x, n) === 1); a = pick(r, tops(b)); c = pick(r, tops(d)); if (a * d < c * b) return sub(c, d, a, b); if (a * d === c * b) { a = b - 1; c = 1; } return sub(a, b, c, d); }
      const top = (a * l) / b + (c * l) / d;
      return { ask: t('算一算，写成最简分数。', 'Work it out. Give the simplest form.'), fig: { k: 'bars', bars: [[a, b], [c, d]] }, answer: fracAnswer(top, l), hint: t(`先通分，分母都变成 ${l}。`, `Make both bottoms ${l} first.`), why: [`${a}/${b} + ${c}/${d} = ${(a * l) / b}/${l} + ${(c * l) / d}/${l}`, `${(a * l) / b}/${l} + ${(c * l) / d}/${l} = ${simple(top, l)}`], line: `${a}/${b} + ${c}/${d}` };
      function sub(p: number, q: number, s: number, u: number) {
        const x = (p * l) / q, y = (s * l) / u, why = [`${p}/${q} − ${s}/${u} = ${x}/${l} − ${y}/${l}`, `${x}/${l} − ${y}/${l} = ${x - y}/${l}`, ...(gcd(x - y, l) > 1 ? [`${x - y}/${l} = ${simple(x - y, l)}`] : [])];
        const hint = t(`先通分，分母都变成 ${l}，最后约分。`, `Make both bottoms ${l} first, and simplify at the end.`);
        return tier === 1 ? { ask: t('算一算，写成最简分数。', 'Work it out. Give the simplest form.'), answer: fracAnswer(x - y, l), hint, why, line: `${p}/${q} − ${s}/${u}` }
          : { ask: t(`一袋面粉重 ${p}/${q} 千克，做面包用了 ${s}/${u} 千克。还剩多少千克？（写成最简分数）`, `A bag holds ${p}/${q} kg of flour. ${s}/${u} kg goes into bread. How many kilograms are left? (Simplest form)`), answer: fracAnswer(x - y, l), hint, why };
      }
    },
  },
];

const PI = 3.14;
export const grade6 = (): Lesson[] => [
  {
    name: t('分数乘除法', 'Multiplying and dividing fractions'),
    story: [
      t('终点是星空站。大象博博的望远镜镜片花了，要用 3/4 瓶清洁水的 2/3 来擦。', 'The last stop is Star Station. The lens of Bo the elephant’s telescope is foggy. To clean it he needs 2/3 of a bottle that is 3/4 full.'),
      t('“几分之几的几分之几？”博博的鼻子打了个结。栗子画了个方格：“求一个数的几分之几，就是乘法。”', '“A fraction of a fraction?” Bo’s trunk ties itself in a knot. Chestnut draws a square. “Finding a part of something means multiplying.”'),
    ],
    teach: [
      { say: t('竖着分 4 份取 3 份，是 3/4；再横着分 3 份取 2 份，重叠的部分就是 3/4 的 2/3。', 'Cut into 4 columns and take 3: that is 3/4. Then cut into 3 rows and take 2. Where they overlap is 2/3 of 3/4.'), fig: { k: 'overlap', a: 3, b: 4, c: 2, d: 3 }, lines: ['3/4 × 2/3 = ?'] },
      { say: t('一共 12 小格，重叠 6 格。分子乘分子，分母乘分母，最后约分。', 'There are 12 cells, and 6 overlap. Multiply the tops, multiply the bottoms, then simplify.'), fig: { k: 'overlap', a: 3, b: 4, c: 2, d: 3 }, lines: ['3 × 2 = 6', '4 × 3 = 12', '6/12 = 1/2'] },
      { say: t('除法呢？2 里面有几个 1/3？每个 1 里有 3 个，2 里有 6 个。', 'And dividing? How many thirds are in 2? There are 3 in every whole, so 6 in two.'), fig: { k: 'bars', bars: [[3, 3], [3, 3]] }, lines: ['2 ÷ 1/3 = 2 × 3'], ask: { q: '2 × 3 =', value: 6 } },
      { say: t('所以除以一个分数，等于乘它的倒数。倒数就是把分子分母上下交换。', 'So dividing by a fraction is multiplying by its reciprocal: turn it upside down.'), lines: ['3/4 ÷ 2/5 = 3/4 × 5/2', '3/4 × 5/2 = 15/8'] },
    ],
    tip: t('乘：分子乘分子，分母乘分母。除：乘倒数。', 'Multiply: top × top, bottom × bottom. Divide: multiply by the reciprocal.'),
    make: (tier, r) => {
      const proper = () => { const d = int(r, 3, 9), tops = Array.from({ length: d - 1 }, (_, i) => i + 1).filter((x) => gcd(x, d) === 1); return [pick(r, tops), d] as const; };
      if (tier < 2) {
        const [a, b] = proper(), [c, d] = proper(), div = tier === 1, [n, q] = div ? [d, c] : [c, d];
        const top = a * n, bottom = b * q;
        return { ask: t('算一算，写成最简分数。', 'Work it out. Give the simplest form.'), fig: div ? undefined : { k: 'overlap', a, b, c, d }, line: `${a}/${b} ${div ? '÷' : '×'} ${c}/${d}`, answer: fracAnswer(top, bottom), hint: div ? t(`除以 ${c}/${d}，就是乘 ${d}/${c}。`, `Dividing by ${c}/${d} is multiplying by ${d}/${c}.`) : t('分子乘分子，分母乘分母，再约分。', 'Top times top, bottom times bottom, then simplify.'), why: [...(div ? [`${a}/${b} ÷ ${c}/${d} = ${a}/${b} × ${d}/${c}`] : []), `${a}/${b} × ${n}/${q} = ${top}/${bottom}`, ...(gcd(top, bottom) > 1 ? [`${top}/${bottom} = ${simple(top, bottom)}`] : [])] };
      }
      const [a, b] = proper(), one = int(r, 3, 12), all = one * b, part = one * a;
      return r() < 0.5
        ? { ask: t(`博博的星图有 ${all} 页，他看了全部的 ${a}/${b}。看了多少页？`, `Bo’s star atlas has ${all} pages. He has read ${a}/${b} of it. How many pages is that?`), answer: fill(part, t('页', 'pages')), hint: t(`求 ${all} 的 ${a}/${b}，用乘法。`, `${a}/${b} of ${all}: multiply.`), why: [`${all} ÷ ${b} = ${one}`, `${one} × ${a} = ${part}`] }
        : { ask: t(`博博看了 ${part} 页，正好是整本星图的 ${a}/${b}。这本星图一共多少页？`, `Bo has read ${part} pages, which is ${a}/${b} of the star atlas. How many pages does it have?`), answer: fill(all, t('页', 'pages')), hint: t(`总页数 × ${a}/${b} = ${part}，倒过来用除法。`, `All pages × ${a}/${b} = ${part}. Go backwards: divide.`), why: [t(`${a} 份是 ${part} 页，1 份是 ${part} ÷ ${a} = ${one}`, `${a} parts are ${part} pages, so 1 part is ${part} ÷ ${a} = ${one}`), `${one} × ${b} = ${all}`] };
    },
  },
  {
    name: t('比和按比分配', 'Ratios'),
    story: [
      t('博博要调夜光颜料，给星星路牌上色：蓝色和黄色要按 3 比 2 来配。', 'Bo mixes glowing paint for the star signs: blue and yellow in the ratio 3 to 2.'),
      t('“我要调 40 毫升，蓝色该倒多少？”他一不小心倒成一半一半，路牌变成了青蛙绿。', '“I need 40 ml. How much of it is blue?” He pours half and half by mistake, and the signs come out frog green.'),
    ],
    teach: [
      { say: t('3 : 2 的意思是：蓝色占 3 份，黄色占 2 份，每份一样多。', '3 : 2 means 3 parts of blue and 2 parts of yellow. All parts are the same size.'), fig: { k: 'ratio', parts: [[t('蓝', 'blue'), 3], [t('黄', 'yellow'), 2]] } },
      { say: t('一共 3 + 2 = 5 份，是 40 毫升。每份是多少？', 'That is 3 + 2 = 5 parts, and together they are 40 ml. How much is one part?'), fig: { k: 'ratio', parts: [[t('蓝', 'blue'), 3], [t('黄', 'yellow'), 2]] }, lines: ['3 + 2 = 5'], ask: { q: '40 ÷ 5 =', value: 8 } },
      { say: t('蓝色 3 份是 24 毫升，黄色 2 份是 16 毫升，合起来正好 40。', 'Blue has 3 parts, 24 ml. Yellow has 2 parts, 16 ml. Together that is 40.'), fig: { k: 'ratio', parts: [[t('蓝', 'blue'), 3], [t('黄', 'yellow'), 2]] }, lines: ['8 × 3 = 24', '8 × 2 = 16', '24 + 16 = 40'] },
      { say: t('比也能化简：24 : 16，两边同时除以 8，就是 3 : 2。', 'Ratios can be simplified too: divide both sides of 24 : 16 by 8 to get 3 : 2.'), lines: ['24 ÷ 8 = 3', '16 ÷ 8 = 2'] },
    ],
    tip: t('先求一共几份，再求一份是多少。', 'First count all the parts, then find out how much one part is.'),
    make: (tier, r) => {
      const [p, q] = pick(r, [[3, 2], [4, 3], [5, 2], [5, 3], [1, 4], [2, 7], [3, 5], [4, 1]]), one = int(r, 3, 12), a = p * one, b = q * one;
      if (tier === 0) return { ask: t(`把 ${a} : ${b} 化成最简单的整数比。`, `Simplify the ratio ${a} : ${b}.`), answer: { fill: [{ value: p }, { value: q, before: ':' }] }, hint: t('找两个数的最大公因数，同时除以它。', 'Divide both numbers by their greatest common factor.'), why: [`${a} ÷ ${one} = ${p}`, `${b} ÷ ${one} = ${q}`, `${a} : ${b} → ${p} : ${q}`] };
      const fig = { k: 'ratio' as const, parts: [[t('蓝', 'blue'), p], [t('黄', 'yellow'), q]] as [string, number][] };
      if (tier === 1) return { ask: t(`蓝色和黄色按 ${p} : ${q} 混合，一共 ${a + b} 毫升。蓝色有多少毫升？`, `Blue and yellow are mixed ${p} : ${q} to make ${a + b} ml. How much blue is in it?`), fig, answer: fill(a, t('毫升', 'ml')), hint: t(`一共有 ${p} + ${q} 份。`, `There are ${p} + ${q} parts.`), why: [`${p} + ${q} = ${p + q}`, `${a + b} ÷ ${p + q} = ${one}`, `${one} × ${p} = ${a}`] };
      return { ask: t(`观星队里大象和老鼠的只数比是 ${p} : ${q}。大象有 ${a} 只，老鼠有多少只？`, `In the star club the ratio of elephants to mice is ${p} : ${q}. There are ${a} elephants. How many mice are there?`), answer: fill(b), hint: t(`大象的 ${p} 份是 ${a} 只，先求 1 份。`, `${p} parts are ${a} elephants. Find 1 part first.`), why: [`${a} ÷ ${p} = ${one}`, `${one} × ${q} = ${b}`] };
    },
  },
  {
    name: t('圆的周长和面积', 'Circles'),
    story: [
      t('望远镜的镜片是圆的。博博要给它镶一圈金边，再贴一层保护膜。“圆没有直直的边，可怎么量呀？”', 'The lens of the telescope is round. Bo wants a golden rim around it and a film to protect it. “A circle has no straight sides. How can I measure it?”'),
      t('栗子让镜片在地上滚了一圈：“不管圆多大，滚一圈的长度，总是直径的 3 倍多一点点。”', 'Chestnut rolls the lens once along the floor. “Big or small, one full turn is always a little more than 3 times its width.”'),
    ],
    teach: [
      { say: t('圆心到边的距离是半径 r，穿过圆心的是直径 d，直径是半径的 2 倍。', 'From the centre to the edge is the radius r. Right across the middle is the diameter d, twice the radius.'), fig: { k: 'circle', r: 5, show: 'both' }, lines: ['d = 2 × r'] },
      { say: t('周长除以直径，总是同一个数，叫圆周率 π，大约是 3.14。所以周长等于 π 乘直径。', 'Divide the perimeter by the diameter, and you always get the same number: π, about 3.14. So the perimeter is π times the diameter.'), fig: { k: 'circle', r: 5, show: 'd' }, lines: ['C = π × d'], ask: { q: '3.14 × 10 =', value: 31.4 } },
      { say: t('把圆切成许多小扇形，一正一反拼起来，很像一个长方形：宽是半径，长是周长的一半。', 'Cut the circle into many thin slices and lay them head to tail. They almost make a rectangle: as high as the radius, as long as half the perimeter.'), fig: { k: 'circle', r: 5, show: 'slices' } },
      { say: t('所以面积等于 π 乘半径乘半径。半径 5 厘米的圆，面积是 78.5 平方厘米。', 'So the area is π times radius times radius. With a radius of 5 cm that is 78.5 square cm.'), fig: { k: 'circle', r: 5, show: 'r' }, lines: ['S = π × r × r', '3.14 × 5 × 5 = 78.5'] },
    ],
    tip: t('周长 π × 直径，面积 π × 半径 × 半径。', 'Perimeter: π × diameter. Area: π × radius × radius.'),
    make: (tier, r) => {
      const R = int(r, 2, 10), pi = t('（π 取 3.14）', ' (Use 3.14 for π.)');
      if (tier === 0) return { ask: t('这个圆的周长是多少？', 'What is the perimeter of this circle?') + pi, fig: { k: 'circle', r: R, show: 'd' }, answer: fill(PI * 2 * R, cm()), hint: t('周长 = 3.14 × 直径。', 'Perimeter = 3.14 × diameter.'), why: [`3.14 × ${2 * R} = ${fix(PI * 2 * R)}`] };
      if (tier === 1) return { ask: t('这个圆的面积是多少？', 'What is the area of this circle?') + pi, fig: { k: 'circle', r: R, show: 'r' }, answer: fill(PI * R * R, sqcm()), hint: t('先算半径 × 半径，再乘 3.14。', 'Radius × radius first, then times 3.14.'), why: [`${R} × ${R} = ${R * R}`, `3.14 × ${R * R} = ${fix(PI * R * R)}`] };
      const d = int(r, 2, 9) * 10, turns = pick(r, [10, 20, 50, 100]), all = fix((PI * d * turns) / 100);
      return { ask: t(`嘟嘟的车轮直径是 ${d} 厘米，滚 ${turns} 圈前进多少米？`, `Toot’s wheels have a diameter of ${d} cm. How many metres does the train go in ${turns} turns?`) + pi, answer: fill(all, m()), hint: t('滚一圈走一个周长。最后把厘米换成米。', 'One turn is one perimeter. Change cm to m at the end.'), why: [`3.14 × ${d} = ${fix(PI * d)}`, `${fix(PI * d)} × ${turns} = ${fix(PI * d * turns)}`, `${fix(PI * d * turns)} ÷ 100 = ${all}`] };
    },
  },
  {
    name: t('百分数和折扣', 'Percentages'),
    story: [
      t('天文馆的商店今天大减价！牌子上写着：“星星灯原价 80 元，打八五折。”', 'Big sale at the planetarium shop today! The sign says: “Star lamp, 80 yuan, now 85% of the price.”'),
      t('博博问：“八五折是便宜 85 元吗？那不是要倒找我钱？”栗子笑得尾巴直抖：“是付原价的百分之八十五！”', 'Bo asks: “Is that 85 yuan off? Then they must pay me!” Chestnut laughs until her tail shakes. “You pay 85 out of every 100!”'),
    ],
    teach: [
      { say: t('百分数表示一个数是另一个数的百分之几。100 格里涂了 85 格，就是 85%。', 'Percent means out of a hundred. 85 of 100 cells are coloured: 85%.'), fig: { k: 'hundred', n: 85 }, lines: ['85% = 85/100 = 0.85'] },
      { say: t('分数化百分数：先化成小数，再把小数点向右移两位，添上百分号。', 'From a fraction to percent: make it a decimal, move the point two places to the right and add the % sign.'), lines: ['3/4 = 3 ÷ 4 = 0.75'], ask: { q: '0.75 =', value: 75, after: '%' } },
      { say: t('打八五折，就是按原价的 85% 付钱，用乘法。', 'At 85% of the price you multiply by 0.85.'), lines: ['80 × 85% = 80 × 0.85', '80 × 0.85 = 68'] },
      { say: t('增加或减少百分之几，都是和原来的数比。从 50 增加到 60，多了 10，10 除以 50 是 20%。', 'Going up or down by some percent always compares with the old number. From 50 to 60 is 10 more, and 10 ÷ 50 is 20%.'), lines: ['60 − 50 = 10', '10 ÷ 50 = 0.2 = 20%'] },
    ],
    tip: t('百分之几就是一百份里的几份；几折就是百分之几十。', 'Percent counts parts out of 100; to find it, multiply.'),
    make: (tier, r) => {
      if (tier === 0) { const [d, tops] = pick(r, [[4, [1, 3]], [5, [1, 2, 3, 4]], [10, [1, 3, 7, 9]], [20, [3, 7, 9, 11]], [25, [4, 7, 12, 18]], [2, [1]]] as [number, number[]][]), n = pick(r, tops); return { ask: t(`${n}/${d} 等于百分之几？`, `What is ${n}/${d} as a percentage?`), answer: fill((n * 100) / d, '%'), hint: t(`先算 ${n} ÷ ${d}，再乘 100。`, `Work out ${n} ÷ ${d}, then times 100.`), why: [`${n} ÷ ${d} = ${fix(n / d)}`, `${fix(n / d)} × 100 = ${(n * 100) / d}`, `${n}/${d} = ${(n * 100) / d}%`] }; }
      if (tier === 1) { const price = int(r, 2, 15) * 20, off = pick(r, [60, 70, 75, 80, 85, 90]), digits = t('零一二三四五六七八九', '0123456789'); const sale = t(`${digits[Math.floor(off / 10)]}${off % 10 ? digits[off % 10] : ''}折`, `${off}%`), pay = fix((price * off) / 100); return { ask: t(`星星灯原价 ${price} 元，现在打${sale}。现在卖多少元？`, `A star lamp cost ${price} yuan. Now it is sold at ${sale} of that price. What does it cost now?`), answer: fill(pay, yuan()), hint: t(`${sale}就是原价的 ${off}%。`, `${sale} of the price: times ${off / 100}.`), why: [`${off}% = ${off / 100}`, `${price} × ${off / 100} = ${pay}`] }; }
      const old = int(r, 2, 12) * 20, pct = pick(r, [5, 10, 15, 20, 25, 30, 40, 50]), diff = (old * pct) / 100, up = r() < 0.5, now = up ? old + diff : old - diff;
      return { ask: t(`天文馆昨天来了 ${old} 位游客，今天来了 ${now} 位。今天比昨天${up ? '增加' : '减少'}了百分之几？`, `Yesterday ${old} visitors came to the planetarium, today ${now}. By how many percent did the number go ${up ? 'up' : 'down'}?`), answer: fill(pct, '%'), hint: t('相差多少，再除以昨天的人数。', 'Find the difference and divide it by yesterday’s number.'), why: [up ? `${now} − ${old} = ${diff}` : `${old} − ${now} = ${diff}`, `${diff} ÷ ${old} = ${fix(diff / old)}`, `${fix(diff / old)} × 100 = ${pct}`] };
    },
  },
  {
    name: t('圆柱和圆锥的体积', 'Cylinders and cones'),
    story: [
      t('最后一盏信号灯没有油了！油桶是圆柱形的，漏斗是圆锥形的。博博用漏斗一次一次往桶里倒。', 'The last signal lamp is out of oil! The can is a cylinder, the funnel a cone. Bo fills the can, one funnel at a time.'),
      t('漏斗和油桶一样宽、一样高，倒了一次，才到三分之一。“奇怪，”博博说，“每次都是三次正好倒满！”', 'The funnel is as wide and as high as the can, yet one funnel fills just a third. “Strange,” says Bo. “It always takes exactly three!”'),
    ],
    teach: [
      { say: t('圆柱像一摞一样大的圆片：体积等于底面积乘高。', 'A cylinder is like a stack of equal round slices: its volume is the area of the base times the height.'), fig: { k: 'solid', shape: 'cylinder', r: 2, h: 5 }, lines: ['V = π × r × r × h'] },
      { say: t('底面半径 2 厘米，高 5 厘米：先算底面积，再乘高。', 'The radius is 2 cm, the height 5 cm. Work out the base first, then multiply by the height.'), fig: { k: 'solid', shape: 'cylinder', r: 2, h: 5 }, lines: ['3.14 × 2 × 2 = 12.56'], ask: { q: '12.56 × 5 =', value: 62.8 } },
      { say: t('等底等高的圆锥，要倒 3 次才能装满圆柱，所以圆锥的体积是圆柱的 1/3。', 'A cone with the same base and height fills the cylinder in exactly 3 goes, so its volume is 1/3 of the cylinder.'), fig: { k: 'solid', shape: 'both', r: 3, h: 5 }, lines: ['V = π × r × r × h ÷ 3'] },
      { say: t('底面积 12 平方厘米、高 5 厘米的圆锥，体积是 12 乘 5 再除以 3。', 'A cone with a base of 12 square cm and a height of 5 cm: 12 times 5, divided by 3.'), fig: { k: 'solid', shape: 'cone', r: 2, h: 5, base: 12 }, lines: ['12 × 5 ÷ 3 = 20'] },
    ],
    tip: t('圆柱体积 = 底面积 × 高；等底等高的圆锥是它的 1/3。', 'Cylinder = base area × height; the matching cone is 1/3 of it.'),
    make: (tier, r) => {
      const h = int(r, 3, 12), s = int(r, 4, 20) * 3;
      if (tier === 0) return { ask: t(`圆柱的底面积是 ${s} 平方厘米，高 ${h} 厘米。体积是多少？`, `A cylinder has a base of ${s} square cm and is ${h} cm high. What is its volume?`), fig: { k: 'solid', shape: 'cylinder', r: 3, h, base: s }, answer: fill(s * h, cucm()), hint: t('底面积 × 高。', 'Base area × height.'), why: [`${s} × ${h} = ${s * h}`] };
      if (tier === 1) return { ask: t(`圆锥的底面积是 ${s} 平方厘米，高 ${h} 厘米。体积是多少？`, `A cone has a base of ${s} square cm and is ${h} cm high. What is its volume?`), fig: { k: 'solid', shape: 'cone', r: 3, h, base: s }, answer: fill((s * h) / 3, cucm()), hint: t('底面积 × 高，再除以 3。', 'Base area × height, then divide by 3.'), why: [`${s} × ${h} = ${s * h}`, `${s * h} ÷ 3 = ${(s * h) / 3}`] };
      const R = int(r, 2, 6), base = fix(PI * R * R), cone = R % 3 === 0 && r() < 0.5, v = fix((base * h) / (cone ? 3 : 1));
      return { ask: (cone ? t(`博博的漏斗是圆锥形，底面半径 ${R} 厘米，高 ${h} 厘米。它能装多少立方厘米的油？`, `Bo’s funnel is a cone with a radius of ${R} cm and a height of ${h} cm. How many cubic cm of oil does it hold?`) : t(`博博的油桶是圆柱形，底面半径 ${R} 厘米，高 ${h} 厘米。它能装多少立方厘米的油？`, `Bo’s oil can is a cylinder with a radius of ${R} cm and a height of ${h} cm. How many cubic cm of oil does it hold?`)) + t('（π 取 3.14）', ' (Use 3.14 for π.)'), fig: { k: 'solid', shape: cone ? 'cone' : 'cylinder', r: R, h }, answer: fill(v, cucm()), hint: t('先算底面积：3.14 × 半径 × 半径。', 'Find the base first: 3.14 × radius × radius.'), why: [`3.14 × ${R} × ${R} = ${base}`, `${base} × ${h} = ${fix(base * h)}`, ...(cone ? [`${fix(base * h)} ÷ 3 = ${v}`] : [])] };
    },
  },
];
