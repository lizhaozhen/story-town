import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { ART } from '../src/game/art';
import { DECOR } from '../src/game/layout';

describe('pictures', () => {
  it('draws every picture without a broken number, the same way every time', () => {
    for (const [key, a] of Object.entries(ART)) {
      const svg = a.svg();
      expect(svg, key).not.toMatch(/NaN|undefined|Infinity|\[object/);
      expect(a.svg() === svg, key).toBe(true);
      // Every url(#id) in the drawing must be defined in it.
      for (const [, id] of svg.matchAll(/url\(#([\w-]+)\)/g)) expect(svg.includes(`id="${id}"`), `${key}: ${id}`).toBe(true);
    }
  });

  it('has every picture the game asks for by name', () => {
    const code = ['src/game/WorldScene.ts', 'src/ui/ui.ts', 'src/ui/accounts.ts'].map((f) => readFileSync(f, 'utf8')).join('\n');
    const names = [...code.matchAll(/'((?:otter|wolf|pig|house|pile)(?:-[a-z]+)*)'/g)].map((m) => m[1]);
    expect(names.length).toBeGreaterThan(10);
    for (const n of names) expect(ART, n).toHaveProperty([n]);
    for (const m of ['straw', 'wood', 'brick']) for (const n of [m, `pig-${m}`, `pig-${m}-worried`, `house-${m}`]) expect(ART, n).toHaveProperty([n]);
    expect(DECOR.length).toBeGreaterThan(120);
  });
});
