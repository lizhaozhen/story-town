/** The magic signs and how drawing one is followed. Pure: no DOM. A sign lives in a box of 300 x 300. */
export type SignName = 'circle' | 'wave' | 'star';
export const SIGN_NAMES: readonly SignName[] = ['circle', 'wave', 'star'];
export const isSign = (x: string): x is SignName => (SIGN_NAMES as readonly string[]).includes(x);
export interface Point { x: number; y: number }
export const SIGN_BOX = 300;
/** How far from the line a finger may be. */
export const REACH = 38;
/** Distance between two points that are followed. */
const STEP = 10;

/** Corner points of each sign, whether it ends where it began, and which corners get a dot to tap. */
const SHAPES: Record<SignName, { closed: boolean; corners: Point[]; dots: number[] }> = {
  circle: { closed: true, corners: Array.from({ length: 48 }, (_, i) => ring(i / 48, 105)), dots: [0, 8, 16, 24, 32, 40] },
  wave: { closed: false, corners: Array.from({ length: 49 }, (_, i) => ({ x: 30 + i * 5, y: 150 - Math.sin((i / 48) * Math.PI * 4) * 70 })), dots: [0, 6, 18, 30, 42, 48] },
  star: { closed: true, corners: Array.from({ length: 10 }, (_, i) => ring(i / 10, i % 2 ? 56 : 128, 158)), dots: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
};
function ring(turn: number, r: number, cy = 150): Point {
  const a = turn * Math.PI * 2 - Math.PI / 2;
  return { x: 150 + Math.cos(a) * r, y: cy + Math.sin(a) * r };
}

/** The line as evenly spaced points, and the numbers of those that carry a dot. */
export function signLine(name: SignName): { points: Point[]; dots: number[]; closed: boolean } {
  const { corners, dots, closed } = SHAPES[name];
  const points: Point[] = [];
  const at: number[] = [];
  corners.forEach((a, i) => {
    at.push(points.length);
    const b = corners[i + 1] ?? (closed ? corners[0] : null);
    if (!b) { points.push(a); return; }
    const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / STEP));
    for (let k = 0; k < n; k++) points.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
  });
  return { points, dots: dots.map((d) => at[d]), closed };
}

/**
 * Follows a finger along the line. The line grows from where the child begins, in either direction. Lifting
 * the finger is fine, and leaving the line does nothing; nothing that was drawn is ever taken away.
 */
export class Trace {
  readonly points: Point[];
  readonly dots: number[];
  readonly closed: boolean;
  readonly drawn = new Set<number>();
  private last: Point | null = null;

  constructor(name: SignName) { ({ points: this.points, dots: this.dots, closed: this.closed } = signLine(name)); }

  get done() { return this.drawn.size === this.points.length; }
  get share() { return this.drawn.size / this.points.length; }

  /** The finger touches the picture. Touching the next dot also fills the way to it. */
  down(p: Point): void {
    this.last = null;
    const next = this.nextDot();
    if (next !== null && this.near(p, this.points[this.dots[next]])) this.tapDot(next);
    this.move(p);
  }

  /** The finger moves; quick movements are filled in. */
  move(p: Point): void {
    const from = this.last ?? p;
    const n = Math.max(1, Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / STEP));
    for (let k = 1; k <= n; k++) this.reach({ x: from.x + ((p.x - from.x) * k) / n, y: from.y + ((p.y - from.y) * k) / n });
    this.last = p;
  }

  up(): void { this.last = null; }

  /** The first dot that is not reached yet, or null at the end. The end of a closed line is its first dot again. */
  nextDot(): number | null {
    if (this.done) return null;
    const i = this.dots.findIndex((d) => !this.drawn.has(d));
    return i >= 0 ? i : this.closed ? 0 : this.dots.length - 1;
  }

  /** Dots can be chosen one after another instead of drawing. */
  tapDot(i: number): boolean {
    if (i !== this.nextDot()) return false;
    const all = this.dots.every((d) => this.drawn.has(d));
    const to = all ? this.points.length - 1 : this.dots[i];
    for (let k = 0; k <= to; k++) this.drawn.add(k);
    return true;
  }

  private near(a: Point, b: Point) { return Math.hypot(a.x - b.x, a.y - b.y) <= REACH; }

  private reach(p: Point): void {
    const n = this.points.length;
    const close = this.points.map((_, i) => i).filter((i) => this.near(p, this.points[i]) && !this.drawn.has(i));
    if (!close.length) return;
    if (!this.drawn.size) {
      // Begin at the point right under the finger.
      this.drawn.add(close.reduce((a, b) => (this.gap(p, a) <= this.gap(p, b) ? a : b)));
    }
    // Only points next to the drawn part, so the line grows like a real stroke.
    for (let grew = true; grew;) {
      grew = false;
      for (const i of close) {
        if (this.drawn.has(i)) continue;
        const sides = this.closed ? [(i + 1) % n, (i + n - 1) % n] : [i + 1, i - 1];
        if (sides.some((s) => this.drawn.has(s))) { this.drawn.add(i); grew = true; }
      }
    }
  }
  private gap(p: Point, i: number) { return Math.hypot(p.x - this.points[i].x, p.y - this.points[i].y); }
}
