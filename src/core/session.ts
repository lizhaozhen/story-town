import type { AccountStore } from './accounts';
import type { GameId, Progress } from './progress';

/** The progress of the player who is playing. Every change is written to this device straight away. */
export class Session {
  onChange: (progress: Progress) => void = () => {};
  onLost: () => void = () => {};
  /** Set when progress from another device came in; the map redraws itself and clears it. */
  stale = false;

  constructor(private store: AccountStore, readonly accountId: string, public progress: Progress) {}

  /** The new progress counts at once; the promise only tells when storage has answered. */
  async set(progress: Progress): Promise<void> {
    if (progress === this.progress) return;
    this.progress = progress;
    const stored = this.store.updateSave(this.accountId, progress);
    this.onChange(progress);
    if (!await stored) this.onLost();
  }

  /** Take over progress that was merged with the cloud. */
  async adopt(progress: Progress): Promise<void> {
    this.stale = true;
    await this.set(progress);
  }

  game<K extends GameId>(id: K): GameSession<Progress[K]> {
    return new GameSession(() => this.progress[id], (save) => (save === this.progress[id] ? Promise.resolve() : this.set({ ...this.progress, [id]: save })), this);
  }
}

/** The part of one game. A game cannot touch the progress of another one. */
export class GameSession<T> {
  constructor(private read: () => T, readonly set: (save: T) => Promise<void>, private all: { stale: boolean }) {}
  get save(): T { return this.read(); }
  get stale() { return this.all.stale; }
  set stale(on: boolean) { this.all.stale = on; }
}
