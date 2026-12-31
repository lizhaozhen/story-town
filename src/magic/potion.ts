/** The bubble potion: picture recipes and stirring. Pure: no DOM. */
export const INGREDIENTS = ['blueberry', 'mint', 'honey', 'feather', 'moondrop'] as const;
export type Ingredient = (typeof INGREDIENTS)[number];
export interface Step { what: Ingredient; count: number }

/** The first potion only makes the spoon hiccup; the second makes strong bubbles. */
export const RECIPES: readonly (readonly Step[])[] = [
  [{ what: 'blueberry', count: 2 }, { what: 'mint', count: 1 }, { what: 'honey', count: 3 }],
  [{ what: 'mint', count: 3 }, { what: 'moondrop', count: 2 }, { what: 'honey', count: 1 }, { what: 'feather', count: 4 }],
];

/** `next`: something else is needed now. `enough`: there is enough of it already. */
export type Added = 'in' | 'next' | 'enough';

/** Follows a recipe line by line. A wrong ingredient never falls in. */
export class Brew {
  private at = 0;
  private have = 0;
  constructor(readonly steps: readonly Step[]) {}

  get step(): Step | null { return this.steps[this.at] ?? null; }
  /** How many of line `i` are in the pot. */
  inPot(i: number) { return i < this.at ? this.steps[i].count : i === this.at ? this.have : 0; }

  add(what: Ingredient): Added {
    if (this.step?.what !== what) return this.steps.slice(0, this.at).some((s) => s.what === what) ? 'enough' : 'next';
    if (++this.have === this.step.count) { this.at++; this.have = 0; }
    return 'in';
  }
}

/** Turns of the spoon until the potion is ready. */
export const TURNS = 3;
/** Measures how far a finger has gone around the middle of the pot, in either direction. */
export class Stir {
  private turned = 0;
  private last: number | null = null;

  get share() { return Math.min(1, this.turned / TURNS); }
  get done() { return this.turned >= TURNS; }

  /** `dx`, `dy`: from the middle to the finger. */
  move(dx: number, dy: number): void {
    // Right in the middle the direction jumps around.
    if (Math.hypot(dx, dy) < 12) { this.last = null; return; }
    const a = Math.atan2(dy, dx) / (Math.PI * 2);
    if (this.last !== null) { const d = Math.abs(a - this.last); this.turned += Math.min(d, 1 - d); }
    this.last = a;
  }
  up(): void { this.last = null; }
  /** For the button. */
  half(): void { this.turned += 0.5; }
}
