/** The stories of the town: what the menus need to know about each one, and the page to choose from. */
import type { Account } from '../core/accounts';
import { t } from '../core/i18n';
import type { GameId, Progress } from '../core/progress';
import * as S from '../core/story';
import * as M from '../magic/story';
import * as I from '../math/story';
import { FRIENDS } from '../math/tale';
import * as R from '../red/story';
import * as T from '../train/story';
import { FRIENDS as HOSTS } from '../train/tale';
import { h } from './dom';
import { otherLanguage, switchLanguage } from './language';
import { hush, sfx } from './sound';
import { button, pic, root } from './ui';

export interface StoryInfo<T> {
  title: () => string;
  /** One line for the chooser. */
  about: () => string;
  cover: { back: string; art: string[] };
  objective: (s: T) => { text: string; have?: number; need?: number };
  /** Picture next to the task. */
  icon: (s: T) => string;
  candy: string;
  candies: (s: T) => { have: number; total: number };
  stickers: () => { id: string; art: string; name: string; how: string }[];
  earned: (s: T) => readonly string[];
  replay: (s: T) => T;
  /** What starting again means. */
  again: () => string;
  /** What tapping the task does. */
  help: () => string;
}

export const STORIES: { [K in GameId]: StoryInfo<Progress[K]> } = {
  pigs: {
    title: () => t('三只小猪', 'The Three Little Pigs'),
    about: () => t('帮小猪盖房子，认识大灰狼', 'Build houses with the pigs and meet the wolf'),
    cover: { back: 'view', art: ['pig-straw', 'otter-wave', 'wolf'] },
    objective: S.objective,
    icon: (s) => {
      const q = S.currentQuest(s);
      if (q) return s.phase === 'gather' ? q.material : `pig-${q.material}`;
      return s.chapter === S.WOLF_CHAPTER ? 'pig-brick' : s.chapter === S.HOME_CHAPTER ? 'wolf' : s.found.includes('nest-0') ? 'candy' : 'duckling';
    },
    candy: 'candy',
    candies: (s) => ({ have: s.candies.length, total: S.CANDY_TOTAL }),
    stickers: () => [
      { id: 'straw', art: 'house-straw', name: t('稻草房', 'Straw house'), how: t('帮呼呼盖房子', 'Help Snoozy build') },
      { id: 'wood', art: 'house-wood', name: t('木头房', 'Wooden house'), how: t('帮跳跳盖房子', 'Help Hoppy build') },
      { id: 'brick', art: 'house-brick', name: t('砖头房', 'Brick house'), how: t('帮稳稳盖房子', 'Help Steady build') },
      { id: 'wolf', art: 'wolf', name: t('新朋友', 'New Friend'), how: t('听完整个故事', 'Finish the story') },
      { id: 'home', art: 'house-home', name: t('大家的家', 'A home from everyone'), how: t('给大灰狼盖新家', 'Build the wolf a home') },
      { id: 'duck', art: 'duck', name: t('鸭子一家', 'Duck family'), how: t('找到 3 只小鸭子', 'Find 3 ducklings') },
      { id: 'candy', art: 'candy', name: t('糖果大王', 'Candy Champion'), how: t('找到 12 颗糖果', 'Find 12 candies') },
    ],
    earned: (s) => s.stickers,
    replay: S.replay,
    again: () => t('房子要重新盖，贴纸和糖果会留着。', 'You will build the houses again. Stickers and candies stay.'),
    help: () => t('叫小鸟来带路', 'Call the bird to show the way'),
  },
  magic: {
    title: () => t('云朵魔法学校', 'The Cloud School'),
    about: () => t('和小狐狸学魔法，帮迷路的龙宝宝找妈妈', 'Learn magic with a little fox and help a lost baby dragon find his mother'),
    cover: { back: 'sky', art: ['moss', 'maple-wave', 'lantern-star-on'] },
    objective: M.magicObjective,
    icon: (s) => {
      if (s.chapter === 0) return 'gate';
      if (s.chapter === M.POTION_CHAPTER) return 'button';
      if (s.chapter === M.BROOM_CHAPTER) return 'gust';
      if (s.chapter === M.NIGHT_CHAPTER) return 'moss';
      if (s.chapter === M.SIGNAL_CHAPTER) return ['lantern-star-on', 'button', 'gust', 'drizzle'][s.helped];
      if (s.chapter > M.SIGNAL_CHAPTER) return M.cupsHome(s) ? 'star-candy' : 'teacup-0';
      return M.wantedMagic(s)[0] === 'moss' ? 'moss' : 'lantern-star-on';
    },
    candy: 'star-candy',
    candies: (s) => ({ have: s.candies.length, total: M.STAR_TOTAL }),
    stickers: () => [
      { id: 'leaf', art: 'glowleaf', name: t('发光的树叶', 'Glowing leaf'), how: t('叫醒学校的大门', 'Wake up the gate') },
      { id: 'lantern', art: 'lantern-star-on', name: t('点灯魔法', 'Light spell'), how: t('点亮 3 盏灯笼', 'Light 3 lanterns') },
      { id: 'bubble', art: 'soap', name: t('泡泡药水', 'Bubble potion'), how: t('和扣扣煮药水', 'Cook with Button') },
      { id: 'broom', art: 'rider', name: t('飞天扫帚', 'Flying broom'), how: t('接住 10 颗星星', 'Catch 10 stars') },
      { id: 'moon', art: 'can', name: t('勇敢的夜晚', 'Brave night'), how: t('找到 4 个影子', 'Find 4 shadows') },
      { id: 'dragon', art: 'drizzle', name: t('毛毛雨', 'Drizzle'), how: t('帮毛毛雨找到妈妈', 'Help Drizzle find his mother') },
      { id: 'teacup', art: 'teacup-0', name: t('逃跑的茶杯', 'Runaway teacups'), how: t('找到 3 个茶杯', 'Find 3 teacups') },
      { id: 'candy', art: 'star-candy', name: t('星星糖大王', 'Star Candy Champion'), how: t('找到 12 颗星星糖', 'Find 12 star candies') },
    ],
    earned: (s) => s.stickers,
    replay: M.replayMagic,
    again: () => t('大门会再睡着，所有的课从头再上一遍。贴纸和星星糖会留着。', 'The gate falls asleep again and all lessons begin anew. Stickers and star candies stay.'),
    help: () => t('叫发光的树叶来带路', 'Call the glowing leaf to show the way'),
  },
  math: {
    title: () => t('数字岛大冒险', 'Number Island'),
    about: () => t('数学闯关：解开难题，帮灯塔找回 5 颗光珠', 'Solve number puzzles and find the 5 pearls of the lighthouse'),
    cover: { back: 'sea', art: ['crab', 'millet-wave', 'lighthouse-on'] },
    objective: I.mathObjective,
    icon: (s) => (s.level < I.LEVEL_TOTAL ? FRIENDS[I.islandOf(s.level)] : s.ended ? 'lighthouse-on' : 'pearl'),
    candy: 'sky-star',
    candies: (s) => ({ have: I.starSum(s), total: I.STAR_SUM }),
    stickers: () => [
      ...I.MATH_STICKERS.slice(0, I.ISLANDS).map((id, i) => ({ id, art: FRIENDS[i], name: I.islandName(i), how: t(`找到第 ${i + 1} 颗光珠`, `Find pearl number ${i + 1}`) })),
      { id: 'light', art: 'lighthouse-on', name: t('灯塔亮了', 'The light is back'), how: t('教墨墨数手臂', 'Teach Inky to count his arms') },
      { id: 'stars', art: 'sky-star', name: t('数学之星', 'Math star'), how: t(`得到 ${I.STAR_STICKER} 颗星星`, `Collect ${I.STAR_STICKER} stars`) },
    ],
    earned: (s) => s.stickers,
    replay: I.replayMath,
    again: () => t('光珠又不见了，从第 1 关重新出发。贴纸和星星会留着。', 'The pearls are lost again, and you start at level 1. Stickers and stars stay.'),
    help: () => t('看看下一关在哪里', 'Show the next level'),
  },
  train: {
    title: () => t('数学列车', 'The Number Express'),
    about: () => t('小学 1 到 6 年级：听故事，看讲解，做练习', 'Grades 1 to 6: stories, lessons and practice'),
    cover: { back: 'station-0', art: ['bunny', 'chestnut-wave', 'toot'] },
    objective: T.trainObjective,
    icon: (s) => (T.lamps(s) === T.GRADES ? (s.ended ? 'fuzzy-happy' : 'fuzzy') : HOSTS[s.grade ?? 0]),
    candy: 'sky-star',
    candies: (s) => ({ have: T.starSum(s), total: T.STAR_SUM }),
    stickers: () => [
      ...T.TRAIN_STICKERS.slice(0, T.GRADES).map((id, g) => ({ id, art: HOSTS[g], name: T.stationName(g), how: t(`点亮${T.stationName(g)}的信号灯`, `Light the lamp of ${T.stationName(g)}`) })),
      { id: 'rainbow', art: 'fuzzy-happy', name: t('雾散了', 'The fog is gone'), how: t('点亮 6 盏灯，讲给糊糊听', 'Light all 6 lamps and help Fuzzy understand') },
      { id: 'stars', art: 'sky-star', name: t('小小数学家', 'Little mathematician'), how: t(`得到 ${T.STAR_STICKER} 颗星星`, `Collect ${T.STAR_STICKER} stars`) },
    ],
    earned: (s) => s.stickers,
    replay: T.replayTrain,
    again: () => t('雾又回来了，六盏信号灯要重新点亮。贴纸和星星会留着。', 'The fog is back, and all six lamps must be lit again. Stickers and stars stay.'),
    help: () => t('看看接下来学什么', 'Show what comes next'),
  },
  red: {
    title: () => t('小红帽', 'Little Red Riding Hood'),
    about: () => t('记住暗号，穿过森林去看外婆', 'Remember the password and visit Grandma through the forest'),
    cover: { back: 'forest', art: ['grandma', 'red-wave', 'ash'] },
    objective: R.redObjective,
    icon: (s) => ['mama', 'cottage-oak', R.enoughFlowers(s) ? 'badger' : 'bellflower', 'frog', 'cottage-oak', 'grandma'][s.chapter] ?? (R.postDone(s) ? 'strawberry' : R.hasBag(s) ? 'letter' : 'hedgehog'),
    candy: 'strawberry',
    candies: (s) => ({ have: s.berries.length, total: R.BERRY_TOTAL }),
    stickers: () => [
      { id: 'basket', art: 'basketful', name: t('小帮手', 'Little helper'), how: t('帮妈妈装篮子', 'Help Mum pack the basket') },
      { id: 'clever', art: 'red', name: t('聪明的回答', 'Clever answer'), how: t('不告诉陌生人秘密', 'Keep your secrets from a stranger') },
      { id: 'flower', art: 'bouquet', name: t('风铃花束', 'Bellflowers'), how: t('给外婆采 5 朵花', 'Pick 5 flowers for Grandma') },
      { id: 'frog', art: 'frog', name: t('跳石头', 'Stone jumper'), how: t('和青蛙过小溪', 'Cross the stream with the frog') },
      { id: 'whistle', art: 'whistle', name: t('求助的哨子', 'Call for help'), how: t('找到真正的外婆', 'Find the real Grandma') },
      { id: 'friend', art: 'ash', name: t('新朋友灰灰', 'Ash, a new friend'), how: t('听完整个故事', 'Finish the story') },
      { id: 'post', art: 'letter', name: t('小小邮差', 'Little postman'), how: t('送出 3 封信', 'Deliver 3 letters') },
      { id: 'berry', art: 'strawberry', name: t('草莓大王', 'Strawberry Champion'), how: t('找到 12 颗草莓', 'Find 12 strawberries') },
    ],
    earned: (s) => s.stickers,
    replay: R.replayRed,
    again: () => t('从装篮子重新开始。贴纸和草莓会留着。', 'You start with the basket again. Stickers and strawberries stay.'),
    help: () => t('叫小鸟来带路', 'Call the bird to show the way'),
  },
};
/** In the order of the chooser: the walks first, then the math. */
export const STORY_IDS: GameId[] = ['pigs', 'red', 'magic', 'math', 'train'];

export const STICKER_TOTAL = S.STICKERS.length + M.MAGIC_STICKERS.length + I.MATH_STICKERS.length + T.TRAIN_STICKERS.length + R.RED_STICKERS.length;
export const stickerCount = (p: Progress) => p.pigs.stickers.length + p.magic.stickers.length + p.math.stickers.length + p.train.stickers.length + p.red.stickers.length;

/** Which story today? */
export function showStories(account: Account, progress: Progress, actions: { play: (id: GameId) => void; leave: () => void }): void {
  hush();
  const count = (n: number, total: number) => h('small', {}, t(`贴纸 ${n} / ${total}`, `Stickers ${n} / ${total}`));
  root().replaceChildren(h('main', { className: 'title' },
    pic('view', 'backdrop'),
    button(otherLanguage(), () => { switchLanguage(); showStories(account, progress, actions); }, 'chip language'),
    h('header', {}, h('h1', { className: 'small' }, t('今天玩哪个故事？', 'Which story today?')), h('p', {}, account.name)),
    h('div', { className: 'stories' }, ...STORY_IDS.map((id) => h('button', { type: 'button', className: 'story', onclick: () => { sfx.tap(); actions.play(id); } },
      h('div', { className: 'book-scene' }, pic(STORIES[id].cover.back, 'book-back'), ...STORIES[id].cover.art.map((a) => pic(a))),
      h('strong', {}, STORIES[id].title()), h('span', {}, STORIES[id].about()), count(progress[id].stickers.length, STORIES[id].stickers().length)))),
    h('div', { className: 'row' }, button(t('换一个玩家', 'Change player'), actions.leave, 'btn quiet'))));
  root().querySelector<HTMLElement>('.story')?.focus({ preventScroll: true });
}
