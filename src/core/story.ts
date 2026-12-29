/** Pure story rules for "The Three Little Pigs". No Phaser and no DOM in here. */

import { t, type Both } from './i18n';

export type Material = 'straw' | 'wood' | 'brick';
export type Phase = 'meet' | 'gather' | 'build';
export type Sticker = 'straw' | 'wood' | 'brick' | 'wolf' | 'candy';
export type Ending = 'soup' | 'teach';

/** Version 2 added `round`. Version 1 saves are converted in `sanitizeSave`. */
export const SAVE_VERSION = 2;

export interface Save {
  version: typeof SAVE_VERSION;
  /** How many times the story was started again. Lets two devices agree on which progress is newer. */
  round: number;
  /** 0-2: helping a pig. 3: the wolf comes. 4: story finished, free roaming. */
  chapter: number;
  phase: Phase;
  /** Ids of materials picked up for the current pig, e.g. "straw-3". */
  collected: string[];
  candies: string[];
  stickers: Sticker[];
  guess: Material | null;
  ending: Ending | null;
  x: number;
  y: number;
}

export interface Quest {
  material: Material;
  need: number;
  pig: Both<string>;
  materialName: Both<string>;
  /** Chinese measure word: 5 捆稻草. */
  unit: string;
  hello: Both<string[]>;
  ready: Both<string[]>;
  built: Both<string[]>;
}

export const WOLF_CHAPTER = 3;
export const DONE_CHAPTER = 4;
export const CANDY_GOAL = 12;
export const CANDY_TOTAL = 20;
/** More items than needed are placed, so the last one is never hard to find. */
export const SPARE_ITEMS = 2;
export const START = { x: 760, y: 700 };
export const WORLD = { width: 2400, height: 1500 };

export const QUESTS: Quest[] = [
  {
    material: 'straw', need: 5, pig: { zh: '呼呼', en: 'Snoozy' }, materialName: { zh: '稻草', en: 'straw' }, unit: '捆',
    hello: {
      zh: ['你好呀！我是呼呼，我最爱睡午觉。', '我想快快盖好房子，用稻草最省力！', '帮我找 5 捆稻草，好吗？'],
      en: ['Hello! I am Snoozy, and I love naps.', 'I want to build my house fast. Straw is the easiest!', 'Can you help me find 5 bundles of straw?'],
    },
    ready: { zh: ['哇，稻草够啦！', '我们一起盖房子吧！'], en: ['Wow, that is enough straw!', 'Let\'s build the house together!'] },
    built: {
      zh: ['稻草房盖好了！软软的，真舒服。', '我弟弟跳跳也想盖房子，去看看他吧！'],
      en: ['My straw house is ready! It is so soft and cosy.', 'My brother Hoppy wants a house too. Go and see him!'],
    },
  },
  {
    material: 'wood', need: 5, pig: { zh: '跳跳', en: 'Hoppy' }, materialName: { zh: '木头', en: 'wood' }, unit: '根',
    hello: {
      zh: ['嘿！我是跳跳，我最爱蹦蹦跳跳！', '木头比稻草硬一点，我要盖木头房。', '帮我去树林里找 5 根木头吧！'],
      en: ['Hey! I am Hoppy, and I love to hop and jump!', 'Wood is harder than straw. I will build a wooden house.', 'Please find 5 logs for me in the woods!'],
    },
    ready: { zh: ['木头都找齐啦，你真棒！', '来，动手盖房子！'], en: ['You found all the wood. Great job!', 'Come on, let\'s build!'] },
    built: {
      zh: ['木头房盖好了！我可以去玩啦。', '稳稳还在忙呢，你去帮帮他吧！'],
      en: ['My wooden house is ready! Now I can go and play.', 'Steady is still busy. Go and help him!'],
    },
  },
  {
    material: 'brick', need: 6, pig: { zh: '稳稳', en: 'Steady' }, materialName: { zh: '砖块', en: 'bricks' }, unit: '块',
    hello: {
      zh: ['你好，我是稳稳。', '砖头很重，盖得也慢，可是房子会很结实。', '帮我找 6 块砖，我们慢慢来。'],
      en: ['Hello, I am Steady.', 'Bricks are heavy and slow to build with, but the house will be strong.', 'Please help me find 6 bricks. We can take our time.'],
    },
    ready: { zh: ['砖块够了，谢谢你陪我一起努力。', '我们把它一块一块砌好！'], en: ['That is enough bricks. Thank you for working with me.', 'Let\'s lay them one by one!'] },
    built: {
      zh: ['砖房盖好了！又稳又结实。', '咦？你听，外面是什么声音……'],
      en: ['The brick house is ready! It is steady and strong.', 'Wait... Listen! What is that sound outside?'],
    },
  },
];

export function newSave(): Save {
  return {
    version: SAVE_VERSION, round: 0, chapter: 0, phase: 'meet', collected: [], candies: [], stickers: [],
    guess: null, ending: null, ...START,
  };
}

export const currentQuest = (s: Save): Quest | null => QUESTS[s.chapter] ?? null;

/** Index of the pig (and house) the player should visit now, or null. */
export function targetPig(s: Save): number | null {
  if (s.chapter === WOLF_CHAPTER) return 2;
  return s.chapter < WOLF_CHAPTER && s.phase !== 'gather' ? s.chapter : null;
}

export function startGather(s: Save): Save {
  if (!currentQuest(s) || s.phase !== 'meet') return s;
  return { ...s, phase: 'gather', collected: [] };
}

export function collectMaterial(s: Save, id: string): Save {
  const q = currentQuest(s);
  if (!q || s.phase !== 'gather' || !id.startsWith(`${q.material}-`) || s.collected.includes(id)) return s;
  const collected = [...s.collected, id];
  return { ...s, collected, phase: collected.length >= q.need ? 'build' : 'gather' };
}

const withSticker = (s: Save, k: Sticker): Sticker[] => (s.stickers.includes(k) ? s.stickers : [...s.stickers, k]);

export function finishBuild(s: Save): Save {
  const q = currentQuest(s);
  if (!q || s.phase !== 'build') return s;
  return { ...s, chapter: s.chapter + 1, phase: 'meet', collected: [], stickers: withSticker(s, q.material) };
}

export function finishWolf(s: Save, guess: Material, ending: Ending): Save {
  if (s.chapter !== WOLF_CHAPTER) return s;
  return { ...s, chapter: DONE_CHAPTER, phase: 'meet', guess, ending, stickers: withSticker(s, 'wolf') };
}

export function collectCandy(s: Save, id: string): Save {
  if (s.candies.includes(id)) return s;
  const candies = [...s.candies, id];
  return { ...s, candies, stickers: candies.length >= CANDY_GOAL ? withSticker(s, 'candy') : s.stickers };
}

/** Play the story again; stickers and candies are kept. */
export const replay = (s: Save): Save => ({ ...newSave(), round: s.round + 1, candies: s.candies, stickers: s.stickers });

export function objective(s: Save): { text: string; have?: number; need?: number } {
  const q = currentQuest(s);
  if (q && s.phase === 'meet') return { text: t(`去找小猪${q.pig.zh}说说话`, `Go and talk to ${q.pig.en}`) };
  if (q && s.phase === 'gather') return { text: t(`帮${q.pig.zh}找${q.materialName.zh}`, `Find ${q.materialName.en} for ${q.pig.en}`), have: s.collected.length, need: q.need };
  if (q) return { text: t(`回去找${q.pig.zh}盖房子`, `Go back to ${q.pig.en} and build`), have: q.need, need: q.need };
  if (s.chapter === WOLF_CHAPTER) return { text: t('快去砖房找稳稳！', 'Hurry to Steady at the brick house!') };
  if (s.candies.length < CANDY_GOAL) return { text: t('故事完成啦！再找找糖果', 'The story is done! Look for more candies'), have: s.candies.length, need: CANDY_GOAL };
  return { text: t('太棒了，全部任务都完成啦！', 'Wonderful! You finished everything!') };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const oneOf = <T>(v: unknown, all: readonly T[]): T | null => (all.includes(v as T) ? (v as T) : null);
const uniqueStrings = (v: unknown, ok: (x: string) => boolean): string[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && ok(x)))] : [];
const clamp = (v: unknown, lo: number, hi: number, dflt: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : dflt;

const isItemId = (id: string, prefix: string, count: number) => {
  const m = /^([a-z]+)-(\d{1,2})$/.exec(id);
  return !!m && m[1] === prefix && String(Number(m[2])) === m[2] && Number(m[2]) < count;
};

/** Written by a newer version of the game: it must not be read, and above all not overwritten. */
export const isFromNewerGame = (raw: unknown): boolean => isObj(raw) && typeof raw.version === 'number' && raw.version > SAVE_VERSION;

/** Turn untrusted data (storage, an imported code or the cloud) into a valid save. */
export function sanitizeSave(raw: unknown): Save {
  const d = newSave();
  if (!isObj(raw) || (raw.version !== 1 && raw.version !== SAVE_VERSION)) return d;
  const chapter = Math.floor(clamp(raw.chapter, 0, DONE_CHAPTER, 0));
  const q = QUESTS[chapter];
  let phase = q ? oneOf(raw.phase, ['meet', 'gather', 'build'] as const) ?? 'meet' : 'meet';
  let collected = q && phase !== 'meet'
    ? uniqueStrings(raw.collected, (x) => isItemId(x, q.material, q.need + SPARE_ITEMS)).slice(0, q.need) : [];
  if (q && phase !== 'meet') phase = collected.length >= q.need ? 'build' : 'gather';
  const candies = uniqueStrings(raw.candies, (x) => isItemId(x, 'candy', CANDY_TOTAL));
  return {
    version: SAVE_VERSION, round: Math.floor(clamp(raw.round, 0, 1_000_000, 0)), chapter, phase, collected, candies,
    stickers: uniqueStrings(raw.stickers, (x) => ['straw', 'wood', 'brick', 'wolf', 'candy'].includes(x)) as Sticker[],
    guess: oneOf(raw.guess, ['straw', 'wood', 'brick'] as const),
    ending: oneOf(raw.ending, ['soup', 'teach'] as const),
    x: clamp(raw.x, 60, WORLD.width - 60, d.x),
    y: clamp(raw.y, 60, WORLD.height - 60, d.y),
  };
}

const union = <T extends string>(a: T[], b: T[]): T[] => [...a, ...b.filter((x) => !a.includes(x))];
const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
const PHASES: Phase[] = ['meet', 'gather', 'build'];

/**
 * Combine the saves of two devices. Candies and stickers from both are always kept. The story comes
 * from whoever got further: a later replay wins, then the later chapter, then the later step.
 * When both are at the same step, `mine` decides where the player stands.
 */
export function mergeSaves(mine: Save, other: Save): Save {
  const ahead = other.round - mine.round || other.chapter - mine.chapter || PHASES.indexOf(other.phase) - PHASES.indexOf(mine.phase);
  const story = ahead > 0 ? other : mine;
  const candies = union(mine.candies, other.candies);
  const stickers = union(mine.stickers, other.stickers);
  if (candies.length >= CANDY_GOAL && !stickers.includes('candy')) stickers.push('candy');
  let { phase, collected } = story;
  const quest = currentQuest(story);
  if (quest && phase !== 'meet' && mine.round === other.round && mine.chapter === other.chapter) {
    collected = union(mine.collected, other.collected).sort().slice(0, quest.need);
    phase = collected.length >= quest.need ? 'build' : 'gather';
  }
  return { ...story, phase, collected, candies, stickers };
}

export const sameSave = (a: Save, b: Save): boolean =>
  a.round === b.round && a.chapter === b.chapter && a.phase === b.phase && a.guess === b.guess && a.ending === b.ending
  && a.x === b.x && a.y === b.y && sameSet(a.collected, b.collected) && sameSet(a.candies, b.candies) && sameSet(a.stickers, b.stickers);
