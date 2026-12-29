import { describe, expect, it } from 'vitest';
import { CANDY_TOTAL, QUESTS, SPARE_ITEMS, WORLD } from '../src/core/story';
import { CANDIES, CLUES, DECOR, DEN, DUCKS, HIDERS, HOUSES, ITEMS, POND, SIGNS, hides } from '../src/game/layout';

const all = [...CANDIES, ...Object.values(ITEMS).flat(), ...DUCKS, ...CLUES, ...HIDERS];

describe('map', () => {
  it('has the right number of things, with unique ids', () => {
    expect(CANDIES).toHaveLength(CANDY_TOTAL);
    for (const q of QUESTS) expect(ITEMS[q.material]).toHaveLength(q.need + SPARE_ITEMS);
    expect(new Set(all.map((i) => i.id)).size).toBe(all.length);
  });

  it('keeps things apart, so nothing hides something else', () => {
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.id} ${b.id}`).toBeGreaterThan(62)));
    for (const s of Object.values(SIGNS)) for (const i of all) expect(Math.hypot(s.x - i.x, s.y - i.y), i.id).toBeGreaterThan(60);
  });

  it('puts everything where the player can reach it', () => {
    for (const i of all) {
      expect(i.x > 80 && i.x < WORLD.width - 80 && i.y > 120 && i.y < WORLD.height - 40, i.id).toBe(true);
      expect(Math.abs(i.x - POND.x) < POND.rx * 0.85 && Math.abs(i.y - POND.y) < POND.ry * 0.75, i.id).toBe(false);
      expect([...HOUSES, DEN].some((h) => Math.abs(i.x - h.x) < 145 && i.y < h.y - 10 && i.y > h.y - 90), i.id).toBe(false);
      expect(DECOR.some((d) => d.kind === 'tree' && (Math.hypot(d.x - i.x, d.y - i.y) < 60 || hides(d, i))), i.id).toBe(false);
    }
  });
});
