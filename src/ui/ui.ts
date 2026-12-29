/** Everything drawn with HTML on top of the game: accounts, task bar, dialogue, menus. */
import { AVATARS, AccountError, MAX_ACCOUNTS, MAX_NAME, type Account, type AccountStore, type Avatar } from '../core/accounts';
import { CANDY_TOTAL, currentQuest, objective, type Save, type Sticker } from '../core/story';
import { artUrl } from '../game/art';
import { h } from './dom';
import { hush, sfx, soundOn, speak, toggleSound } from './sound';

const root = () => document.getElementById('ui')!;
const pic = (key: string, className = '') => h('img', { src: artUrl(key), alt: '', className, draggable: false });
const button = (label: string, onclick: () => void, className = 'btn') =>
  h('button', { type: 'button', className, onclick: () => { sfx.tap(); onclick(); } }, label);

const STICKERS: { id: Sticker; art: string; name: string; how: string }[] = [
  { id: 'straw', art: 'house-straw', name: '稻草房', how: '帮呼呼盖房子' },
  { id: 'wood', art: 'house-wood', name: '木头房', how: '帮跳跳盖房子' },
  { id: 'brick', art: 'house-brick', name: '砖头房', how: '帮稳稳盖房子' },
  { id: 'wolf', art: 'wolf', name: '新朋友', how: '听完整个故事' },
  { id: 'candy', art: 'candy', name: '糖果大王', how: '找到 12 颗糖果' },
];

function modal(title: string, ...children: (Node | string | null)[]) {
  const box = h('div', { className: 'card', role: 'dialog', ariaModal: 'true', ariaLabel: title }, h('h2', {}, title), ...children);
  const veil = h('div', { className: 'veil' }, box);
  root().append(veil);
  box.querySelector<HTMLElement>('input, textarea, button')?.focus();
  return { box, close: () => veil.remove() };
}

// ---------- Accounts ----------

export function showAccounts(store: AccountStore, onPlay: (a: Account) => void) {
  hush();
  const accounts = store.list();
  const play = (a: Account) => { root().replaceChildren(); onPlay(a); };
  const refresh = () => showAccounts(store, onPlay);

  const tiles = accounts.map((a) => h('div', { className: 'player' },
    h('button', { type: 'button', className: 'player-main', onclick: () => { sfx.tap(); play(a); } },
      pic(a.avatar), h('strong', {}, a.name), h('small', {}, `贴纸 ${a.save.stickers.length} / ${STICKERS.length}`)),
    button('删除', () => confirmDelete(a, () => { store.remove(a.id); refresh(); }), 'link')));

  root().replaceChildren(h('main', { className: 'title' },
    h('header', {}, h('h1', {}, '故事小镇'), h('p', {}, '三只小猪')),
    h('div', { className: 'pigs' }, pic('pig-straw'), pic('otter'), pic('pig-wood'), pic('pig-brick')),
    accounts.length ? h('p', { className: 'ask' }, '今天谁来玩？') : null,
    h('div', { className: 'players' }, ...tiles),
    h('div', { className: 'row' },
      accounts.length < MAX_ACCOUNTS && button(accounts.length ? '新建玩家' : '创建玩家，开始玩', () => createForm(store, play), 'btn big'),
      accounts.length < MAX_ACCOUNTS && button('用存档码继续', () => importForm(store, play), 'btn quiet')),
    h('p', { className: 'note' }, store.persistent
      ? '玩家和进度自动保存在这台设备的浏览器里。'
      : '这个浏览器不允许保存，关掉网页后进度会消失。')));
}

/** Runs a form action and shows an AccountError next to the field. */
function attempt(error: HTMLElement, action: () => void) {
  try { action(); } catch (e) {
    if (!(e instanceof AccountError)) throw e;
    error.textContent = e.message;
  }
}

function createForm(store: AccountStore, play: (a: Account) => void) {
  let avatar: Avatar = 'otter';
  const name = h('input', { maxLength: MAX_NAME * 2, placeholder: '比如：小米', autocomplete: 'off', ariaLabel: '你的名字' });
  const error = h('p', { className: 'error', role: 'alert' });
  const names: Record<Avatar, string> = { otter: '小水獭', 'pig-straw': '呼呼', 'pig-wood': '跳跳', 'pig-brick': '稳稳', wolf: '大灰狼', candy: '糖果' };
  const picks = AVATARS.map((a) => {
    const b = h('button', { type: 'button', className: 'avatar', ariaLabel: names[a], ariaPressed: String(a === avatar) }, pic(a));
    b.onclick = () => { sfx.tap(); avatar = a; picks.forEach((p) => { p.ariaPressed = String(p === b); }); };
    return b;
  });
  const form = h('form', { onsubmit: (e) => { e.preventDefault(); attempt(error, () => play(store.create(name.value, avatar))); } },
    h('label', {}, `你叫什么名字？（最多 ${MAX_NAME} 个字，用小名就好）`, name),
    h('p', {}, '选一个头像'), h('div', { className: 'avatars' }, ...picks), error,
    h('div', { className: 'row' }, h('button', { type: 'submit', className: 'btn big' }, '开始玩'), button('返回', () => m.close(), 'btn quiet')));
  const m = modal('新玩家', form);
}

function importForm(store: AccountStore, play: (a: Account) => void) {
  const code = h('textarea', { rows: 5, placeholder: 'ST1.……', ariaLabel: '存档码', spellcheck: false });
  const error = h('p', { className: 'error', role: 'alert' });
  const m = modal('用存档码继续',
    h('p', {}, '在原来的设备上打开“菜单 → 存档码”，复制后贴到这里。'), code, error,
    h('div', { className: 'row' }, button('继续玩', () => attempt(error, () => play(store.importCode(code.value)))), button('返回', () => m.close(), 'btn quiet')));
}

function confirmDelete(a: Account, onYes: () => void) {
  const x = 6 + Math.floor(Math.random() * 4);
  const y = 6 + Math.floor(Math.random() * 4);
  const answer = h('input', { inputMode: 'numeric', autocomplete: 'off', ariaLabel: `${x} 乘 ${y} 等于几` });
  const error = h('p', { className: 'error', role: 'alert' });
  const m = modal(`删除“${a.name}”？`,
    h('p', {}, '进度和贴纸会永远消失，不能恢复。请大人来回答：'), h('label', {}, `${x} × ${y} = ？`, answer), error,
    h('div', { className: 'row' },
      button('删除', () => { if (Number(answer.value) === x * y) { m.close(); onYes(); } else error.textContent = '答案不对，没有删除。'; }, 'btn danger'),
      button('不删除', () => m.close(), 'btn quiet')));
}

// ---------- In the game ----------

export interface HudActions { replay: () => void; leave: () => void; exportCode: () => string }

export class Hud {
  private task = h('span', { className: 'task-text' });
  private icon = h('img', { alt: '', className: 'task-icon' });
  private candy = h('span', {});
  private saved = h('span', { className: 'saved', ariaLive: 'off' }, '已自动保存');
  private el: HTMLElement;
  private timer = 0;

  constructor(private account: Account, private actions: HudActions) {
    const sound = button(soundOn() ? '声音：开' : '声音：关', () => { sound.textContent = toggleSound() ? '声音：开' : '声音：关'; }, 'chip');
    this.el = h('div', { className: 'hud' },
      h('div', { className: 'task', role: 'status' }, this.icon, this.task),
      h('div', { className: 'side' },
        h('span', { className: 'chip candy' }, pic('candy'), this.candy), sound,
        button('贴纸', () => this.stickers(), 'chip'), button('菜单', () => this.menu(), 'chip')),
      this.saved);
    root().replaceChildren(this.el);
  }

  private save!: Save;
  update(s: Save) {
    this.save = s;
    const o = objective(s);
    this.task.textContent = o.need ? `${o.text}  ${o.have} / ${o.need}` : o.text;
    const q = currentQuest(s);
    this.icon.src = artUrl(q ? (s.phase === 'gather' ? q.material : `pig-${q.material}`) : s.chapter === 3 ? 'pig-brick' : 'candy');
    this.candy.textContent = `${s.candies.length} / ${CANDY_TOTAL}`;
    this.saved.classList.add('show');
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.saved.classList.remove('show'), 900);
  }

  /** Hidden during dialogue and cutscenes, so the menu cannot interrupt them. */
  visible(show: boolean) { this.el.classList.toggle('hidden', !show); }

  private stickers() {
    const m = modal(`${this.account.name}的贴纸册`,
      h('div', { className: 'stickers' }, ...STICKERS.map((s) => {
        const got = this.save.stickers.includes(s.id);
        return h('figure', { className: got ? 'got' : '' }, pic(s.art), h('figcaption', {}, got ? s.name : s.how));
      })), h('div', { className: 'row' }, button('回到游戏', () => m.close())));
  }

  private menu() {
    const m = modal('菜单', h('div', { className: 'stack' },
      button('回到游戏', () => m.close()),
      button('重新玩这个故事', () => { m.close(); this.confirmReplay(); }, 'btn quiet'),
      button('存档码（换设备用）', () => { m.close(); this.code(); }, 'btn quiet'),
      button('换一个玩家', () => { m.close(); this.actions.leave(); }, 'btn quiet')));
  }

  private confirmReplay() {
    const m = modal('从头再玩一次？', h('p', {}, '房子要重新盖，贴纸和糖果会留着。'),
      h('div', { className: 'row' }, button('从头玩', () => { m.close(); this.actions.replay(); }), button('不用了', () => m.close(), 'btn quiet')));
  }

  private code() {
    const text = h('textarea', { rows: 5, readOnly: true, value: this.actions.exportCode(), ariaLabel: '存档码' });
    const copy = button('复制', () => {
      text.select();
      navigator.clipboard.writeText(text.value).then(() => { copy.textContent = '已复制'; }, () => { copy.textContent = '请手动复制'; });
    });
    const m = modal('存档码', h('p', {}, '在另一台设备上选“用存档码继续”，贴上这段文字。以后两边的进度各自保存，不会同步。'),
      text, h('div', { className: 'row' }, copy, button('关闭', () => m.close(), 'btn quiet')));
  }
}

export const modalOpen = () => !!document.querySelector('.veil, .talk');

/** Shows lines one by one; a tap (or Enter/Space) moves on. */
export async function talk(art: string, name: string, lines: string[], pitch = 1.1): Promise<void> {
  const text = h('p', { className: 'say' });
  const next = h('button', { type: 'button', className: 'btn' }, '继续');
  const box = h('div', { className: 'talk', role: 'dialog', ariaLabel: name }, pic(art), h('div', {}, h('strong', {}, name), text), next);
  root().append(box);
  next.focus();
  for (const line of lines) {
    text.textContent = line;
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

/** Tap a big button a few times. There is no time limit and no way to lose. */
export function pushDoor(times: number): Promise<void> {
  speak('大灰狼在吹气，快点按钮，帮小猪顶住门！');
  return new Promise((done) => {
    let n = 0;
    const bar = h('progress', { max: times, value: 0, ariaLabel: '顶门的力气' });
    const push = h('button', { type: 'button', className: 'btn push' }, '顶住！');
    const box = h('div', { className: 'talk push-box' }, h('p', { className: 'say' }, '快点按钮，帮小猪顶住门！'), bar, push);
    push.onclick = () => {
      sfx.place();
      bar.value = ++n;
      if (n >= times) { push.onclick = null; hush(); box.remove(); done(); }
    };
    root().append(box);
    push.focus();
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
  root().replaceChildren(h('div', { className: 'veil' }, h('div', { className: 'card' }, h('h2', {}, '打不开游戏'), h('p', {}, message),
    button('再试一次', () => location.reload()))));
}
