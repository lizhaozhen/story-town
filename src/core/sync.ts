/** Keeps one player's save in step with the cloud. Knows nothing about Supabase or the page. */
import { mergeSaves, sameSave, type Save } from './story';

export type CloudCode = 'offline' | 'signed-out' | 'too-new' | 'server';
export class CloudError extends Error {
  constructor(readonly code: string, readonly seconds = 0) { super(code); }
}

export interface CloudSave { save: Save; revision: number }
export interface CloudApi {
  load(): Promise<CloudSave>;
  /** Writes only if the cloud still has `revision`. Returns the new revision, or null if another device was first. */
  write(save: Save, revision: number): Promise<number | null>;
}

export type SyncStatus = 'saving' | 'saved' | CloudCode;

/** Progress goes up quickly; walking around only now and then. */
export const PROGRESS_DELAY = 1500;
export const POSITION_DELAY = 15_000;
export const RETRY_DELAY = 30_000;
const MAX_TRIES = 6;

export interface SyncTarget {
  local(): Save;
  adopt(save: Save): Promise<void>;
  synced(): Promise<void>;
  status(s: SyncStatus): void;
}

export class CloudSync {
  status: SyncStatus = 'saving';
  private cloud: CloudSave | null = null;
  private running: Promise<void> | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private due = Infinity;
  private stopped = false;

  constructor(private api: CloudApi, private target: SyncTarget) {}

  /** Call after every local change. */
  changed(): void {
    const cloud = this.cloud?.save;
    const onlyMoved = !!cloud && sameSave({ ...this.target.local(), x: 0, y: 0 }, { ...cloud, x: 0, y: 0 });
    this.schedule(onlyMoved ? POSITION_DELAY : PROGRESS_DELAY);
  }

  private schedule(delay: number): void {
    const due = Date.now() + delay;
    if (this.stopped || due >= this.due) return;
    clearTimeout(this.timer);
    this.due = due;
    this.timer = setTimeout(() => void this.now(), delay);
  }

  /** Forget what the cloud had, so the next sync asks again (after coming back to the page). */
  refresh(): Promise<void> {
    this.cloud = null;
    return this.now();
  }

  /** Never throws; the result is in `status`. */
  now(): Promise<void> {
    if (this.stopped) return Promise.resolve();
    clearTimeout(this.timer);
    this.due = Infinity;
    this.running ??= this.run().finally(() => { this.running = null; });
    return this.running;
  }

  stop(): void {
    this.stopped = true;
    clearTimeout(this.timer);
  }

  private report(status: SyncStatus): void {
    this.status = status;
    if (!this.stopped) this.target.status(status);
  }

  private async run(): Promise<void> {
    this.report('saving');
    try {
      for (let i = 0; i < MAX_TRIES; i++) {
        const cloud: CloudSave = this.cloud ?? await this.api.load();
        this.cloud = cloud;
        // Read the local save only now: the child kept playing during the request.
        const local = this.target.local();
        const merged = mergeSaves(local, cloud.save);
        if (!sameSave(merged, local)) await this.target.adopt(merged);
        if (sameSave(merged, cloud.save)) {
          await this.target.synced();
          this.report('saved');
          return;
        }
        const revision = await this.api.write(merged, cloud.revision);
        this.cloud = revision === null ? null : { save: merged, revision };
      }
      // Still changing, or another device is very busy: go on a little later.
      this.schedule(PROGRESS_DELAY);
    } catch (e) {
      this.cloud = null;
      const code = e instanceof CloudError && ['offline', 'signed-out', 'too-new'].includes(e.code) ? e.code as CloudCode : 'server';
      if (code === 'server') console.error(e);
      this.report(code);
      if (code === 'too-new' || code === 'signed-out') this.stop();
      else this.schedule(RETRY_DELAY);
    }
  }
}
