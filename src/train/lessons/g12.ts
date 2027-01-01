/** Grades 1 and 2. Every text stands in Chinese and English; numbers come by chance. */
import { t } from '../../core/i18n';
import { fill, int, options, pick, type Lesson } from '../lesson';

export const grade1 = (): Lesson[] => [
  {
    name: t('分与合', 'Number bonds'),
    story: [
      t('嘟嘟开进苹果站，可是站台上全是雾。小兔棉棉急得直跺脚：“我有 10 个苹果，要装进两个篮子，可我总是数丢！”', 'Toot rolls into Apple Station, but the platform is full of fog. Cotton the rabbit stamps her feet. “I have 10 apples for two baskets, and I keep losing count!”'),
      t('栗子说：“别急。一个数可以分成两个小一点的数，合起来又变回它自己。我们一起分分看！”', 'Chestnut says: “Don’t worry. A number can be split into two smaller ones, and together they make it again. Let’s try!”'),
    ],
    teach: [
      { say: t('这里有 10 个苹果。红的 6 个，黄的 4 个。10 可以分成 6 和 4。', 'Here are 10 apples: 6 red and 4 yellow. 10 splits into 6 and 4.'), fig: { k: 'frames', a: 6, b: 4 }, lines: ['6 + 4 = 10'] },
      { say: t('把它画成一棵小树：10 在上面，两个部分在下面。', 'Draw it as a little tree: 10 at the top, its two parts below.'), fig: { k: 'bond', whole: 10, parts: [6, 4] } },
      { say: t('知道总数和一个部分，就能找到另一个部分：从 10 里拿走 7，还剩几？', 'When you know the whole and one part, you can find the other: take 7 away from 10. What is left?'), fig: { k: 'bond', whole: 10, parts: [7, null] }, ask: { q: '10 − 7 =', value: 3 } },
    ],
    tip: t('部分 + 部分 = 总数；总数 − 部分 = 另一部分。', 'Part + part = whole; whole − part = the other part.'),
    make: (tier, r) => {
      const whole = int(r, tier ? 7 : 5, 10), a = int(r, 1, whole - 1), b = whole - a;
      const why = [`${whole} − ${a} = ${b}`, t(`检查：${a} + ${b} = ${whole}`, `Check: ${a} + ${b} = ${whole}`)];
      const hint = t(`从 ${a} 开始往上数，数到 ${whole}，数了几个？`, `Count up from ${a} to ${whole}. How many steps?`);
      if (tier === 0) return { ask: t(`${whole} 可以分成 ${a} 和几？`, `${whole} splits into ${a} and what?`), fig: { k: 'bond', whole, parts: [a, null] }, answer: fill(b), hint, why };
      if (tier === 1) return { ask: t('空格里填几？', 'Which number is missing?'), answer: fill(b, `= ${whole}`, `${a} +`), hint, why };
      return { ask: t(`棉棉摘了 ${whole} 个苹果，${a} 个放进红篮子，剩下的放进蓝篮子。蓝篮子里有几个？`, `Cotton picks ${whole} apples. ${a} go into the red basket, the rest into the blue one. How many are in the blue basket?`), answer: fill(b), hint, why };
    },
  },
  {
    name: t('凑十法加法', 'Adding by making ten'),
    story: [
      t('苹果要装盒上车，一盒正好装 10 个。棉棉左手有 9 个，右手有 4 个。', 'The apples must be boxed for the train. A box holds exactly 10. Cotton has 9 in one hand and 4 in the other.'),
      t('“一个一个数太慢啦！”栗子眨眨眼，“先装满一盒，剩下的一看就知道。”', '“Counting one by one is slow!” Chestnut winks. “Fill one box first. Then you see the rest at once.”'),
    ],
    teach: [
      { say: t('9 个红苹果，4 个黄苹果。红的那盒还空 1 格。', '9 red apples and 4 yellow ones. The red box has 1 empty place.'), fig: { k: 'frames', a: 9, b: 0, also: 4 }, lines: ['9 + 4 = ?'] },
      { say: t('从 4 里借 1 个来，把盒子装满：9 和 1 凑成 10。4 还剩 3。', 'Take 1 from the 4 and fill the box: 9 and 1 make 10. Of the 4, 3 are left.'), fig: { k: 'frames', a: 9, b: 4 }, lines: ['4 = 1 + 3', '9 + 1 = 10'] },
      { say: t('一满盒 10 个，外面 3 个，一共是多少？', 'A full box of 10, and 3 outside. How many is that?'), fig: { k: 'frames', a: 9, b: 4 }, ask: { q: '10 + 3 =', value: 13 } },
      { say: t('8 + 5 也一样：8 差 2 就满 10，所以把 5 分成 2 和 3。', '8 + 5 works the same way: 8 needs 2 more to make 10, so split 5 into 2 and 3.'), fig: { k: 'frames', a: 8, b: 5 }, lines: ['8 + 2 = 10', '10 + 3 = 13'] },
    ],
    tip: t('看大数，拆小数，凑成十，加剩数。', 'Look at the big number, split the small one, make ten, add the rest.'),
    make: (tier, r) => {
      const a = tier === 0 ? int(r, 8, 9) : int(r, 6, 9), b = int(r, 11 - a, tier === 0 ? 6 : 9), big = Math.max(a, b), small = Math.min(a, b), need = 10 - big, sum = a + b;
      const why = [t(`${big} 差 ${need} 就是 10`, `${big} needs ${need} more to make 10`), `${small} = ${need} + ${small - need}`, `${big} + ${need} = 10`, `10 + ${small - need} = ${sum}`];
      const hint = t(`先给 ${big} 凑成 10：还差几？`, `Make ten from ${big} first. How many are missing?`);
      if (tier < 2) return { ask: t('算一算。', 'Work it out.'), fig: tier === 0 ? { k: 'frames', a, b } : undefined, answer: fill(sum, '', `${a} + ${b} =`), hint, why };
      return { ask: pick(r, [t(`第一节车厢有 ${a} 只小动物，又上来 ${b} 只。现在有几只？`, `There are ${a} animals in the first carriage. ${b} more get in. How many are there now?`), t(`棉棉上午卖了 ${a} 个苹果，下午卖了 ${b} 个。一共卖了几个？`, `Cotton sells ${a} apples in the morning and ${b} in the afternoon. How many in all?`)]), answer: fill(sum), hint, why };
    },
  },
  {
    name: t('破十法减法', 'Subtracting through ten'),
    story: [
      t('小熊来买苹果：“请给我 9 个！”棉棉有一满盒 10 个，盒子外面还有 3 个，一共 13 个。', 'A bear comes to buy apples. “9, please!” Cotton has a full box of 10 and 3 outside: 13 in all.'),
      t('外面只有 3 个，不够拿呀！栗子说：“那就打开那盒 10 个的，从里面拿。”', 'There are only 3 outside, not enough! Chestnut says: “Then open the box of 10 and take them from there.”'),
    ],
    teach: [
      { say: t('13 个苹果：一盒 10 个，外面 3 个。要拿走 9 个。', '13 apples: a box of 10 and 3 outside. We need to take 9.'), fig: { k: 'frames', a: 10, b: 3 }, lines: ['13 − 9 = ?', '13 = 10 + 3'] },
      { say: t('3 减 9 不够减，就从满满的 10 里拿走 9 个，盒子里还剩几个？', '3 is not enough to take 9 from, so take 9 from the full 10. How many stay in the box?'), fig: { k: 'frames', a: 10, b: 3, cross: 9 }, ask: { q: '10 − 9 =', value: 1 } },
      { say: t('别忘了外面的 3 个！盒子里的 1 个，加上外面的 3 个，就是 4 个。', 'Do not forget the 3 outside! 1 from the box and 3 outside make 4.'), fig: { k: 'frames', a: 10, b: 3, cross: 9 }, lines: ['1 + 3 = 4', '13 − 9 = 4'] },
      { say: t('还可以反过来想加法：9 加几等于 13？9 + 4 = 13，所以 13 − 9 = 4。', 'You can also think of adding: 9 plus what makes 13? 9 + 4 = 13, so 13 − 9 = 4.'), fig: { k: 'bond', whole: 13, parts: [9, 4] } },
    ],
    tip: t('个位不够减，先用 10 来减，再加上剩下的。', 'Not enough ones? Take it from the 10, then add the ones.'),
    make: (tier, r) => {
      const b = int(r, tier === 0 ? 7 : 4, 9), ones = int(r, 1, b - 1), a = 10 + ones, left = a - b;
      const why = [`${a} = 10 + ${ones}`, `10 − ${b} = ${10 - b}`, `${10 - b} + ${ones} = ${left}`];
      const hint = t(`把 ${a} 分成 10 和 ${ones}，先用 10 减 ${b}。`, `Split ${a} into 10 and ${ones}, and take ${b} from the 10.`);
      if (tier < 2) return { ask: t('算一算。', 'Work it out.'), fig: tier === 0 ? { k: 'frames', a: 10, b: ones } : undefined, answer: fill(left, '', `${a} − ${b} =`), hint, why };
      return pick(r, [
        { ask: t(`站台上有 ${a} 位乘客，${b} 位上了车。站台上还剩几位？`, `${a} passengers wait on the platform. ${b} get on the train. How many are left?`), answer: fill(left), hint, why },
        { ask: t(`棉棉有 ${a} 个苹果，栗子有 ${b} 个。棉棉比栗子多几个？`, `Cotton has ${a} apples, Chestnut has ${b}. How many more does Cotton have?`), answer: fill(left), hint, why },
      ]);
    },
  },
  {
    name: t('十位和个位', 'Tens and ones'),
    story: [
      t('售票窗口的车票撒了一地！棉棉捡呀捡，捡了一大堆，数到三十几就乱了。', 'The train tickets have fallen all over the floor! Cotton picks them up, but somewhere after thirty she loses count.'),
      t('栗子拿来橡皮筋：“每 10 张扎成一捆。数捆数，再数零散的，多少张都不怕！”', 'Chestnut brings rubber bands. “Tie every 10 tickets into a bundle. Count the bundles, then the loose ones. Then no pile is too big!”'),
    ],
    teach: [
      { say: t('10 个一合起来就是 1 个十。看，10 块小方块连成一长条。', '10 ones make 1 ten. Look: 10 small cubes joined in one long bar.'), fig: { k: 'blocks', tens: 1, ones: 0 }, lines: [t('10 个一 = 1 个十', '10 ones = 1 ten')] },
      { say: t('3 条和 5 块：3 个十是 30，5 个一是 5，合起来是 35，读作三十五。', '3 bars and 5 cubes: 3 tens are 30, 5 ones are 5. Together they make 35, thirty-five.'), fig: { k: 'blocks', tens: 3, ones: 5 }, lines: ['30 + 5 = 35'] },
      { say: t('写数的时候，右边第一位是个位，第二位是十位。35 里的 3 表示 3 个十。', 'When we write a number, the first place from the right is for ones, the second for tens. The 3 in 35 means 3 tens.'), fig: { k: 'places', heads: [t('十位', 'tens'), t('个位', 'ones')], digits: ['3', '5'] } },
      { say: t('那么 4 条和 2 块，是多少呢？', 'So what are 4 bars and 2 cubes?'), fig: { k: 'blocks', tens: 4, ones: 2 }, ask: { q: '40 + 2 =', value: 42 } },
    ],
    tip: t('十位上是几，就有几个十；个位上是几，就有几个一。', 'The tens digit tells how many tens, the ones digit how many ones.'),
    make: (tier, r) => {
      const tens = int(r, 2, 8), ones = int(r, 1, 9), n = tens * 10 + ones;
      const why = [`${tens} × 10 = ${tens * 10}`, `${tens * 10} + ${ones} = ${n}`];
      if (tier === 0) return { ask: t('这里一共有多少块？', 'How many cubes are there?'), fig: { k: 'blocks', tens, ones }, answer: fill(n), hint: t('一条是 10 块。先数有几条，再数零散的。', 'One bar is 10 cubes. Count the bars, then the single cubes.'), why: [t(`${tens} 个十是 ${tens * 10}`, `${tens} tens are ${tens * 10}`), why[1]] };
      if (tier === 1) return { ask: t(`${n} 里面有几个十和几个一？`, `How many tens and ones are in ${n}?`), answer: { fill: [{ value: tens, after: t('个十', 'tens') }, { value: ones, after: t('个一', 'ones') }] }, hint: t('左边那位是十位，右边那位是个位。', 'The left digit is tens, the right digit is ones.'), why: [`${n} = ${tens * 10} + ${ones}`, t(`${tens * 10} 是 ${tens} 个十，${ones} 是 ${ones} 个一`, `${tens * 10} is ${tens} tens, and ${ones} is ${ones} ones`)] };
      const more = int(r, 1, 9 - tens);
      return { ask: t(`车票号码是一个两位数：十位是 ${tens}，个位比十位大 ${more}。号码是多少？`, `The ticket has a two-digit number: the tens digit is ${tens}, and the ones digit is ${more} more than that. What is the number?`), answer: fill(tens * 10 + tens + more), hint: t(`先算个位：${tens} 加 ${more}。`, `Work out the ones digit first: ${tens} plus ${more}.`), why: [t(`个位：${tens} + ${more} = ${tens + more}`, `Ones digit: ${tens} + ${more} = ${tens + more}`), `${tens * 10} + ${tens + more} = ${tens * 11 + more}`] };
    },
  },
  {
    name: t('认识人民币', 'Yuan and jiao'),
    story: [
      t('苹果装好了，该买票啦！可是雾钻进了钱箱，硬币和纸币全混在一起。', 'The apples are packed. Time to buy tickets! But the fog has crept into the cash box, and coins and notes are all mixed up.'),
      t('棉棉拿着 1 元和 10 个 1 角，不知道哪边多。栗子笑了：“其实它们一样多！”', 'Cotton holds 1 yuan in one paw and ten coins of 1 jiao in the other. Which is more? Chestnut smiles: “They are the same!”'),
    ],
    teach: [
      { say: t('人民币的单位有元和角。10 个 1 角就是 1 元。', 'Chinese money counts in yuan and jiao. Ten coins of 1 jiao make 1 yuan.'), fig: { k: 'money', jiao: [10, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] }, lines: [t('1 元 = 10 角', '1 yuan = 10 jiao')] },
      { say: t('数钱的时候，先数大的，再数小的：5 元、1 元、1 元、5 角，是 7 元 5 角。', 'Count the big ones first, then the small ones: 5 yuan, 1 yuan, 1 yuan and 5 jiao make 7 yuan 5 jiao.'), fig: { k: 'money', jiao: [50, 10, 10, 5] }, lines: [t('5 + 1 + 1 = 7（元）', '5 + 1 + 1 = 7 (yuan)')] },
      { say: t('买一张 6 元的票，付了 10 元，应该找回几元？用付的钱减去票价。', 'A ticket costs 6 yuan and you pay with 10. How much comes back? Take the price away from what you paid.'), fig: { k: 'money', jiao: [100] }, ask: { q: '10 − 6 =', value: 4, after: t('元', 'yuan') } },
    ],
    tip: t('1 元 = 10 角；找回的钱 = 付的钱 − 价钱。', '1 yuan = 10 jiao; change = money paid − price.'),
    make: (tier, r) => {
      if (tier === 0) { const y = int(r, 2, 9); return { ask: t(`${y} 元等于多少角？`, `How many jiao are ${y} yuan?`), answer: fill(y * 10, t('角', 'jiao')), hint: t('1 元是 10 角，2 元就是 2 个 10 角。', '1 yuan is 10 jiao, so 2 yuan are two tens of jiao.'), why: [t('1 元 = 10 角', '1 yuan = 10 jiao'), t(`${y} 个十是 ${y * 10}，所以是 ${y * 10} 角`, `${y} tens are ${y * 10}, so it is ${y * 10} jiao`)] }; }
      if (tier === 1) {
        const five = int(r, 1, 2), one = int(r, 1, 4), j = int(r, 1, 4), yuan = five * 5 + one;
        return { ask: t('一共有几元几角？', 'How much money is this?'), fig: { k: 'money', jiao: [...Array(five).fill(50), ...Array(one).fill(10), ...Array(j).fill(1)] }, answer: { fill: [{ value: yuan, after: t('元', 'yuan') }, { value: j, after: t('角', 'jiao') }] }, hint: t('先把元加起来，再数角。', 'Add up the yuan first, then count the jiao.'), why: [`${[...Array(five).fill(5), ...Array(one).fill(1)].join(' + ')} = ${yuan}`, t(`${yuan} 元，再加 ${j} 个 1 角，是 ${yuan} 元 ${j} 角`, `${yuan} yuan and ${j} coins of 1 jiao: ${yuan} yuan ${j} jiao`)] };
      }
      const a = int(r, 2, 8), b = int(r, 3, 9), sum = a + b;
      return { ask: t(`一杯苹果汁 ${a} 元，一块苹果派 ${b} 元。两样都买，付 20 元，找回几元？`, `Apple juice costs ${a} yuan and apple pie ${b} yuan. You buy both and pay with 20 yuan. How much do you get back?`), answer: fill(20 - sum, t('元', 'yuan')), hint: t('先算两样一共多少钱，再用 20 去减。', 'First add both prices, then take that from 20.'), why: [`${a} + ${b} = ${sum}`, `20 − ${sum} = ${20 - sum}`] };
    },
  },
];

export const grade2 = (): Lesson[] => [
  {
    name: t('两位数加减法', 'Adding and subtracting to 100'),
    story: [
      t('松果站到了！小松鼠蹦豆抱着账本发呆：“上午来了 38 位乘客，下午来了 25 位。数字一大，我的手指就不够用了！”', 'Pinecone Station! Bean the squirrel stares at the book. “38 passengers came in the morning and 25 in the afternoon. I do not have that many fingers!”'),
      t('栗子在黑板上画了两条竖线：“把它们排好队，个位对个位，十位对十位。”', 'Chestnut draws two lines on the blackboard. “Line them up: ones under ones, tens under tens.”'),
    ],
    teach: [
      { say: t('列竖式：个位对齐，十位对齐，从个位算起。', 'Write one number under the other, ones under ones and tens under tens. Start with the ones.'), fig: { k: 'column', a: 38, b: 25, op: '+' } },
      { say: t('个位 8 + 5 = 13。满十了，个位写 3，向十位进 1。', 'Ones: 8 + 5 = 13. That is more than ten, so write 3 and carry 1 to the tens.'), fig: { k: 'column', a: 38, b: 25, op: '+', show: 1 }, lines: ['8 + 5 = 13'] },
      { say: t('十位 3 + 2，再加上进来的 1，是 6。', 'Tens: 3 + 2 and the carried 1 make 6.'), fig: { k: 'column', a: 38, b: 25, op: '+', show: 2 }, lines: ['3 + 2 + 1 = 6', '38 + 25 = 63'] },
      { say: t('减法 52 − 27：个位 2 减 7 不够，从十位借 1 当 10。', 'Now 52 − 27: 2 is less than 7, so borrow 1 ten, which is 10 ones.'), fig: { k: 'column', a: 52, b: 27, op: '−', show: 1 }, ask: { q: '12 − 7 =', value: 5 } },
      { say: t('十位借走了 1，5 变成 4，4 − 2 = 2。答案是 25。', 'The tens gave 1 away, so 5 becomes 4, and 4 − 2 = 2. The answer is 25.'), fig: { k: 'column', a: 52, b: 27, op: '−', show: 2 }, lines: ['52 − 27 = 25'] },
    ],
    tip: t('相同数位对齐，从个位算起；满十进 1，不够借 1。', 'Line up the places and start with the ones; carry 1 at ten, borrow 1 when it is not enough.'),
    make: (tier, r) => {
      const a1 = int(r, 1, 5), a0 = int(r, 3, 9), b1 = int(r, 1, 8 - a1), b0 = int(r, 11 - Math.min(a0, 9), 9), a = a1 * 10 + a0, b = b1 * 10 + Math.max(b0, 10 - a0), sum = a + b;
      if (tier === 0) return { ask: t('列竖式算一算。', 'Work it out in columns.'), fig: { k: 'column', a, b, op: '+' }, answer: fill(sum, '', `${a} + ${b} =`), hint: t('个位相加满十，要向十位进 1。', 'When the ones make ten or more, carry 1 to the tens.'), why: [t(`个位：${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}，写 ${sum % 10} 进 1`, `Ones: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}. Write ${sum % 10}, carry 1`), t(`十位：${a1} + ${b1} + 1 = ${a1 + b1 + 1}`, `Tens: ${a1} + ${b1} + 1 = ${a1 + b1 + 1}`), `${a} + ${b} = ${sum}`] };
      if (tier === 1) return { ask: t('列竖式算一算。', 'Work it out in columns.'), fig: { k: 'column', a: sum, b, op: '−' }, answer: fill(a, '', `${sum} − ${b} =`), hint: t('个位不够减，从十位借 1 当 10。', 'Not enough ones? Borrow 1 ten as 10 ones.'), why: [t(`个位：${sum % 10} 不够减 ${b % 10}，借 1 后 ${(sum % 10) + 10} − ${b % 10} = ${a % 10}`, `Ones: ${sum % 10} is less than ${b % 10}, so borrow: ${(sum % 10) + 10} − ${b % 10} = ${a % 10}`), t(`十位：${Math.floor(sum / 10)} − 1 − ${b1} = ${a1}`, `Tens: ${Math.floor(sum / 10)} − 1 − ${b1} = ${a1}`), `${sum} − ${b} = ${a}`] };
      const off = int(r, 5, a - 2);
      return { ask: t(`车上有 ${a} 位乘客。松果站下去 ${off} 位，又上来 ${b} 位。现在车上有多少位？`, `There are ${a} passengers on the train. At Pinecone Station ${off} get off and ${b} get on. How many are on the train now?`), answer: fill(a - off + b), hint: t('下车用减法，上车用加法，一步一步来。', 'Getting off is minus, getting on is plus. One step at a time.'), why: [`${a} − ${off} = ${a - off}`, `${a - off} + ${b} = ${a - off + b}`] };
    },
  },
  {
    name: t('乘法是什么', 'What multiplying means'),
    story: [
      t('蹦豆要给车厢订座位。“每排 4 个座位，有 3 排。4 加 4 加 4……要是有 20 排，我得写多长的算式呀！”', 'Bean must order seats for a carriage. “4 seats in a row, and 3 rows. 4 plus 4 plus 4... What if there were 20 rows? What a long sum!”'),
      t('栗子说：“相同的数加好几次，有个更短的写法，叫乘法。”', 'Chestnut says: “Adding the same number again and again has a short way to write it. It is called multiplying.”'),
    ],
    teach: [
      { say: t('每排 4 个座位，有 3 排，就是 3 个 4。', '4 seats in a row and 3 rows: that is 3 times 4.'), fig: { k: 'array', rows: 3, cols: 4 }, lines: ['4 + 4 + 4 = 12'] },
      { say: t('3 个 4 相加，写成乘法就是 4 × 3，读作 4 乘 3。', 'Instead of adding three fours we write 4 × 3, and say “4 times 3”.'), fig: { k: 'array', rows: 3, cols: 4 }, lines: ['4 × 3 = 12'] },
      { say: t('竖着看，每列 3 个，有 4 列，是 4 个 3。座位没有变，所以 4 × 3 和 3 × 4 一样多。', 'Look at the columns: 3 in each, and 4 of them. The seats are the same, so 4 × 3 and 3 × 4 are equal.'), fig: { k: 'array', rows: 3, cols: 4, turn: true }, lines: ['3 × 4 = 12'] },
      { say: t('5 个 2 相加，是多少？', 'What do five twos make?'), fig: { k: 'array', rows: 5, cols: 2 }, ask: { q: '2 × 5 =', value: 10 } },
    ],
    tip: t('求几个相同的数相加，用乘法。', 'Multiply when you add the same number several times.'),
    make: (tier, r) => {
      const n = int(r, 2, 6), times = int(r, 3, 5), all = n * times;
      const why = [t(`这是 ${times} 个 ${n}`, `These are ${times} groups of ${n}`), `${Array(times).fill(n).join(' + ')} = ${all}`, `${n} × ${times} = ${all}`];
      if (tier === 0) return { ask: t(`每排 ${n} 个，有 ${times} 排。一共多少个？`, `${n} in a row, ${times} rows. How many in all?`), fig: { k: 'array', rows: times, cols: n }, answer: fill(all, '', `${n} × ${times} =`), hint: t(`一排一排加：${n} + ${n}……`, `Add row by row: ${n} + ${n}...`), why };
      if (tier === 1) return { ask: t(`哪个算式和 ${Array(times).fill(n).join(' + ')} 一样多？`, `Which one is the same as ${Array(times).fill(n).join(' + ')}?`), answer: options(r, `${n} × ${times}`, `${n} + ${times}`, `${n} × ${times + 1}`, `${n} × ${times - 1}`), hint: t(`数一数，一共有几个 ${n}？`, `Count: how many times do you see ${n}?`), why };
      const extra = int(r, 1, 4);
      return { ask: t(`蹦豆摆松果，每堆 ${n} 个，摆了 ${times} 堆，手里还有 ${extra} 个。他一共有多少个松果？`, `Bean makes ${times} piles of ${n} pinecones and still holds ${extra}. How many pinecones does he have?`), answer: fill(all + extra), hint: t('先用乘法算出堆里的，再加上手里的。', 'Multiply to get the piles first, then add those in his paws.'), why: [`${n} × ${times} = ${all}`, `${all} + ${extra} = ${all + extra}`] };
    },
  },
  {
    name: t('乘法口诀', 'Times tables'),
    story: [
      t('座位订好了，蹦豆又抱来一大摞车票：“每本 7 张，8 本是多少张？加得我头都晕了。”', 'The seats are ordered. Now Bean drags in a stack of ticket books. “7 tickets in a book, and 8 books? All this adding makes me dizzy.”'),
      t('墙上挂着一张旧口诀表，可雾把一半都遮住了。“不怕，”栗子说，“忘了的口诀，可以从记得的口诀走过去！”', 'An old times table hangs on the wall, but the fog hides half of it. “No problem,” says Chestnut. “You can walk to a fact you forgot from one you know!”'),
    ],
    teach: [
      { say: t('先看 7 的口诀。每多一个 7，就往上加 7。', 'Look at the table of 7. Each step adds one more 7.'), lines: ['7 × 1 = 7', '7 × 2 = 14', '7 × 3 = 21', '7 × 4 = 28', '7 × 5 = 35'] },
      { say: t('“五七三十五”你记得，六七忘了怎么办？再加一个 7 就行。', 'You know that 7 × 5 is 35 but forgot 7 × 6? Just add one more 7.'), fig: { k: 'array', rows: 6, cols: 7, split: 5 }, ask: { q: '35 + 7 =', value: 42 } },
      { say: t('大数也能拆开：7 × 8 就是 7 × 5 和 7 × 3 合起来。', 'You can also split: 7 × 8 is 7 × 5 and 7 × 3 together.'), fig: { k: 'array', rows: 8, cols: 7, split: 5 }, lines: ['35 + 21 = 56', '7 × 8 = 56'] },
      { say: t('9 的口诀有个秘密：9 × 6 就是 10 个 6 少一个 6。', 'The table of 9 has a secret: 9 × 6 is ten sixes, less one six.'), lines: ['10 × 6 = 60', '60 − 6 = 54', '9 × 6 = 54'] },
    ],
    tip: t('忘了一句口诀，就从记得的那句加一个或减一个。', 'Forgot a fact? Start from one you know and add or take away one more.'),
    make: (tier, r) => {
      const a = int(r, tier ? 4 : 2, 9), b = int(r, 3, 9), c = a * b;
      if (tier === 0) return { ask: t('算一算。', 'Work it out.'), answer: fill(c, '', `${a} × ${b} =`), hint: t(`想想 ${a} × ${b - 1} = ${a * (b - 1)}，再加一个 ${a}。`, `Think of ${a} × ${b - 1} = ${a * (b - 1)}, and add one more ${a}.`), why: [`${a} × ${b - 1} = ${a * (b - 1)}`, `${a * (b - 1)} + ${a} = ${c}`, `${a} × ${b} = ${c}`] };
      if (tier === 1) return { ask: t('空格里填几？', 'Which number is missing?'), answer: fill(b, `= ${c}`, `${a} ×`), hint: t(`背一背 ${a} 的口诀，背到 ${c} 停下来。`, `Say the table of ${a} until you reach ${c}.`), why: [`${a} × ${b} = ${c}`, `${c} ÷ ${a} = ${b}`] };
      const more = int(r, 2, 9);
      return { ask: t(`每本车票 ${a} 张，蹦豆卖了 ${b} 本，又单卖了 ${more} 张。一共卖了多少张？`, `A ticket book has ${a} tickets. Bean sells ${b} books and ${more} single tickets. How many tickets is that?`), answer: fill(c + more), hint: t(`先算 ${b} 本有多少张。`, `First work out how many tickets are in ${b} books.`), why: [`${a} × ${b} = ${c}`, `${c} + ${more} = ${c + more}`] };
    },
  },
  {
    name: t('平均分与除法', 'Sharing and dividing'),
    story: [
      t('松鼠幼儿园放学了，4 只小松鼠围着蹦豆喊：“我要松果！我要松果！”蹦豆只有 12 个。', 'School is out, and 4 little squirrels crowd around Bean. “Pinecones! Pinecones!” Bean has just 12.'),
      t('怎么分才不会吵架？“每只分到一样多，”栗子说，“这叫平均分。”', 'How can he share them without a quarrel? “Everybody gets the same,” says Chestnut. “That is fair sharing.”'),
    ],
    teach: [
      { say: t('12 个松果，平均分给 4 只小松鼠。一个一个轮流放，每个盘子里有 3 个。', '12 pinecones for 4 squirrels. Hand them out one at a time, in turn: each plate gets 3.'), fig: { k: 'share', groups: 4, each: 3, left: 0 }, lines: ['12 ÷ 4 = 3'] },
      { say: t('除号“÷”就是平均分。12 是被除数，4 是除数，分到的 3 叫商。', 'The sign ÷ means sharing equally. 12 is what we share, 4 is by how many, and 3, the result, is called the quotient.'), fig: { k: 'share', groups: 4, each: 3, left: 0 } },
      { say: t('不用真的去分，想乘法口诀就行：4 乘几等于 12？三四十二。', 'You need not really hand them out. Think of the times table: 4 times what makes 12? 4 × 3 = 12.'), lines: ['4 × 3 = 12', '12 ÷ 4 = 3'] },
      { say: t('20 个松果，每只分 5 个，能分给几只？这也用除法：看 20 里有几个 5。', '20 pinecones, 5 for each. How many squirrels get some? That is dividing too: how many fives are in 20?'), fig: { k: 'share', groups: 4, each: 5, left: 0 }, ask: { q: '20 ÷ 5 =', value: 4 } },
    ],
    tip: t('平均分用除法；算除法，想乘法。', 'Sharing equally is dividing. To divide, think of multiplying.'),
    make: (tier, r) => {
      const d = int(r, 2, tier ? 9 : 5), q = int(r, 2, tier ? 9 : 5), n = d * q;
      const hint = t(`想口诀：${d} 乘几等于 ${n}？`, `Think of the table: ${d} times what makes ${n}?`), why = [`${d} × ${q} = ${n}`, `${n} ÷ ${d} = ${q}`];
      if (tier === 0) return { ask: t(`${n} 个松果平均放进 ${d} 个盘子，每盘几个？`, `Share ${n} pinecones equally between ${d} plates. How many on each plate?`), fig: { k: 'share', groups: d, each: 0, left: n }, answer: fill(q, '', `${n} ÷ ${d} =`), hint, why };
      if (tier === 1) return { ask: t('算一算。', 'Work it out.'), answer: fill(q, '', `${n} ÷ ${d} =`), hint, why };
      const eat = int(r, 2, 8);
      return { ask: t(`蹦豆有 ${n + eat} 个松果，吃掉 ${eat} 个，剩下的每 ${d} 个装一袋。能装几袋？`, `Bean has ${n + eat} pinecones and eats ${eat}. He packs the rest in bags of ${d}. How many bags does he fill?`), answer: fill(q), hint: t('先算吃掉以后还剩几个，再分袋。', 'First find out how many are left, then pack the bags.'), why: [`${n + eat} − ${eat} = ${n}`, `${n} ÷ ${d} = ${q}`] };
    },
  },
  {
    name: t('有余数的除法', 'Division with a remainder'),
    story: [
      t('大家要坐小船过河去点信号灯。17 只小松鼠，每条船坐 5 只。', 'Everybody must cross the river to light the signal lamp: 17 squirrels, 5 to a boat.'),
      t('坐满 3 条船以后，岸上还站着 2 只，眼巴巴地望着。“分不完怎么办？”蹦豆问。', 'When 3 boats are full, 2 squirrels still stand on the bank, looking sad. “What if it does not come out even?” asks Bean.'),
    ],
    teach: [
      { say: t('17 只，每船 5 只，坐满 3 船，还剩 2 只。剩下的叫余数。', '17 squirrels, 5 to a boat: 3 full boats and 2 left over. What is left is called the remainder.'), fig: { k: 'share', groups: 3, each: 5, left: 2 }, lines: [t('17 ÷ 5 = 3 …… 2', '17 ÷ 5 = 3 R 2')] },
      { say: t('余数一定比除数小。要是剩下 5 只，就又能坐满一条船了！', 'The remainder is always smaller than the number you divide by. If 5 were left, they would fill another boat!'), fig: { k: 'share', groups: 3, each: 5, left: 2 }, lines: ['2 < 5'] },
      { say: t('检查的方法：商乘除数，再加余数，应该变回原来的数。', 'How to check: quotient times divisor, plus the remainder, must give the first number again.'), lines: ['3 × 5 = 15'], ask: { q: '15 + 2 =', value: 17 } },
      { say: t('要让 17 只全都过河，3 条船不够，剩下的 2 只也要一条船，所以要 4 条。', 'For all 17 to cross, 3 boats are not enough. The last 2 need a boat too, so it takes 4.'), lines: ['3 + 1 = 4'] },
    ],
    tip: t('余数要比除数小；被除数 = 商 × 除数 + 余数。', 'The remainder is smaller than the divisor; number = quotient × divisor + remainder.'),
    make: (tier, r) => {
      const d = int(r, 3, tier ? 9 : 6), q = int(r, 2, tier ? 9 : 4), rest = int(r, 1, d - 1), n = d * q + rest;
      const why = [`${d} × ${q} = ${d * q}`, `${n} − ${d * q} = ${rest}`, t(`商 ${q}，余 ${rest}`, `Quotient ${q}, remainder ${rest}`)];
      if (tier < 2) return { ask: tier ? t(`${n} ÷ ${d} = ？`, `${n} ÷ ${d} = ?`) : t(`${n} 个松果，每 ${d} 个装一盘，能装满几盘，还剩几个？`, `${n} pinecones, ${d} to a plate. How many full plates, and how many are left?`), fig: tier ? undefined : { k: 'share', groups: 0, each: 0, left: n }, answer: { fill: [{ value: q, before: t('商', 'quotient') }, { value: rest, before: t('余', 'remainder') }] }, hint: t(`${d} 乘几最接近 ${n}，又不超过它？`, `${d} times what comes closest to ${n} without going over?`), why };
      return { ask: t(`${n} 只小松鼠去划船，每条船最多坐 ${d} 只。至少要几条船，大家才能都坐上？`, `${n} squirrels go boating, at most ${d} to a boat. How many boats do they need so that everybody gets a seat?`), answer: fill(q + 1), hint: t('剩下的几只也要坐船哦！', 'Those who are left over need a boat too!'), why: [...why.slice(0, 2), t(`剩下的 ${rest} 只再要 1 条：${q} + 1 = ${q + 1}`, `The last ${rest} need 1 more: ${q} + 1 = ${q + 1}`)] };
    },
  },
];
