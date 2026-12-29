import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { setLang } from '../src/core/i18n';
import { QUESTS, newSave, objective, startGather } from '../src/core/story';
import { suggestPassword } from '../src/cloud/password';
import { weakPassword } from '../supabase/functions/player/index';

const files = (readdirSync('src', { recursive: true }) as string[]).filter((f) => f.endsWith('.ts'));
afterEach(() => setLang('zh'));

describe('two languages', () => {
  it('has English next to every Chinese text', () => {
    for (const f of files) {
      if (/i18n\.ts$|password\.ts$/.test(f)) continue;
      const code = readFileSync(`src/${f}`, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
        .replace(/\bt\((['`])(?:(?!\1)[\s\S])*\1, /g, '').replace(/zh: (\[[^\]]*\]|'[^']*'), en: |zh: \[[^\]]*\],\s*en: /g, '')
        .replace(/t\('English', '中文'\)|'中文'|unit: '.'/g, '');
      expect(code.split('\n').filter((l) => /\p{Script=Han}/u.test(l)), f).toEqual([]);
    }
  });

  it('has as many lines in both languages', () => {
    for (const q of QUESTS) for (const k of ['hello', 'ready', 'built'] as const) expect(q[k].en.length).toBe(q[k].zh.length);
  });

  it('switches the task text', () => {
    expect(objective(startGather(newSave())).text).toBe('帮呼呼找稻草');
    setLang('en');
    expect(objective(startGather(newSave())).text).toBe('Find straw for Snoozy');
  });

  it('suggests strong English passwords too', () => {
    setLang('en');
    for (let i = 0; i < 300; i++) { const s = suggestPassword(); expect(s.password).toMatch(/^[a-z]+-[a-z]+-\d{4}$/); expect(weakPassword(s.password, 'Mimi'), s.password).toBe(false); }
  });
});
