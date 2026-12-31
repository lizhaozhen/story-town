/** The only file that talks to Supabase: logging in through the "player" function, and one player's row. */
import type { SupabaseClient } from '@supabase/supabase-js';
import { cleanAvatar, type Avatar, type CloudPlayer, type KV } from '../core/accounts';
import { isFromNewerGame, sanitizeProgress, type Progress } from '../core/progress';
import { CloudError, type CloudApi } from '../core/sync';
import { publicKey } from './key';

const AUTH_KEY = 'story-town:auth';
/** Which cloud player is logged in here. Also readable without a network, unlike an expired session. */
const PLAYER_KEY = 'story-town:player';

type KeyStore = KV & Pick<Storage, 'removeItem'>;
interface Answer {
  session?: { access_token: string; refresh_token: string } | null;
  player?: { id: string; name: string; avatar: string; progress: unknown };
  recoveryCode?: string;
  error?: string;
  seconds?: number;
}
export interface LoggedIn { player: CloudPlayer; recoveryCode?: string }

export class Cloud {
  private client: Promise<SupabaseClient> | undefined;

  constructor(private url: string, private key: string, private storage: KeyStore | null, private fetcher: typeof fetch = (...a) => fetch(...a)) {
    publicKey(key);
  }

  /** Loaded only when it is needed, so the title screen does not wait for it. */
  private supabase(): Promise<SupabaseClient> {
    this.client ??= import('@supabase/supabase-js').then(({ createClient }) => {
      const client = createClient(this.url, this.key, {
        auth: { storageKey: AUTH_KEY, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, ...(this.storage ? { storage: this.storage } : {}) },
        global: { fetch: this.fetcher },
      });
      // Logged out by the server: the password was changed or the player removed.
      client.auth.onAuthStateChange((event) => { if (event === 'SIGNED_OUT') this.remember(null); });
      return client;
    });
    this.client.catch(() => { this.client = undefined; });
    return this.client;
  }

  private remember(id: string | null): void {
    try { if (id) this.storage?.setItem(PLAYER_KEY, id); else this.storage?.removeItem(PLAYER_KEY); } catch { /* storage blocked */ }
  }

  /** The cloud player who is logged in on this device, or null. */
  current(): string | null {
    try { return this.storage?.getItem(PLAYER_KEY) ?? null; } catch { return null; }
  }

  private async ask(body: Record<string, unknown>): Promise<Answer> {
    let res: Response;
    let answer: Answer;
    try {
      res = await this.fetcher(`${this.url}/functions/v1/player`, {
        method: 'POST', headers: { 'content-type': 'application/json', apikey: this.key }, body: JSON.stringify(body),
      });
      answer = await res.json();
    } catch {
      throw new CloudError('offline');
    }
    if (!res.ok || answer.error) throw new CloudError(answer.error ?? 'server', answer.seconds);
    return answer;
  }

  private async enter(answer: Answer): Promise<LoggedIn> {
    const { session, player, recoveryCode } = answer;
    if (!session || !player) throw new CloudError('server');
    if (isFromNewerGame(player.progress)) throw new CloudError('too-new');
    const client = await this.supabase().catch(() => { throw new CloudError('offline'); });
    if (this.current() !== player.id) await this.logout();
    const { error } = await client.auth.setSession(session);
    if (error) throw new CloudError('server');
    this.remember(player.id);
    return { player: { id: player.id, name: player.name, avatar: cleanAvatar(player.avatar), save: sanitizeProgress(player.progress) }, recoveryCode };
  }

  async create(name: string, password: string, avatar: Avatar, save: Progress): Promise<LoggedIn> {
    return this.enter(await this.ask({ action: 'create', name, password, avatar, progress: save }));
  }
  async login(name: string, password: string): Promise<LoggedIn> { return this.enter(await this.ask({ action: 'login', name, password })); }
  async recover(name: string, code: string, password: string): Promise<LoggedIn> {
    return this.enter(await this.ask({ action: 'recover', name, code, password }));
  }
  async newCode(name: string, password: string): Promise<string> {
    return (await this.ask({ action: 'new-code', name, password })).recoveryCode ?? '';
  }
  async removePlayer(id: string, name: string, password: string): Promise<void> {
    await this.ask({ action: 'remove', name, password });
    if (this.current() === id) await this.logout();
  }

  /** Logs out on this device only. Also works without a network. */
  async logout(): Promise<void> {
    this.remember(null);
    try {
      await (await this.supabase()).auth.signOut({ scope: 'local' });
    } catch { /* offline: forget the session below */ }
    try { this.storage?.removeItem(AUTH_KEY); } catch { /* storage blocked */ }
  }

  /** Read and write the row of one player. Row Level Security allows no other row. */
  api(id: string): CloudApi {
    const ready = async () => {
      const client = await this.supabase().catch(() => { throw new CloudError('offline'); });
      const { data, error } = await client.auth.getSession();
      if (error?.name === 'AuthRetryableFetchError') throw new CloudError('offline');
      if (data.session?.user.id !== id) throw new CloudError('signed-out');
      return client;
    };
    const check = (error: { message: string; code?: string } | null, status: number) => {
      if (!error) return;
      if (status === 0 || status >= 500) throw new CloudError('offline');
      if (status === 401 || status === 403) throw new CloudError('signed-out');
      throw new Error(`${status} ${error.code ?? ''} ${error.message}`);
    };
    return {
      load: async () => {
        const { data, error, status } = await (await ready()).from('players').select('progress, revision').eq('id', id).retry(false).maybeSingle();
        check(error, status);
        if (!data) throw new CloudError('signed-out');
        if (isFromNewerGame(data.progress)) throw new CloudError('too-new');
        return { save: sanitizeProgress(data.progress), revision: data.revision };
      },
      write: async (save, revision) => {
        const { data, error, status } = await (await ready()).from('players').update({ progress: save }).eq('id', id).eq('revision', revision).select('revision');
        check(error, status);
        return data?.[0]?.revision ?? null;
      },
    };
  }
}
