/** Pure rules for "The Number Express": stations, stars, stickers and the save. No DOM in here. */
import { t } from '../core/i18n';

export const TRAIN_VERSION = 1;
/** One station for every grade of primary school. */
export const GRADES = 6;
export const LESSONS = 5;
/** Five lessons, then the mixed test. */
export const STOPS_PER_GRADE = LESSONS + 1;
export const STOP_TOTAL = GRADES * STOPS_PER_GRADE;
export const MAX_STARS = 3;
export const STAR_SUM = STOP_TOTAL * MAX_STARS;
/** Enough for the star sticker. */
export const STAR_STICKER = 54;
/** One for every station, then the end of the fog, then the stars. */
export const TRAIN_STICKERS = ['apple', 'pinecone', 'bricks', 'snow', 'windmill', 'telescope', 'rainbow', 'stars'] as const;
export type TrainSticker = (typeof TRAIN_STICKERS)[number];

export interface TrainSave {
  version: typeof TRAIN_VERSION;
  /** How many times the story was started again. */
  round: number;
  /** The storybook at the start was read. */
  met: boolean;
  /** Stops finished in this round, sorted. Stop = grade * 6 + lesson; lesson 5 is the mixed test. */
  done: number[];
  /** Fuzzy has understood, and the fog is gone. */
  ended: boolean;
  /** Best result of every stop, 0 to 3. Kept when the story starts again. */
  stars: number[];
  /** The station on the screen, 0 to 5; null until it was chosen. */
  grade: number | null;
  /** How often `grade` was chosen, so the latest choice wins when two devices are merged. */
  chosen: number;
  stickers: TrainSticker[];
}

export const newTrain = (): TrainSave => ({ version: TRAIN_VERSION, round: 0, met: false, done: [], ended: false, stars: Array<number>(STOP_TOTAL).fill(0), grade: null, chosen: 0, stickers: [] });

export const gradeOf = (stop: number) => Math.floor(stop / STOPS_PER_GRADE);
export const isTest = (stop: number) => stop % STOPS_PER_GRADE === LESSONS;
export const stopsOf = (grade: number) => Array.from({ length: STOPS_PER_GRADE }, (_, i) => grade * STOPS_PER_GRADE + i);
export const starSum = (s: TrainSave) => s.stars.reduce((a, b) => a + b, 0);
/** No question missed: 3 stars. Up to a third of them: 2. More: 1. Finishing always gives a star. */
export const starsFor = (missed: number, questions: number) => (missed === 0 ? 3 : missed <= questions / 3 ? 2 : 1);
/** The lamp of a station shines when its mixed test was passed. */
export const lampOn = (s: TrainSave, grade: number) => s.done.includes(grade * STOPS_PER_GRADE + LESSONS);
export const lamps = (s: TrainSave) => Array.from({ length: GRADES }, (_, g) => lampOn(s, g)).filter(Boolean).length;
/** Lessons are open at any time, so a child can learn what comes up at school; the test needs all five. */
export const isOpen = (s: TrainSave, stop: number) => Number.isInteger(stop) && stop >= 0 && stop < STOP_TOTAL
  && (!isTest(stop) || stopsOf(gradeOf(stop)).slice(0, LESSONS).every((x) => s.done.includes(x)));
/** The next stop of a station, or null when all are finished. */
export const nextStop = (s: TrainSave, grade: number) => stopsOf(grade).find((x) => !s.done.includes(x)) ?? null;

const withSticker = (list: TrainSticker[], k: TrainSticker) => (list.includes(k) ? list : [...list, k]);
export const readIntro = (s: TrainSave): TrainSave => (s.met ? s : { ...s, met: true });
export const chooseGrade = (s: TrainSave, grade: number): TrainSave => (grade === s.grade || !Number.isInteger(grade) || grade < 0 || grade >= GRADES ? s : { ...s, grade, chosen: s.chosen + 1 });

/** A stop was finished; the test of a station also gives its sticker. */
export function finishStop(s: TrainSave, stop: number, stars: number): TrainSave {
  if (!isOpen(s, stop) || !Number.isInteger(stars) || stars < 1 || stars > MAX_STARS) return s;
  if (s.done.includes(stop) && stars <= s.stars[stop]) return s;
  const next: TrainSave = { ...s, met: true, done: s.done.includes(stop) ? s.done : [...s.done, stop].sort((a, b) => a - b), stars: s.stars.map((n, i) => (i === stop ? Math.max(n, stars) : n)) };
  if (isTest(stop)) next.stickers = withSticker(next.stickers, TRAIN_STICKERS[gradeOf(stop)]);
  if (starSum(next) >= STAR_STICKER) next.stickers = withSticker(next.stickers, 'stars');
  return next;
}
export const clearFog = (s: TrainSave): TrainSave => (lamps(s) === GRADES && !s.ended ? { ...s, ended: true, stickers: withSticker(s.stickers, 'rainbow') } : s);

/** Play the story again; stars, stickers and the station are kept. */
export const replayTrain = (s: TrainSave): TrainSave => ({ ...s, round: s.round + 1, met: false, done: [], ended: false });

export const gradeName = (g: number) => [t('一年级', 'Grade 1'), t('二年级', 'Grade 2'), t('三年级', 'Grade 3'), t('四年级', 'Grade 4'), t('五年级', 'Grade 5'), t('六年级', 'Grade 6')][g];
export const stationName = (g: number) => [t('苹果站', 'Apple Station'), t('松果站', 'Pinecone Station'), t('积木站', 'Brick Station'), t('雪山站', 'Snow Station'), t('风车站', 'Windmill Station'), t('星空站', 'Star Station')][g];

export function trainObjective(s: TrainSave): { text: string; have?: number; need?: number } {
  if (lamps(s) === GRADES && !s.ended) return { text: t('去找糊糊', 'Go and find Fuzzy') };
  const g = s.grade ?? 0;
  if (!lampOn(s, g)) return { text: t(`点亮${stationName(g)}的信号灯`, `Light the lamp of ${stationName(g)}`), have: stopsOf(g).filter((x) => s.done.includes(x)).length, need: STOPS_PER_GRADE };
  if (lamps(s) < GRADES) return { text: t('坐车去下一站', 'Ride on to another station'), have: lamps(s), need: GRADES };
  if (starSum(s) < STAR_SUM) return { text: t('集满所有的星星', 'Collect every star'), have: starSum(s), need: STAR_SUM };
  return { text: t('全部完成啦！随便玩吧', 'You did everything! Play as you like') };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const whole = (v: unknown, hi: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(0, Math.floor(v))) : 0);
const all = Array.from({ length: STOP_TOTAL }, (_, i) => i);
/** A test counts only when its five lessons are there. */
const tidy = (has: (stop: number) => boolean) => all.filter((x) => has(x) && (!isTest(x) || stopsOf(gradeOf(x)).every(has)));

/** Turn untrusted data into a valid save. */
export function sanitizeTrain(raw: unknown): TrainSave {
  if (!isObj(raw) || raw.version !== TRAIN_VERSION) return newTrain();
  const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
  const doneRaw = list(raw.done), given = list(raw.stars), stickers = list(raw.stickers);
  const done = tidy((x) => doneRaw.includes(x));
  const grade = all.slice(0, GRADES).find((g) => g === raw.grade) ?? null;
  const save: TrainSave = {
    version: TRAIN_VERSION, round: whole(raw.round, 1_000_000), met: raw.met === true || done.length > 0, done, ended: false,
    // A finished stop always has a star.
    stars: all.map((i) => Math.max(whole(given[i], MAX_STARS), done.includes(i) ? 1 : 0)),
    grade, chosen: grade === null ? 0 : Math.max(1, whole(raw.chosen, 1_000_000)),
    stickers: TRAIN_STICKERS.filter((k) => stickers.includes(k)),
  };
  return { ...save, ended: raw.ended === true && lamps(save) === GRADES };
}

/** Stars, stickers and stops from both; a round that was started later wins; the station from whoever chose it last. */
export function mergeTrain(mine: TrainSave, other: TrainSave): TrainSave {
  const story = other.round > mine.round ? other : mine, same = other.round === mine.round;
  const at = (other.chosen - mine.chosen || (other.grade ?? -1) - (mine.grade ?? -1)) > 0 ? other : mine;
  const merged: TrainSave = {
    ...story,
    met: same ? mine.met || other.met : story.met, ended: same ? mine.ended || other.ended : story.ended,
    done: same ? all.filter((x) => mine.done.includes(x) || other.done.includes(x)) : story.done,
    stars: mine.stars.map((n, i) => Math.max(n, other.stars[i])), grade: at.grade, chosen: at.chosen,
    stickers: TRAIN_STICKERS.filter((k) => mine.stickers.includes(k) || other.stickers.includes(k)),
  };
  // Two devices can reach the goal together.
  return starSum(merged) >= STAR_STICKER ? { ...merged, stickers: withSticker(merged.stickers, 'stars') } : merged;
}

export const sameTrain = (a: TrainSave, b: TrainSave): boolean =>
  a.round === b.round && a.met === b.met && a.ended === b.ended && a.grade === b.grade && a.chosen === b.chosen
  && a.done.length === b.done.length && a.done.every((n, i) => n === b.done[i]) && a.stars.every((n, i) => n === b.stars[i])
  && a.stickers.length === b.stickers.length && a.stickers.every((k) => b.stickers.includes(k));
