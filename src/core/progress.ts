/** Everything one player has done: one save per game. This is what is stored, copied and sent to the cloud. */
import * as magic from '../magic/story';
import * as math from '../math/story';
import * as red from '../red/story';
import * as train from '../train/story';
import * as pigs from './story';

/** Versions 1 to 3 were the save of the Three Little Pigs alone; since version 4 every game has its own part. */
export const PROGRESS_VERSION = 4;
export interface Progress { version: typeof PROGRESS_VERSION; pigs: pigs.Save; magic: magic.MagicSave; math: math.MathSave; train: train.TrainSave; red: red.RedSave }
export type GameId = Exclude<keyof Progress, 'version'>;

export const newProgress = (): Progress => ({ version: PROGRESS_VERSION, pigs: pigs.newSave(), magic: magic.newMagic(), math: math.newMath(), train: train.newTrain(), red: red.newRed() });

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const newer = (v: unknown, known: number) => isObj(v) && typeof v.version === 'number' && v.version > known;

/** Written by a newer version of the game: it must not be read, and above all not overwritten. */
export const isFromNewerGame = (raw: unknown): boolean => newer(raw, PROGRESS_VERSION)
  || (isObj(raw) && raw.version === PROGRESS_VERSION && (newer(raw.pigs, pigs.SAVE_VERSION) || newer(raw.magic, magic.MAGIC_VERSION) || newer(raw.math, math.MATH_VERSION) || newer(raw.train, train.TRAIN_VERSION) || newer(raw.red, red.RED_VERSION)));

/** Turn untrusted data (storage, an imported code or the cloud) into valid progress. */
export function sanitizeProgress(raw: unknown): Progress {
  const d = newProgress();
  if (!isObj(raw)) return d;
  if (raw.version !== PROGRESS_VERSION) return { ...d, pigs: pigs.sanitizeSave(raw) };
  return { ...d, pigs: pigs.sanitizeSave(raw.pigs), magic: magic.sanitizeMagic(raw.magic), math: math.sanitizeMath(raw.math), train: train.sanitizeTrain(raw.train), red: red.sanitizeRed(raw.red) };
}

/** Every game is merged by its own rules, so nothing found on either device is lost. */
export const mergeProgress = (mine: Progress, other: Progress): Progress =>
  ({ ...mine, pigs: pigs.mergeSaves(mine.pigs, other.pigs), magic: magic.mergeMagic(mine.magic, other.magic), math: math.mergeMath(mine.math, other.math), train: train.mergeTrain(mine.train, other.train), red: red.mergeRed(mine.red, other.red) });

export const sameProgress = (a: Progress, b: Progress): boolean => pigs.sameSave(a.pigs, b.pigs) && magic.sameMagic(a.magic, b.magic) && math.sameMath(a.math, b.math) && train.sameTrain(a.train, b.train) && red.sameRed(a.red, b.red);

const still = (p: Progress): Progress => ({ ...p, pigs: { ...p.pigs, x: 0, y: 0 }, magic: { ...p.magic, x: 0, y: 0 }, red: { ...p.red, x: 0, y: 0 } });
/** The players have only walked around. */
export const onlyMoved = (a: Progress, b: Progress): boolean => sameProgress(still(a), still(b));
