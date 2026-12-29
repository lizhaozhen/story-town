/** Pure story rules for "The Three Little Pigs". No Phaser and no DOM in here. */

export type Material = 'straw' | 'wood' | 'brick';
export type Phase = 'meet' | 'gather' | 'build';
export type Sticker = 'straw' | 'wood' | 'brick' | 'wolf' | 'candy';
export type Ending = 'soup' | 'teach';

export interface Save {
  version: 1;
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
  pig: string;
  materialName: string;
  unit: string;
  need: number;
  hello: string[];
  ready: string[];
  built: string[];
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
    material: 'straw', pig: '呼呼', materialName: '稻草', unit: '捆', need: 5,
    hello: ['你好呀！我是呼呼，我最爱睡午觉。', '我想快快盖好房子，用稻草最省力！', '帮我找 5 捆稻草，好吗？'],
    ready: ['哇，稻草够啦！', '我们一起盖房子吧！'],
    built: ['稻草房盖好了！软软的，真舒服。', '我弟弟跳跳也想盖房子，去看看他吧！'],
  },
  {
    material: 'wood', pig: '跳跳', materialName: '木头', unit: '根', need: 5,
    hello: ['嘿！我是跳跳，我最爱蹦蹦跳跳！', '木头比稻草硬一点，我要盖木头房。', '帮我去树林里找 5 根木头吧！'],
    ready: ['木头都找齐啦，你真棒！', '来，动手盖房子！'],
    built: ['木头房盖好了！我可以去玩啦。', '稳稳还在忙呢，你去帮帮他吧！'],
  },
  {
    material: 'brick', pig: '稳稳', materialName: '砖块', unit: '块', need: 6,
    hello: ['你好，我是稳稳。', '砖头很重，盖得也慢，可是房子会很结实。', '帮我找 6 块砖，我们慢慢来。'],
    ready: ['砖块够了，谢谢你陪我一起努力。', '我们把它一块一块砌好！'],
    built: ['砖房盖好了！又稳又结实。', '咦？你听，外面是什么声音……'],
  },
];

export function newSave(): Save {
  return {
    version: 1, chapter: 0, phase: 'meet', collected: [], candies: [], stickers: [],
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
export const replay = (s: Save): Save => ({ ...newSave(), candies: s.candies, stickers: s.stickers });

export function objective(s: Save): { text: string; have?: number; need?: number } {
  const q = currentQuest(s);
  if (q && s.phase === 'meet') return { text: `去找小猪${q.pig}说说话` };
  if (q && s.phase === 'gather') return { text: `帮${q.pig}找${q.materialName}`, have: s.collected.length, need: q.need };
  if (q) return { text: `回去找${q.pig}盖房子`, have: q.need, need: q.need };
  if (s.chapter === WOLF_CHAPTER) return { text: '快去砖房找稳稳！' };
  if (s.candies.length < CANDY_GOAL) return { text: '故事完成啦！再找找糖果', have: s.candies.length, need: CANDY_GOAL };
  return { text: '太棒了，全部任务都完成啦！' };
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

/** Turn untrusted data (storage or an imported code) into a valid save. */
export function sanitizeSave(raw: unknown): Save {
  const d = newSave();
  if (!isObj(raw) || raw.version !== 1) return d;
  const chapter = Math.floor(clamp(raw.chapter, 0, DONE_CHAPTER, 0));
  const q = QUESTS[chapter];
  let phase = q ? oneOf(raw.phase, ['meet', 'gather', 'build'] as const) ?? 'meet' : 'meet';
  let collected = q && phase !== 'meet'
    ? uniqueStrings(raw.collected, (x) => isItemId(x, q.material, q.need + SPARE_ITEMS)).slice(0, q.need) : [];
  if (q && phase !== 'meet') phase = collected.length >= q.need ? 'build' : 'gather';
  const candies = uniqueStrings(raw.candies, (x) => isItemId(x, 'candy', CANDY_TOTAL));
  return {
    version: 1, chapter, phase, collected, candies,
    stickers: uniqueStrings(raw.stickers, (x) => ['straw', 'wood', 'brick', 'wolf', 'candy'].includes(x)) as Sticker[],
    guess: oneOf(raw.guess, ['straw', 'wood', 'brick'] as const),
    ending: oneOf(raw.ending, ['soup', 'teach'] as const),
    x: clamp(raw.x, 60, WORLD.width - 60, d.x),
    y: clamp(raw.y, 60, WORLD.height - 60, d.y),
  };
}
