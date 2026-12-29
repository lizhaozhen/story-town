import type { AccountStore } from './accounts';
import type { Save } from './story';

/** The save of the player who is logged in. Every change is written straight away. */
export class Session {
  onChange: (save: Save) => void = () => {};
  onLost: () => void = () => {};

  constructor(private store: AccountStore, readonly accountId: string, public save: Save) {}

  set(save: Save): void {
    if (save === this.save) return;
    this.save = save;
    if (this.store.updateSave(this.accountId, save)) this.onChange(save);
    else this.onLost();
  }
}
