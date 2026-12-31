/**
 * Players kept in this browser's localStorage. A player can also have a copy in the cloud; then this
 * is the working copy, so the game goes on without a network. Passwords are never stored here.
 *
 * Every method returns a promise, but the write to localStorage happens before the method returns, so
 * a save made while the page is closing is not lost.
 */
import { t } from './i18n';
import { mergeProgress, newProgress, sanitizeProgress, type Progress } from './progress';

export const STORAGE_KEY = 'story-town:v3';
/** Read once to convert old players, newest first. Never changed or removed, so they double as a backup. */
export const OLD_STORAGE_KEYS = ['story-town:v2', 'story-town:v1'] as const;
export const MAX_ACCOUNTS = 6;
export const MAX_NAME = 8;
export const AVATARS = ['otter', 'pig-straw', 'pig-wood', 'pig-brick', 'wolf', 'candy'] as const;
export type Avatar = (typeof AVATARS)[number];

/** `pending`: this device has progress that the cloud does not have yet. */
export interface CloudLink { id: string; pending: boolean }

export interface Account {
  id: string;
  name: string;
  avatar: Avatar;
  createdAt: number;
  updatedAt: number;
  save: Progress;
  cloud: CloudLink | null;
}

export interface CloudPlayer { id: string; name: string; avatar: Avatar; save: Progress }

export type KV = Pick<Storage, 'getItem' | 'setItem'>;
export class AccountError extends Error {}

const CODE_PREFIX = 'ST1.';

export function cleanName(raw: string): string {
  const name = [...raw.replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, MAX_NAME).join('').trim();
  if (!name) throw new AccountError(t('先给自己取个名字吧！', 'Please choose a name first!'));
  return name;
}

export const cleanAvatar = (v: unknown): Avatar => (AVATARS.includes(v as Avatar) ? (v as Avatar) : 'otter');

function parseAccount(raw: unknown): Account | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const a = raw as Record<string, unknown>;
  if (typeof a.id !== 'string' || !a.id || typeof a.name !== 'string') return null;
  let name: string;
  try { name = cleanName(a.name); } catch { return null; }
  const time = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  const cloud = a.cloud as Partial<CloudLink> | null | undefined;
  return {
    id: a.id, name, avatar: cleanAvatar(a.avatar),
    createdAt: time(a.createdAt), updatedAt: time(a.updatedAt), save: sanitizeProgress(a.save),
    // When in doubt, assume there is something to upload.
    cloud: typeof cloud?.id === 'string' && cloud.id ? { id: cloud.id, pending: cloud.pending !== false } : null,
  };
}

export class AccountStore {
  /** False once a write fails (private mode, storage full); play goes on in memory. */
  persistent = true;
  private memory: Account[] = [];

  constructor(private kv: KV | null, private now: () => number = Date.now,
    private newId: () => string = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`) {
    if (!kv) this.persistent = false;
  }

  /** Always re-reads storage, so two open tabs do not wipe each other's accounts. */
  private read(): Account[] {
    if (!this.kv || !this.persistent) return this.memory;
    try {
      const data: unknown = JSON.parse([STORAGE_KEY, ...OLD_STORAGE_KEYS].map((k) => this.kv!.getItem(k)).find((v) => v !== null) ?? '{}');
      const list = (data as { accounts?: unknown } | null)?.accounts;
      this.memory = Array.isArray(list) ? list.map(parseAccount).filter((a): a is Account => !!a) : [];
    } catch {
      this.memory = [];
    }
    return this.memory;
  }

  private write(accounts: Account[]): void {
    this.memory = accounts;
    if (!this.kv || !this.persistent) return;
    try {
      this.kv.setItem(STORAGE_KEY, JSON.stringify({ version: 3, accounts }));
    } catch {
      this.persistent = false;
    }
  }

  private change(id: string, edit: (a: Account) => Account): boolean {
    const accounts = this.read();
    if (!accounts.some((a) => a.id === id)) return false;
    this.write(accounts.map((a) => (a.id === id ? edit(a) : a)));
    return true;
  }

  async list(): Promise<Account[]> { return this.read(); }

  async get(id: string): Promise<Account | null> { return this.read().find((a) => a.id === id) ?? null; }

  async create(rawName: string, avatar: Avatar, save: Progress = newProgress()): Promise<Account> {
    const accounts = this.read();
    const name = cleanName(rawName);
    if (accounts.length >= MAX_ACCOUNTS) throw new AccountError(t(`最多只能有 ${MAX_ACCOUNTS} 个玩家哦。`, `There can be at most ${MAX_ACCOUNTS} players.`));
    if (accounts.some((a) => a.name === name)) throw new AccountError(t('这个名字已经有人用啦，换一个吧！', 'That name is taken. Try another one!'));
    const time = this.now();
    const account: Account = { id: this.newId(), name, avatar, createdAt: time, updatedAt: time, save, cloud: null };
    this.write([...accounts, account]);
    return account;
  }

  /**
   * Returns false when the account no longer exists (deleted in another tab). What is already stored is
   * merged in, so a second tab that is behind cannot take candies or stickers away.
   */
  async updateSave(id: string, save: Progress): Promise<boolean> {
    return this.change(id, (a) => ({
      ...a, save: mergeProgress(save, a.save), updatedAt: this.now(), cloud: a.cloud && { ...a.cloud, pending: true },
    }));
  }

  async setPending(id: string, pending: boolean): Promise<void> {
    this.change(id, (a) => (a.cloud ? { ...a, cloud: { ...a.cloud, pending } } : a));
  }

  /**
   * Keep a cloud player on this device after logging in. Progress already here - an earlier copy of the
   * same player, or the local player `from` that is being moved to the cloud - is merged, never dropped.
   * The six-player limit does not apply, so logging in always works.
   */
  async attach(player: CloudPlayer, from?: string): Promise<Account> {
    const accounts = this.read();
    const old = accounts.filter((a) => a.cloud?.id === player.id || (a.id === from && !a.cloud));
    const time = this.now();
    const account: Account = {
      id: old[0]?.id ?? this.newId(), name: player.name, avatar: player.avatar, createdAt: old[0]?.createdAt ?? time, updatedAt: time,
      save: old.reduce((save, a) => mergeProgress(save, a.save), player.save),
      cloud: { id: player.id, pending: old.length > 0 },
    };
    const at = accounts.findIndex((a) => old.includes(a));
    const rest = accounts.filter((a) => !old.includes(a));
    rest.splice(at < 0 ? rest.length : at, 0, account);
    this.write(rest);
    return account;
  }

  async remove(id: string): Promise<void> { this.write(this.read().filter((a) => a.id !== id)); }

  async exportCode(id: string): Promise<string> {
    const a = await this.get(id);
    if (!a) throw new AccountError(t('找不到这个玩家。', 'This player cannot be found.'));
    const bytes = new TextEncoder().encode(JSON.stringify({ name: a.name, avatar: a.avatar, save: a.save }));
    return CODE_PREFIX + btoa(String.fromCharCode(...bytes));
  }

  /** Always adds a new account; never overwrites one that is already here. */
  async importCode(code: string): Promise<Account> {
    let parsed: Account | null = null;
    try {
      const text = code.replace(/\s+/g, '');
      if (!text.startsWith(CODE_PREFIX) || text.length > 10_000) throw new Error('bad code');
      const bytes = Uint8Array.from(atob(text.slice(CODE_PREFIX.length)), (c) => c.charCodeAt(0));
      parsed = parseAccount({ ...JSON.parse(new TextDecoder().decode(bytes)), id: 'import' });
    } catch { /* reported below */ }
    if (!parsed) throw new AccountError(t('这个存档码不对，请检查一下。', 'This save code is not right. Please check it.'));
    const names = new Set(this.read().map((a) => a.name));
    let name = parsed.name;
    for (let n = 2; names.has(name); n++) name = `${[...parsed.name].slice(0, MAX_NAME - 1).join('')}${n}`;
    return this.create(name, parsed.avatar, parsed.save);
  }
}
