/** The story of The Number Express: where the fog came from, and how it went away. */
import { t } from '../core/i18n';
import type { Page } from '../ui/games';

/** Who waits at the six stations. */
export const FRIENDS = ['bunny', 'squirrel', 'bruno', 'kitty', 'sheep', 'elephant'] as const;
export const PITCH = [1.4, 1.35, 0.75, 1.25, 1.1, 0.7] as const;
export const friendName = (g: number) => [t('棉棉', 'Cotton'), t('蹦豆', 'Bean'), t('敦敦', 'Bruno'), t('雪球', 'Snowball'), t('卷卷', 'Curly'), t('博博', 'Bo')][g];

export const opening = (): Page[] => [
  { back: 'station-0', art: ['toot', 'chestnut-wave'], text: t('山谷里有一列小火车，名叫嘟嘟。小熊猫栗子是它的见习列车长。', 'In the valley there lives a little train called Toot. Chestnut the red panda is learning to be its conductor.') },
  { back: 'station-foggy', art: ['toot', 'chestnut-think'], text: t('一天早上，一大团雾盖住了铁路。六个车站的信号灯全灭了，连数字都变得迷迷糊糊。', 'One morning a great fog covered the railway. The lamps of all six stations went out, and even the numbers got muddled.') },
  { back: 'station-foggy', art: ['bunny', 'squirrel', 'bruno'], text: t('“我数不清苹果了！”“车票算不对了！”车站的朋友们急得团团转。', '“I cannot count my apples!” “The tickets do not add up!” Their friends at the stations ran in circles.') },
  { back: 'station-0', art: ['chestnut', 'toot'], text: t('栗子戴上列车长的帽子：“每弄懂一个数学道理，雾就会散开一点。你愿意和我一起，把六盏信号灯重新点亮吗？”', 'Chestnut put on the conductor’s cap. “Every time we understand something, the fog opens a little. Will you help me light the six lamps again?”') },
];

/** Said before the mixed test of a station. */
export const beforeTest = (g: number): string[] => [
  t(`我是${friendName(g)}。五课都学完啦，你真了不起！`, `I am ${friendName(g)}. You finished all five lessons. Well done!`),
  t('信号灯就在前面。答完这 10 道题，把它点亮吧！', 'The signal lamp is right there. Answer these 10 questions and light it!'),
];
/** Said when the lamp of a station shines, with a clue about the fog. */
export const lampLit = (g: number): string[] => [
  [t('灯亮了！雾退到苹果树后面去了。', 'The lamp is on! The fog has gone back behind the apple trees.'), t('咦，雾里好像有个小小的声音，在问：“10 是怎么分开的呀？”', 'Listen, there is a tiny voice in the fog. It asks: “How did that 10 come apart?”')],
  [t('亮了亮了！我看见雾里有个影子，圆圆的，软软的。', 'It shines! I saw a shadow in the fog, round and soft.'), t('它偷偷趴在窗户上，看我们做乘法呢！', 'It was peeping through the window while we multiplied!')],
  [t('好亮的灯！你瞧，草莓地边上有一张湿湿的纸。', 'What a bright lamp! Look, there is a damp piece of paper by the strawberries.'), t('上面画了半个蛋糕，写着：“为什么切得多，反而小？”', 'Somebody drew half a cake on it and wrote: “Why do more cuts make it smaller?”')],
  [t('雪山的灯亮啦！我用望远镜看见了：雾是从一朵小云身上冒出来的！', 'The mountain lamp is on! I saw it through my telescope: the fog comes out of a little cloud!'), t('它一皱眉头，雾就变浓一点。它好像在想一道很难的题。', 'Whenever it frowns, the fog gets thicker. It seems to be thinking about something hard.')],
  [t('风车转起来了！小云刚才从这里飘过，我听见它在哭。', 'The windmills are turning! The little cloud just floated by. I heard it crying.'), t('它说：“大家都会，只有我不会。我不敢问……”', 'It said: “Everybody understands, only I do not. I dare not ask...”')],
  [t('最后一盏灯亮了！小云就在那边，她的名字叫糊糊。', 'The last lamp is on! The little cloud is over there. Her name is Fuzzy.'), t('她不是坏蛋，只是心里有太多的问号。快去找她吧！', 'She is not bad at all. She just has too many questions inside. Go and find her!')],
][g];

export const fuzzyName = () => t('糊糊', 'Fuzzy');
export const confession = (): string[] => [
  t('对不起……雾是我弄的。上课的时候，我有一个地方没听懂。', 'I am sorry... I made the fog. There was something in class I did not understand.'),
  t('我不敢问，后来不懂的越来越多。我一糊涂，就会冒雾。', 'I did not dare to ask, and then there was more and more of it. When I am confused, fog comes out of me.'),
  t('你都学会了，能讲给我听吗？', 'You have learned it all. Will you explain it to me?'),
];
export const ending = (): Page[] => [
  { back: 'station-foggy', art: ['chestnut', 'fuzzy'], text: t('“当然能！”栗子在糊糊身边坐下，“不会，只是还没学会。我们也是一步一步学来的。”', '“Of course!” Chestnut sat down next to Fuzzy. “Not knowing only means not knowing yet. We learned it step by step too.”') },
  { back: 'station-0', art: ['fuzzy', 'bunny', 'squirrel', 'bruno'], text: t('大家你一句，我一句，把苹果、松果和积木都搬来讲给糊糊听。讲着讲着，自己也更明白了。', 'They brought apples, pinecones and bricks, and everybody explained a bit. And while they explained, they understood it even better themselves.') },
  { back: 'station-rainbow', art: ['kitty', 'sheep', 'elephant', 'fuzzy-happy'], text: t('“啊，我懂了！”糊糊开心得下起了小雨。雾变成雨，雨后挂出了一道大大的彩虹。', '“Oh, now I see!” Fuzzy was so happy that she rained a little. The fog turned into rain, and after the rain came a big rainbow.') },
  { back: 'station-rainbow', art: ['toot', 'chestnut-wow', 'fuzzy-happy'], text: t('从那以后，糊糊成了列车的提问员。谁有不懂的地方，她就第一个举手：“我们一起问吧！”', 'Since then Fuzzy rides along to ask the questions. When somebody does not understand, she is the first to raise a hand: “Let us ask together!”') },
];
