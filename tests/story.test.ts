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
    expect(s).toEqual({ ...S.newSave(), candies: ['candy-1'], stickers: ['wolf'] });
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
});
