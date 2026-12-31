/** The walk through the garden at night: a circle of light finds shadows. Pure: no Phaser. */
export const SHADOWS = ['can', 'laundry', 'nibbler', 'drizzle'] as const;
export type Shadow = (typeof SHADOWS)[number];

/** Where they hide, as parts of the picture's width and height. The dragon sits in the middle. */
export const HIDEOUTS: Record<Shadow, { x: number; y: number }> = {
  can: { x: 0.2, y: 0.84 }, laundry: { x: 0.8, y: 0.52 }, nibbler: { x: 0.79, y: 0.87 }, drizzle: { x: 0.45, y: 0.62 },
};
/** The light has found something this close to its middle. */
export const NEAR = 100;
/** Milliseconds the light stays on a shadow until it is clear what it is. */
export const LOOK = 600;
/** Nothing found for this long: the nearest shadow rustles and sparkles. */
export const HELP = 9000;

/** The first three in any order; the dragon only when they are no longer frightening. */
export const hiding = (found: readonly Shadow[]): Shadow[] => {
  const first = SHADOWS.filter((s) => s !== 'drizzle' && !found.includes(s));
  return first.length || found.includes('drizzle') ? first : ['drizzle'];
};

/** Measures how long the light rests on the same shadow. */
export class Search {
  private at: Shadow | null = null;
  private held = 0;
  private idle = 0;
  readonly found: Shadow[] = [];

  get share() { return Math.min(1, this.held / LOOK); }
  get over() { return this.at; }
  get needsHelp() { return this.idle >= HELP; }

  /** `where`: what the light is on now. Returns a shadow at the moment it is found. */
  look(where: Shadow | null, ms: number): Shadow | null {
    const now = where && hiding(this.found).includes(where) ? where : null;
    this.held = now && now === this.at ? this.held + ms : 0;
    this.at = now;
    this.idle += ms;
    if (!now || this.held < LOOK) return null;
    this.found.push(now);
    this.at = null;
    this.held = this.idle = 0;
    return now;
  }
}
