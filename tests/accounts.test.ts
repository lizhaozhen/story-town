import { describe, expect, it } from 'vitest';
import { AccountStore, MAX_ACCOUNTS, OLD_STORAGE_KEYS, STORAGE_KEY, cleanName } from '../src/core/accounts';
import { newProgress, type Progress } from '../src/core/progress';
import { collectCandy } from '../src/core/story';
import { openGate } from '../src/magic/story';

const candy = (p: Progress, id: string): Progress => ({ ...p, pigs: collectCandy(p.pigs, id) });

const fakeKv = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
let n = 0;
const store = (kv = fakeKv()) => new AccountStore(kv, () => 1000, () => `id${n++}`);

describe('accounts', () => {
  it('creates accounts and keeps separate saves after a reload', async () => {
    const kv = fakeKv();
    const a = await store(kv).create(' 小米 ', 'otter');
    const b = await store(kv).create('豆豆', 'wolf');
    await store(kv).updateSave(a.id, candy(newProgress(), 'candy-1'));
    expect(await store(kv).get(a.id)).toMatchObject({ name: '小米', cloud: null, save: { pigs: { candies: ['candy-1'] } } });
    expect((await store(kv).get(b.id))!.save.pigs.candies).toEqual([]);
  });

  it('writes before the promise settles, so closing the page loses nothing', async () => {
    const kv = fakeKv();
    const a = await store(kv).create('小米', 'otter');
    void store(kv).updateSave(a.id, candy(newProgress(), 'candy-1'));
    expect(kv.getItem(STORAGE_KEY)).toContain('candy-1');
  });

  it('converts version 1 players, and leaves the old data as a backup', async () => {
    const kv = fakeKv();
    const old = JSON.stringify({ version: 1, accounts: [{
      id: 'my88', name: 'Emma', avatar: 'candy', createdAt: 5, updatedAt: 6,
      save: { version: 1, chapter: 2, phase: 'gather', collected: ['brick-1'], candies: ['candy-1', 'candy-2'], stickers: ['straw', 'wood'], guess: null, ending: null, x: 800, y: 710 },
    }] });
    kv.setItem(OLD_STORAGE_KEYS[1], old);
    const s = store(kv);
    const [a] = await s.list();
    expect(a).toEqual({ id: 'my88', name: 'Emma', avatar: 'candy', createdAt: 5, updatedAt: 6, cloud: null,
      save: { ...newProgress(), pigs: { version: 3, round: 0, found: [], chapter: 2, phase: 'gather', collected: ['brick-1'], candies: ['candy-1', 'candy-2'], stickers: ['straw', 'wood'], guess: null, ending: null, x: 800, y: 710 } } });
    await s.updateSave(a.id, candy(a.save, 'candy-3'));
    expect((await store(kv).get('my88'))!.save.pigs.candies).toHaveLength(3);
    expect(kv.getItem(OLD_STORAGE_KEYS[1])).toBe(old);
  });

  it('keeps everything of a version 2 player in the Three Little Pigs part', async () => {
    const kv = fakeKv();
    const save = { version: 3, round: 1, chapter: 4, phase: 'meet', collected: [], candies: ['candy-1', 'candy-7'], found: ['duck-0', 'gift-1'], stickers: ['straw', 'wood', 'brick', 'wolf'], guess: 'brick', ending: 'soup', x: 1500, y: 600 };
    const old = JSON.stringify({ version: 2, accounts: [{ id: 'k1', name: '豆豆', avatar: 'wolf', createdAt: 5, updatedAt: 6, save, cloud: { id: 'c1', pending: false } }] });
    kv.setItem(OLD_STORAGE_KEYS[0], old);
    const s = store(kv);
    const [a] = await s.list();
    expect(a).toMatchObject({ id: 'k1', name: '豆豆', cloud: { id: 'c1', pending: false } });
    expect(a.save).toEqual({ ...newProgress(), pigs: save });
    await s.updateSave(a.id, { ...a.save, magic: openGate(a.save.magic) });
    const again = (await store(kv).get('k1'))!.save;
    expect(again.pigs).toEqual(save);
    expect(again.magic.stickers).toEqual(['leaf']);
    expect(kv.getItem(OLD_STORAGE_KEYS[0])).toBe(old);
  });

  it('checks names and the account limit', async () => {
    const s = store();
    await expect(s.create('  ', 'otter')).rejects.toThrow('名字');
    expect(cleanName('一二三四五六七八九十')).toBe('一二三四五六七八');
    await s.create('p0', 'otter');
    await expect(s.create('p0', 'otter')).rejects.toThrow('已经有人');
    for (let i = 1; i < MAX_ACCOUNTS; i++) await s.create(`p${i}`, 'otter');
    await expect(s.create('more', 'otter')).rejects.toThrow('最多');
  });

  it('moves a save with a code and never overwrites', async () => {
    const s = store();
    const a = await s.create('小米', 'wolf', candy(newProgress(), 'candy-3'));
    const code = await s.exportCode(a.id);
    expect(await s.importCode(`${code.slice(0, 20)}\n${code.slice(20)}`)).toMatchObject({ name: '小米2', avatar: 'wolf', save: a.save });
    expect((await store().importCode(code)).name).toBe('小米');
    for (const bad of ['', 'hello', 'ST1.%%%', 'ST1.e30=']) await expect(s.importCode(bad)).rejects.toThrow('存档码');
  });

  it('does not bring a deleted account back', async () => {
    const s = store();
    const a = await s.create('小米', 'otter');
    await s.remove(a.id);
    expect(await s.updateSave(a.id, newProgress())).toBe(false);
    expect(await s.list()).toEqual([]);
  });

  it('survives corrupt storage and failed writes', async () => {
    const kv = fakeKv();
    kv.setItem(STORAGE_KEY, '{oops');
    expect(await store(kv).list()).toEqual([]);
    const full = new AccountStore({ getItem: () => null, setItem: () => { throw new Error('full'); } });
    const a = await full.create('小米', 'otter');
    expect(full.persistent).toBe(false);
    expect((await full.get(a.id))?.name).toBe('小米');
  });

  it('keeps local progress when a player logs in, and joins an old player to the cloud one', async () => {
    const s = store();
    const local = await s.create('小米', 'otter', candy(newProgress(), 'candy-3'));
    const cloud = { id: 'cloud-1', name: '小米', avatar: 'wolf' as const, save: candy(newProgress(), 'candy-5') };
    const joined = await s.attach(cloud, local.id);
    expect(joined).toMatchObject({ id: local.id, avatar: 'wolf', cloud: { id: 'cloud-1', pending: true } });
    expect(joined.save.pigs.candies.sort()).toEqual(['candy-3', 'candy-5']);
    await s.attach(cloud);
    expect(await s.list()).toHaveLength(1);
    // A different local player with the same name is left alone.
    const other = store();
    await other.create('小米', 'otter');
    await other.attach(cloud);
    expect(await other.list()).toHaveLength(2);
  });
});
