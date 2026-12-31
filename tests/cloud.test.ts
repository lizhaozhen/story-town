import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { newRecoveryCode, weakPassword } from '../supabase/functions/player/index';
import { Cloud } from '../src/cloud/cloud';
import { publicKey } from '../src/cloud/key';
import { suggestPassword } from '../src/cloud/password';
import { newProgress, type Progress } from '../src/core/progress';
import { collectCandy } from '../src/core/story';

const candy = (p: Progress, id: string): Progress => ({ ...p, pigs: collectCandy(p.pigs, id) });
import { FAKE_KEY, fakeSupabase } from './fake-supabase';

let fake: Awaited<ReturnType<typeof fakeSupabase>>;
beforeAll(async () => { fake = await fakeSupabase(); }, 60_000);
afterAll(() => fake.close());
beforeEach(() => fake.db.exec('delete from auth.users'));

const memory = () => {
  const m = new Map<string, string>();
  return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};
const device = (fetcher = fake.fetch) => { const storage = memory(); return { storage, cloud: new Cloud(fake.url, FAKE_KEY, storage, fetcher) }; };
const PW = 'mao-yu-4827';

describe('cloud players', () => {
  it('continue on another computer with name and password', async () => {
    const one = device();
    const made = await one.cloud.create('小米', PW, 'wolf', candy(newProgress(), 'candy-1'));
    const api = one.cloud.api(made.player.id);
    expect(await api.write(candy(made.player.save, 'candy-2'), (await api.load()).revision)).toBe(2);
    const two = device();
    const there = await two.cloud.login('小米', PW);
    expect(there.player).toMatchObject({ id: made.player.id, name: '小米', avatar: 'wolf', save: { pigs: { candies: ['candy-1', 'candy-2'] } } });
    expect(two.cloud.current()).toBe(made.player.id);
  });

  it('refuse a write based on an old revision', async () => {
    const d = device();
    const { player } = await d.cloud.create('小米', PW, 'otter', newProgress());
    const api = d.cloud.api(player.id);
    expect(await api.write(newProgress(), 1)).toBe(2);
    expect(await api.write(newProgress(), 1)).toBeNull();
  });

  it('never keep the password on the device', async () => {
    const d = device();
    await d.cloud.create('小米', PW, 'otter', newProgress());
    expect([...d.storage.m.values()].join()).not.toContain(PW);
    await d.cloud.logout();
    expect(d.storage.m.size).toBe(0);
  });

  it('log out on the device even without a network', async () => {
    let online = true;
    const d = device((i, init) => (online ? fake.fetch(i, init) : Promise.reject(new TypeError('offline'))));
    const { player } = await d.cloud.create('小米', PW, 'otter', newProgress());
    online = false;
    await expect(d.cloud.api(player.id).load()).rejects.toMatchObject({ code: 'offline' });
    await expect(d.cloud.login('小米', PW)).rejects.toMatchObject({ code: 'offline' });
    expect(d.cloud.current()).toBe(player.id);
    await d.cloud.logout();
    expect(d.storage.m.size).toBe(0);
  });

  it('have unique names, also in other spellings', async () => {
    await device().cloud.create('Emma', PW, 'otter', newProgress());
    await expect(device().cloud.create('emma', PW, 'otter', newProgress())).rejects.toMatchObject({ code: 'taken' });
    await expect(device().cloud.create('Ｅｍｍａ', PW, 'otter', newProgress())).rejects.toMatchObject({ code: 'taken' });
    expect((await fake.db.query('select 1 from auth.users')).rows).toHaveLength(1);
  });

  it('are locked after five wrong passwords, and the recovery code opens them again', async () => {
    const d = device();
    const { recoveryCode } = await d.cloud.create('小米', PW, 'otter', newProgress());
    for (let i = 0; i < 5; i++) await expect(device().cloud.login('小米', `wrong-${i}`)).rejects.toMatchObject({ code: 'wrong' });
    const calls = fake.signInCalls();
    await expect(device().cloud.login('小米', PW)).rejects.toMatchObject({ code: 'locked', seconds: 900 });
    expect(fake.signInCalls()).toBe(calls);

    // After the wait: one try, then locked again.
    await fake.db.exec("update private.logins set locked_until = now() - interval '1 second'");
    await expect(device().cloud.login('小米', 'wrong-again')).rejects.toMatchObject({ code: 'wrong' });
    await expect(device().cloud.login('小米', PW)).rejects.toMatchObject({ code: 'locked' });

    await expect(device().cloud.recover('小米', 'AAAA-BBBB-CCCC-DDDD', 'gou-shu-1938')).rejects.toMatchObject({ code: 'code' });
    await expect(device().cloud.recover('小米', recoveryCode!, '12345678')).rejects.toMatchObject({ code: 'weak' });
    const back = await device().cloud.recover('小米', recoveryCode!.toLowerCase().replace(/-/g, ' '), 'gou-shu-1938');
    expect(back.recoveryCode).not.toBe(recoveryCode);
    await expect(device().cloud.recover('小米', recoveryCode!, 'gou-shu-1939')).rejects.toMatchObject({ code: 'code' });
    await expect(device().cloud.login('小米', PW)).rejects.toMatchObject({ code: 'wrong' });
    await device().cloud.login('小米', 'gou-shu-1938');
  });

  it('counts tries that arrive at the same moment', async () => {
    await device().cloud.create('小米', PW, 'otter', newProgress());
    const calls = fake.signInCalls();
    await Promise.allSettled(Array.from({ length: 20 }, (_, i) => device().cloud.login('小米', `wrong-${i}`)));
    expect(fake.signInCalls() - calls).toBe(5);
  });

  it('forgets wrong tries after a correct login', async () => {
    await device().cloud.create('小米', PW, 'otter', newProgress());
    for (let round = 0; round < 2; round++) {
      for (let i = 0; i < 4; i++) await expect(device().cloud.login('小米', 'wrong-pass')).rejects.toMatchObject({ code: 'wrong' });
      await device().cloud.login('小米', PW);
    }
  });

  it('give the same answer for an unknown name and a wrong password', async () => {
    await expect(device().cloud.login('没有人', PW)).rejects.toMatchObject({ code: 'wrong' });
  });

  it('can get a recovery code by hand, as described in docs/cloud-setup.md', async () => {
    await device().cloud.create('Emma', PW, 'otter', newProgress());
    await fake.db.exec(readFileSync('docs/cloud-setup.md', 'utf8').match(/```sql\n([\s\S]*?)```/)![1].replace('<16 characters>', 'ABCDEFGH23456789').replace('<player name>', 'Emma'));
    expect((await device().cloud.recover('Emma', 'ABCD-EFGH-2345-6789', 'gou-shu-1938')).player.name).toBe('Emma');
  });

  it('can be removed, with the password', async () => {
    const d = device();
    const { player } = await d.cloud.create('小米', PW, 'otter', newProgress());
    await expect(d.cloud.removePlayer(player.id, '小米', 'wrong-pass')).rejects.toMatchObject({ code: 'wrong' });
    await d.cloud.removePlayer(player.id, '小米', PW);
    for (const t of ['auth.users', 'public.players', 'private.logins']) expect((await fake.db.query(`select 1 from ${t}`)).rows).toEqual([]);
  });
});

describe('database rules', () => {
  it('a player reaches only their own row, and only its progress', async () => {
    const a = (await device().cloud.create('甲', PW, 'otter', newProgress())).player.id;
    const b = (await device().cloud.create('乙', PW, 'otter', newProgress())).player.id;
    const mine = <T = unknown>(sql: string) => fake.as<T>('authenticated', a, sql);
    expect(await mine('select id from public.players')).toEqual([{ id: a }]);
    expect(await mine(`select id from public.players where id = '${b}'`)).toEqual([]);
    expect(await mine(`update public.players set progress = '{"version":2}' where id = '${b}' returning id`)).toEqual([]);
    expect(await mine(`update public.players set progress = '{"version":2}' where id = '${a}' returning id`)).toEqual([{ id: a }]);
    for (const sql of [
      `update public.players set name = 'x'`, `update public.players set id = '${b}'`, `update public.players set revision = 99`,
      `delete from public.players`, `insert into public.players (id, name, avatar, progress) values ('${a}', 'x', 'otter', '{"version":2}')`,
      `select * from private.logins`, `select public.player_begin_login('乙')`, `select public.player_set_recovery('${b}', 'x')`, `select public.player_by_recovery('乙', 'x')`,
    ]) await expect(mine(sql), sql).rejects.toThrow('permission denied');
    await expect(mine(`update public.players set progress = jsonb_build_object('version', 2, 'x', repeat('x', 9000))`)).rejects.toThrow('check constraint');
    await expect(fake.as('anon', '', 'select * from public.players')).rejects.toThrow('permission denied');
    await expect(fake.as('anon', '', `select public.player_can_create('x')`)).rejects.toThrow('permission denied');
  });

  it('the client cannot open another player, whatever id it asks for', async () => {
    const d = device();
    await d.cloud.create('甲', PW, 'otter', newProgress());
    const b = (await device().cloud.create('乙', PW, 'otter', newProgress())).player.id;
    await expect(d.cloud.api(b).load()).rejects.toMatchObject({ code: 'signed-out' });
  });

  it('limits new players per hour', async () => {
    await fake.db.exec(`insert into auth.users select gen_random_uuid(), 'u' || n from generate_series(1, 20) n;
      insert into public.players (id, name, avatar, progress) select id, left(email, 8), 'otter', '{"version":2}' from auth.users;`);
    await expect(device().cloud.create('小米', PW, 'otter', newProgress())).rejects.toMatchObject({ code: 'busy' });
  });
});

describe('passwords and keys', () => {
  it('refuses what is easy to guess', () => {
    for (const p of ['short1', '12345678', '87654321', '11111111', 'abcdefgh', '20190512', '2019-05-12', '12052019', 'password1', 'qwerty123', 'woaini520', 'emma2019', '猫猫猫猫猫猫猫猫', 'has space 1']) expect(weakPassword(p, 'Emma'), p).toBe(true);
    for (const p of [PW, 'xiongmao77', '83920174', 'emma-likes-fish']) expect(weakPassword(p, 'Emma'), p).toBe(false);
    for (let i = 0; i < 500; i++) { const { password } = suggestPassword(); expect(weakPassword(password, '小米'), password).toBe(false); }
  });

  it('makes recovery codes that are easy to copy', () => {
    expect(newRecoveryCode()).toMatch(/^([0-9A-HJKMNP-TV-Z]{4}-){3}[0-9A-HJKMNP-TV-Z]{4}$/);
  });

  it('refuses secret keys in the public game', () => {
    const jwt = (role: string) => `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.x`;
    expect(() => publicKey('sb_secret_abc')).toThrow('secret');
    expect(() => publicKey(jwt('service_role'))).toThrow('secret');
    expect(publicKey(jwt('anon'))).toBeTruthy();
    expect(publicKey(readFileSync('.env', 'utf8').match(/^VITE_CLOUD_KEY=(.*)$/m)![1].trim())).toBeDefined();
  });
});
