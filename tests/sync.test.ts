import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CloudError, CloudSync, PROGRESS_DELAY, RETRY_DELAY, type CloudApi } from '../src/core/sync';
import { newProgress, type Progress } from '../src/core/progress';
import { collectCandy } from '../src/core/story';

const candy = (p: Progress, id: string): Progress => ({ ...p, pigs: collectCandy(p.pigs, id) });

/** A cloud with one row, like the real one: writes need the current revision. */
const cloud = (save: Progress = newProgress()) => {
  const c = { save, revision: 1, fail: null as string | null, writes: 0, before: null as null | (() => void) };
  const api: CloudApi = {
    load: async () => { if (c.fail) throw new CloudError(c.fail); return { save: c.save, revision: c.revision }; },
    write: async (s, revision) => {
      if (c.fail) throw new CloudError(c.fail);
      const before = c.before; c.before = null; before?.();
      if (revision !== c.revision) return null;
      c.save = s; c.writes++;
      return ++c.revision;
    },
  };
  return Object.assign(c, { api });
};
const device = (api: CloudApi, save: Progress = newProgress()) => {
  const d = { save, pending: true, statuses: [] as string[] };
  const sync = new CloudSync(api, { local: () => d.save, adopt: async (s) => { d.save = s; }, synced: async () => { d.pending = false; }, status: (s) => { d.statuses.push(s); } });
  return Object.assign(d, { sync, candy: (n: number) => { d.save = candy(d.save, `candy-${n}`); d.pending = true; sync.changed(); } });
};

describe('cloud sync', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('uploads changes together, a moment later', async () => {
    const c = cloud();
    const d = device(c.api);
    await d.sync.now();
    d.candy(1); d.candy(2);
    await vi.advanceTimersByTimeAsync(PROGRESS_DELAY);
    expect(c.save.pigs.candies).toEqual(['candy-1', 'candy-2']);
    expect(c.writes).toBe(1);
    expect(d).toMatchObject({ pending: false });
    expect(d.statuses.at(-1)).toBe('saved');
  });

  it('two devices at the same time both keep their candies', async () => {
    const c = cloud();
    const a = device(c.api);
    const b = device(c.api);
    await a.sync.now(); await b.sync.now();
    a.candy(1); b.candy(2);
    await vi.advanceTimersByTimeAsync(PROGRESS_DELAY);
    expect([...c.save.pigs.candies].sort()).toEqual(['candy-1', 'candy-2']);
    await a.sync.refresh();
    expect([...a.save.pigs.candies].sort()).toEqual(['candy-1', 'candy-2']);
  });

  it('keeps a candy found while the upload is on its way', async () => {
    const c = cloud();
    const d = device(c.api, candy(newProgress(), 'candy-1'));
    c.before = () => { d.save = candy(d.save, 'candy-9'); };
    await d.sync.now();
    expect(c.save.pigs.candies).toEqual(['candy-1', 'candy-9']);
  });

  it('plays on without a network and uploads later', async () => {
    const c = cloud(candy(newProgress(), 'candy-5'));
    const d = device(c.api);
    c.fail = 'offline';
    d.candy(1);
    await vi.advanceTimersByTimeAsync(PROGRESS_DELAY);
    expect(d).toMatchObject({ pending: true });
    expect(d.statuses.at(-1)).toBe('offline');
    c.fail = null;
    await vi.advanceTimersByTimeAsync(RETRY_DELAY);
    expect([...c.save.pigs.candies].sort()).toEqual(['candy-1', 'candy-5']);
    expect([...d.save.pigs.candies].sort()).toEqual(['candy-1', 'candy-5']);
    expect(d.pending).toBe(false);
  });

  it('never writes over a save from a newer game', async () => {
    const c = cloud();
    c.fail = 'too-new';
    const d = device(c.api);
    d.candy(1);
    await vi.advanceTimersByTimeAsync(PROGRESS_DELAY + RETRY_DELAY * 2);
    expect(d.statuses.at(-1)).toBe('too-new');
    expect(c.writes).toBe(0);
  });
});
