/** Everything drawn with HTML on top of the game: task bar, dialogue, menus. Accounts are in accounts.ts. */
import type { Account } from '../core/accounts';
import { t } from '../core/i18n';
import type { SyncStatus } from '../core/sync';
import { artUrl } from '../game/art';
import { h } from './dom';
import { otherLanguage, switchLanguage } from './language';
import { hush, sfx, soundOn, speak, toggleSound } from './sound';
import type { StoryInfo } from './stories';

export const root = () => document.getElementById('ui')!;
export const pic = (key: string, className = '') => h('img', { src: artUrl(key), alt: '', className, draggable: false });
export const button = (label: string, onclick: () => void, className = 'btn') =>
  h('button', { type: 'button', className, onclick: () => { sfx.tap(); onclick(); } }, label);

export function modal(title: string, ...children: (Node | string | null)[]) {
  const box = h('div', { className: 'card', role: 'dialog', ariaModal: 'true', ariaLabel: title }, h('h2', {}, title), ...children);
  const veil = h('div', { className: 'veil' }, box);
  root().append(veil);
  box.querySelector<HTMLElement>('input, textarea, button')?.focus();
  return { box, close: () => veil.remove() };
}

// ---------- In the game ----------

export interface HudActions { hint: () => void; /** The texts of the map must be drawn again. */ language?: () => void; replay: () => void; stories: () => void; leave: () => void; exportCode: () => Promise<string> }

const cloudText = (s: SyncStatus): string => ({
  saving: t('正在存到云端……', 'Saving to the cloud...'), saved: t('已存到云端', 'Saved to the cloud'), offline: t('没有网络，先存在这台设备', 'No internet: saved on this device for now'),
  'signed-out': t('登录过期了，请退出后重新登录', 'Login expired: please leave and log in again'), 'too-new': t('游戏有新版本，请刷新网页', 'There is a new version: please reload the page'), server: t('云端暂时没反应，先存在这台设备', 'The cloud is not answering: saved on this device for now'),
})[s];

export class Hud<T = unknown> {
  private task = h('span', { className: 'task-text' });
  private icon = h('img', { alt: '', className: 'task-icon' });
  private candy = h('span', {});
  private saved = h('span', { className: 'saved', ariaLive: 'off' });
  private el!: HTMLElement;
  private timer = 0;

  constructor(private account: Account, private story: StoryInfo<T>, private actions: HudActions) { this.build(); }

  /** Again after a change of language. */
  private build() {
    this.saved.textContent = this.account.cloud ? cloudText(this.cloudStatus) : t('已自动保存', 'Saved');
    const sound = button(soundOn() ? t('声音：开', 'Sound: on') : t('声音：关', 'Sound: off'), () => { sound.textContent = toggleSound() ? t('声音：开', 'Sound: on') : t('声音：关', 'Sound: off'); }, 'chip');
    this.el = h('div', { className: 'hud' },
      h('button', { type: 'button', className: 'task', title: this.story.help(), onclick: () => { sfx.tap(); this.actions.hint(); } }, this.icon, h('span', { role: 'status' }, this.task)),
      h('div', { className: 'side' },
        h('span', { className: 'chip candy' }, pic(this.story.candy), this.candy), sound,
        button(t('贴纸', 'Stickers'), () => this.stickers(), 'chip'), button(t('菜单', 'Menu'), () => this.menu(), 'chip')),
      this.saved);
    root().replaceChildren(this.el);
  }

  private save!: T;
  update(s: T) {
    this.save = s;
    const o = this.story.objective(s);
    this.task.textContent = o.need ? `${o.text}  ${o.have} / ${o.need}` : o.text;
    this.icon.src = artUrl(this.story.icon(s));
    const c = this.story.candies(s);
    this.candy.textContent = `${c.have} / ${c.total}`;
    if (!this.account.cloud) this.flash();
  }

  private flash() {
    this.saved.classList.add('show');
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.saved.classList.remove('show'), 900);
  }

  private cloudStatus: SyncStatus = 'saving';
  /** Only for cloud players. Problems stay on screen; success is shown briefly. */
  cloud(status: SyncStatus) {
    this.cloudStatus = status;
    if (status === 'saving') return;
    this.saved.textContent = cloudText(status);
    this.flash();
    if (status !== 'saved') clearTimeout(this.timer);
  }

  /** Hidden during dialogue and cutscenes, so the menu cannot interrupt them. */
  visible(show: boolean) { this.el.classList.toggle('hidden', !show); }

  private stickers() {
    const m = modal(t(`${this.account.name}的贴纸册`, `${this.account.name}’s stickers`),
      h('div', { className: 'stickers' }, ...this.story.stickers().map((s) => {
        const got = this.story.earned(this.save).includes(s.id);
        return h('figure', { className: got ? 'got' : '' }, pic(s.art), h('figcaption', {}, got ? s.name : s.how));
      })), h('div', { className: 'row' }, button(t('回到游戏', 'Back to the game'), () => m.close())));
  }

  private menu() {
    const cloud = !!this.account.cloud;
    const m = modal(t('菜单', 'Menu'), cloud ? h('p', { className: 'note' }, cloudText(this.cloudStatus)) : null, h('div', { className: 'stack' },
      button(t('回到游戏', 'Back to the game'), () => m.close()),
      button(otherLanguage(), () => { m.close(); switchLanguage(); this.build(); this.update(this.save); this.actions.language?.(); }, 'btn quiet'),
      button(t('重新玩这个故事', 'Play the story again'), () => { m.close(); this.confirmReplay(); }, 'btn quiet'),
      button(t('换一个故事', 'Choose another story'), () => { m.close(); this.actions.stories(); }, 'btn quiet'),
      button(t('存档码（换设备用）', 'Save code (for another device)'), () => { m.close(); void this.code(); }, 'btn quiet'),
      button(cloud ? t('退出，换一个玩家', 'Log out, change player') : t('换一个玩家', 'Change player'), () => { m.close(); this.actions.leave(); }, 'btn quiet')));
  }

  private confirmReplay() {
    const m = modal(t('从头再玩一次？', 'Start again?'), h('p', {}, this.story.again()),
      h('div', { className: 'row' }, button(t('从头玩', 'Start again'), () => { m.close(); this.actions.replay(); }), button(t('不用了', 'No, thanks'), () => m.close(), 'btn quiet')));
  }

  private async code() {
    const text = h('textarea', { rows: 5, readOnly: true, value: await this.actions.exportCode(), ariaLabel: t('存档码', 'Save code') });
    const copy = button(t('复制', 'Copy'), () => {
      text.select();
      navigator.clipboard.writeText(text.value).then(() => { copy.textContent = t('已复制', 'Copied'); }, () => { copy.textContent = t('请手动复制', 'Please copy by hand'); });
    });
    const m = modal(t('存档码', 'Save code'), h('p', {}, t('在另一台设备上选“用存档码继续”，贴上这段文字。以后两边的进度各自保存，不会同步。', 'On the other device choose “Use a save code” and paste this text. After that, each device keeps its own progress.')),
      text, h('div', { className: 'row' }, copy, button(t('关闭', 'Close'), () => m.close(), 'btn quiet')));
  }
}

export const modalOpen = () => !!document.querySelector('.veil, .talk');

/** Shows lines one by one; a tap (or Enter/Space) moves on. */
export async function talk(art: string, name: string, lines: string[], pitch = 1.1): Promise<void> {
  const text = h('p', { className: 'say' });
  const next = h('button', { type: 'button', className: 'btn' }, t('继续', 'Next'));
  const face = pic(art);
  const box = h('div', { className: 'talk', role: 'dialog', ariaLabel: name }, face, h('div', {}, h('strong', {}, name), text), next);
  root().append(box);
  next.focus();
  for (const line of lines) {
    text.textContent = line;
    // Start the little nod again for every line.
    face.className = '';
    void face.offsetWidth;
    face.className = 'speak';
    speak(line, pitch);
    await new Promise<void>((done) => { box.onclick = () => { sfx.tap(); done(); }; });
  }
  hush();
  box.remove();
}

export function choose<T extends string>(question: string, options: { id: T; art: string; label: string }[]): Promise<T> {
  speak(question);
  return new Promise((done) => {
    const m = modal(question, h('div', { className: 'choices' }, ...options.map((o) =>
      h('button', { type: 'button', className: 'choice', onclick: () => { sfx.tap(); hush(); m.close(); done(o.id); } }, pic(o.art), o.label))));
  });
}

export function toast(art: string, text: string) {
  document.querySelector('.toast')?.remove();
  const el = h('div', { className: 'toast', role: 'status' }, pic(art), text);
  root().append(el);
  setTimeout(() => el.remove(), 2800);
}

/** A line of help that stays until the returned function is called. */
export function hint(text: string): () => void {
  speak(text);
  const el = h('div', { className: 'hint', role: 'status' }, text);
  root().append(el);
  return () => el.remove();
}

export function fatal(message: string) {
  root().replaceChildren(h('div', { className: 'veil' }, h('div', { className: 'card' }, h('h2', {}, t('打不开游戏', 'The game cannot start')), h('p', {}, message),
    button(t('再试一次', 'Try again'), () => location.reload()))));
}
