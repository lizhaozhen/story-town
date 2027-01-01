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
    const code = ['src/game/WorldScene.ts', 'src/ui/ui.ts', 'src/ui/accounts.ts', 'src/ui/stories.ts', 'src/magic/MagicScene.ts', 'src/magic/games.ts', 'src/magic/FlyScene.ts', 'src/magic/NightScene.ts', 'src/magic/SignalScene.ts', 'src/math/IslandMap.ts', 'src/math/play.ts', 'src/math/tale.ts', 'src/red/RedScene.ts', 'src/red/games.ts'].map((f) => readFileSync(f, 'utf8')).join('\n');
    const names = [...code.matchAll(/'((?:otter|wolf|pig|house|pile|maple|moss|gate|school|puddle|star-candy|spark|cloudlet|glowleaf|sky|button|gust|rider|broom|cauldron|spoon|soap|footprints|kitchen|feather|magic-ground|drizzle|mother|can|laundry|night|dark|light-bubble|note|rainbow|shell|raindrop|millet|crab|snail|owl|inky|lighthouse|pearl|basket|hat|stone|sea|sky-star|red|mama|grandma|badger|ash|cottage|mailbox|bellflower|bouquet|strawberry|ladybird|ford|hop-stone|bridge|picnic|forest|forest-ground|bedroom|bed|mushroom|cake|biscuit|honey|tea|whistle|basketful|moonberry|sunbanana|starmelon|wardrobe|chest|clock|plate)(?:-[a-z]+)*)'/g)].map((m) => m[1]);
    expect(names.length).toBeGreaterThan(10);
    for (const i of [0, 1, 2, 3, 4]) expect(ART).toHaveProperty([`isle-${i}`]);
    for (const n of ['millet-wow', 'millet-think', 'hedgehog', 'frog', 'duckling']) expect(ART).toHaveProperty([n]);
    for (const n of names) expect(ART, n).toHaveProperty([n]);
    for (const m of ['straw', 'wood', 'brick']) for (const n of [m, `pig-${m}`, `pig-${m}-worried`, `house-${m}`]) expect(ART, n).toHaveProperty([n]);
    for (const c of [0, 1, 2]) for (const n of [`teacup-${c}`, `teacup-${c}-step`]) expect(ART, n).toHaveProperty([n]);
    expect(DECOR.length).toBeGreaterThan(120);
  });
});
