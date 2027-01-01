/** Grades 3 and 4. Every text stands in Chinese and English; numbers come by chance. */
import { t } from '../../core/i18n';
import { fill, fix, int, options, pick, type Lesson } from '../lesson';

const cm = () => t('厘米', 'cm'), m = () => t('米', 'm'), sqm = () => t('平方米', 'square m');

export const grade3 = (): Lesson[] => [
  {
    name: t('多位数乘一位数', 'Multiplying bigger numbers'),
    story: [
      t('积木站的小熊敦敦正在修站台。“一面墙要 23 块砖，4 面墙要多少块？口诀表里可没有 23 呀！”', 'At Brick Station, Bruno the bear is building a platform. “One wall takes 23 bricks. How many for 4 walls? There is no 23 in the times table!”'),
      t('栗子拿来一块大积木，从中间一掰：“23 太大，就掰成 20 和 3，分开算！”', 'Chestnut takes a big block and snaps it in two. “23 is too big? Break it into 20 and 3, and do them one by one!”'),
    ],
    teach: [
      { say: t('把 23 拆成 20 和 3，画成一个分成两块的长方形。', 'Split 23 into 20 and 3, and draw a rectangle with two parts.'), fig: { k: 'areas', cols: [20, 3], rows: [4], hide: true }, lines: ['23 × 4 = ?'] },
      { say: t('先算 20 × 4 = 80，再算 3 × 4 = 12，填进格子里。', 'First 20 × 4 = 80, then 3 × 4 = 12. Write them into the boxes.'), fig: { k: 'areas', cols: [20, 3], rows: [4] }, lines: ['20 × 4 = 80', '3 × 4 = 12'] },
      { say: t('两块加起来，就是答案。', 'Add both parts to get the answer.'), fig: { k: 'areas', cols: [20, 3], rows: [4] }, ask: { q: '80 + 12 =', value: 92 } },
      { say: t('竖式是同样的意思：个位 3 × 4 = 12，写 2 进 1；十位 2 × 4 = 8，加上进来的 1 是 9。', 'Column form says the same: ones 3 × 4 = 12, write 2, carry 1. Tens 2 × 4 = 8, and the carried 1 makes 9.'), fig: { k: 'column', a: 23, b: 4, op: '×', show: 2 }, lines: ['2 × 4 + 1 = 9'] },
    ],
    tip: t('大数拆成整百、整十和几，分别乘，再加起来。', 'Split the big number into hundreds, tens and ones, multiply each, and add up.'),
    make: (tier, r) => {
      const b = int(r, 3, 9), a = tier === 1 ? int(r, 112, 389) : int(r, 13, 89), n = a * b;
      const parts = [Math.floor(a / 100) * 100, Math.floor((a % 100) / 10) * 10, a % 10].filter(Boolean);
      const why = [...parts.map((p) => `${p} × ${b} = ${p * b}`), ...(parts.length > 1 ? [`${parts.map((p) => p * b).join(' + ')} = ${n}`] : []), `${a} × ${b} = ${n}`];
      const hint = t(`把 ${a} 拆成 ${parts.join('、')}，每一份都乘 ${b}。`, `Split ${a} into ${parts.join(', ')} and multiply each by ${b}.`);
      if (tier < 2) return { ask: t('算一算。', 'Work it out.'), fig: tier === 0 ? { k: 'areas', cols: parts, rows: [b], hide: true } : undefined, answer: fill(n, '', `${a} × ${b} =`), hint, why };
      const used = int(r, 5, 12);
      return { ask: t(`敦敦运来 ${b} 车砖，每车 ${a} 块。修站台用掉 ${used} 块，还剩多少块？`, `Bruno brings ${b} loads of ${a} bricks. He uses ${used} for the platform. How many are left?`), answer: fill(n - used), hint: t('先用乘法算一共运来多少块。', 'First multiply to find out how many bricks he brought.'), why: [`${a} × ${b} = ${n}`, `${n} − ${used} = ${n - used}`] };
    },
  },
  {
    name: t('两位数乘两位数', 'Two digits times two digits'),
    story: [
      t('新站台要铺地砖：每行 14 块，铺 12 行。敦敦掰着爪子：“这次两个数都好大！”', 'The new platform needs tiles: 14 in a row, 12 rows. Bruno counts on his claws. “Now both numbers are big!”'),
      t('“两个数都拆开就好啦，”栗子在地上画了个大格子，“一整块地，分成四小块来算。”', '“Then split them both,” says Chestnut and draws on the ground. “One big floor becomes four small ones.”'),
    ],
    teach: [
      { say: t('14 拆成 10 和 4，12 拆成 10 和 2，地面分成了 4 块。', 'Split 14 into 10 and 4, and 12 into 10 and 2. The floor now has 4 parts.'), fig: { k: 'areas', cols: [10, 4], rows: [10, 2], hide: true }, lines: ['14 × 12 = ?'] },
      { say: t('一块一块算：100、40、20、8。', 'Work out each part: 100, 40, 20 and 8.'), fig: { k: 'areas', cols: [10, 4], rows: [10, 2] }, lines: ['10 × 10 = 100', '4 × 10 = 40', '10 × 2 = 20', '4 × 2 = 8'] },
      { say: t('下面两块合起来是 14 × 2 = 28，上面两块合起来是 14 × 10 = 140。', 'The two lower parts make 14 × 2 = 28, the two upper ones 14 × 10 = 140.'), fig: { k: 'areas', cols: [14], rows: [10, 2] }, ask: { q: '140 + 28 =', value: 168 } },
      { say: t('竖式就是这样来的：先用个位 2 去乘，再用十位 1 去乘，第二行要从十位写起。', 'That is how the column form works: multiply by the 2 first, then by the 1 in the tens place. The second row starts under the tens.'), fig: { k: 'column', a: 14, b: 12, op: '×', show: 9 }, lines: ['14 × 12 = 168'] },
    ],
    tip: t('先乘个位，再乘十位，最后把两次的积加起来。', 'Multiply by the ones, then by the tens, and add both results.'),
    make: (tier, r) => {
      const a = tier === 0 ? int(r, 11, 19) : int(r, 21, 68), b = tier === 0 ? int(r, 11, 19) : int(r, 12, 39), b0 = b % 10, b1 = b - b0, n = a * b;
      const why = b0 ? [`${a} × ${b0} = ${a * b0}`, `${a} × ${b1} = ${a * b1}`, `${a * b1} + ${a * b0} = ${n}`] : [`${a} × ${b1 / 10} = ${(a * b1) / 10}`, `${a} × ${b} = ${n}`];
      const hint = b0 ? t(`把 ${b} 拆成 ${b1} 和 ${b0}，分别去乘 ${a}。`, `Split ${b} into ${b1} and ${b0}, and multiply ${a} by each.`) : t(`先算 ${a} × ${b1 / 10}，再在后面添一个 0。`, `Work out ${a} × ${b1 / 10} first, then put a 0 at the end.`);
      if (tier < 2) return { ask: t('算一算。', 'Work it out.'), fig: tier === 0 ? { k: 'areas', cols: [10, a - 10], rows: [b1, b0], hide: true } : undefined, answer: fill(n, '', `${a} × ${b} =`), hint, why };
      return pick(r, [
        { ask: t(`礼堂里有 ${b} 排座位，每排 ${a} 个。一共能坐多少位观众？`, `The hall has ${b} rows with ${a} seats each. How many people can sit down?`), answer: fill(n), hint, why },
        { ask: t(`一箱积木 ${a} 元，积木站买了 ${b} 箱。一共要付多少元？`, `A box of blocks costs ${a} yuan. Brick Station buys ${b} boxes. How much is that?`), answer: fill(n, t('元', 'yuan')), hint, why },
      ]);
    },
  },
  {
    name: t('周长', 'Perimeter'),
    story: [
      t('站台旁边有块长方形的草莓地。敦敦想围一圈小栅栏，免得雾里有人踩到草莓。', 'Next to the platform there is a strawberry field. Bruno wants a little fence around it, so that nobody steps on the berries in the fog.'),
      t('“栅栏要买多长呢？”栗子沿着地边走了一圈：“走一圈的长度，就是答案！”', '“How much fence do I need?” Chestnut walks once around the field. “As long as my walk!”'),
    ],
    teach: [
      { say: t('沿着图形的边走一圈，走过的长度就叫周长。', 'Walk along the edge once around a shape. The length of your walk is called the perimeter.'), fig: { k: 'rect', w: 6, h: 4, unit: m(), edge: true } },
      { say: t('长方形有两条长、两条宽：6 + 4 + 6 + 4。', 'A rectangle has two long sides and two short ones: 6 + 4 + 6 + 4.'), fig: { k: 'rect', w: 6, h: 4, unit: m(), edge: true }, lines: ['6 + 4 + 6 + 4 = 20'] },
      { say: t('一条长和一条宽是一半，再乘 2 更快。', 'One long and one short side are half of it. Doubling that is faster.'), fig: { k: 'rect', w: 6, h: 4, unit: m(), edge: true }, lines: ['(6 + 4) × 2 = 20', t('长方形周长 = (长 + 宽) × 2', 'Perimeter = (length + width) × 2')] },
      { say: t('正方形四条边一样长，边长乘 4 就行。边长 5 米的正方形，周长是多少？', 'All four sides of a square are equal, so multiply one by 4. What is the perimeter of a square with sides of 5 m?'), fig: { k: 'rect', w: 5, h: 5, unit: m(), edge: true }, ask: { q: '5 × 4 =', value: 20, after: m() } },
    ],
    tip: t('周长是一圈的长度：长方形 (长 + 宽) × 2，正方形 边长 × 4。', 'Perimeter is once around: rectangle (length + width) × 2, square side × 4.'),
    make: (tier, r) => {
      const h = int(r, 3, 9), w = h + int(r, 1, 8), round = (w + h) * 2;
      const why = [`${w} + ${h} = ${w + h}`, `${w + h} × 2 = ${round}`];
      if (tier === 0) return { ask: t('这个长方形的周长是多少？', 'What is the perimeter of this rectangle?'), fig: { k: 'rect', w, h, unit: cm(), edge: true }, answer: fill(round, cm()), hint: t('长加宽，再乘 2。', 'Add length and width, then double it.'), why };
      if (tier === 1) { const a = int(r, 6, 25); return pick(r, [
        { ask: t(`一个正方形的周长是 ${a * 4} 厘米，它的边长是多少？`, `A square has a perimeter of ${a * 4} cm. How long is one side?`), answer: fill(a, cm()), hint: t('正方形有 4 条一样长的边。', 'A square has 4 equal sides.'), why: [`${a * 4} ÷ 4 = ${a}`] },
        { ask: t(`一个长方形长 ${w} 厘米，周长是 ${round} 厘米。宽是多少？`, `A rectangle is ${w} cm long and has a perimeter of ${round} cm. How wide is it?`), answer: fill(h, cm()), hint: t('先用周长除以 2，得到一条长和一条宽的和。', 'Halve the perimeter: that is one length plus one width.'), why: [`${round} ÷ 2 = ${w + h}`, `${w + h} − ${w} = ${h}`] },
      ]); }
      return { ask: t(`敦敦要围一块长 ${w} 米、宽 ${h} 米的菜地，其中一条长边靠着墙，不用围。栅栏至少要多长？`, `Bruno fences a garden ${w} m long and ${h} m wide. One long side is against a wall and needs no fence. How much fence does he need?`), fig: { k: 'rect', w, h, unit: m(), wall: true }, answer: fill(w + h * 2, m()), hint: t('靠墙的那条长不算，只围 3 条边。', 'Leave out the side at the wall: only 3 sides need a fence.'), why: [`${h} × 2 = ${h * 2}`, `${w} + ${h * 2} = ${w + h * 2}`] };
    },
  },
  {
    name: t('面积', 'Area'),
    story: [
      t('栅栏围好了，敦敦又要给候车室铺地毯。他买了和栅栏一样长的绳子，可绳子怎么也盖不住地面。', 'The fence is done. Now Bruno wants a carpet for the waiting room. He tries to cover the floor with a rope as long as the fence, and it just will not work.'),
      t('“围一圈看的是线，铺满看的是面！”栗子拿出一块边长 1 米的方垫子，“数数能铺几块。”', '“Going around is a line. Covering is a surface!” Chestnut takes out a square mat, 1 m on each side. “Count how many of these fit.”'),
    ],
    teach: [
      { say: t('面的大小叫面积。边长 1 米的正方形，面积是 1 平方米。', 'The size of a surface is its area. A square with sides of 1 m has an area of 1 square metre.'), fig: { k: 'rect', w: 1, h: 1, unit: m(), grid: true } },
      { say: t('这间屋子长 5 米、宽 3 米：每行铺 5 块，铺 3 行。', 'This room is 5 m long and 3 m wide: 5 squares in a row, and 3 rows.'), fig: { k: 'rect', w: 5, h: 3, unit: m(), grid: true }, ask: { q: '5 × 3 =', value: 15, after: sqm() } },
      { say: t('所以长方形的面积等于长乘宽，正方形的面积等于边长乘边长。', 'So the area of a rectangle is length times width, and of a square side times side.'), fig: { k: 'rect', w: 5, h: 3, unit: m(), grid: true }, lines: [t('长方形面积 = 长 × 宽', 'Area = length × width')] },
      { say: t('别弄混：周长是一圈的长，用米；面积是铺满的大小，用平方米。', 'Do not mix them up: perimeter is a length, in metres. Area is a surface, in square metres.'), fig: { k: 'rect', w: 5, h: 3, unit: m(), edge: true, grid: true }, lines: ['(5 + 3) × 2 = 16', '5 × 3 = 15'] },
    ],
    tip: t('面积是铺满要多少个小方块：长 × 宽。', 'Area tells how many squares cover it: length × width.'),
    make: (tier, r) => {
      const h = int(r, 3, 9), w = h + int(r, 1, 7), s = w * h;
      if (tier === 0) return { ask: t('这个长方形的面积是多少？', 'What is the area of this rectangle?'), fig: { k: 'rect', w, h, unit: m(), grid: true }, answer: fill(s, sqm()), hint: t(`每行 ${w} 块，有 ${h} 行。`, `${w} squares in a row, ${h} rows.`), why: [`${w} × ${h} = ${s}`] };
      if (tier === 1) return { ask: t(`一块长方形地毯的面积是 ${s} 平方米，长 ${w} 米。宽是多少米？`, `A carpet has an area of ${s} square m and is ${w} m long. How wide is it?`), answer: fill(h, m()), hint: t('长 × 宽 = 面积，倒过来用除法。', 'Length × width = area. Go backwards: divide.'), why: [`${s} ÷ ${w} = ${h}`] };
      const per = int(r, 3, 8);
      return { ask: t(`草莓地长 ${w} 米、宽 ${h} 米，每平方米种 ${per} 棵。一共能种多少棵草莓？`, `The strawberry field is ${w} m long and ${h} m wide, with ${per} plants on each square metre. How many plants is that?`), answer: fill(s * per), hint: t('先算面积有多少平方米。', 'Work out the area first.'), why: [`${w} × ${h} = ${s}`, `${s} × ${per} = ${s * per}`] };
    },
  },
  {
    name: t('分数的初步认识', 'First fractions'),
    story: [
      t('开工庆祝会上只有一个大蛋糕，却有 4 位客人。敦敦愁眉苦脸：“1 除以 4，不够 1 怎么写呀？”', 'There is one big cake for the party, and 4 guests. Bruno frowns. “1 shared by 4? How do I write something smaller than 1?”'),
      t('“用分数！”栗子举起蛋糕刀，“先平均切开，再看拿了几份。”', '“With a fraction!” Chestnut lifts the cake knife. “Cut it into equal parts, then count the parts you take.”'),
    ],
    teach: [
      { say: t('把蛋糕平均分成 4 份，拿 1 份，就是这个蛋糕的 1/4。', 'Cut the cake into 4 equal parts and take 1. That is 1/4 of the cake.'), fig: { k: 'pie', n: 1, d: 4 }, lines: ['1/4'] },
      { say: t('横线下面是分母，表示平均分成几份；上面是分子，表示拿了几份。这里是 3/8。', 'The number below the line tells how many equal parts there are, the one above how many we take. This is 3/8.'), fig: { k: 'pie', n: 3, d: 8 }, lines: ['3/8'] },
      { say: t('切得越多，每份越小。所以 1/2 比 1/4 大，1/4 又比 1/8 大。', 'The more parts you cut, the smaller each one is. So 1/2 is more than 1/4, and 1/4 is more than 1/8.'), fig: { k: 'bars', bars: [[1, 2], [1, 4], [1, 8]] }, lines: ['1/2 > 1/4 > 1/8'] },
      { say: t('份的大小一样时，加减只要数份数：2 份加 3 份是 5 份，分母不变。', 'When the parts are the same size, just count parts: 2 parts and 3 parts are 5 parts. The bottom number stays.'), fig: { k: 'bars', bars: [[2, 8], [3, 8], [5, 8]] }, lines: ['2/8 + 3/8 = 5/8'], ask: { q: t('3/7 + 2/7 是几个 1/7？', '3/7 + 2/7: how many sevenths?'), value: 5 } },
    ],
    tip: t('先平均分，分母是总份数，分子是取的份数。', 'Equal parts first: bottom = all parts, top = parts taken.'),
    make: (tier, r) => {
      if (tier === 0) { const d = int(r, 3, 9), n = int(r, 1, d - 1); return { ask: t('涂色的部分是几分之几？', 'Which fraction is coloured?'), fig: { k: 'pie', n, d }, answer: { frac: [n, d] }, hint: t('分母写一共几份，分子写涂了几份。', 'Bottom: all the parts. Top: the coloured parts.'), why: [t(`平均分成 ${d} 份，涂了 ${n} 份，是 ${n}/${d}`, `${d} equal parts, ${n} coloured: ${n}/${d}`)] }; }
      if (tier === 1) {
        const same = r() < 0.5, d = int(r, 5, 9), n = int(r, 1, d - 2), up = int(r, n + 1, d - 1), e = d + int(r, 1, 4);
        const [big, small] = same ? [`${up}/${d}`, `${n}/${d}`] : [`${n}/${d}`, `${n}/${e}`];
        return { ask: t('哪个分数更大？', 'Which fraction is bigger?'), answer: options(r, big, small), hint: same ? t('每份一样大，看谁拿的份数多。', 'The parts are the same size. Who has more of them?') : t('份数一样多，看谁的每份大。切得越多，每份越小。', 'Same number of parts. Whose parts are bigger? More cuts make smaller parts.'), why: [same ? t(`都是 ${d} 份里的，${up} 份比 ${n} 份多`, `Both are cut into ${d} parts, and ${up} parts are more than ${n}`) : t(`分成 ${d} 份的每份，比分成 ${e} 份的每份大`, `A part out of ${d} is bigger than a part out of ${e}`), `${big} > ${small}`] };
      }
      const d = int(r, 7, 12), a = int(r, 1, d - 4), b = int(r, 1, d - a - 2), left = d - a - b;
      return { ask: t(`一块巧克力平均分成 ${d} 格。敦敦吃了 ${a}/${d}，栗子吃了 ${b}/${d}。还剩这块巧克力的几分之几？`, `A chocolate bar has ${d} equal pieces. Bruno eats ${a}/${d} of it, Chestnut ${b}/${d}. Which fraction is left?`), fig: { k: 'bars', bars: [[a, d], [b, d]] }, answer: { frac: [left, d] }, hint: t(`整块就是 ${d}/${d}。`, `The whole bar is ${d}/${d}.`), why: [`${a}/${d} + ${b}/${d} = ${a + b}/${d}`, `${d}/${d} − ${a + b}/${d} = ${left}/${d}`] };
    },
  },
];

const PLACES = () => [t('十万位', '100,000s'), t('万位', '10,000s'), t('千位', '1,000s'), t('百位', '100s'), t('十位', '10s'), t('个位', '1s')];

export const grade4 = (): Lesson[] => [
  {
    name: t('大数的认识', 'Big numbers'),
    story: [
      t('列车爬上了雪山。小猫雪球是这里的探险家，她的记录本上写着：“今天数到 304500 片雪花。”', 'The train climbs the snowy mountain. Snowball the cat is an explorer. Her notebook says: “Counted 304500 snowflakes today.”'),
      t('“可是这么长的数，我自己都不会读了！”栗子教她：“从右往左，四位一段，中间画条线。”', '“But now I cannot read my own number!” Chestnut shows her: “Start at the right, and draw a line after every four digits.”'),
    ],
    teach: [
      { say: t('每满十个就进到左边一位：10 个一千是一万，10 个一万是十万。', 'Ten of one place make one of the next: 10 thousands are ten thousand, 10 of those a hundred thousand.'), fig: { k: 'places', heads: PLACES(), digits: ['3', '0', '4', '5', '0', '0'] } },
      { say: t('304500：四位一段，左边是 30 个万，右边是 4500。读作三十万四千五百。', 'In China we group by four digits: 30 ten-thousands (wan) and 4500. In English we say three hundred four thousand five hundred.'), lines: [t('30 | 4500 → 30 万 4500', '30 | 4500 → 30 wan 4500')], fig: { k: 'places', heads: PLACES(), digits: ['3', '0', '4', '5', '0', '0'] } },
      { say: t('整万的数，去掉末尾 4 个 0，写上“万”字就行。', 'A number with four zeros at the end is easy to write in wan (1 wan = 10000): drop the four zeros.'), lines: [t('250000 = 25 万', '250000 = 25 wan')], ask: { q: '480000 =', value: 48, after: t('万', 'wan') } },
      { say: t('求大约是几万，要看千位：0 到 4 舍去，5 到 9 向万位进 1。', 'To round to ten-thousands, look at the thousands: 0 to 4 round down, 5 to 9 round up.'), lines: [t('43000 ≈ 4 万', '43000 ≈ 4 wan'), t('47000 ≈ 5 万', '47000 ≈ 5 wan')] },
    ],
    tip: t('从右往左四位一级；四舍五入看下一位。', 'Group by four from the right; to round, look at the next digit.'),
    make: (tier, r) => {
      if (tier === 0) { const a = int(r, 1, 9), b = int(r, 1, 9), c = int(r, 1, 9), n = a * 100000 + b * 1000 + c * 10; return { ask: t(`由 ${a} 个十万、${b} 个千和 ${c} 个十组成的数是多少？`, `Which number has ${a} hundred-thousands, ${b} thousands and ${c} tens?`), fig: { k: 'places', heads: PLACES(), digits: ['', '', '', '', '', ''] }, answer: fill(n), hint: t('哪一位上没有，就写 0 占位。', 'Write 0 in every place that has nothing.'), why: [`${a * 100000} + ${b * 1000} + ${c * 10} = ${n}`] }; }
      const wan = int(r, 12, 89);
      if (tier === 1) return r() < 0.5
        ? { ask: t(`${wan * 10000} 是多少万？`, `How many wan are ${wan * 10000}? (1 wan = 10000)`), answer: fill(wan, t('万', 'wan')), hint: t('去掉末尾的 4 个 0。', 'Drop the four zeros at the end.'), why: [`${wan * 10000} ÷ 10000 = ${wan}`] }
        : { ask: t(`${wan} 万写成数字是多少？`, `Write ${wan} wan as a number. (1 wan = 10000)`), answer: fill(wan * 10000), hint: t('一万是 10000，后面有 4 个 0。', '1 wan is 10000, with four zeros.'), why: [`${wan} × 10000 = ${wan * 10000}`] };
      const k = int(r, 0, 9), rest = int(r, 100, 999), n = wan * 10000 + k * 1000 + rest, about = k >= 5 ? wan + 1 : wan;
      return { ask: t(`雪球今天数到 ${n} 片雪花。四舍五入，大约是多少万片？`, `Snowball counted ${n} snowflakes today. Round it: about how many wan is that? (1 wan = 10000)`), answer: fill(about, t('万', 'wan')), hint: t('看千位上的数字：小于 5 舍去，5 或更大就进 1。', 'Look at the thousands digit: below 5 round down, 5 or more round up.'), why: [t(`千位是 ${k}，${k >= 5 ? '满 5，向万位进 1' : '不满 5，舍去'}`, `The thousands digit is ${k}: ${k >= 5 ? 'round up' : 'round down'}`), t(`${n} ≈ ${about} 万`, `${n} ≈ ${about} wan`)] };
    },
  },
  {
    name: t('除数是两位数的除法', 'Dividing by two digits'),
    story: [
      t('山上的探险队有 252 块饼干，要分装进 21 个背包。雪球挠挠耳朵：“除以 21？口诀里只有一位数呀！”', 'The explorers have 252 biscuits for 21 backpacks. Snowball scratches her ear. “Divide by 21? The times table only has small numbers!”'),
      t('“把 21 看成 20，先猜一猜，”栗子说，“猜大了就改小，猜小了就改大。这叫试商。”', '“Pretend that 21 is 20 and make a guess,” says Chestnut. “Too big? Go down. Too small? Go up. Guessing is allowed!”'),
    ],
    teach: [
      { say: t('先看前两位 25：把 21 看成 20，25 里有 1 个 20，商 1 写在十位上。', 'Look at the first two digits, 25. Take 21 as about 20: it fits once. Write 1 above the tens.'), fig: { k: 'divide', n: 252, d: 21, show: 1 }, lines: ['1 × 21 = 21', '25 − 21 = 4'] },
      { say: t('把个位的 2 落下来，变成 42。42 里有几个 21？', 'Bring down the 2 to make 42. How many times does 21 fit into 42?'), fig: { k: 'divide', n: 252, d: 21, show: 1 }, ask: { q: '42 ÷ 21 =', value: 2 } },
      { say: t('商 2 写在个位上，正好除尽。每个背包装 12 块。', 'Write 2 above the ones. Nothing is left: 12 biscuits for each backpack.'), fig: { k: 'divide', n: 252, d: 21, show: 2 }, lines: ['252 ÷ 21 = 12'] },
      { say: t('还有一个好用的规律：被除数和除数同时去掉一个 0，商不变。', 'A handy rule: drop one zero from both numbers, and the answer stays the same.'), lines: ['180 ÷ 30 = 6', '18 ÷ 3 = 6'] },
    ],
    tip: t('除数看成整十数来试商；每次剩下的数都要比除数小。', 'Round the divisor to guess; what is left must always be smaller than the divisor.'),
    make: (tier, r) => {
      if (tier === 0) { const d = int(r, 2, 9) * 10, q = int(r, 3, 9), n = d * q; return { ask: t('算一算。', 'Work it out.'), answer: fill(q, '', `${n} ÷ ${d} =`), hint: t('两个数同时去掉一个 0 再算。', 'Drop one zero from both numbers.'), why: [`${n / 10} ÷ ${d / 10} = ${q}`, `${n} ÷ ${d} = ${q}`] }; }
      const d = int(r, 12, 39), round = Math.round(d / 10) * 10;
      const hint = t(`把 ${d} 看成 ${round} 来试商。`, `Take ${d} as about ${round} and guess.`);
      if (tier === 1) { const q = int(r, 11, 29), n = d * q, q1 = Math.floor(q / 10) * 10, q0 = q - q1; return { ask: t('算一算。', 'Work it out.'), answer: fill(q, '', `${n} ÷ ${d} =`), hint, why: [`${d} × ${q1} = ${d * q1}`, `${n} − ${d * q1} = ${n - d * q1}`, ...(q0 ? [`${n - d * q1} ÷ ${d} = ${q0}`, `${q1} + ${q0} = ${q}`] : [`${n} ÷ ${d} = ${q}`])] }; }
      const q = int(r, 4, 9), rest = int(r, 1, d - 1), n = d * q + rest;
      return { ask: t(`${n} 块饼干，每 ${d} 块装一箱。能装满几箱，还剩几块？`, `${n} biscuits, ${d} to a box. How many full boxes, and how many biscuits are left?`), answer: { fill: [{ value: q, after: t('箱', 'boxes') }, { value: rest, before: t('剩', 'left:'), after: t('块', 'biscuits') }] }, hint, why: [`${d} × ${q} = ${d * q}`, `${n} − ${d * q} = ${rest}`] };
    },
  },
  {
    name: t('运算定律与简便计算', 'Clever calculating'),
    story: [
      t('缆车站的铃响了：“3 分钟后出发！”可是雪球还在埋头算 25 × 37 × 4，算得满头大汗。', 'The cable car bell rings: “Leaving in 3 minutes!” But Snowball is still working on 25 × 37 × 4, puffing and sweating.'),
      t('栗子看了一眼就说：“3700！”雪球瞪大了眼睛：“你是怎么做到的？”“换个顺序，让好朋友先手拉手。”', 'Chestnut takes one look: “3700!” Snowball stares. “How did you do that?” “I changed the order, so that good friends hold hands first.”'),
    ],
    teach: [
      { say: t('加法里，数的位置可以换，也可以先加后面两个。找能凑成整百的好朋友！', 'In a sum you may change the order, and add any two first. Look for friends that make a hundred!'), lines: ['46 + 78 + 54', '= 46 + 54 + 78', '= 100 + 78', '= 178'] },
      { say: t('乘法也一样。记住两对好朋友：25 和 4，125 和 8。', 'The same is true for multiplying. Remember two pairs of friends: 25 and 4, 125 and 8.'), lines: ['25 × 4 = 100', '125 × 8 = 1000'], ask: { q: '25 × 4 × 37 =', value: 3700 } },
      { say: t('乘法分配律：两块地一样宽，可以拼成一块大地再算。', 'The distributive law: two fields of the same width can be joined into one big field.'), fig: { k: 'areas', cols: [64, 36], rows: [7], hide: true }, lines: ['64 × 7 + 36 × 7', '= (64 + 36) × 7', '= 100 × 7 = 700'] },
      { say: t('反过来，102 × 45 可以拆开：100 个 45，再加 2 个 45。', 'It works backwards too. 102 × 45 is 100 times 45, and 2 times 45 more.'), lines: ['102 × 45', '= 100 × 45 + 2 × 45', '= 4500 + 90 = 4590'] },
    ],
    tip: t('先看一看有没有能凑整的好朋友，再动笔。', 'Look for friends that make a round number before you start.'),
    make: (tier, r) => {
      if (tier === 0) { const a = int(r, 21, 79), c = 100 - a, b = int(r, 21, 89); return { ask: t('用简便方法算一算。', 'Find the clever way.'), answer: fill(100 + b, '', `${a} + ${b} + ${c} =`), hint: t(`${a} 的好朋友是谁？加起来正好 100。`, `Who is the friend of ${a}? Together they make 100.`), why: [`${a} + ${c} = 100`, `100 + ${b} = ${100 + b}`] }; }
      if (tier === 1) { const [p, q] = pick(r, [[25, 4], [125, 8]]), n = int(r, 11, 49); return { ask: t('用简便方法算一算。', 'Find the clever way.'), answer: fill(p * q * n, '', `${p} × ${n} × ${q} =`), hint: t(`先算 ${p} × ${q}。`, `Do ${p} × ${q} first.`), why: [`${p} × ${q} = ${p * q}`, `${p * q} × ${n} = ${p * q * n}`] }; }
      const x = int(r, 12, 48), a = int(r, 23, 77);
      return r() < 0.5
        ? { ask: t(`一张缆车票 ${x} 元。上午卖了 ${a} 张，下午卖了 ${100 - a} 张。一共卖了多少元？`, `A cable car ticket costs ${x} yuan. ${a} were sold in the morning and ${100 - a} in the afternoon. How much money is that?`), answer: fill(x * 100, t('元', 'yuan')), hint: t('先算一天一共卖了几张。', 'First add up the tickets of the whole day.'), why: [`${x} × ${a} + ${x} × ${100 - a} = ${x} × (${a} + ${100 - a})`, `${x} × 100 = ${x * 100}`] }
        : { ask: t('用简便方法算一算。', 'Find the clever way.'), answer: fill(102 * x, '', `102 × ${x} =`), hint: t('把 102 拆成 100 和 2。', 'Split 102 into 100 and 2.'), why: [`100 × ${x} = ${100 * x}`, `2 × ${x} = ${2 * x}`, `${100 * x} + ${2 * x} = ${102 * x}`] };
    },
  },
  {
    name: t('三角形的内角和', 'Angles of a triangle'),
    story: [
      t('雪球的帐篷被风吹歪了。她只记得两个角是 60° 和 70°，第三个角的标签被雪埋住了。', 'The wind has bent Snowball’s tent. She knows that two corners were 60° and 70°, but the label of the third one is under the snow.'),
      t('“不用挖雪，”栗子撕下一张三角形纸片的三个角，拼在一起，“看，它们总能拼成一条直线！”', '“No need to dig,” says Chestnut, tears the three corners off a paper triangle and puts them side by side. “See? They always make a straight line!”'),
    ],
    teach: [
      { say: t('角的大小用度来量。直角是 90°，平角是一条直线，180°。', 'Angles are measured in degrees. A right angle is 90°, and a straight line is 180°.'), fig: { k: 'angle', parts: [90, 90] } },
      { say: t('把三角形的三个角撕下来拼在一起，正好是一个平角。', 'Tear off the three corners of a triangle and put them together: they make a straight line.'), fig: { k: 'angle', parts: [60, 70, 50] }, lines: ['60° + 70° + 50° = 180°'] },
      { say: t('所以知道两个角，就能算出第三个。', 'So when you know two angles, you can work out the third.'), fig: { k: 'triangle', angles: [60, 70, 50], hide: 2 }, lines: ['60 + 70 = 130'], ask: { q: '180 − 130 =', value: 50, after: '°' } },
      { say: t('按角分类：三个角都小于 90° 是锐角三角形，有一个直角是直角三角形，有一个角大于 90° 是钝角三角形。', 'Names of triangles: all angles under 90° is acute, one right angle is right-angled, one angle over 90° is obtuse.'), fig: { k: 'triangle', angles: [30, 110, 40] }, lines: ['110° > 90°'] },
    ],
    tip: t('三角形的内角和永远是 180°，不管它是大是小。', 'The angles of a triangle always add up to 180°, big or small.'),
    make: (tier, r) => {
      const a = int(r, 35, 80), b = int(r, 35, 80), c = 180 - a - b;
      const hint = t('三个角加起来是 180°。', 'The three angles add up to 180°.');
      if (tier === 0) return { ask: t('问号处的角是多少度？', 'How big is the angle with the question mark?'), fig: { k: 'triangle', angles: [a, b, c], hide: 2 }, answer: fill(c, '°'), hint, why: [`${a} + ${b} = ${a + b}`, `180 − ${a + b} = ${c}`] };
      if (tier === 1) {
        const big = pick(r, [90, int(r, 96, 120), int(r, 60, 85)]), x = int(r, big < 90 ? 100 - big : 25, big < 90 ? 79 : 55), y = 180 - big - x, names = [t('锐角三角形', 'Acute'), t('直角三角形', 'Right-angled'), t('钝角三角形', 'Obtuse')], max = Math.max(big, x, y), at = max < 90 ? 0 : max === 90 ? 1 : 2;
        return { ask: t(`一个三角形有两个角是 ${x}° 和 ${y}°。它是什么三角形？`, `Two angles of a triangle are ${x}° and ${y}°. What kind of triangle is it?`), answer: options(r, names[at], ...names), hint: t('先算第三个角，再看最大的角。', 'Work out the third angle, then look at the biggest one.'), why: [`180 − ${x} − ${y} = ${big}`, t(`最大的角是 ${max}°，所以是${names[at]}`, `The biggest angle is ${max}°, so it is ${names[at].toLowerCase()}`)] };
      }
      const base = int(r, 30, 75), top = 180 - base * 2;
      return { ask: t(`雪球的帐篷正面是一个等腰三角形，两个底角都是 ${base}°。顶角是多少度？`, `The front of Snowball’s tent is a triangle with two equal sides. Both angles at the bottom are ${base}°. How big is the angle at the top?`), fig: { k: 'triangle', angles: [base, base, top], hide: 2 }, answer: fill(top, '°'), hint: t('两个底角一样大，都要减掉。', 'Both bottom angles are equal. Take both away.'), why: [`${base} × 2 = ${base * 2}`, `180 − ${base * 2} = ${top}`] };
    },
  },
  {
    name: t('小数的意义和加减', 'Decimals'),
    story: [
      t('山顶小卖部的热可可 4.5 元，饼干 2.35 元。雪球把数字的最右边对齐一加，得到了 2.8 元，店主直摇头。', 'At the top, hot cocoa costs 4.5 yuan and a cookie 2.35. Snowball lines the numbers up at the right, adds, and gets 2.8. The shopkeeper shakes his head.'),
      t('“两样东西，怎么会比热可可还便宜？”栗子悄悄说，“小数要对齐的，是小数点。”', '“How can both cost less than the cocoa alone?” Chestnut whispers: “With decimals you line up the point.”'),
    ],
    teach: [
      { say: t('把一个正方形平均分成 100 格，涂 35 格，就是百分之三十五，写成小数是 0.35。', 'Cut a square into 100 equal cells and colour 35: that is 35 hundredths, written 0.35.'), fig: { k: 'hundred', n: 35 }, lines: ['35/100 = 0.35'] },
      { say: t('小数点右边第一位是十分位，第二位是百分位。0.35 是 3 个 0.1 和 5 个 0.01。', 'The first place after the point is for tenths, the second for hundredths. 0.35 is 3 tenths and 5 hundredths.'), fig: { k: 'places', heads: [t('个位', 'ones'), '.', t('十分位', 'tenths'), t('百分位', 'hundredths')], digits: ['0', '.', '3', '5'] } },
      { say: t('末尾添 0，大小不变：0.5 和 0.50 一样大，都是半块。', 'A zero at the end changes nothing: 0.5 and 0.50 are equal. Both are half of the square.'), fig: { k: 'hundred', n: 50 }, lines: ['0.5 = 0.50'] },
      { say: t('加减时小数点对齐。4.5 写成 4.50，再加 2.35。', 'To add, line up the points. Write 4.5 as 4.50, then add 2.35.'), fig: { k: 'column', a: 4.5, b: 2.35, op: '+', places: 2 }, ask: { q: '4.50 + 2.35 =', value: 6.85 } },
    ],
    tip: t('小数加减，小数点对齐，空位补 0。', 'To add or subtract decimals, line up the points and fill gaps with 0.'),
    make: (tier, r) => {
      if (tier === 0) { const n = int(r, 11, 98); return { ask: t('整个正方形是 1，涂色的部分用小数表示是多少？', 'The whole square is 1. Which decimal is coloured?'), fig: { k: 'hundred', n }, answer: fill(n / 100), hint: t('一小格是 0.01，一整行是 0.1。', 'One cell is 0.01, a full row is 0.1.'), why: [t(`涂了 ${n} 格，是 ${n} 个 0.01`, `${n} cells are coloured: ${n} hundredths`), `${n} × 0.01 = ${n / 100}`] }; }
      const a = int(r, 21, 89) / 10, b = int(r, 111, 199) / 100;
      if (tier === 1) { const plus = r() < 0.5, c = fix(plus ? a + b : a - b); return { ask: t('算一算。', 'Work it out.'), fig: { k: 'column', a, b, op: plus ? '+' : '−', places: 2 }, answer: fill(c, '', `${a} ${plus ? '+' : '−'} ${b} =`), hint: t(`把 ${a} 写成 ${a.toFixed(2)}，小数点对齐。`, `Write ${a} as ${a.toFixed(2)} and line up the points.`), why: [`${a} = ${a.toFixed(2)}`, `${a.toFixed(2)} ${plus ? '+' : '−'} ${b.toFixed(2)} = ${c}`] }; }
      const sum = fix(a + b);
      return { ask: t(`热可可 ${a} 元，饼干 ${b} 元。两样都买，付 20 元，找回多少元？`, `Cocoa costs ${a} yuan, a cookie ${b} yuan. You buy both and pay with 20 yuan. How much comes back?`), answer: fill(20 - sum, t('元', 'yuan')), hint: t('先算一共多少钱，再用 20 减。', 'Add the prices first, then take that from 20.'), why: [`${a} + ${b} = ${sum}`, `20 − ${sum} = ${fix(20 - sum)}`] };
    },
  },
];
