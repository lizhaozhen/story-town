import { describe, expect, it } from 'vitest';
import { AccountStore, MAX_ACCOUNTS, STORAGE_KEY, cleanName } from '../src/core/accounts';
import { collectCandy, newSave } from '../src/core/story';

const fakeKv = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
let n = 0;
const store = (kv = fakeKv()) => new AccountStore(kv, () => 1000, () => `id${n++}`);

describe('accounts', () => {
  it('creates accounts and keeps separate saves after a reload', () => {
    const kv = fakeKv();
    const a = store(kv).create(' 小米 ', 'otter');
    const b = store(kv).create('豆豆', 'wolf');
    store(kv).updateSave(a.id, collectCandy(newSave(), 'candy-1'));
    expect(store(kv).get(a.id)).toMatchObject({ name: '小米', save: { candies: ['candy-1'] } });
    expect(store(kv).get(b.id)!.save.candies).toEqual([]);
  });

  it('checks names and the account limit', () => {
    const s = store();
    expect(() => s.create('  ', 'otter')).toThrow('名字');
    expect(cleanName('一二三四五六七八九十')).toBe('一二三四五六七八');
    s.create('p0', 'otter');
    expect(() => s.create('p0', 'otter')).toThrow('已经有人');
    for (let i = 1; i < MAX_ACCOUNTS; i++) s.create(`p${i}`, 'otter');
    expect(() => s.create('more', 'otter')).toThrow('最多');
  });

  it('moves a save with a code and never overwrites', () => {
    const s = store();
    const a = s.create('小米', 'wolf', collectCandy(newSave(), 'candy-3'));
    const code = s.exportCode(a.id);
    expect(s.importCode(`${code.slice(0, 20)}\n${code.slice(20)}`)).toMatchObject({ name: '小米2', avatar: 'wolf', save: a.save });
    expect(store().importCode(code).name).toBe('小米');
    for (const bad of ['', 'hello', 'ST1.%%%', 'ST1.e30=']) expect(() => s.importCode(bad)).toThrow('存档码');
  });

  it('does not bring a deleted account back', () => {
    const s = store();
    const a = s.create('小米', 'otter');
    s.remove(a.id);
    expect(s.updateSave(a.id, newSave())).toBe(false);
    expect(s.list()).toEqual([]);
  });

  it('survives corrupt storage and failed writes', () => {
    const kv = fakeKv();
    kv.setItem(STORAGE_KEY, '{oops');
    expect(store(kv).list()).toEqual([]);
    const full = new AccountStore({ getItem: () => null, setItem: () => { throw new Error('full'); } });
    const a = full.create('小米', 'otter');
    expect(full.persistent).toBe(false);
    expect(full.get(a.id)?.name).toBe('小米');
  });
});
