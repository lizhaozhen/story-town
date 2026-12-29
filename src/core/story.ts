/** Pure story rules for "The Three Little Pigs". No Phaser and no DOM in here. */

import { t, type Both } from './i18n';

export type Material = 'straw' | 'wood' | 'brick';
export type Phase = 'meet' | 'gather' | 'build';
export const STICKERS = ['straw', 'wood', 'brick', 'wolf', 'home', 'duck', 'candy'] as const;
export type Sticker = (typeof STICKERS)[number];
export type Ending = 'soup' | 'teach';

/** Version 2 added `round`; version 3 added `found` and the wolf's home. Older saves are converted in `sanitizeSave`. */
export const SAVE_VERSION = 3;

export interface Save {
  version: typeof SAVE_VERSION;
  /** How many times the story was started again. Lets two devices agree on which progress is newer. */
  round: number;
  /** 0-2: helping a pig. 3: the wolf comes. 4: a home for the wolf. 5: story finished, free roaming. */
  chapter: number;
  phase: Phase;
  /** Ids of materials picked up for the current pig, e.g. "straw-3". */
  collected: string[];
  candies: string[];
  /** Other things found in this round: see FINDS. */
  found: string[];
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
export const HOME_CHAPTER = 4;
export const DONE_CHAPTER = 5;
/** Ducklings, pieces of the torn drawing, presents for the wolf's home, and `nest-0`: the ducklings are back. */
export const FINDS = { duck: 3, clue: 3, gift: 3, nest: 1 } as const;
/** The wolf, where a pig is meant by its number 0-2. */
export const WOLF = 3;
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
      zh: ['啊——呼……你是来送信的小水獭吗？我是呼呼。', '妈妈要我盖房子，可是我好困。用稻草最省力啦！', '稻草在下面的麦田里，要找 5 捆。', '小心哦，风很调皮，会把稻草吹跑！'],
      en: ['Yaaawn... Are you the otter who brings the letters? I am Snoozy.', 'Mum says I must build a house, but I am so sleepy. Straw is the easiest!', 'It is in the field down the road. I need 5 bundles.', 'Watch out: the cheeky wind likes to blow them away!'],
    },
    ready: { zh: ['哇，你追上了风，好厉害！', '我们一起盖房子吧，盖完我就能睡觉啦！'], en: ['Wow, you were faster than the wind!', 'Let\'s build the house together. Then I can have my nap!'] },
    built: {
      zh: ['稻草房盖好了！软软的，真舒服。', '我弟弟跳跳也想盖房子，去看看他吧！'],
      en: ['My straw house is ready! It is so soft and cosy.', 'My brother Hoppy wants a house too. Go and see him!'],
    },
  },
  {
    material: 'wood', need: 5, pig: { zh: '跳跳', en: 'Hoppy' }, materialName: { zh: '木头', en: 'wood' }, unit: '根',
    hello: {
      zh: ['嘿！我是跳跳，我最爱蹦蹦跳跳！', '我本来捡了好多木头，可是跳着跳着，全掉进落叶堆里了。', '去下面的树林翻一翻落叶堆，帮我找 5 根木头吧！', '里面说不定还躲着别的小家伙呢！'],
      en: ['Hey! I am Hoppy, and I love to hop and jump!', 'I had lots of logs, but I hopped so much that they all fell into the piles of leaves.', 'Please look through the leaves in the woods and find 5 logs!', 'Maybe somebody else is hiding in there too!'],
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
      zh: ['你好，我是稳稳。', '弟弟们都笑我慢。可是砖头房子虽然盖得慢，却很结实。', '下面的红土坡上有砖，帮我找 6 块，好吗？', '最近晚上总有叹气声，我想要一个大家都能躲进来的家。'],
      en: ['Hello, I am Steady.', 'My brothers laugh because I am slow. But a brick house is slow to build and very strong.', 'There are bricks on the red hill down the road. Can you find 6 for me?', 'I hear somebody sighing at night. I want a home where all of us can be safe.'],
    },
    ready: { zh: ['砖块够了，谢谢你陪我一起努力。', '砌墙要按图案来，这样才漂亮。你来帮我看看，下一块是什么？'], en: ['That is enough bricks. Thank you for working with me.', 'A wall looks best with a pattern. Can you tell me which brick comes next?'] },
    built: {
      zh: ['砖房盖好了！又稳又结实。', '咦？你听，外面是什么声音……'],
      en: ['The brick house is ready! It is steady and strong.', 'Wait... Listen! What is that sound outside?'],
    },
  },
];

export function newSave(): Save {
  return {
    version: SAVE_VERSION, round: 0, chapter: 0, phase: 'meet', collected: [], candies: [], stickers: [],
    found: [], guess: null, ending: null, ...START,
  };
}

export const currentQuest = (s: Save): Quest | null => QUESTS[s.chapter] ?? null;

export const has = (s: Save, kind: keyof typeof FINDS) => s.found.filter((id) => id.startsWith(`${kind}-`)).length;

/** Who the player should visit now: pigs 0-2 or WOLF. More than one while presents are collected. */
export function wanted(s: Save): number[] {
  if (s.chapter < WOLF_CHAPTER) return s.phase === 'gather' ? [] : [s.chapter];
  if (s.chapter === WOLF_CHAPTER) return [2];
  if (s.chapter !== HOME_CHAPTER) return [];
  return has(s, 'gift') < FINDS.gift ? [0, 1, 2].filter((i) => !s.found.includes(`gift-${i}`)) : [WOLF];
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
  return { ...s, chapter: HOME_CHAPTER, phase: 'meet', guess, ending, stickers: withSticker(s, 'wolf') };
}

/** A duckling, a piece of the drawing or a present; or all ducklings back home. */
export function find(s: Save, id: string): Save {
  const [kind, n] = id.split('-');
  if (!isFind(id) || s.found.includes(id)) return s;
  if (kind === 'clue' && s.chapter <= Math.min(Number(n), 1)) return s;
  if (kind === 'gift' && s.chapter !== HOME_CHAPTER) return s;
  if (kind === 'nest' && has(s, 'duck') < FINDS.duck) return s;
  return { ...s, found: [...s.found, id], stickers: kind === 'nest' ? withSticker(s, 'duck') : s.stickers };
}

export function finishHome(s: Save): Save {
  if (s.chapter !== HOME_CHAPTER || has(s, 'gift') < FINDS.gift) return s;
  return { ...s, chapter: DONE_CHAPTER, stickers: withSticker(s, 'home') };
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
  if (s.chapter === HOME_CHAPTER && has(s, 'gift') < FINDS.gift) return { text: t('请三只小猪一起帮大灰狼盖家', 'Ask the three pigs to help build the wolf a home'), have: has(s, 'gift'), need: FINDS.gift };
  if (s.chapter === HOME_CHAPTER) return { text: t('去山坡上给大灰狼盖新家', 'Build the wolf\'s new home on the hill') };
  if (!s.found.includes('nest-0')) return { text: t('帮鸭妈妈找小鸭子', 'Find the ducklings for Mother Duck'), have: has(s, 'duck'), need: FINDS.duck };
  if (s.candies.length < CANDY_GOAL) return { text: t('去找藏起来的糖果', 'Look for hidden candies'), have: s.candies.length, need: CANDY_GOAL };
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

const isFind = (id: string) => Object.entries(FINDS).some(([kind, count]) => isItemId(id, kind, count));

/** Written by a newer version of the game: it must not be read, and above all not overwritten. */
export const isFromNewerGame = (raw: unknown): boolean => isObj(raw) && typeof raw.version === 'number' && raw.version > SAVE_VERSION;

/** Turn untrusted data (storage, an imported code or the cloud) into a valid save. */
export function sanitizeSave(raw: unknown): Save {
  const d = newSave();
  if (!isObj(raw) || ![1, 2, SAVE_VERSION].includes(raw.version as number)) return d;
  // Chapter 4 was the end before version 3. Now those players find the new last chapter there.
  const chapter = Math.floor(clamp(raw.chapter, 0, raw.version === SAVE_VERSION ? DONE_CHAPTER : HOME_CHAPTER, 0));
  const q = QUESTS[chapter];
  let phase = q ? oneOf(raw.phase, ['meet', 'gather', 'build'] as const) ?? 'meet' : 'meet';
  let collected = q && phase !== 'meet'
    ? uniqueStrings(raw.collected, (x) => isItemId(x, q.material, q.need + SPARE_ITEMS)).slice(0, q.need) : [];
  if (q && phase !== 'meet') phase = collected.length >= q.need ? 'build' : 'gather';
  const candies = uniqueStrings(raw.candies, (x) => isItemId(x, 'candy', CANDY_TOTAL));
  return {
    version: SAVE_VERSION, round: Math.floor(clamp(raw.round, 0, 1_000_000, 0)), chapter, phase, collected, candies,
    found: uniqueStrings(raw.found, isFind),
    stickers: uniqueStrings(raw.stickers, (x) => (STICKERS as readonly string[]).includes(x)) as Sticker[],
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
  // Things found belong to one round of the story.
  const found = mine.round === other.round ? union(mine.found, other.found) : story.found;
  let { phase, collected } = story;
  const quest = currentQuest(story);
  if (quest && phase !== 'meet' && mine.round === other.round && mine.chapter === other.chapter) {
    collected = union(mine.collected, other.collected).sort().slice(0, quest.need);
    phase = collected.length >= quest.need ? 'build' : 'gather';
  }
  return { ...story, phase, collected, candies, found, stickers };
}

export const sameSave = (a: Save, b: Save): boolean =>
  a.round === b.round && a.chapter === b.chapter && a.phase === b.phase && a.guess === b.guess && a.ending === b.ending
  && a.x === b.x && a.y === b.y && sameSet(a.collected, b.collected) && sameSet(a.candies, b.candies) && sameSet(a.found, b.found) && sameSet(a.stickers, b.stickers);
