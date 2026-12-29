/**
 * Supabase Edge Function "player": create, login, recover, new-code and remove.
 *
 * Players only know a name and a password, but Supabase Auth logs in with an e-mail address. So every
 * player gets a random hidden address that receives no mail. This function finds it by name, and counts
 * wrong passwords per player. The address is never sent out before a correct login, so the password
 * cannot be guessed by calling Supabase Auth directly.
 *
 * One file without imports, so it can be pasted into the Dashboard. The secret key comes from Supabase's
 * own environment and must never be written here.
 */
declare const Deno: undefined | { env: { get(name: string): string | undefined }; serve(h: (r: Request) => Promise<Response>): void };

export interface Env { url: string; secret: string; fetch: typeof fetch }

class Refused extends Error {
  code: string;
  status: number;
  seconds: number;
  constructor(code: string, status = 400, seconds = 0) { super(code); this.code = code; this.status = status; this.seconds = seconds; }
}

const AVATARS = ['otter', 'pig-straw', 'pig-wood', 'pig-brick', 'wolf', 'candy'];
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info',
  'access-control-allow-methods': 'POST, OPTIONS',
};
const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'no-store' } });

export const nameKey = (name: string) => name.normalize('NFKC').toLowerCase();

function readName(v: unknown): string {
  const name = typeof v === 'string' ? v : '';
  const clean = name.replace(/[\p{C}\s]+/gu, ' ').trim();
  if (!clean || clean !== name || [...clean].length > 8 || [...nameKey(clean)].length > 32) throw new Refused('name');
  return name;
}

const COMMON = ['password', 'qwertyui', 'qwerty', 'asdfghjk', 'iloveyou', 'abc123', 'abcd1234', 'aa123456', 'a1234567', '1qaz2wsx', 'woaini'];

/** Easy for a child to type is fine; easy to guess is not. */
export function weakPassword(password: string, name: string): boolean {
  if (!/^[\x21-\x7e]{8,64}$/.test(password)) return true;
  const p = password.toLowerCase();
  if (new Set(p).size < 4) return true;
  // 12345678, 87654321, abcdefgh
  const steps = [...p].slice(1).map((c, i) => c.charCodeAt(0) - p.charCodeAt(i));
  if (steps.filter((s) => s === 1).length >= p.length - 2 || steps.filter((s) => s === -1).length >= p.length - 2) return true;
  // Birthdays: 20190512, 2019-05-12, 12052019
  const digits = p.replace(/[-./]/g, '');
  if (/^((19|20)\d\d(0[1-9]|1[0-2])([0-2]\d|3[01])|([0-2]\d|3[01])(0[1-9]|1[0-2])(19|20)\d\d|(0[1-9]|1[0-2])([0-2]\d|3[01])(19|20)\d\d)$/.test(digits)) return true;
  const key = nameKey(name);
  return COMMON.some((w) => p.replace(w, '').length <= 4) || (key.length >= 3 && p.replace(key, '').length <= 4 && p.includes(key));
}

function readPassword(v: unknown, name: string): string {
  if (typeof v !== 'string' || weakPassword(v, name)) throw new Refused('weak');
  return v;
}

/** 80 random bits, without letters that look alike. */
export function newRecoveryCode(): string {
  const letters = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const code = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => letters[b & 31]).join('');
  return code.match(/.{4}/g)!.join('-');
}

async function hashCode(code: unknown): Promise<string> {
  const text = (typeof code === 'string' ? code : '').slice(0, 100).toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

interface Tokens { access_token: string; refresh_token: string }

function backend(env: Env) {
  const call = (method: string, path: string, body?: unknown, token?: string) => env.fetch(`${env.url}${path}`, {
    method, body: body === undefined ? undefined : JSON.stringify(body),
    headers: { apikey: env.secret, 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
  });
  const must = async (what: string, res: Response) => {
    if (res.ok) return res;
    // Never log request bodies: they contain passwords.
    console.error(what, res.status, (await res.text()).slice(0, 300));
    throw new Refused('server', 502);
  };
  const rpc = async <T>(fn: string, args: Record<string, unknown>): Promise<T> => {
    const text = await (await must(fn, await call('POST', `/rest/v1/rpc/${fn}`, args))).text();
    return (text ? JSON.parse(text) : null) as T;
  };
  /** null: wrong password. */
  const signIn = async (email: string, password: string): Promise<Tokens | null> => {
    const res = await call('POST', '/auth/v1/token?grant_type=password', { email, password });
    if (res.status === 400) {
      const e = await res.json().catch(() => ({})) as { error_code?: string; code?: string };
      if ((e.error_code ?? e.code) === 'invalid_credentials') return null;
      console.error('sign-in', e);
      throw new Refused('server', 502);
    }
    if (res.status === 429) throw new Refused('busy', 429);
    const t = await (await must('sign-in', res)).json() as Tokens;
    return { access_token: t.access_token, refresh_token: t.refresh_token };
  };
  const weakOr = async (what: string, res: Response) => {
    if (res.status === 422 && (await res.clone().text()).includes('weak_password')) throw new Refused('weak');
    return must(what, res);
  };
  return {
    rpc, signIn,
    addUser: async (email: string, password: string) =>
      (await (await weakOr('add user', await call('POST', '/auth/v1/admin/users', { email, password, email_confirm: true }))).json() as { id: string }).id,
    setPassword: async (id: string, password: string) => { await weakOr('set password', await call('PUT', `/auth/v1/admin/users/${id}`, { password })); },
    removeUser: async (id: string) => { await must('remove user', await call('DELETE', `/auth/v1/admin/users/${id}`)); },
    endOtherSessions: async (token: string) => { await must('end sessions', await call('POST', '/auth/v1/logout?scope=others', undefined, token)); },
    player: async (id: string) =>
      ((await (await must('player', await call('GET', `/rest/v1/players?id=eq.${id}&select=id,name,avatar,progress`))).json()) as unknown[])[0],
  };
}

async function run(input: Record<string, unknown>, env: Env): Promise<Record<string, unknown>> {
  const api = backend(env);
  const name = readName(input.name);
  const key = nameKey(name);

  /** Checks name and password, and counts wrong ones. */
  const login = async () => {
    const password = typeof input.password === 'string' ? input.password.slice(0, 64) : '';
    const begun = await api.rpc<{ status: string; id: string; email: string; seconds?: number }>('player_begin_login', { p_key: key });
    if (begun.status === 'locked') throw new Refused('locked', 429, begun.seconds);
    // The same answer for an unknown name and a wrong password.
    if (begun.status !== 'ok') throw new Refused('wrong', 401);
    let session: Tokens | null;
    try {
      session = await api.signIn(begun.email, password);
    } catch (e) {
      await api.rpc('player_end_login', { p_id: begun.id, p_ok: false });
      throw e;
    }
    if (!session) throw new Refused('wrong', 401);
    await api.rpc('player_end_login', { p_id: begun.id, p_ok: true });
    return { id: begun.id, session };
  };

  switch (input.action) {
    case 'create': {
      const password = readPassword(input.password, name);
      if (!AVATARS.includes(input.avatar as string) || typeof input.progress !== 'object' || input.progress === null) throw new Refused('input');
      const free = await api.rpc<string>('player_can_create', { p_key: key });
      if (free !== 'ok') throw new Refused(free, free === 'taken' ? 409 : 429);
      const email = `${crypto.randomUUID()}@players.invalid`;
      const recoveryCode = newRecoveryCode();
      const id = await api.addUser(email, password);
      try {
        const made = await api.rpc<boolean>('player_create', {
          p_id: id, p_name: name, p_key: key, p_avatar: input.avatar, p_progress: input.progress, p_email: email, p_recovery: await hashCode(recoveryCode),
        });
        if (!made) throw new Refused('taken', 409);
      } catch (e) {
        await api.removeUser(id);
        throw e;
      }
      return { session: await api.signIn(email, password), player: await api.player(id), recoveryCode };
    }
    case 'login': {
      const { id, session } = await login();
      return { session, player: await api.player(id) };
    }
    case 'recover': {
      const password = readPassword(input.password, name);
      const found = await api.rpc<{ id: string; email: string } | null>('player_by_recovery', { p_key: key, p_hash: await hashCode(input.code) });
      if (!found) throw new Refused('code', 401);
      await api.setPassword(found.id, password);
      const recoveryCode = newRecoveryCode();
      await api.rpc('player_set_recovery', { p_id: found.id, p_hash: await hashCode(recoveryCode) });
      const session = await api.signIn(found.email, password);
      // Whoever knew the old password is logged out everywhere.
      if (session) await api.endOtherSessions(session.access_token);
      return { session, player: await api.player(found.id), recoveryCode };
    }
    case 'new-code': {
      const { id, session } = await login();
      const recoveryCode = newRecoveryCode();
      await api.rpc('player_set_recovery', { p_id: id, p_hash: await hashCode(recoveryCode) });
      return { session, player: await api.player(id), recoveryCode };
    }
    case 'remove': {
      const { id } = await login();
      await api.removeUser(id);
      return { removed: true };
    }
    default: throw new Refused('input');
  }
}

export async function handle(req: Request, env: Env): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return reply(405, { error: 'input' });
  try {
    const text = await req.text();
    if (text.length > 20_000) throw new Refused('input', 413);
    let input: unknown;
    try { input = JSON.parse(text); } catch { throw new Refused('input'); }
    if (typeof input !== 'object' || input === null) throw new Refused('input');
    return reply(200, await run(input as Record<string, unknown>, env));
  } catch (e) {
    if (e instanceof Refused) return reply(e.status, { error: e.code, seconds: e.seconds || undefined });
    console.error(e instanceof Error ? e.message : 'unknown error');
    return reply(500, { error: 'server' });
  }
}

if (typeof Deno !== 'undefined') {
  const get = (name: string) => Deno!.env.get(name) ?? '';
  const secret = (JSON.parse(get('SUPABASE_SECRET_KEYS') || '{}') as { default?: string }).default || get('SUPABASE_SERVICE_ROLE_KEY');
  Deno.serve((req) => handle(req, { url: get('SUPABASE_URL'), secret, fetch }));
}
