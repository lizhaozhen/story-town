/** Player accounts kept in this browser's localStorage. There is no server. */
import { newSave, sanitizeSave, type Save } from './story';

export const STORAGE_KEY = 'story-town:v1';
export const MAX_ACCOUNTS = 6;
export const MAX_NAME = 8;
export const AVATARS = ['otter', 'pig-straw', 'pig-wood', 'pig-brick', 'wolf', 'candy'] as const;
export type Avatar = (typeof AVATARS)[number];

export interface Account {
  id: string;
  name: string;
  avatar: Avatar;
  createdAt: number;
  updatedAt: number;
  save: Save;
}

export type KV = Pick<Storage, 'getItem' | 'setItem'>;
export class AccountError extends Error {}

const CODE_PREFIX = 'ST1.';

export function cleanName(raw: string): string {
  const name = [...raw.replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, MAX_NAME).join('').trim();
  if (!name) throw new AccountError('先给自己取个名字吧！');
  return name;
}

function parseAccount(raw: unknown): Account | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const a = raw as Record<string, unknown>;
  if (typeof a.id !== 'string' || !a.id || typeof a.name !== 'string') return null;
  let name: string;
  try { name = cleanName(a.name); } catch { return null; }
  const time = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  return {
    id: a.id, name,
    avatar: AVATARS.includes(a.avatar as Avatar) ? (a.avatar as Avatar) : 'otter',
    createdAt: time(a.createdAt), updatedAt: time(a.updatedAt), save: sanitizeSave(a.save),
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
  list(): Account[] {
    if (!this.kv || !this.persistent) return this.memory;
    try {
      const data: unknown = JSON.parse(this.kv.getItem(STORAGE_KEY) ?? '{}');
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
      this.kv.setItem(STORAGE_KEY, JSON.stringify({ version: 1, accounts }));
    } catch {
      this.persistent = false;
    }
  }

  get(id: string): Account | null {
    return this.list().find((a) => a.id === id) ?? null;
  }

  create(rawName: string, avatar: Avatar, save: Save = newSave()): Account {
    const accounts = this.list();
    const name = cleanName(rawName);
    if (accounts.length >= MAX_ACCOUNTS) throw new AccountError(`最多只能有 ${MAX_ACCOUNTS} 个玩家哦。`);
    if (accounts.some((a) => a.name === name)) throw new AccountError('这个名字已经有人用啦，换一个吧！');
    const t = this.now();
    const account: Account = { id: this.newId(), name, avatar, createdAt: t, updatedAt: t, save };
    this.write([...accounts, account]);
    return account;
  }

  /** Returns false when the account no longer exists (deleted in another tab). */
  updateSave(id: string, save: Save): boolean {
    const accounts = this.list();
    if (!accounts.some((a) => a.id === id)) return false;
    this.write(accounts.map((a) => (a.id === id ? { ...a, save, updatedAt: this.now() } : a)));
    return true;
  }

  remove(id: string): void {
    this.write(this.list().filter((a) => a.id !== id));
  }

  exportCode(id: string): string {
    const a = this.get(id);
    if (!a) throw new AccountError('找不到这个玩家。');
    const bytes = new TextEncoder().encode(JSON.stringify({ name: a.name, avatar: a.avatar, save: a.save }));
    return CODE_PREFIX + btoa(String.fromCharCode(...bytes));
  }

  /** Always adds a new account; never overwrites one that is already here. */
  importCode(code: string): Account {
    let parsed: Account | null = null;
    try {
      const text = code.replace(/\s+/g, '');
      if (!text.startsWith(CODE_PREFIX) || text.length > 10_000) throw new Error('bad code');
      const bytes = Uint8Array.from(atob(text.slice(CODE_PREFIX.length)), (c) => c.charCodeAt(0));
      parsed = parseAccount({ ...JSON.parse(new TextDecoder().decode(bytes)), id: 'import' });
    } catch { /* reported below */ }
    if (!parsed) throw new AccountError('这个存档码不对，请检查一下。');
    const names = new Set(this.list().map((a) => a.name));
    let name = parsed.name;
    for (let n = 2; names.has(name); n++) name = `${[...parsed.name].slice(0, MAX_NAME - 1).join('')}${n}`;
    return this.create(name, parsed.avatar, parsed.save);
  }
}
