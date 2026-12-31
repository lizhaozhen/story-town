import { describe, expect, it } from 'vitest';
import { isFromNewerGame, mergeProgress, newProgress, onlyMoved, sameProgress, sanitizeProgress } from '../src/core/progress';
import * as S from '../src/core/story';
import * as M from '../src/magic/story';
import * as I from '../src/math/story';

describe('progress of all games', () => {
  it('reads what it wrote, and old saves become the first game', () => {
    const p = { ...newProgress(), pigs: S.collectCandy(S.newSave(), 'candy-2'), magic: M.openGate(M.newMagic()) };
    expect(sanitizeProgress(JSON.parse(JSON.stringify(p)))).toEqual(p);
    const old = S.collectCandy(S.newSave(), 'candy-2');
    expect(sanitizeProgress(old)).toEqual({ ...newProgress(), pigs: old });
    // A save from before Number Island.
    const { math: _, ...before } = p;
    expect(sanitizeProgress(before)).toEqual(p);
    for (const bad of [null, 5, [], {}, { version: 4 }, { version: 4, pigs: 'x', magic: [] }]) expect(sanitizeProgress(bad)).toEqual(newProgress());
  });

  it('knows a newer game, also when only one story is newer', () => {
    for (const v of [1, 2, 3, 4]) expect(isFromNewerGame({ version: v })).toBe(false);
    expect(isFromNewerGame({ version: 5 })).toBe(true);
    expect(isFromNewerGame({ ...newProgress(), magic: { version: 4 } })).toBe(true);
    expect(isFromNewerGame({ ...newProgress(), math: { version: 2 } })).toBe(true);
    expect(isFromNewerGame(newProgress())).toBe(false);
  });

  it('merges every game by itself', () => {
    const a = { ...newProgress(), pigs: S.collectCandy(S.newSave(), 'candy-1') };
    const b = { ...newProgress(), magic: M.collectStar(M.openGate(M.newMagic()), 'star-3') };
    b.math = I.finishLevel(I.newMath(), 0, 3);
    const m = mergeProgress(a, b);
    expect(m.math.level).toBe(1);
    expect(m.pigs.candies).toEqual(['candy-1']);
    expect(m.magic).toMatchObject({ chapter: 1, candies: ['star-3'], stickers: ['leaf'] });
    expect(sameProgress(m, mergeProgress(b, a))).toBe(true);
  });

  it('tells walking from progress in either game', () => {
    const p = newProgress();
    expect(onlyMoved(p, { ...p, magic: { ...p.magic, x: 5 }, pigs: { ...p.pigs, y: 9 } })).toBe(true);
    expect(onlyMoved(p, { ...p, magic: M.openGate(p.magic) })).toBe(false);
    expect(onlyMoved(p, { ...p, math: I.readIntro(p.math) })).toBe(false);
  });

  it('fits into the cloud row when everything was found', () => {
    const p = newProgress();
    p.pigs = { ...p.pigs, candies: Array.from({ length: S.CANDY_TOTAL }, (_, i) => `candy-${i}`), stickers: [...S.STICKERS], found: ['duck-0', 'duck-1', 'duck-2', 'clue-0', 'clue-1', 'clue-2', 'gift-0', 'gift-1', 'gift-2', 'nest-0'] };
    p.magic = { ...p.magic, chapter: 6, met: true, helped: 3, signal: 'rainbow', cups: [...M.CUPS, 'home'], lit: ['circle', 'wave', 'star'], brewed: 2, candies: Array.from({ length: M.STAR_TOTAL }, (_, i) => `star-${i}`), stickers: [...M.MAGIC_STICKERS] };
    p.math = { ...p.math, met: true, level: I.LEVEL_TOTAL, ended: true, stars: Array(I.LEVEL_TOTAL).fill(3), grade: 2, chosen: 9, stickers: [...I.MATH_STICKERS] };
    const size = new TextEncoder().encode(JSON.stringify(p)).length;
    expect(size).toBeLessThan(2000);
    expect(sanitizeProgress(p)).toEqual(p);
  });
});
