import type { AccountStore } from './accounts';
import type { Save } from './story';

/** The save of the player who is playing. Every change is written to this device straight away. */
export class Session {
  onChange: (save: Save) => void = () => {};
  onLost: () => void = () => {};
  /** Set when progress from another device came in; the map redraws itself and clears it. */
  stale = false;

  constructor(private store: AccountStore, readonly accountId: string, public save: Save) {}

  /** The new save counts at once; the promise only tells when storage has answered. */
  async set(save: Save): Promise<void> {
    if (save === this.save) return;
    this.save = save;
    const stored = this.store.updateSave(this.accountId, save);
    this.onChange(save);
    if (!await stored) this.onLost();
  }

  /** Take over a save that was merged with the cloud. */
  async adopt(save: Save): Promise<void> {
    this.stale = true;
    await this.set(save);
  }
}
