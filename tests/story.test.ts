import { describe, expect, it } from 'vitest';
import * as S from '../src/core/story';

const gather = (s: S.Save) => {
  const q = S.currentQuest(s)!;
  for (let i = 0; i < q.need; i++) s = S.collectMaterial(s, `${q.material}-${i}`);
  return s;
};

describe('story', () => {
  it('plays from start to finish', () => {
    let s = S.newSave();
    for (let c = 0; c < 3; c++) {
      expect(S.targetPig(s)).toBe(c);
      s = S.startGather(s);
      expect(S.targetPig(s)).toBeNull();
      s = gather(s);
      expect(s.phase).toBe('build');
      expect(S.targetPig(s)).toBe(c);
      s = S.finishBuild(s);
    }
    expect(s.chapter).toBe(S.WOLF_CHAPTER);
    s = S.finishWolf(s, 'brick', 'soup');
    expect(s.chapter).toBe(S.DONE_CHAPTER);
    expect(s.stickers).toEqual(['straw', 'wood', 'brick', 'wolf']);
  });

  it('ignores steps out of order, wrong materials and repeats', () => {
    const s = S.newSave();
    expect(S.collectMaterial(s, 'straw-0')).toBe(s);
    expect(S.finishBuild(s)).toBe(s);
    expect(S.finishWolf(s, 'brick', 'soup')).toBe(s);
    const g = S.collectMaterial(S.startGather(s), 'straw-0');
    expect(S.collectMaterial(g, 'straw-0')).toBe(g);
    expect(S.collectMaterial(g, 'wood-0')).toBe(g);
    expect(S.startGather(g)).toBe(g);
  });

  it('gives the candy sticker at the goal, once', () => {
    let s = S.newSave();
    for (let i = 0; i < S.CANDY_GOAL - 1; i++) s = S.collectCandy(s, `candy-${i}`);
    expect(s.stickers).toEqual([]);
    s = S.collectCandy(S.collectCandy(s, 'candy-15'), 'candy-16');
    expect(s.stickers).toEqual(['candy']);
  });

  it('keeps stickers and candies on replay', () => {
    const s = S.replay({ ...S.newSave(), chapter: 4, candies: ['candy-1'], stickers: ['wolf'] });
    expect(s).toEqual({ ...S.newSave(), round: 1, candies: ['candy-1'], stickers: ['wolf'] });
  });

  it('repairs broken saves', () => {
    expect(S.sanitizeSave(null)).toEqual(S.newSave());
    expect(S.sanitizeSave({ version: 9 })).toEqual(S.newSave());
    const s = S.sanitizeSave({
      version: 1, chapter: 1, phase: 'build', collected: ['wood-0', 'wood-0', 'straw-1', 'wood-99'],
      candies: ['candy-1', 'candy-01', 'x', 5], stickers: ['hack'], x: -5, y: NaN, guess: 'gold',
    });
    expect(s).toMatchObject({ chapter: 1, phase: 'gather', collected: ['wood-0'], candies: ['candy-1'], stickers: [], x: 60, y: S.START.y, guess: null });
  });

  it('round-trips a valid save', () => {
    const s = S.collectMaterial(S.startGather(S.newSave()), 'straw-6');
    expect(S.sanitizeSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });

  it('converts version 1 saves without losing anything', () => {
    const v1 = { version: 1, chapter: 1, phase: 'build', collected: ['wood-0', 'wood-1', 'wood-2', 'wood-3', 'wood-4'], candies: ['candy-1'], stickers: ['straw'], guess: null, ending: null, x: 500, y: 600 };
    expect(S.sanitizeSave(v1)).toEqual({ ...v1, version: 2, round: 0 });
    expect(S.isFromNewerGame(v1)).toBe(false);
    expect(S.isFromNewerGame({ version: 3 })).toBe(true);
  });
});

describe('merging two devices', () => {
  const base = S.newSave();
  const progress = ({ x: _x, y: _y, ...s }: S.Save) => ({ ...s, collected: [...s.collected].sort(), candies: [...s.candies].sort(), stickers: [...s.stickers].sort() });

  it('keeps all candies and stickers, and the story that got further', () => {
    const a: S.Save = { ...base, chapter: 2, candies: ['candy-1', 'candy-2'], stickers: ['straw', 'wood'], x: 100 };
    const b: S.Save = { ...base, chapter: 1, phase: 'gather', collected: ['wood-1'], candies: ['candy-2', 'candy-3'], stickers: ['straw', 'candy'], x: 200 };
    const m = S.mergeSaves(b, a);
    expect(m).toMatchObject({ chapter: 2, collected: [], x: 100 });
    expect(progress(m)).toMatchObject({ candies: ['candy-1', 'candy-2', 'candy-3'], stickers: ['candy', 'straw', 'wood'] });
  });

  it('joins materials for the same house', () => {
    const at = (...collected: string[]): S.Save => ({ ...base, phase: 'gather', collected });
    expect(S.mergeSaves(at('straw-0', 'straw-1'), at('straw-1', 'straw-2'))).toMatchObject({ phase: 'gather', collected: ['straw-0', 'straw-1', 'straw-2'] });
    expect(S.mergeSaves(at('straw-0', 'straw-1', 'straw-2'), at('straw-4', 'straw-5', 'straw-6'))).toMatchObject({ phase: 'build' });
  });

  it('a replay is newer than the finished story, and still keeps the stickers', () => {
    const done: S.Save = { ...base, chapter: 4, stickers: ['wolf'], guess: 'brick', ending: 'soup' };
    expect(S.mergeSaves(done, S.replay(base))).toMatchObject({ round: 1, chapter: 0, stickers: ['wolf'], ending: null });
  });

  it('gives the candy sticker when both devices together reach the goal', () => {
    const c = (from: number) => Array.from({ length: 6 }, (_, i) => `candy-${from + i}`);
    expect(S.mergeSaves({ ...base, candies: c(0) }, { ...base, candies: c(6) }).stickers).toEqual(['candy']);
  });

  it('gives the same progress in any order, and again changes nothing', () => {
    let seed = 1;
    const rnd = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n; };
    const some = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => `${prefix}-${i}`).filter(() => rnd(2));
    const make = (): S.Save => {
      const chapter = rnd(5);
      const material = S.QUESTS[chapter]?.material ?? 'x';
      return S.sanitizeSave({ ...base, round: rnd(2), chapter, phase: rnd(2) ? 'gather' : 'meet', collected: some(material, 7), candies: some('candy', 11), stickers: ['straw', 'wood'].filter(() => rnd(2)) });
    };
    for (let i = 0; i < 500; i++) {
      const [a, b, c] = [make(), make(), make()];
      expect(progress(S.mergeSaves(a, b))).toEqual(progress(S.mergeSaves(b, a)));
      expect(progress(S.mergeSaves(S.mergeSaves(a, b), c))).toEqual(progress(S.mergeSaves(a, S.mergeSaves(b, c))));
      expect(S.sameSave(S.mergeSaves(a, a), a)).toBe(true);
    }
  });
});
