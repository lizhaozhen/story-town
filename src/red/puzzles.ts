/** The thinking part of the small games. Pure: no Phaser and no DOM. */

/** Stones in the stream, and how many jumps the frog shows in each round. */
export const STONES = 5;
export const ROUNDS = [3, 4, 5] as const;
/** Never the same stone twice in a row, so every jump can be seen. */
export function hops(length: number, random: () => number): number[] {
  const out: number[] = [];
  while (out.length < length) {
    const free = Array.from({ length: STONES }, (_, i) => i).filter((i) => i !== out[out.length - 1]);
    out.push(free[Math.min(free.length - 1, Math.floor(random() * free.length))]);
  }
  return out;
}
/** Follows the child's jumps. After a wrong one the frog shows the way again; after two, the stones get numbers. */
export class Hops {
  private at = 0;
  slips = 0;
  constructor(readonly way: readonly number[]) {}
  get help() { return this.slips >= 2; }
  get next() { return this.way[this.at]; }
  /** The frog shows the way again: begin with the first stone. */
  restart() { this.at = 0; }
  jump(stone: number): 'on' | 'there' | 'slip' {
    if (stone !== this.next) { this.at = 0; this.slips++; return 'slip'; }
    if (++this.at < this.way.length) return 'on';
    this.at = 0;
    return 'there';
  }
}

export const PLATES = 4;
export const BISCUITS = 8;
/** Sharing biscuits: a tap puts one on a plate; when none are left, a tap takes one back. */
export class Share {
  readonly plates = Array<number>(PLATES).fill(0);
  get left() { return BISCUITS - this.plates.reduce((a, b) => a + b, 0); }
  get fair() { return this.left === 0 && this.plates.every((n) => n === BISCUITS / PLATES); }
  tap(i: number): 'put' | 'back' | null {
    if (this.fair) return null;
    if (this.left) { this.plates[i]++; return 'put'; }
    if (!this.plates[i]) return null;
    this.plates[i]--;
    return 'back';
  }
}
