/**
 * A small stand-in for Supabase, for tests and `npm run dev:cloud`. The database is real Postgres
 * (PGlite) running our real migration, and the "player" function is the real one. Supabase Auth and
 * the REST gateway are imitated, only as far as the game uses them. Nothing is kept after it stops.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { handle } from '../supabase/functions/player/index.ts';

export const FAKE_KEY = 'sb_publishable_local_test';
const SECRET = 'fake-secret-for-tests';
const b64 = (v: unknown) => Buffer.from(JSON.stringify(v)).toString('base64url');
const json = (status: number, body: unknown) => new Response(status === 204 ? null : JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' },
});

export async function fakeSupabase(url = 'http://fake.test') {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users (id uuid primary key, email text unique);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated, service_role;
    -- As in new projects: no role can read or write a new table until a migration grants it.
    alter default privileges in schema public grant truncate, references, trigger on tables to anon, authenticated, service_role;`);
  const migrations = new URL('../supabase/migrations/', import.meta.url);
  for (const file of readdirSync(migrations).sort()) await db.exec(readFileSync(new URL(file, migrations), 'utf8'));

  const passwords = new Map<string, string>();
  const sessions = new Map<string, { user: string; id: string }>();
  let signInCalls = 0;

  /** Run SQL the way the REST gateway does: as the caller's database role. */
  const as = <T>(role: string, sub: string, sql: string, params: unknown[] = []) => db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.sub', $1, true)`, [sub]);
    await tx.exec(`set local role ${role}`);
    return (await tx.query<T>(sql, params)).rows;
  });
  const tokens = (user: string, id: string = randomUUID()) => {
    const refresh = randomUUID();
    sessions.set(refresh, { user, id });
    const now = Math.floor(Date.now() / 1000);
    const u = { id: user, aud: 'authenticated', role: 'authenticated' };
    return { access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: user, sid: id, exp: now + 3600, iat: now, role: 'authenticated' })}.${b64('sig')}`,
      refresh_token: refresh, token_type: 'bearer', expires_in: 3600, expires_at: now + 3600, user: u };
  };

  async function serve(req: Request): Promise<Response> {
    const { pathname: path, searchParams: q } = new URL(req.url);
    if (req.method === 'OPTIONS') return json(200, {});
    if (path === '/functions/v1/player') return handle(req, { url, secret: SECRET, fetch: fetcher });
    const admin = req.headers.get('apikey') === SECRET;
    const bearer = req.headers.get('authorization')?.replace('Bearer ', '') ?? '';
    let claims: { sub?: string; sid?: string } = {};
    try { claims = JSON.parse(Buffer.from(bearer.split('.')[1], 'base64url').toString()); } catch { /* not logged in */ }
    const alive = [...sessions.values()].some((s) => s.id === claims.sid);
    const text = await req.text();
    const body = text ? JSON.parse(text) : {};

    if (path.startsWith('/auth/v1/admin/users')) {
      if (!admin) return json(403, { code: 'no_admin' });
      const id = path.split('/')[5];
      if (req.method === 'POST') {
        const made = randomUUID();
        await db.query('insert into auth.users values ($1, $2)', [made, body.email]);
        passwords.set(body.email, body.password);
        return json(200, { id: made });
      }
      const [user] = (await db.query<{ email: string }>('select email from auth.users where id = $1', [id])).rows;
      if (req.method === 'PUT') { passwords.set(user.email, body.password); return json(200, { id }); }
      await db.query('delete from auth.users where id = $1', [id]);
      for (const [k, s] of sessions) if (s.user === id) sessions.delete(k);
      return json(200, {});
    }
    if (path === '/auth/v1/token') {
      if (q.get('grant_type') === 'refresh_token') {
        const s = sessions.get(body.refresh_token);
        if (!s) return json(400, { error_code: 'refresh_token_not_found', msg: 'Invalid Refresh Token' });
        sessions.delete(body.refresh_token);
        return json(200, tokens(s.user, s.id));
      }
      signInCalls++;
      if (passwords.get(body.email) !== body.password) return json(400, { error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
      const [user] = (await db.query<{ id: string }>('select id from auth.users where email = $1', [body.email])).rows;
      return json(200, tokens(user.id));
    }
    if (path === '/auth/v1/user') return alive ? json(200, { id: claims.sub, aud: 'authenticated', role: 'authenticated' }) : json(403, { error_code: 'session_not_found', msg: 'gone' });
    if (path === '/auth/v1/logout') {
      const others = q.get('scope') === 'others';
      for (const [k, s] of sessions) if (s.user === claims.sub && (others ? s.id !== claims.sid : s.id === claims.sid)) sessions.delete(k);
      return json(204, null);
    }

    const role = admin ? 'service_role' : claims.sub ? 'authenticated' : 'anon';
    const sub = claims.sub ?? '';
    try {
      if (path.startsWith('/rest/v1/rpc/')) {
        const names = Object.keys(body);
        const [row] = await as<{ r: unknown }>(role, sub, `select public.${path.split('/').pop()!.replace(/\W/g, '')}(${names.map((n, i) => `${n.replace(/\W/g, '')} => $${i + 1}`).join(', ')}) as r`, Object.values(body));
        return json(200, row.r === '' ? null : row.r);
      }
      if (path === '/rest/v1/players') {
        const where: string[] = ['true'];
        const params: unknown[] = [];
        for (const k of ['id', 'revision']) if (q.has(k)) { params.push(q.get(k)!.replace('eq.', '')); where.push(`${k} = $${params.length}`); }
        const cols = (q.get('select') ?? '*').replace(/[^\w,*]/g, '');
        if (req.method === 'GET') return json(200, await as(role, sub, `select ${cols} from public.players where ${where.join(' and ')}`, params));
        if (req.method === 'PATCH') {
          const set = Object.entries(body).map(([k, v]) => { params.push(v); return `${k.replace(/\W/g, '')} = $${params.length}`; });
          return json(200, await as(role, sub, `update public.players set ${set.join(', ')} where ${where.join(' and ')} returning ${cols}`, params));
        }
      }
    } catch (e) {
      return json((e as { code?: string }).code === '42501' ? (sub ? 403 : 401) : 400, { code: (e as { code?: string }).code, message: (e as Error).message });
    }
    return json(404, { message: path });
  }
  const fetcher: typeof fetch = (input, init) => serve(new Request(input as RequestInfo, init));
  return { url, db, as, fetch: fetcher, serve, signInCalls: () => signInCalls, close: () => db.close() };
}
