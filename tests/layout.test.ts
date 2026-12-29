import { describe, expect, it } from 'vitest';
import { CANDY_TOTAL, QUESTS, SPARE_ITEMS, WORLD } from '../src/core/story';
import { CANDIES, DECOR, HOUSES, ITEMS, POND, hides } from '../src/game/layout';

const all = [...CANDIES, ...Object.values(ITEMS).flat()];

describe('map', () => {
  it('has the right number of things, with unique ids', () => {
    expect(CANDIES).toHaveLength(CANDY_TOTAL);
    for (const q of QUESTS) expect(ITEMS[q.material]).toHaveLength(q.need + SPARE_ITEMS);
    expect(new Set(all.map((i) => i.id)).size).toBe(all.length);
  });

  it('puts everything where the player can reach it', () => {
    for (const i of all) {
      expect(i.x > 80 && i.x < WORLD.width - 80 && i.y > 120 && i.y < WORLD.height - 40, i.id).toBe(true);
      expect(Math.abs(i.x - POND.x) < POND.rx * 0.85 && Math.abs(i.y - POND.y) < POND.ry * 0.75, i.id).toBe(false);
      expect(HOUSES.some((h) => Math.abs(i.x - h.x) < 145 && i.y < h.y - 10 && i.y > h.y - 90), i.id).toBe(false);
      expect(DECOR.some((d) => d.kind === 'tree' && (Math.hypot(d.x - i.x, d.y - i.y) < 60 || hides(d, i))), i.id).toBe(false);
    }
  });
});
