/** The story of Number Island: who lost the light, and why. */
import { t } from '../core/i18n';
import type { Page } from '../ui/games';

export const FRIENDS = ['crab', 'hedgehog', 'frog', 'snail', 'owl'] as const;
export const PITCH = [1.35, 1.2, 0.95, 0.8, 0.9] as const;
export const friendName = (i: number) => [t('夹夹', 'Clip'), t('刺刺', 'Prickle'), t('呱呱', 'Croak'), t('慢慢', 'Slowpoke'), t('咕咕', 'Hoo')][i];

export const opening = (): Page[] => [
  { back: 'sea-night', art: ['lighthouse-on'], text: t('大海中间有一座数字岛。岛上的老灯塔有 5 颗会发光的珠子，每天晚上给小船照路。', 'In the middle of the sea lies Number Island. Its old lighthouse has 5 glowing pearls that show boats the way at night.') },
  { back: 'sea-night', art: ['lighthouse'], text: t('可是有一天夜里，灯突然灭了。5 颗光珠全都不见了！', 'But one night the light went out. All 5 pearls were gone!') },
  { back: 'sea', art: ['millet', 'lighthouse'], text: t('小仓鼠米粒背上背包：“老灯塔别着急，我去把光珠一颗一颗找回来！”', 'Millet the hamster put on a backpack. “Don’t worry, old lighthouse. I will find the pearls, one by one!”') },
  { back: 'sea', art: ['crab', 'hedgehog', 'frog', 'snail', 'owl'], text: t('一共有 5 座小岛，每座岛上都有一位朋友。帮朋友解开数学难题，就能找到一颗光珠。', 'There are 5 small islands with a friend on each. Help them with their number puzzles, and you will find a pearl every time.') },
];

/** Said when Millet arrives. */
export const hello = (i: number): string[] => [
  [t('我是夹夹。哎呀，昨晚有人把我的贝壳全弄乱了！', 'I am Clip. Oh dear, somebody mixed up all my shells last night!'), t('光珠好像掉进贝壳堆里了。帮我数清楚，就能找到它！', 'A pearl fell in between them, I think. Help me count them all and we will find it!')],
  [t('我是刺刺。我的图形积木滚得到处都是。', 'I am Prickle. My shape blocks have rolled all over the place.'), t('有一颗光珠卡在积木下面，亮亮的，可是我够不着。', 'A pearl is stuck under them. I can see it shine, but I cannot reach it.')],
  [t('呱！我是呱呱。池塘里的小鸭子一会儿来，一会儿走。', 'Ribbit! I am Croak. The ducklings on my pond come and go, come and go.'), t('光珠沉在水底。算对了，荷叶就会把它托上来！', 'A pearl lies at the bottom. Get the sums right and the lily pads will lift it up!')],
  [t('我……是……慢慢。我走得慢，可是量得准。', 'I... am... Slowpoke. I walk slowly, but I measure well.'), t('光珠在山顶上。奇怪，那么高的地方，是谁放上去的呢？', 'The pearl is on top of the hill. Strange! Who could reach up that high?')],
  [t('咕咕，我是咕咕，专门猜谜语。', 'Hoo, hoo. I am Hoo, and I solve riddles.'), t('最后一颗光珠就在我的树洞里。先陪我动动脑筋吧！', 'The last pearl is in my hollow tree. First, let us think hard together!')],
][i];

/** Said when the pearl is found: every friend has a clue. */
export const found = (i: number): string[] => [
  [t('找到啦！第 1 颗光珠！', 'Here it is! Pearl number 1!'), t('你看，沙子上有好多圆圆的小印子，一排一排的。是谁留下的呢？', 'Look, there are many small round marks in the sand, all in rows. Who made them?')],
  [t('第 2 颗光珠出来啦！', 'Out comes pearl number 2!'), t('积木上有一行紫色的字：“1、2、3、5、4……”咦，有人数数数错了。', 'Somebody wrote on my blocks in purple ink: “1, 2, 3, 5, 4...” Oh! They got the order wrong.')],
  [t('呱呱！第 3 颗光珠浮上来啦！', 'Ribbit! Pearl number 3 floats up!'), t('昨晚我听见水里有人小声说：“又忘了，重新数……”', 'Last night I heard a small voice in the water: “I forgot again. Start over...”')],
  [t('第 4 颗……光珠……给你。', 'Pearl... number 4... is yours.'), t('我量过了，能放到山顶的，手臂一定很长很长，还会发抖，像是有点怕黑。', 'I measured it. Whoever put it up there has very, very long arms. And they trembled a little.')],
  [t('第 5 颗光珠！全都找到了！', 'Pearl number 5! You found them all!'), t('圆圆的印子、紫色的墨水、长长的手臂……我猜到了，是一只小章鱼！他就在灯塔下面。', 'Round marks, purple ink, long arms... I know! It is a small octopus. You will find him below the lighthouse.')],
][i];

export const inkyName = () => t('墨墨', 'Inky');
export const confession = (): string[] => [
  t('对……对不起，光珠是我拿的。我叫墨墨。', 'I... I am sorry. I took the pearls. My name is Inky.'),
  t('我有好多手臂，可是我数来数去，总也数不清到底有几条。', 'I have so many arms, but however often I count them, I never get it right.'),
  t('我想在每条手臂上放一颗光珠，这样就看得清了。可是 5 颗不够，我一着急，全弄丢了。', 'I wanted to put a pearl on every arm to see them better. But 5 were not enough. Then I got upset and lost them all.'),
  t('你能……教我数一数吗？', 'Could you... teach me how to count them?'),
];
export const ending = (): Page[] => [
  { back: 'sea', art: ['inky-happy', 'millet-wow'], text: t('“8 条！我有 8 条手臂！”墨墨高兴得转起圈来。5 颗光珠放在 8 条手臂上，还差 3 颗，怪不得不够呀。', '“8! I have 8 arms!” Inky spun around for joy. 5 pearls for 8 arms: 3 too few. No wonder!') },
  { back: 'sea-night', art: ['inky-happy', 'pearl', 'lighthouse'], text: t('墨墨用长长的手臂，把光珠一颗一颗送回塔顶：1、2、3、4、5！', 'With his long arms Inky put the pearls back at the top, one after another: 1, 2, 3, 4, 5!') },
  { back: 'sea-night', art: ['crab', 'hedgehog', 'lighthouse-on', 'frog', 'owl'], text: t('灯塔又亮了！小船都找到了回家的路。大家说：“不会的时候，可以问一问呀。”', 'The lighthouse shone again, and every boat found its way home. “When you don’t know something,” said the friends, “just ask!”') },
  { back: 'sea-night', art: ['millet-wave', 'lighthouse-on', 'inky-happy'], text: t('从那以后，墨墨每天晚上帮灯塔数小船。一只都没有数错。', 'From then on Inky counted the boats for the lighthouse every night. And he never missed a single one.') },
];
