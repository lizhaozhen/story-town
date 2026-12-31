/**
 * `npm run check:cloud`: tries the real Supabase project from .env with the publishable key only.
 * Creates two random players, checks that neither can reach the other, and removes them again.
 */
import { loadEnv } from 'vite';
import { randomBytes } from 'node:crypto';

const env = loadEnv('production', process.cwd(), 'VITE_');
const url = (env.VITE_CLOUD_URL ?? '').replace(/\/+$/, '');
const key = env.VITE_CLOUD_KEY ?? '';
if (!url || !key) throw new Error('Fill in VITE_CLOUD_URL and VITE_CLOUD_KEY in .env first.');

let failed = 0;
const check = (what: string, ok: boolean, detail: unknown = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`, ok ? '' : detail); if (!ok) failed++; };
const player = async (body: object) => {
  const res = await fetch(`${url}/functions/v1/player`, { method: 'POST', headers: { apikey: key, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return { status: res.status, ...(await res.json().catch(() => ({}))) };
};
const rest = async (path: string, token?: string, init: RequestInit = {}) => {
  const res = await fetch(`${url}/rest/v1/${path}`, { ...init, headers: { apikey: key, 'content-type': 'application/json', prefer: 'return=representation', ...(token ? { authorization: `Bearer ${token}` } : {}) } });
  return { status: res.status, body: await res.json().catch(() => null) };
};
const progress = {
  version: 4,
  pigs: { version: 3, round: 0, chapter: 0, phase: 'meet', collected: [], candies: ['candy-1'], found: [], stickers: [], guess: null, ending: null, x: 760, y: 700 },
  magic: { version: 3, round: 0, chapter: 0, met: false, lit: [], brewed: 0, helped: 0, signal: null, cups: [], candies: [], stickers: [], x: 850, y: 1170 },
  math: { version: 1, round: 0, met: false, level: 0, ended: false, stars: Array(25).fill(0), grade: null, chosen: 0, stickers: [] },
};
const make = () => ({ name: `t${randomBytes(3).toString('hex')}`, password: `mao-${randomBytes(6).toString('hex')}`, avatar: 'otter', progress });
const a = make();
const b = make();
const made: ReturnType<typeof make>[] = [];
try {
  const A = await player({ action: 'create', ...a }); if (A.player) made.push(a);
  const B = await player({ action: 'create', ...b }); if (B.player) made.push(b);
  check('create two players', !!A.session && !!B.session, [A.status, A.error, B.status, B.error]);
  if (A.session && B.session) {
    const t = A.session.access_token;
    const own = await rest('players?select=id,name', t);
    check('a player sees exactly one row, their own', own.body?.length === 1 && own.body[0].id === A.player.id, own);
    check('a player cannot read another one', (await rest(`players?id=eq.${B.player.id}`, t)).body?.length === 0);
    const hack = await rest(`players?id=eq.${B.player.id}`, t, { method: 'PATCH', body: JSON.stringify({ progress }) });
    check('a player cannot change another one', hack.body?.length === 0, hack);
    check('a player can save', (await rest(`players?id=eq.${A.player.id}&revision=eq.1`, t, { method: 'PATCH', body: JSON.stringify({ progress }) })).body?.[0]?.revision === 2);
    check('an old revision is refused', (await rest(`players?id=eq.${A.player.id}&revision=eq.1`, t, { method: 'PATCH', body: JSON.stringify({ progress }) })).body?.length === 0);
    check('a player cannot rename themselves', (await rest(`players?id=eq.${A.player.id}`, t, { method: 'PATCH', body: '{"name":"x"}' })).status >= 400);
    check('without login nothing can be read', (await rest('players')).status >= 400);
    check('internal functions are closed', (await rest('rpc/player_begin_login', t, { method: 'POST', body: JSON.stringify({ p_key: a.name }) })).status >= 400);
    check('names are unique', (await player({ action: 'create', ...a })).error === 'taken');
    const weak = await player({ action: 'create', ...make(), password: '12345678' });
    check('weak passwords are refused', weak.error === 'weak', weak);
    const signup = await fetch(`${url}/auth/v1/signup`, { method: 'POST', headers: { apikey: key, 'content-type': 'application/json' }, body: JSON.stringify({ email: `${randomBytes(6).toString('hex')}@players.invalid`, password: a.password }) });
    check('direct sign-up is switched off', signup.status >= 400, 'Turn off "Allow new users to sign up".');
    const next = `gou-${randomBytes(6).toString('hex')}`;
    const R = await player({ action: 'recover', name: a.name, code: A.recoveryCode, password: next });
    check('the recovery code sets a new password', !!R.session, R.error);
    if (R.session) a.password = next;
    const old = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, { method: 'POST', headers: { apikey: key, 'content-type': 'application/json' }, body: JSON.stringify({ refresh_token: A.session.refresh_token }) });
    check('recovery logs out the other devices', old.status >= 400, old.status);
    let last = { status: 0, error: '' };
    for (let i = 0; i < 6; i++) last = await player({ action: 'login', name: b.name, password: 'wrong-guess' });
    check('six wrong passwords lock the player', last.error === 'locked', last);
    // Unlock again so that the player can be removed.
    const next2 = `yu-${randomBytes(6).toString('hex')}`;
    if ((await player({ action: 'recover', name: b.name, code: B.recoveryCode, password: next2 })).session) b.password = next2;
  }
} finally {
  for (const p of made) check(`remove test player ${p.name}`, (await player({ action: 'remove', name: p.name, password: p.password })).removed === true);
}
console.log(failed ? `${failed} check(s) FAILED` : 'All checks passed.');
process.exit(failed ? 1 : 0);
