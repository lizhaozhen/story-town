/** Pure story rules for "Little Red Riding Hood". No Phaser and no DOM in here. */
import { t } from '../core/i18n';

export const RED_VERSION = 1;
export const RED_STICKERS = ['basket', 'clever', 'flower', 'frog', 'whistle', 'friend', 'post', 'berry'] as const;
export type RedSticker = (typeof RED_STICKERS)[number];

export const ENDINGS = ['bridge', 'picnic'] as const;
/** What the wolf does to make up for it; the child chooses. */
export type Ending = (typeof ENDINGS)[number];
export const POSTS = ['post-0', 'post-1', 'post-2'] as const;
/** `bag`: the letters were taken from the postman. `post-*`: delivered. `home`: the postman knows that all are delivered. */
export type Letter = (typeof POSTS)[number] | 'bag' | 'home';

export interface RedSave {
  version: typeof RED_VERSION;
  /** How many times the story was started again. */
  round: number;
  /** 0: pack the basket. 1: the stranger. 2: flowers. 3: the stream. 4: Grandma's house. 5: making up. 6: finished. */
  chapter: number;
  /** Bellflowers picked in this round. */
  flowers: string[];
  ending: Ending | null;
  letters: Letter[];
  berries: string[];
  stickers: RedSticker[];
  x: number;
  y: number;
}

export const HOME_CHAPTER = 0;
export const STRANGER_CHAPTER = 1;
export const FLOWER_CHAPTER = 2;
export const STREAM_CHAPTER = 3;
export const GRANDMA_CHAPTER = 4;
export const FRIEND_CHAPTER = 5;
export const DONE_CHAPTER = 6;
export const RED_WORLD = { width: 2300, height: 1250 };
export const RED_START = { x: 380, y: 620 };
/** Bellflowers in the meadow, and how many Grandma's bunch needs. */
export const FLOWER_TOTAL = 7;
export const FLOWER_NEED = 5;
export const BERRY_TOTAL = 20;
/** Enough for the berry sticker. */
export const BERRY_GOAL = 12;

export const newRed = (): RedSave => ({ version: RED_VERSION, round: 0, chapter: 0, flowers: [], ending: null, letters: [], berries: [], stickers: [], ...RED_START });

const withSticker = (s: RedSave, k: RedSticker): RedSticker[] => (s.stickers.includes(k) ? s.stickers : [...s.stickers, k]);
/** The end of one chapter; any other order changes nothing. */
const pass = (s: RedSave, chapter: number, sticker: RedSticker): RedSave => (s.chapter === chapter ? { ...s, chapter: chapter + 1, stickers: withSticker(s, sticker) } : s);

export const packBasket = (s: RedSave) => pass(s, HOME_CHAPTER, 'basket');
export const leaveStranger = (s: RedSave) => pass(s, STRANGER_CHAPTER, 'clever');
export const enoughFlowers = (s: RedSave) => s.flowers.length >= FLOWER_NEED;
export const pickFlower = (s: RedSave, id: string): RedSave => (s.chapter === FLOWER_CHAPTER && isFlower(id) && !enoughFlowers(s) && !s.flowers.includes(id) ? { ...s, flowers: [...s.flowers, id] } : s);
export const tieFlowers = (s: RedSave): RedSave => (s.chapter === FLOWER_CHAPTER && enoughFlowers(s) ? { ...pass(s, FLOWER_CHAPTER, 'flower'), flowers: [] } : s);
export const crossStream = (s: RedSave) => pass(s, STREAM_CHAPTER, 'frog');
export const saveGrandma = (s: RedSave) => pass(s, GRANDMA_CHAPTER, 'whistle');
/** Ends the story; afterwards the other ending can be tried too. */
export const makeUp = (s: RedSave, ending: Ending): RedSave => (s.chapter < FRIEND_CHAPTER ? s : { ...s, ending, chapter: DONE_CHAPTER, stickers: withSticker(s, 'friend') });
/** The stream can be crossed on the stones. */
export const streamOpen = (s: RedSave) => s.chapter > STREAM_CHAPTER;

const has = (s: RedSave, x: Letter) => s.letters.includes(x);
export const hasBag = (s: RedSave) => has(s, 'bag');
export const postDone = (s: RedSave) => has(s, 'home');
export const delivered = (s: RedSave) => POSTS.filter((p) => has(s, p)).length;
export const takeBag = (s: RedSave): RedSave => (hasBag(s) ? s : { ...s, letters: [...s.letters, 'bag'] });
export const deliver = (s: RedSave, post: string): RedSave => (hasBag(s) && isPost(post) && !has(s, post) ? { ...s, letters: [...s.letters, post] } : s);
export const finishPost = (s: RedSave): RedSave => (delivered(s) === POSTS.length && !postDone(s) ? { ...s, letters: [...s.letters, 'home'], stickers: withSticker(s, 'post') } : s);

export function collectBerry(s: RedSave, id: string): RedSave {
  if (!isBerry(id) || s.berries.includes(id)) return s;
  const berries = [...s.berries, id];
  return { ...s, berries, stickers: berries.length >= BERRY_GOAL ? withSticker(s, 'berry') : s.stickers };
}

/** Play the story again; stickers and berries are kept. */
export const replayRed = (s: RedSave): RedSave => ({ ...newRed(), round: s.round + 1, berries: s.berries, stickers: s.stickers });

export type RedPlace = 'mama' | 'wolf' | 'badger' | 'frog' | 'oak-house' | 'grandma' | 'postman' | (typeof POSTS)[number];
/** Who the player should visit now. Nobody while there are flowers to pick, and after the end. */
export function wantedRed(s: RedSave): RedPlace | null {
  if (s.chapter === FLOWER_CHAPTER) return enoughFlowers(s) ? 'badger' : null;
  return (['mama', 'wolf', null, 'frog', 'oak-house', 'grandma'] as const)[s.chapter] ?? null;
}
/** Where the letters lead: the postman, or the doors that still wait. */
export function wantedPost(s: RedSave): RedPlace[] {
  if (postDone(s)) return [];
  return hasBag(s) && delivered(s) < POSTS.length ? POSTS.filter((p) => !has(s, p)) : ['postman'];
}

export function redObjective(s: RedSave): { text: string; have?: number; need?: number } {
  switch (s.chapter) {
    case HOME_CHAPTER: return { text: t('去找妈妈，准备篮子', 'Go to Mum and pack the basket') };
    case STRANGER_CHAPTER: return { text: t('沿着小路去外婆家', 'Follow the path to Grandma\'s house') };
    case FLOWER_CHAPTER: return enoughFlowers(s) ? { text: t('请獾伯伯扎花束', 'Ask Uncle Badger to tie the flowers') } : { text: t('给外婆采风铃花', 'Pick bellflowers for Grandma'), have: s.flowers.length, need: FLOWER_NEED };
    case STREAM_CHAPTER: return { text: t('请青蛙呱呱教你过小溪', 'Ask Croaky the frog how to cross the stream') };
    case GRANDMA_CHAPTER: return { text: t('去敲外婆家的门', 'Knock on Grandma\'s door') };
    case FRIEND_CHAPTER: return { text: t('去找外婆，和灰灰谈一谈', 'Go to Grandma and talk with Ash') };
  }
  if (!postDone(s)) {
    if (!hasBag(s)) return { text: t('去看看刺猬邮差', 'Visit the hedgehog postman') };
    return delivered(s) < POSTS.length ? { text: t('把信送到蘑菇小屋', 'Bring the letters to the mushroom houses'), have: delivered(s), need: POSTS.length } : { text: t('回去告诉刺猬邮差', 'Go back and tell the postman') };
  }
  if (s.berries.length < BERRY_TOTAL) return { text: t('找一找草莓', 'Look for strawberries'), have: s.berries.length, need: BERRY_TOTAL };
  return { text: t('全部完成啦！随便玩吧', 'You did everything! Play as you like') };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const list = <T extends string>(v: unknown, ok: (x: string) => x is T): T[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is T => typeof x === 'string' && ok(x)))] : []);
const clamp = (v: unknown, lo: number, hi: number, dflt: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : dflt);
const numbered = (name: string, total: number) => { const all = new Set(Array.from({ length: total }, (_, i) => `${name}-${i}`)); return (id: string): id is string => all.has(id); };
const isBerry = numbered('berry', BERRY_TOTAL);
const isFlower = numbered('bell', FLOWER_TOTAL);
const isPost = (id: string): id is (typeof POSTS)[number] => (POSTS as readonly string[]).includes(id);
const isLetter = (id: string): id is Letter => id === 'bag' || id === 'home' || isPost(id);
const isSticker = (x: string): x is RedSticker => (RED_STICKERS as readonly string[]).includes(x);

/** Turn untrusted data into a valid save. */
export function sanitizeRed(raw: unknown): RedSave {
  const d = newRed();
  if (!isObj(raw) || raw.version !== RED_VERSION) return d;
  const chapter = Math.floor(clamp(raw.chapter, 0, DONE_CHAPTER, 0));
  const letters = list(raw.letters, isLetter);
  return {
    version: RED_VERSION, round: Math.floor(clamp(raw.round, 0, 1_000_000, 0)), chapter,
    flowers: chapter === FLOWER_CHAPTER ? list(raw.flowers, isFlower).slice(0, FLOWER_NEED) : [],
    ending: chapter === DONE_CHAPTER ? ENDINGS.find((e) => e === raw.ending) ?? 'bridge' : null,
    // No letter without the bag, and no thanks before all three are delivered.
    letters: letters.includes('bag') ? letters.filter((l) => l !== 'home' || POSTS.every((p) => letters.includes(p))) : [],
    berries: list(raw.berries, isBerry), stickers: list(raw.stickers, isSticker),
    x: clamp(raw.x, 60, RED_WORLD.width - 60, d.x), y: clamp(raw.y, 60, RED_WORLD.height - 60, d.y),
  };
}

const union = <T extends string>(a: T[], b: T[]): T[] => [...a, ...b.filter((x) => !a.includes(x))];
const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

/** As in the other stories: berries and stickers from both, the story from whoever got further. */
export function mergeRed(mine: RedSave, other: RedSave): RedSave {
  const story = (other.round - mine.round || other.chapter - mine.chapter) > 0 ? other : mine;
  const same = mine.round === other.round;
  const berries = union(mine.berries, other.berries), stickers = union(mine.stickers, other.stickers);
  // Two devices can reach the goal together.
  if (berries.length >= BERRY_GOAL && !stickers.includes('berry')) stickers.push('berry');
  return {
    ...story, berries, stickers,
    flowers: same && mine.chapter === other.chapter ? union(mine.flowers, other.flowers).slice(0, FLOWER_NEED) : story.flowers,
    letters: same ? union(mine.letters, other.letters) : story.letters,
  };
}

export const sameRed = (a: RedSave, b: RedSave): boolean =>
  a.round === b.round && a.chapter === b.chapter && a.ending === b.ending && a.x === b.x && a.y === b.y
  && sameSet(a.flowers, b.flowers) && sameSet(a.letters, b.letters) && sameSet(a.berries, b.berries) && sameSet(a.stickers, b.stickers);
