/** Picture-book pages and the small games of the story. Nothing here can be lost, and nothing has a time limit. */
import { t } from '../core/i18n';
import { h } from './dom';
import { hush, sfx, speak } from './sound';
import { button, pic, root } from './ui';

/** `back`: the picture behind it; the town if it is not given. */
export interface Page { art: string[]; text: string; back?: string }

/** One picture with a few lines under it, page by page. */
export async function storybook(pages: Page[]): Promise<void> {
  const scene = h('div', { className: 'book-scene' });
  const text = h('p', { className: 'say' });
  const next = h('button', { type: 'button', className: 'btn' });
  const skip = pages.length > 1 ? button(t('跳过', 'Skip'), () => {}, 'btn quiet') : null;
  const veil = h('div', { className: 'veil' }, h('div', { className: 'card book', role: 'dialog', ariaModal: 'true', ariaLabel: t('故事书', 'Story book') }, scene, text, h('div', { className: 'row' }, next, skip)));
  root().append(veil);
  for (const [i, page] of pages.entries()) {
    scene.replaceChildren(pic(page.back ?? 'view', 'book-back'), ...page.art.map((a) => pic(a, a.startsWith('house') || a.startsWith('drawing') ? 'wide' : '')));
    text.textContent = page.text;
    next.textContent = i === pages.length - 1 ? t('好的！', 'OK!') : t('翻页', 'Next page');
    next.focus();
    speak(page.text);
    const more = await new Promise<boolean>((done) => {
      next.onclick = () => { sfx.tap(); done(true); };
      if (skip) skip.onclick = () => { sfx.tap(); done(false); };
    });
    if (!more) break;
  }
  hush();
  veil.remove();
}

export function panel(title: string, ...children: (Node | null)[]) {
  const note = h('p', { className: 'hint-text', role: 'status' });
  const veil = h('div', { className: 'veil' }, h('div', { className: 'card', role: 'dialog', ariaModal: 'true', ariaLabel: title }, h('h2', {}, title), ...children, note));
  root().append(veil);
  speak(title);
  return { note, close: () => { hush(); veil.remove(); } };
}
export const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Shake a wrong answer a little; the child simply tries again. */
export function wobble(el: HTMLElement) { el.classList.remove('wobble'); void el.offsetWidth; el.classList.add('wobble'); }

type Tile = 'star' | 'heart' | 'leaf';
const TILE_NAMES = (): Record<Tile, string> => ({ star: t('星星', 'Star'), heart: t('爱心', 'Heart'), leaf: t('叶子', 'Leaf') });
export const PATTERNS: { row: Tile[]; next: Tile }[] = [
  { row: ['star', 'heart', 'star', 'heart', 'star'], next: 'heart' },
  { row: ['leaf', 'leaf', 'star', 'leaf', 'leaf'], next: 'star' },
  { row: ['star', 'heart', 'leaf', 'star', 'heart'], next: 'leaf' },
  { row: ['heart', 'heart', 'leaf', 'leaf', 'heart', 'heart', 'leaf'], next: 'leaf' },
  { row: ['star', 'leaf', 'heart', 'leaf', 'star', 'leaf'], next: 'heart' },
];

/** Which brick comes next? */
export async function patterns(which: number[]): Promise<void> {
  const row = h('div', { className: 'pattern' });
  const picks = h('div', { className: 'choices' });
  const p = panel(t('下一块砖是什么图案？', 'Which brick comes next?'), row, picks);
  for (const [n, i] of which.entries()) {
    const { row: tiles, next } = PATTERNS[i];
    const gap = h('span', { className: 'gap' }, '?');
    row.replaceChildren(...tiles.map((k) => pic(`tile-${k}`)), gap);
    p.note.textContent = `${n + 1} / ${which.length}`;
    await new Promise<void>((done) => {
      picks.replaceChildren(...(['star', 'heart', 'leaf'] as Tile[]).map((k) => {
        const b = h('button', { type: 'button', className: 'choice small' }, pic(`tile-${k}`), TILE_NAMES()[k]);
        b.onclick = () => {
          if (k !== next) { sfx.no(); wobble(b); p.note.textContent = t('再看看前面的图案，念一念！', 'Look at the row again and say it aloud!'); return; }
          gap.replaceWith(pic(`tile-${k}`));
          picks.querySelectorAll('button').forEach((x) => { x.disabled = true; });
          p.note.textContent = t('对啦！', 'Yes!');
          sfx.pick();
          done();
        };
        return b;
      }));
    });
    await pause(900);
  }
  sfx.win();
  p.close();
}

/** The wind blows windows and the door open; the child taps them shut. */
export async function closeWindows(times: number): Promise<void> {
  const bar = h('progress', { max: times, value: 0, ariaLabel: t('关好的门窗', 'Closed so far') });
  const names = [t('左边的窗', 'Left window'), t('右边的窗', 'Right window'), t('门', 'Door')];
  const house = h('div', { className: 'windy' }, pic('house-brick'));
  const p = panel(t('风好大！快把吹开的门窗关上！', 'What a wind! Shut whatever it blows open!'), house, bar);
  let shut = 0;
  let last = -1;
  await new Promise<void>((done) => {
    const holes = names.map((name, i) => {
      const b = h('button', { type: 'button', className: `hole hole-${i}`, ariaLabel: name, hidden: true }, pic('shutter'));
      b.onclick = () => {
        b.hidden = true;
        sfx.place();
        bar.value = ++shut;
        if (shut >= times) { clearInterval(wind); done(); } else if (holes.every((x) => x.hidden)) setTimeout(open, 350);
      };
      return b;
    });
    const open = () => {
      const closed = holes.map((_, i) => i).filter((i) => holes[i].hidden && i !== last);
      if (shut >= times || holes.filter((x) => !x.hidden).length > 1 || !closed.length) return;
      last = closed[Math.floor(Math.random() * closed.length)];
      holes[last].hidden = false;
    };
    const wind = setInterval(open, 1100);
    house.append(...holes);
    open();
  });
  p.close();
}

/** Put the vegetables from the recipe into the pot; boots and stones stay out. */
export async function cookSoup(): Promise<void> {
  const foods = (): { id: string; name: string; good: boolean }[] => [
    { id: 'boot', name: t('靴子', 'Boot'), good: false }, { id: 'carrot', name: t('胡萝卜', 'Carrot'), good: true }, { id: 'pumpkin', name: t('南瓜', 'Pumpkin'), good: true },
    { id: 'stone', name: t('石头', 'Stone'), good: false }, { id: 'mushroom', name: t('蘑菇', 'Mushroom'), good: true },
  ];
  const pot = h('div', { className: 'pot' }, pic('pot'));
  const picks = h('div', { className: 'choices' });
  const p = panel(t('蔬菜汤里要放什么？', 'What goes into vegetable soup?'), pot, picks);
  let left = 3;
  await new Promise<void>((done) => {
    picks.append(...foods().map((food) => {
      const b = h('button', { type: 'button', className: 'choice small' }, pic(food.id), food.name);
      b.onclick = () => {
        if (!food.good) { sfx.no(); wobble(b); p.note.textContent = t(`哈哈，${food.name}可不能吃！`, `Ha ha, nobody eats a ${food.name.toLowerCase()}!`); return; }
        b.disabled = true;
        sfx.pick();
        const drop = pic(food.id, 'drop');
        pot.append(drop);
        setTimeout(() => drop.remove(), 700);
        p.note.textContent = t('扑通！好香呀！', 'Plop! That smells good!');
        if (--left === 0) done();
      };
      return b;
    }));
  });
  await pause(1100);
  sfx.win();
  p.close();
}
