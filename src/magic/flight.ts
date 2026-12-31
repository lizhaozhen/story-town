/** The flying lesson. Pure: no Phaser. */
export const FLY_STARS = 10;
/** Bubbles of light to bring to the tower. */
export const FLY_LIGHTS = 6;
/** The broom catches a star this close. */
export const CATCH = 74;
/** Keep this far from the top and the bottom. */
export const MARGIN = 110;

const WAVE = [0.5, 0.35, 0.2, 0.4, 0.65, 0.8, 0.6, 0.3];

/**
 * How high star number `i` flies. Every star that was missed brings the next one closer to the broom,
 * so after three the child cannot help catching one.
 */
export function starHeight(i: number, broom: number, missed: number, height: number): number {
  const free = MARGIN + WAVE[i % WAVE.length] * (height - 2 * MARGIN);
  const k = Math.min(1, missed / 3);
  return free + (broom - free) * k;
}

/** Clouds keep out of the way of the star that comes with them. */
export function cloudHeight(star: number, height: number): number {
  const y = star < height / 2 ? star + height * 0.38 : star - height * 0.38;
  return Math.min(height - MARGIN, Math.max(MARGIN, y));
}
