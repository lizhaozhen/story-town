/** The title screen: choosing, creating and logging in players. Passwords only pass through to the login service. */
import type { Cloud, LoggedIn } from '../cloud/cloud';
import { MIN_PASSWORD, suggestPassword } from '../cloud/password';
import { AVATARS, AccountError, MAX_ACCOUNTS, MAX_NAME, cleanName, type Account, type AccountStore, type Avatar } from '../core/accounts';
import { t } from '../core/i18n';
import { newProgress } from '../core/progress';
import { CloudError } from '../core/sync';
import { h } from './dom';
import { otherLanguage, switchLanguage } from './language';
import { hush, sfx } from './sound';
import { STICKER_TOTAL, stickerCount } from './stories';
import { button, modal, pic, root } from './ui';

export interface Accounts { store: AccountStore; cloud: Cloud | null; play: (a: Account) => void }

const waiting = (seconds: number) => (seconds > 90 ? t(`${Math.ceil(seconds / 60)} 分钟`, `${Math.ceil(seconds / 60)} minutes`) : t(`${Math.max(1, Math.ceil(seconds))} 秒`, `${Math.max(1, Math.ceil(seconds))} seconds`));
function explain(e: unknown): string {
  if (e instanceof AccountError) return e.message;
  const code = e instanceof CloudError ? e.code : '';
  switch (code) {
    case 'wrong': return t('名字或密码不对，再试一次吧。', 'Wrong name or password. Try again.');
    case 'locked': return t(`输错太多次了，请等 ${waiting((e as CloudError).seconds)}再试，或者用恢复码。`, `Too many wrong tries. Please wait ${waiting((e as CloudError).seconds)}, or use the recovery code.`);
    case 'taken': return t('这个名字已经有人用啦，换一个吧！', 'That name is taken. Try another one!');
    case 'weak': return t('这个密码太容易猜到了（比如生日、连着的数字、和名字一样）。换一个，或者点“帮我想一个”。', 'That password is too easy to guess (a birthday, numbers in a row, or your name). Try another, or tap “Think of one for me”.');
    case 'name': return t(`名字要 1 到 ${MAX_NAME} 个字。`, `A name has 1 to ${MAX_NAME} letters.`);
    case 'code': return t('名字或恢复码不对，请检查一下。', 'Wrong name or recovery code. Please check.');
    case 'busy': return t('现在人太多了，请过一会儿再试。', 'Too busy right now. Please try again later.');
    case 'offline': return t('连不上网络。登录和设密码需要网络。', 'No internet. You need it to log in or set a password.');
    case 'too-new': return t('游戏有新版本，请先刷新网页。', 'There is a new version. Please reload the page first.');
    default:
      console.error(e);
      return t('云端出了点问题，请过一会儿再试。', 'Something went wrong in the cloud. Please try again later.');
  }
}

/** A form that shows errors in place and cannot be sent twice. */
function form(submit: string, onBack: () => void, action: () => Promise<void>, ...fields: (Node | null)[]) {
  const error = h('p', { className: 'error', role: 'alert' });
  const send = h('button', { type: 'submit', className: 'btn big' }, submit);
  const run = async () => {
    if (send.disabled) return;
    send.disabled = true;
    error.textContent = '';
    try { await action(); } catch (e) { error.textContent = explain(e); } finally { send.disabled = false; }
  };
  return h('form', { onsubmit: (e) => { e.preventDefault(); sfx.tap(); void run(); } },
    ...fields, error, h('div', { className: 'row' }, send, button(t('返回', 'Back'), onBack, 'btn quiet')));
}

const nameField = (value = '') => h('input', { value, maxLength: MAX_NAME * 2, placeholder: t('比如：小米', 'For example: Mimi'), autocomplete: 'username', spellcheck: false });

function passwordField(label: string, isNew: boolean) {
  const input = h('input', { type: 'password', maxLength: 64, autocomplete: isNew ? 'new-password' : 'current-password', autocapitalize: 'none', spellcheck: false, ariaLabel: label });
  const look = h('button', { type: 'button', className: 'btn quiet' }, t('显示', 'Show'));
  const show = (on: boolean) => { input.type = on ? 'text' : 'password'; look.textContent = on ? t('隐藏', 'Hide') : t('显示', 'Show'); };
  look.onclick = () => { sfx.tap(); show(input.type === 'password'); };
  const meaning = h('p', { className: 'hint-text' }, isNew ? t(`至少 ${MIN_PASSWORD} 个，用字母、数字和符号。不要用生日。`, `At least ${MIN_PASSWORD} letters, numbers or symbols. Not a birthday.`) : '');
  const field = h('div', {}, h('label', {}, label), h('div', { className: 'password' }, input, look), isNew ? meaning : null,
    isNew ? button(t('帮我想一个', 'Think of one for me'), () => {
      const s = suggestPassword();
      input.value = s.password;
      meaning.textContent = t(`意思是：${s.meaning}。请大人帮忙记下来。`, `It says: ${s.meaning}. Ask a grown-up to write it down.`);
      show(true);
    }, 'link') : null);
  return {
    field,
    get value() {
      if (isNew && input.value.length < MIN_PASSWORD) throw new AccountError(t(`密码至少要 ${MIN_PASSWORD} 个字母、数字或符号。`, `The password needs at least ${MIN_PASSWORD} letters, numbers or symbols.`));
      if (isNew && !/^[\x21-\x7e]+$/.test(input.value)) throw new AccountError(t('密码只能用字母、数字和符号，不能有空格或汉字。', 'Use only English letters, numbers and symbols, without spaces.'));
      return input.value;
    },
  };
}

function avatarField() {
  let avatar: Avatar = 'otter';
  const names: Record<Avatar, string> = {
    otter: t('小水獭', 'Little Otter'), 'pig-straw': t('呼呼', 'Snoozy'), 'pig-wood': t('跳跳', 'Hoppy'),
    'pig-brick': t('稳稳', 'Steady'), wolf: t('大灰狼', 'Big Bad Wolf'), candy: t('糖果', 'Candy'),
  };
  const picks = AVATARS.map((a) => {
    const b = h('button', { type: 'button', className: 'avatar', ariaLabel: names[a], ariaPressed: String(a === avatar) }, pic(a));
    b.onclick = () => { sfx.tap(); avatar = a; picks.forEach((p) => { p.ariaPressed = String(p === b); }); };
    return b;
  });
  return { field: h('div', {}, h('p', {}, t('选一个头像', 'Choose a picture')), h('div', { className: 'avatars' }, ...picks)), get value() { return avatar; } };
}

export async function showAccounts(ctx: Accounts): Promise<void> {
  hush();
  const { store, cloud } = ctx;
  const accounts = await store.list();
  const play = (a: Account) => { root().replaceChildren(); ctx.play(a); };
  const refresh = () => void showAccounts(ctx);
  const isIn = (a: Account) => !!a.cloud && a.cloud.id === cloud?.current();

  const open = (a: Account) => {
    if (!a.cloud || isIn(a)) play(a);
    else if (cloud) loginForm(ctx, cloud, play, a.name);
    else play(a);
  };
  const tiles = accounts.map((a) => h('div', { className: 'player' },
    h('button', { type: 'button', className: 'player-main', onclick: () => { sfx.tap(); open(a); } },
      pic(a.avatar), h('strong', {}, a.name), h('small', {}, t(`贴纸 ${stickerCount(a.save)} / ${STICKER_TOTAL}`, `Stickers ${stickerCount(a.save)} / ${STICKER_TOTAL}`)),
      cloud ? h('small', {}, !a.cloud ? t('只在这台设备', 'Only on this device') : isIn(a) ? t('已登录', 'Logged in') : t('要输密码', 'Needs password')) : null),
    a.cloud && cloud ? button(t('管理', 'Manage'), () => manage(ctx, cloud, a, refresh), 'link') : null,
    !a.cloud && cloud ? button(t('设密码，存到云端', 'Set a password, save online'), () => moveForm(ctx, cloud, a, play), 'link') : null,
    !a.cloud || !cloud ? button(t('删除', 'Delete'), () => confirmDelete(a, async () => { await store.remove(a.id); refresh(); }), 'link') : null));

  const room = accounts.filter((a) => !a.cloud).length < MAX_ACCOUNTS && accounts.length < MAX_ACCOUNTS;
  root().replaceChildren(h('main', { className: 'title' },
    pic('view', 'backdrop'),
    button(otherLanguage(), () => { switchLanguage(); refresh(); }, 'chip language'),
    h('header', {}, h('h1', {}, t('故事小镇', 'Story Town')), h('p', {}, t('走进故事里玩一玩', 'Step into a story'))),
    h('div', { className: 'pigs' }, pic('pig-straw'), pic('otter-wave'), pic('maple-wave'), pic('pig-brick')),
    accounts.length ? h('p', { className: 'ask' }, t('今天谁来玩？', 'Who is playing today?')) : null,
    h('div', { className: 'players' }, ...tiles),
    h('div', { className: 'row' },
      cloud && button(t('登录', 'Log in'), () => loginForm(ctx, cloud, play), accounts.length ? 'btn big' : 'btn big quiet'),
      (cloud || room) && button(accounts.length ? t('新建玩家', 'New player') : t('创建玩家，开始玩', 'Make a player and start'), () => (cloud ? cloudCreateForm(ctx, cloud, play) : createForm(ctx, play)), accounts.length && cloud ? 'btn big quiet' : 'btn big'),
      room && button(t('用存档码继续', 'Use a save code'), () => importForm(ctx, play), 'btn quiet')),
    h('p', { className: 'note' }, !store.persistent
      ? t('这个浏览器不允许保存，关掉网页后进度会消失。', 'This browser does not allow saving. Progress is lost when the page is closed.')
      : cloud ? t('有密码的玩家可以在任何电脑上登录，接着玩。在别人的电脑上玩完，记得退出。', 'Players with a password can go on playing on any computer. On someone else\'s computer, remember to log out.') : t('玩家和进度自动保存在这台设备的浏览器里。', 'Players and progress are saved in this browser on this device.'))));
}

// ---------- Players on this device only ----------

function createForm({ store }: Accounts, play: (a: Account) => void) {
  const name = nameField();
  const avatar = avatarField();
  const m = modal(t('新玩家', 'New player'), form(t('开始玩', 'Start playing'), () => m.close(), async () => play(await store.create(name.value, avatar.value)),
    h('label', {}, t(`你叫什么名字？（最多 ${MAX_NAME} 个字，用小名就好）`, `What is your name? (up to ${MAX_NAME} letters, a nickname is best)`), name), avatar.field));
}

function importForm({ store }: Accounts, play: (a: Account) => void) {
  const code = h('textarea', { rows: 5, placeholder: 'ST1.……', ariaLabel: t('存档码', 'Save code'), spellcheck: false });
  const m = modal(t('用存档码继续', 'Use a save code'), h('p', {}, t('在原来的设备上打开“菜单 → 存档码”，复制后贴到这里。', 'On the old device open “Menu → Save code”, copy the text and paste it here.')),
    form(t('继续玩', 'Keep playing'), () => m.close(), async () => play(await store.importCode(code.value)), code));
}

function confirmDelete(a: Account, onYes: () => Promise<void>) {
  const x = 6 + Math.floor(Math.random() * 4);
  const y = 6 + Math.floor(Math.random() * 4);
  const answer = h('input', { inputMode: 'numeric', autocomplete: 'off', ariaLabel: t(`${x} 乘 ${y} 等于几`, `What is ${x} times ${y}`) });
  const m = modal(t(`删除“${a.name}”？`, `Delete ${a.name}?`), h('p', {}, t('进度和贴纸会永远消失，不能恢复。请大人来回答：', 'Progress and stickers will be gone forever. A grown-up should answer:')),
    form(t('删除', 'Delete'), () => m.close(), async () => {
      if (Number(answer.value) !== x * y) throw new AccountError(t('答案不对，没有删除。', 'That is not right. Nothing was deleted.'));
      m.close();
      await onYes();
    }, h('label', {}, `${x} × ${y} = ？`, answer)));
}

// ---------- Players with a password ----------

/** Shown once: only a hash of the code is kept in the cloud. */
function showCode(name: string, code: string): Promise<void> {
  return new Promise((done) => {
    const box = h('input', { type: 'checkbox' });
    const next = button(t('继续', 'Next'), () => { m.close(); done(); }, 'btn big');
    next.disabled = true;
    box.onchange = () => { next.disabled = !box.checked; };
    const copy = button(t('复制', 'Copy'), () => {
      navigator.clipboard.writeText(t(`故事小镇 恢复码\n玩家：${name}\n${code}`, `Story Town recovery code\nPlayer: ${name}\n${code}`)).then(() => { copy.textContent = t('已复制', 'Copied'); }, () => { copy.textContent = t('请手动抄写', 'Please write it down'); });
    }, 'btn quiet');
    const m = modal(t('请大人收好恢复码', 'For a grown-up: keep this code'),
      h('p', {}, t(`“${name}”忘记密码时，要用它来设新密码。它只显示这一次。`, `If ${name} forgets the password, this code sets a new one. It is shown only once.`)),
      h('p', { className: 'code' }, code),
      h('p', {}, t('请抄下来或者打印，不要和这台设备放在一起。拿到它的人可以改密码。', 'Write it down or print it, and keep it away from this device. Anyone who has it can change the password.')),
      h('label', { className: 'check' }, box, t('大人已经收好了', 'A grown-up has kept it safe')),
      h('div', { className: 'row' }, copy, button(t('打印', 'Print'), () => window.print(), 'btn quiet'), next));
  });
}

async function finish({ store }: Accounts, result: LoggedIn, play: (a: Account) => void, from?: string) {
  const account = await store.attach(result.player, from);
  if (result.recoveryCode) await showCode(result.player.name, result.recoveryCode);
  play(account);
}

function cloudCreateForm(ctx: Accounts, cloud: Cloud, play: (a: Account) => void, from?: Account) {
  const name = nameField(from?.name);
  const avatar = from ? null : avatarField();
  const password = passwordField(t('设一个密码', 'Set a password'), true);
  const m = modal(from ? t(`给“${from.name}”设密码`, `A password for ${from.name}`) : t('新玩家', 'New player'),
    from ? h('p', {}, t('进度、糖果和贴纸会一起存到云端。', 'Progress, candies and stickers will be saved online too.')) : null,
    form(from ? t('存到云端', 'Save online') : t('开始玩', 'Start playing'), () => m.close(), async () => {
      const result = await cloud.create(cleanName(name.value), password.value, from?.avatar ?? avatar!.value, from?.save ?? newProgress());
      m.close();
      await finish(ctx, result, play, from?.id);
    }, h('label', {}, t(`玩家名（最多 ${MAX_NAME} 个字，用小名，不要用真名）`, `Player name (up to ${MAX_NAME} letters, a nickname, not your real name)`), name), avatar?.field ?? null, password.field));
}

function loginForm(ctx: Accounts, cloud: Cloud, play: (a: Account) => void, known = '', from?: Account) {
  const name = nameField(known);
  const password = passwordField(t('密码', 'Password'), false);
  const m = modal(from ? t('合并到已有的玩家', 'Add to a player you have') : t('登录', 'Log in'),
    from ? h('p', {}, t(`“${from.name}”在这台设备上的进度会合并进去，两边的糖果和贴纸都会留下。`, `The progress of ${from.name} on this device will be added. Candies and stickers from both are kept.`)) : null,
    form(from ? t('登录并合并', 'Log in and add') : t('开始玩', 'Start playing'), () => m.close(), async () => {
      const result = await cloud.login(cleanName(name.value), password.value);
      m.close();
      await finish(ctx, result, play, from?.id);
    }, h('label', {}, t('玩家名', 'Player name'), name), password.field,
    button(t('忘记密码了', 'I forgot my password'), () => { m.close(); recoverForm(ctx, cloud, play, name.value, from); }, 'link')));
  if (known) m.box.querySelector<HTMLInputElement>('[type=password]')?.focus();
}

function recoverForm(ctx: Accounts, cloud: Cloud, play: (a: Account) => void, known: string, from?: Account) {
  const name = nameField(known);
  const code = h('input', { placeholder: 'XXXX-XXXX-XXXX-XXXX', autocomplete: 'off', autocapitalize: 'characters', spellcheck: false });
  const password = passwordField(t('设一个新密码', 'Set a new password'), true);
  const m = modal(t('忘记密码', 'Forgot password'), h('p', {}, t('请大人拿出建玩家时收好的恢复码。用过以后会换一个新的恢复码，其他设备要重新登录。', 'A grown-up needs the recovery code from when the player was made. After this you get a new code, and other devices must log in again.')),
    form(t('换新密码', 'Change password'), () => m.close(), async () => {
      const result = await cloud.recover(cleanName(name.value), code.value, password.value);
      m.close();
      await finish(ctx, result, play, from?.id);
    }, h('label', {}, t('玩家名', 'Player name'), name), h('label', {}, t('恢复码', 'Recovery code'), code), password.field));
}

/** An old player without a password: give it a new cloud player, or add its progress to an existing one. */
function moveForm(ctx: Accounts, cloud: Cloud, a: Account, play: (a: Account) => void) {
  const m = modal(t(`把“${a.name}”存到云端`, `Save ${a.name} online`), h('p', {}, t('以后在任何电脑上，输入玩家名和密码就能接着玩。', 'Then you can go on playing on any computer with the name and password.')), h('div', { className: 'stack' },
    button(t('设一个密码', 'Set a password'), () => { m.close(); cloudCreateForm(ctx, cloud, play, a); }),
    button(t('已经有密码了，合并进去', 'I already have a password: add it there'), () => { m.close(); loginForm(ctx, cloud, play, a.name, a); }, 'btn quiet'),
    button(t('删除这个玩家', 'Delete this player'), () => { m.close(); confirmDelete(a, async () => { await ctx.store.remove(a.id); await showAccounts(ctx); }); }, 'link'),
    button(t('返回', 'Back'), () => m.close(), 'btn quiet')));
}

function manage(ctx: Accounts, cloud: Cloud, a: Account, refresh: () => void) {
  const again = (title: string, text: string, submit: string, action: (password: string) => Promise<void>) => {
    const password = passwordField(t(`“${a.name}”的密码`, `Password of ${a.name}`), false);
    const m = modal(title, h('p', {}, text), form(submit, () => m.close(), async () => { await action(password.value); m.close(); }, password.field));
  };
  const m = modal(t(`管理“${a.name}”`, `Manage ${a.name}`), h('div', { className: 'stack' },
    ...(cloud.current() === a.cloud!.id ? [button(t('退出登录', 'Log out'), async () => { m.close(); await cloud.logout(); refresh(); })] : []),
    button(t('换一个新的恢复码', 'Get a new recovery code'), () => {
      m.close();
      again(t('换恢复码', 'New recovery code'), t('旧的恢复码会马上失效。', 'The old code stops working at once.'), t('换新的', 'Get a new one'), async (p) => { const code = await cloud.newCode(a.name, p); void showCode(a.name, code); });
    }, 'btn quiet'),
    button(t('从这台设备移除', 'Remove from this device'), () => {
      m.close();
      const ask = modal(t(`从这台设备移除“${a.name}”？`, `Remove ${a.name} from this device?`), h('p', {}, a.cloud!.pending
        ? t('注意：这台设备上还有没存到云端的进度，移除后会丢失。先联网登录一次，就会自动存好。', 'Careful: some progress on this device is not online yet and would be lost. Log in once with internet and it is saved.')
        : t('云端的进度还在，用玩家名和密码可以再登录。', 'The progress is still online. You can log in again with the name and password.')),
      h('div', { className: 'row' }, button(t('不移除', 'Keep'), () => ask.close()),
        button(t('移除', 'Remove'), async () => { ask.close(); if (cloud.current() === a.cloud!.id) await cloud.logout(); await ctx.store.remove(a.id); refresh(); }, 'btn danger')));
    }, 'btn quiet'),
    button(t('永远删除这个玩家', 'Delete this player forever'), () => {
      m.close();
      again(t(`永远删除“${a.name}”？`, `Delete ${a.name} forever?`), t('云端和这台设备上的进度、贴纸都会消失，不能恢复。请大人来操作。', 'Progress and stickers will be gone, online and on this device. This cannot be undone. Please ask a grown-up.'), t('永远删除', 'Delete forever'), async (p) => {
        await cloud.removePlayer(a.cloud!.id, a.name, p);
        await ctx.store.remove(a.id);
        refresh();
      });
    }, 'link'),
    button(t('返回', 'Back'), () => m.close(), 'btn quiet')));
}
