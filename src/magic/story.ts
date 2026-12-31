/** Pure story rules for "The Cloud School". No Phaser and no DOM in here. */
import { t } from '../core/i18n';
import { RECIPES } from './potion';
import { isSign, SIGN_NAMES, type SignName } from './signs';

/** Version 1 ended after the light spell and had no `brewed`; version 2 ended after the broom and had no `helped`, `signal` and `cups`. */
export const MAGIC_VERSION = 3;
export const MAGIC_STICKERS = ['leaf', 'lantern', 'bubble', 'broom', 'moon', 'dragon', 'teacup', 'candy'] as const;
export type MagicSticker = (typeof MAGIC_STICKERS)[number];

export const SIGNALS = ['song', 'rainbow'] as const;
/** How the school calls Drizzle's mother; the child chooses. */
export type Signal = (typeof SIGNALS)[number];
export const CUPS = ['cup-0', 'cup-1', 'cup-2'] as const;
/** `home`: all three cups are back with Button. */
export type Cup = (typeof CUPS)[number] | 'home';

export interface MagicSave {
  version: typeof MAGIC_VERSION;
  /** How many times the story was started again. */
  round: number;
  /** 0: the gate is asleep. 1: the light spell. 2: the bubble potion. 3: the broom. 4: shadows at night. 5: the big signal. 6: finished. */
  chapter: number;
  /** Grandma Moss has explained the light spell. */
  met: boolean;
  /** Lanterns that were lit, by the sign drawn for them. */
  lit: SignName[];
  /** Potions cooked in this round, 0 to 2. */
  brewed: number;
  /** Spells made for the big signal, 0 to 3: star, bubbles, flight. */
  helped: number;
  signal: Signal | null;
  /** Runaway teacups found in this round. */
  cups: Cup[];
  candies: string[];
  stickers: MagicSticker[];
  x: number;
  y: number;
}

export const LIGHT_CHAPTER = 1;
export const POTION_CHAPTER = 2;
export const BROOM_CHAPTER = 3;
export const NIGHT_CHAPTER = 4;
export const SIGNAL_CHAPTER = 5;
export const DONE_CHAPTER = 6;
/** Spells for the big signal, in this order. */
export const HELPERS = ['star', 'button', 'gust'] as const;
export const MAGIC_WORLD = { width: 1700, height: 1300 };
export const MAGIC_START = { x: 850, y: 1170 };
/** Star candies in the garden. */
export const STAR_TOTAL = 20;
/** Enough for the candy sticker. */
export const STAR_GOAL = 12;
/** This lantern goes dark by itself after the first lesson: the first clue. Drizzle brings the light back. */
export const DARK_LANTERN: SignName = 'wave';

export const newMagic = (): MagicSave => ({ version: MAGIC_VERSION, round: 0, chapter: 0, met: false, lit: [], brewed: 0, helped: 0, signal: null, cups: [], candies: [], stickers: [], ...MAGIC_START });

const withSticker = (s: MagicSave, k: MagicSticker): MagicSticker[] => (s.stickers.includes(k) ? s.stickers : [...s.stickers, k]);

export const openGate = (s: MagicSave): MagicSave => (s.chapter === 0 ? { ...s, chapter: LIGHT_CHAPTER, stickers: withSticker(s, 'leaf') } : s);
export const startLesson = (s: MagicSave): MagicSave => (s.chapter === LIGHT_CHAPTER && !s.met ? { ...s, met: true } : s);
export const lightLantern = (s: MagicSave, sign: SignName): MagicSave =>
  (s.chapter === LIGHT_CHAPTER && s.met && !s.lit.includes(sign) ? { ...s, lit: [...s.lit, sign] } : s);
export const allLit = (s: MagicSave) => s.lit.length === SIGN_NAMES.length;
export const finishLesson = (s: MagicSave): MagicSave =>
  (s.chapter === LIGHT_CHAPTER && allLit(s) ? { ...s, chapter: POTION_CHAPTER, stickers: withSticker(s, 'lantern') } : s);
/** The last potion works, and ends the chapter. */
export function brewPotion(s: MagicSave): MagicSave {
  if (s.chapter !== POTION_CHAPTER) return s;
  const brewed = s.brewed + 1;
  return brewed < RECIPES.length ? { ...s, brewed } : { ...s, brewed, chapter: BROOM_CHAPTER, stickers: withSticker(s, 'bubble') };
}
export const finishFlight = (s: MagicSave): MagicSave => (s.chapter === BROOM_CHAPTER ? { ...s, chapter: NIGHT_CHAPTER, stickers: withSticker(s, 'broom') } : s);
/** All shadows are found, and the last one is Drizzle. */
export const finishNight = (s: MagicSave): MagicSave => (s.chapter === NIGHT_CHAPTER ? { ...s, chapter: SIGNAL_CHAPTER, stickers: withSticker(s, 'moon') } : s);
/** One more spell for the signal is ready. */
export const help = (s: MagicSave, who: (typeof HELPERS)[number]): MagicSave => (s.chapter === SIGNAL_CHAPTER && HELPERS[s.helped] === who ? { ...s, helped: s.helped + 1 } : s);
/** Ends the story; afterwards the other signal can be tried too. */
export function sendSignal(s: MagicSave, signal: Signal): MagicSave {
  if (s.chapter < SIGNAL_CHAPTER || s.helped < HELPERS.length) return s;
  return { ...s, signal, chapter: DONE_CHAPTER, stickers: withSticker(s, 'dragon') };
}

export const cupsFound = (s: MagicSave) => s.cups.filter((c) => c !== 'home').length;
export const cupsHome = (s: MagicSave) => s.cups.includes('home');
export const findCup = (s: MagicSave, cup: string): MagicSave => (isCup(cup) && cup !== 'home' && !s.cups.includes(cup) ? { ...s, cups: [...s.cups, cup] } : s);
export const bringCups = (s: MagicSave): MagicSave => (cupsFound(s) === CUPS.length && !cupsHome(s) ? { ...s, cups: [...s.cups, 'home'], stickers: withSticker(s, 'teacup') } : s);
export function collectStar(s: MagicSave, id: string): MagicSave {
  if (!isStar(id) || s.candies.includes(id)) return s;
  const candies = [...s.candies, id];
  return { ...s, candies, stickers: candies.length >= STAR_GOAL ? withSticker(s, 'candy') : s.stickers };
}
/** Is this lantern shining now? */
export const shines = (s: MagicSave, sign: SignName) => s.lit.includes(sign) && !(sign === DARK_LANTERN && s.chapter > LIGHT_CHAPTER && s.chapter < SIGNAL_CHAPTER);

/** Play the story again; stickers and candies are kept. */
export const replayMagic = (s: MagicSave): MagicSave => ({ ...newMagic(), round: s.round + 1, candies: s.candies, stickers: s.stickers });

export type MagicPlace = 'gate' | 'moss' | 'button' | 'gust' | 'drizzle' | SignName;
/** Who or what the player should visit now. */
export function wantedMagic(s: MagicSave): MagicPlace[] {
  if (s.chapter === 0) return ['gate'];
  if (s.chapter === POTION_CHAPTER) return ['button'];
  if (s.chapter === BROOM_CHAPTER) return ['gust'];
  if (s.chapter === NIGHT_CHAPTER) return ['moss'];
  if (s.chapter === SIGNAL_CHAPTER) return [HELPERS[s.helped] ?? 'drizzle'];
  if (s.chapter !== LIGHT_CHAPTER) return [];
  return s.met && !allLit(s) ? SIGN_NAMES.filter((n) => !s.lit.includes(n)) : ['moss'];
}

export function magicObjective(s: MagicSave): { text: string; have?: number; need?: number } {
  if (s.chapter === 0) return { text: t('叫醒学校的大门', 'Wake up the school gate') };
  if (s.chapter === LIGHT_CHAPTER && !s.met) return { text: t('去找苔奶奶上课', 'Go to Grandma Moss for your lesson') };
  if (s.chapter === LIGHT_CHAPTER && !allLit(s)) return { text: t('用魔法点亮灯笼', 'Light the lanterns with magic'), have: s.lit.length, need: SIGN_NAMES.length };
  if (s.chapter === LIGHT_CHAPTER) return { text: t('回去告诉苔奶奶', 'Go back and tell Grandma Moss') };
  if (s.chapter === POTION_CHAPTER) return s.brewed ? { text: t('和扣扣再煮一次药水', 'Cook the potion again with Button') } : { text: t('去找扣扣煮泡泡药水', 'Cook a bubble potion with Button') };
  if (s.chapter === BROOM_CHAPTER) return { text: t('去找风阿姨学飞行', 'Learn to fly with Auntie Gust') };
  if (s.chapter === NIGHT_CHAPTER) return { text: t('和苔奶奶去夜里的花园', 'Walk through the night garden with Grandma Moss') };
  if (s.chapter === SIGNAL_CHAPTER) return { text: [t('画一颗大星星', 'Draw a big star'), t('和扣扣煮结实的泡泡', 'Cook strong bubbles with Button'), t('和风阿姨把光送上高塔', 'Fly the lights to the tower with Auntie Gust'), t('和毛毛雨一起发信号', 'Send the signal with Drizzle')][s.helped], have: s.helped, need: HELPERS.length };
  if (!cupsHome(s)) return cupsFound(s) < CUPS.length ? { text: t('找一找逃跑的茶杯', 'Look for the runaway teacups'), have: cupsFound(s), need: CUPS.length } : { text: t('把茶杯带给扣扣', 'Bring the teacups to Button') };
  if (s.candies.length < STAR_TOTAL) return { text: t('找一找星星糖', 'Look for star candies'), have: s.candies.length, need: STAR_TOTAL };
  return { text: t('全部完成啦！随便玩吧', 'You did everything! Play as you like') };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const list = <T extends string>(v: unknown, ok: (x: string) => x is T): T[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is T => typeof x === 'string' && ok(x)))] : []);
const clamp = (v: unknown, lo: number, hi: number, dflt: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : dflt);
const isStar = (id: string): id is string => /^star-(0|[1-9]\d?)$/.test(id) && Number(id.slice(5)) < STAR_TOTAL;
const isCup = (id: string): id is Cup => id === 'home' || (CUPS as readonly string[]).includes(id);
const isSticker = (x: string): x is MagicSticker => (MAGIC_STICKERS as readonly string[]).includes(x);

/** Turn untrusted data into a valid save. */
export function sanitizeMagic(raw: unknown): MagicSave {
  const d = newMagic();
  if (!isObj(raw) || ![1, 2, MAGIC_VERSION].includes(raw.version as number)) return d;
  const chapter = Math.floor(clamp(raw.chapter, 0, DONE_CHAPTER, 0));
  const lit = list(raw.lit, isSign);
  const cups = list(raw.cups, isCup);
  const candies = list(raw.candies, isStar);
  const signal = SIGNALS.find((x) => x === raw.signal) ?? null;
  return {
    version: MAGIC_VERSION, round: Math.floor(clamp(raw.round, 0, 1_000_000, 0)), chapter,
    met: chapter > LIGHT_CHAPTER || (chapter === LIGHT_CHAPTER && raw.met === true),
    lit: chapter > LIGHT_CHAPTER ? [...SIGN_NAMES] : chapter === LIGHT_CHAPTER && raw.met === true ? lit : [],
    brewed: chapter > POTION_CHAPTER ? RECIPES.length : chapter === POTION_CHAPTER ? Math.floor(clamp(raw.brewed, 0, RECIPES.length - 1, 0)) : 0,
    helped: chapter > SIGNAL_CHAPTER ? HELPERS.length : chapter === SIGNAL_CHAPTER ? Math.floor(clamp(raw.helped, 0, HELPERS.length, 0)) : 0,
    signal: chapter > SIGNAL_CHAPTER ? signal ?? 'song' : null,
    cups: cups.filter((c) => c !== 'home' || CUPS.every((x) => cups.includes(x))),
    candies, stickers: list(raw.stickers, isSticker),
    x: clamp(raw.x, 60, MAGIC_WORLD.width - 60, d.x), y: clamp(raw.y, 60, MAGIC_WORLD.height - 60, d.y),
  };
}

const union = <T extends string>(a: T[], b: T[]): T[] => [...a, ...b.filter((x) => !a.includes(x))];
const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

/** As in the first game: candies and stickers from both, the story from whoever got further. */
export function mergeMagic(mine: MagicSave, other: MagicSave): MagicSave {
  const ahead = other.round - mine.round || other.chapter - mine.chapter || Number(other.met) - Number(mine.met) || other.brewed - mine.brewed || other.helped - mine.helped;
  const story = ahead > 0 ? other : mine;
  const together = mine.round === other.round && mine.chapter === other.chapter;
  const candies = union(mine.candies, other.candies);
  const stickers = union(mine.stickers, other.stickers);
  // Two devices can reach the goal together.
  if (candies.length >= STAR_GOAL && !stickers.includes('candy')) stickers.push('candy');
  return { ...story, lit: together ? union(mine.lit, other.lit) : story.lit, cups: mine.round === other.round ? union(mine.cups, other.cups) : story.cups, candies, stickers };
}

export const sameMagic = (a: MagicSave, b: MagicSave): boolean =>
  a.round === b.round && a.chapter === b.chapter && a.met === b.met && a.brewed === b.brewed && a.helped === b.helped && a.signal === b.signal && a.x === b.x && a.y === b.y
  && sameSet(a.lit, b.lit) && sameSet(a.cups, b.cups) && sameSet(a.candies, b.candies) && sameSet(a.stickers, b.stickers);
