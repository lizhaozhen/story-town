/** Pure rules for "Number Island": levels, stars, stickers and the save. No DOM in here. */
import { t } from '../core/i18n';
import type { Grade } from './questions';

export const MATH_VERSION = 1;
export const ISLANDS = 5;
export const LEVELS_PER_ISLAND = 5;
export const LEVEL_TOTAL = ISLANDS * LEVELS_PER_ISLAND;
export const MAX_STARS = 3;
export const STAR_SUM = LEVEL_TOTAL * MAX_STARS;
/** Enough for the star sticker. */
export const STAR_STICKER = 60;
/** One for every island, then the lighthouse, then the stars. */
export const MATH_STICKERS = ['shell', 'shape', 'pond', 'hill', 'riddle', 'light', 'stars'] as const;
export type MathSticker = (typeof MATH_STICKERS)[number];

export interface MathSave {
  version: typeof MATH_VERSION;
  /** How many times the story was started again. */
  round: number;
  /** The storybook at the start was read. */
  met: boolean;
  /** Levels finished in this round, one after another: 0 to 25. The next one is open. */
  level: number;
  /** Inky can count his arms, and the lighthouse shines again. */
  ended: boolean;
  /** Best result of every level, 0 to 3. Kept when the story starts again. */
  stars: number[];
  /** How hard the questions are; null until it was chosen. */
  grade: Grade | null;
  /** How often `grade` was chosen, so the latest choice wins when two devices are merged. */
  chosen: number;
  stickers: MathSticker[];
}

export const newMath = (): MathSave => ({ version: MATH_VERSION, round: 0, met: false, level: 0, ended: false, stars: Array<number>(LEVEL_TOTAL).fill(0), grade: null, chosen: 0, stickers: [] });

const withSticker = (list: MathSticker[], k: MathSticker) => (list.includes(k) ? list : [...list, k]);
export const starSum = (s: MathSave) => s.stars.reduce((a, b) => a + b, 0);
export const islandOf = (level: number) => Math.floor(level / LEVELS_PER_ISLAND);
export const isLastOfIsland = (level: number) => level % LEVELS_PER_ISLAND === LEVELS_PER_ISLAND - 1;
export const isOpen = (s: MathSave, level: number) => level >= 0 && level < LEVEL_TOTAL && level <= s.level;

export const chooseGrade = (s: MathSave, grade: Grade): MathSave => (grade === s.grade ? s : { ...s, grade, chosen: s.chosen + 1 });
export const readIntro = (s: MathSave): MathSave => (s.met ? s : { ...s, met: true });

/** No mistake: 3 stars. One or two: 2. More: 1. Finishing always gives a star. */
export const starsFor = (mistakes: number) => (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);

/** A level was finished; the last one of an island also gives its sticker. */
export function finishLevel(s: MathSave, level: number, stars: number): MathSave {
  if (!isOpen(s, level) || !Number.isInteger(stars) || stars < 1 || stars > MAX_STARS) return s;
  if (level < s.level && stars <= s.stars[level]) return s;
  const next = { ...s, met: true, level: Math.max(s.level, level + 1), stars: s.stars.map((n, i) => (i === level ? Math.max(n, stars) : n)) };
  if (isLastOfIsland(level)) next.stickers = withSticker(next.stickers, MATH_STICKERS[islandOf(level)]);
  if (starSum(next) >= STAR_STICKER) next.stickers = withSticker(next.stickers, 'stars');
  return next;
}
export const lightUp = (s: MathSave): MathSave => (s.level === LEVEL_TOTAL && !s.ended ? { ...s, ended: true, stickers: withSticker(s.stickers, 'light') } : s);

/** Play the story again; stars, stickers and the age are kept. */
export const replayMath = (s: MathSave): MathSave => ({ ...s, round: s.round + 1, met: false, level: 0, ended: false });

export const islandName = (i: number) => [t('贝壳沙滩', 'Shell Beach'), t('图形森林', 'Shape Forest'), t('加减池塘', 'Plus-Minus Pond'), t('比比山', 'Measure Hill'), t('谜语树', 'Riddle Tree')][i];

export function mathObjective(s: MathSave): { text: string; have?: number; need?: number } {
  if (s.level < LEVEL_TOTAL) return { text: t(`${islandName(islandOf(s.level))}，第 ${s.level + 1} 关`, `${islandName(islandOf(s.level))}, level ${s.level + 1}`) };
  if (!s.ended) return { text: t('把光珠送回灯塔', 'Bring the pearls to the lighthouse') };
  if (starSum(s) < STAR_SUM) return { text: t('集满所有的星星', 'Collect every star'), have: starSum(s), need: STAR_SUM };
  return { text: t('全部完成啦！随便玩吧', 'You did everything! Play as you like') };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const whole = (v: unknown, hi: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(0, Math.floor(v))) : 0);

/** Turn untrusted data into a valid save. */
export function sanitizeMath(raw: unknown): MathSave {
  if (!isObj(raw) || raw.version !== MATH_VERSION) return newMath();
  const level = whole(raw.level, LEVEL_TOTAL);
  const grade = ([0, 1, 2] as const).find((g) => g === raw.grade) ?? null;
  const given = Array.isArray(raw.stars) ? raw.stars : [];
  const stickers = Array.isArray(raw.stickers) ? raw.stickers : [];
  return {
    version: MATH_VERSION, round: whole(raw.round, 1_000_000), met: raw.met === true || level > 0, level, ended: level === LEVEL_TOTAL && raw.ended === true,
    // A finished level always has a star.
    stars: Array.from({ length: LEVEL_TOTAL }, (_, i) => Math.max(whole(given[i], MAX_STARS), i < level ? 1 : 0)),
    grade, chosen: grade === null ? 0 : Math.max(1, whole(raw.chosen, 1_000_000)),
    stickers: MATH_STICKERS.filter((k) => stickers.includes(k)),
  };
}

/** Stars and stickers from both, the story from whoever got further, the age from whoever chose it last. */
export function mergeMath(mine: MathSave, other: MathSave): MathSave {
  const ahead = other.round - mine.round || other.level - mine.level || Number(other.ended) - Number(mine.ended) || Number(other.met) - Number(mine.met);
  const story = ahead > 0 ? other : mine;
  const age = (other.chosen - mine.chosen || (other.grade ?? -1) - (mine.grade ?? -1)) > 0 ? other : mine;
  const stars = mine.stars.map((n, i) => Math.max(n, other.stars[i]));
  const merged: MathSave = { ...story, stars, grade: age.grade, chosen: age.chosen, stickers: MATH_STICKERS.filter((k) => mine.stickers.includes(k) || other.stickers.includes(k)) };
  // Two devices can reach the goal together.
  return starSum(merged) >= STAR_STICKER ? { ...merged, stickers: withSticker(merged.stickers, 'stars') } : merged;
}

export const sameMath = (a: MathSave, b: MathSave): boolean =>
  a.round === b.round && a.met === b.met && a.level === b.level && a.ended === b.ended && a.grade === b.grade && a.chosen === b.chosen
  && a.stars.every((n, i) => n === b.stars[i]) && a.stickers.length === b.stickers.length && a.stickers.every((k) => b.stickers.includes(k));
