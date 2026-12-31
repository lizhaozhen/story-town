/** One level on the screen: question after question. Nothing here can be lost, and nothing has a time limit. */
import { t } from '../core/i18n';
import { h } from '../ui/dom';
import { pause, wobble } from '../ui/games';
import { hush, sfx, speak } from '../ui/sound';
import { button, pic, root } from '../ui/ui';
import { figure } from './figures';
import { describe, fits, levelName, makeLevel, step, STEPS, type Balance, type Choose, type Find, type Give, type Grade, type Group, type Order, type Question, type Sudoku, type Walk, type Way } from './questions';
import { starsFor } from './story';

/** What a question can tell the level. */
interface Desk {
  body: HTMLElement;
  say: (text: string) => void;
  /** A wrong answer. `right`: what glows after the second one. */
  miss: (el: HTMLElement | null, right?: () => HTMLElement | null | undefined) => void;
  /** False once the child has left the level. */
  open: () => boolean;
}

const cheers = () => [t('答对啦！', 'That is right!'), t('真棒！', 'Great!'), t('太聪明了！', 'How clever!'), t('就是这样！', 'Exactly!')];
const tile = (label: string, className: string, onclick: () => void, ...children: (Node | string)[]) => h('button', { type: 'button', className, ariaLabel: label, onclick }, ...children);

function drawGroups(groups: (Group | string)[]): HTMLElement {
  return h('div', { className: 'scene' }, ...groups.map((g) => {
    if (typeof g === 'string') return h('span', { className: 'mark' }, g);
    const many = g.pics.length > 6 ? ' many' : '';
    const staying = g.pics.length - (g.gone ?? 0);
    return h('div', { className: `group${many}` }, ...g.pics.map((p, i) => {
      const el = figure(p);
      if (i >= staying) el.classList.add('gone');
      return el;
    }), g.hat ? h('span', { className: 'hat' }, pic('hat')) : null);
  }));
}

/** Resolves when it is answered. */
type Ask<Q> = (q: Q, desk: Desk) => Promise<void>;

const choose: Ask<Choose> = (q, desk) => new Promise((done) => {
  if (q.scene.length) desk.body.append(drawGroups(q.scene));
  if (q.seesaws) desk.body.append(h('div', { className: 'seesaws' }, ...q.seesaws.map((s) => h('div', { className: `seesaw${s.flip ? ' flip' : ''}` }, h('div', { className: 'plank' }, figure(s.heavy), figure(s.light)), h('span', { className: 'foot' })))));
  if (q.clues) desk.body.append(h('ol', { className: 'clues' }, ...q.clues.map((c) => h('li', {}, c))));
  if (q.line) desk.body.append(h('p', { className: 'line' }, q.line));
  const options: HTMLButtonElement[] = q.options.map((pics, i) => tile(pics.length === 1 ? describe(pics[0]) : t(`${i + 1} 号盘子`, `Plate ${i + 1}`), pics.length > 1 || q.kind === 'compare' && !q.scene.length ? 'answer plate' : 'answer', () => {
    if (i === q.answer) {
      options.forEach((b) => { b.disabled = true; });
      options[i].classList.add('right');
      const gap = desk.body.querySelector('.mark:last-child');
      if (q.kind === 'pattern' && gap) gap.replaceWith(figure(pics[0]));
      desk.body.querySelector('.hat')?.classList.add('up');
      const line = desk.body.querySelector('.line');
      if (line) line.textContent = q.line!.replace('?', 'text' in pics[0] ? pics[0].text : '');
      done();
      return;
    }
    if (q.reveal && !desk.body.querySelector('.scene')) desk.body.prepend(drawGroups(q.reveal));
    desk.body.classList.add('counting');
    desk.miss(options[i], () => options[q.answer]);
  }, ...pics.map(figure)) as HTMLButtonElement);
  desk.body.append(h('div', { className: `answers${q.queue ? ' queue' : ''}` }, ...options));
});

const give: Ask<Give> = (q, desk) => new Promise((done) => {
  const inside = h('div', { className: 'inside' }), pool = h('div', { className: 'pool' });
  const count = () => inside.children.length;
  const put = () => { const b = tile(t('拿出来', 'Take out'), 'item', () => { b.remove(); pool.append(take()); sfx.place(); desk.say(String(count())); }, figure(q.thing)); return b; };
  const take = () => { const b = tile(t('放进去', 'Put in'), 'item', () => { b.remove(); inside.append(put()); sfx.pick(); desk.say(String(count())); }, figure(q.thing)); return b; };
  for (let i = 0; i < q.have; i++) inside.append(h('span', { className: 'item' }, figure(q.thing)));
  for (let i = 0; i < q.pool; i++) pool.append(take());
  const ready = button(t('好了', 'Done'), () => {
    if (count() === q.want) { [...desk.body.querySelectorAll('button')].forEach((b) => { b.disabled = true; }); done(); return; }
    desk.body.classList.add('counting');
    desk.miss(inside);
    desk.say(count() < q.want ? t(`篮子里有 ${count()} 个，还不够 ${q.want} 个。`, `There are ${count()} in the basket. That is less than ${q.want}.`) : t(`篮子里有 ${count()} 个，比 ${q.want} 个多了。`, `There are ${count()} in the basket. That is more than ${q.want}.`));
  });
  desk.body.append(pool, h('div', { className: 'basket' }, inside, pic('basket')), h('div', { className: 'row' }, ready));
});

const order: Ask<Order> = (q, desk) => new Promise((done) => {
  let at = 0;
  const tiles: HTMLButtonElement[] = q.pics.map((p, i) => tile('text' in p ? p.text : t(`第 ${i + 1} 个`, `Number ${i + 1}`), 'answer', () => {
    if (i !== q.order[at]) { desk.miss(tiles[i], () => tiles[q.order[at]]); return; }
    at++;
    tiles[i].disabled = true;
    tiles[i].classList.add('right');
    tiles[i].append(h('span', { className: 'badge' }, String(at)));
    sfx.sing(at - 1);
    if (at === q.order.length) done();
  }, figure(p)));
  desk.body.append(h('div', { className: `answers${q.kind === 'size' ? ' tall queue' : ''}` }, ...tiles));
});

const find: Ask<Find> = (q, desk) => new Promise((done) => {
  let left = q.right.length;
  const tiles: HTMLButtonElement[] = q.pics.map((p, i) => tile(describe(p), 'answer', () => {
    if (!q.right.includes(i)) { desk.miss(tiles[i], () => tiles.find((b, j) => q.right.includes(j) && !b.disabled)); return; }
    tiles[i].disabled = true;
    tiles[i].classList.add('right');
    sfx.pick();
    if (--left === 0) done(); else desk.say(t(`还有 ${left} 个。`, `${left} more.`));
  }, figure(p)));
  desk.body.append(h('div', { className: 'answers many' }, ...tiles));
});

const balance: Ask<Balance> = (q, desk) => new Promise((done) => {
  const beam = h('div', { className: 'beam' }), right = h('div', { className: 'pan' });
  beam.append(h('div', { className: 'pan' }, h('span', { className: 'weight big' }, String(q.target))), right);
  const on = new Set<number>();
  const sum = () => [...on].reduce((a, i) => a + q.cards[i], 0);
  const tilt = () => beam.style.setProperty('--tilt', String(Math.max(-1, Math.min(1, (sum() - q.target) / Math.max(4, q.target / 2)))));
  const cards: HTMLButtonElement[] = q.cards.map((n, i) => tile(String(n), 'weight', () => {
    if (on.has(i)) on.delete(i); else on.add(i);
    cards[i].classList.toggle('used', on.has(i));
    cards[i].ariaPressed = String(on.has(i));
    right.replaceChildren(...[...on].map((j) => h('span', { className: 'weight' }, String(q.cards[j]))));
    sfx.place();
    tilt();
    if (sum() === q.target) { cards.forEach((b) => { b.disabled = true; }); done(); return; }
    desk.say(!on.size ? t('右边空空的。', 'The right side is empty.') : sum() < q.target ? t(`右边是 ${sum()}，还轻一点。`, `The right side is ${sum()}. Still too light.`) : t(`右边是 ${sum()}，太重了，拿下来一个吧。`, `The right side is ${sum()}. Too heavy: take one off.`));
  }, String(n)));
  tilt();
  desk.body.append(h('div', { className: 'scale' }, beam, h('span', { className: 'stand' })), h('div', { className: 'answers' }, ...cards));
});

const walk: Ask<Walk> = (q, desk) => new Promise((done) => {
  const names = (): Record<Way, [string, string]> => ({ up: ['↑', t('上', 'Up')], left: ['←', t('左', 'Left')], right: ['→', t('右', 'Right')], down: ['↓', t('下', 'Down')] });
  const place = (el: HTMLElement, at: number) => { el.style.left = `${((at % q.width) / q.width) * 100}%`; el.style.top = `${(Math.floor(at / q.width) / q.height) * 100}%`; return el; };
  const board = h('div', { className: 'board' });
  board.style.setProperty('--w', String(q.width));
  board.style.setProperty('--h', String(q.height));
  for (let i = 0; i < q.width * q.height; i++) board.append(h('span', { className: 'square' }));
  for (const r of q.rocks) board.append(place(h('span', { className: 'on-board' }, pic('stone')), r));
  board.append(place(h('span', { className: 'on-board' }, pic('shell')), q.to));
  const millet = place(h('span', { className: 'on-board moving' }, pic('millet')), q.from);
  board.append(millet);

  let at = q.from, busy = false;
  const plan: Way[] = [];
  const list = h('div', { className: 'plan', role: 'status' });
  const go = (way: Way) => {
    const to = step(q, at, way);
    if (to === null) return false;
    place(millet, at = to);
    sfx.rustle();
    return true;
  };
  const finish = () => { busy = true; sfx.squeak(); void pause(350).then(() => done()); };
  const show = (now = -1) => list.replaceChildren(...(plan.length ? plan.map((w, i) => h('span', { className: i === now ? 'now' : '' }, names()[w][0])) : [t('按方向键，排好每一步', 'Press the directions to plan each step')]));
  const press = (way: Way) => {
    if (busy) return;
    if (q.plan) { if (plan.length < 16) { plan.push(way); sfx.tap(); show(); } return; }
    if (!go(way)) desk.miss(millet); else if (at === q.to) finish();
  };
  const run = async () => {
    if (busy || !plan.length) return;
    busy = true;
    for (const [i, way] of plan.entries()) {
      show(i);
      const free = go(way);
      await pause(430);
      if (!desk.open()) return;
      if (at === q.to) { finish(); return; }
      if (!free) break;
    }
    desk.miss(millet);
    await pause(500);
    place(millet, at = q.from);
    busy = false;
    show();
  };
  const pad = h('div', { className: 'pad' }, ...(Object.keys(STEPS) as Way[]).map((w) => tile(names()[w][1], `way ${w}`, () => press(w), names()[w][0])));
  desk.body.append(board);
  if (q.plan) { show(); desk.body.append(list); }
  desk.body.append(h('div', { className: 'steering' }, pad, q.plan ? h('div', { className: 'stack' }, button(t('出发', 'Go'), () => void run()), button(t('退一步', 'Undo'), () => { if (!busy) { plan.pop(); show(); } }, 'btn quiet')) : null));
});

const sudoku: Ask<Sudoku> = (q, desk) => new Promise((done) => {
  const grid = [...q.grid];
  let at = grid.indexOf(null);
  const cells: HTMLButtonElement[] = grid.map((v, i) => {
    const b = tile(t(`第 ${Math.floor(i / q.n) + 1} 行第 ${(i % q.n) + 1} 格`, `Row ${Math.floor(i / q.n) + 1}, place ${(i % q.n) + 1}`), 'cell', () => { sfx.tap(); at = i; mark(); });
    if (v !== null) { b.append(figure(q.pics[v])); b.disabled = true; }
    return b;
  });
  const mark = () => cells.forEach((b, i) => b.classList.toggle('now', i === at));
  const picks: HTMLButtonElement[] = q.pics.map((p, v) => tile(describe(p), 'answer', () => {
    if (v !== q.solution[at]) {
      grid.forEach((x, i) => { if (x === v && clash(i, v)) wobble(cells[i]); });
      desk.miss(picks[v], () => picks[q.solution[at]]);
      return;
    }
    grid[at] = v;
    cells[at].replaceChildren(figure(p));
    cells[at].disabled = true;
    sfx.pick();
    at = grid.indexOf(null);
    mark();
    if (at < 0) done();
  }, figure(p)));
  /** The same picture in cell `i` is why `v` cannot go into the marked cell. */
  const clash = (i: number, v: number) => !fits(grid.map((x, j) => (j === i ? x : null)), q.n, q.boxes, at, v);
  const table = h('div', { className: `sudoku${q.boxes ? ' boxes' : ''}` }, ...cells);
  table.style.setProperty('--n', String(q.n));
  desk.body.append(table, h('div', { className: 'answers' }, ...picks));
  mark();
});

function ask(q: Question, desk: Desk): Promise<void> {
  switch (q.type) {
    case 'pick': return choose(q, desk);
    case 'give': return give(q, desk);
    case 'order': return order(q, desk);
    case 'find': return find(q, desk);
    case 'balance': return balance(q, desk);
    case 'walk': return walk(q, desk);
    case 'sudoku': return sudoku(q, desk);
  }
}

/** Resolves with the stars, or null when the child goes back to the map. */
export function playLevel(level: number, grade: Grade): Promise<number | null> {
  const questions = makeLevel(level, grade, Math.random);
  const title = t(`第 ${level + 1} 关 ${levelName(level)}`, `Level ${level + 1}: ${levelName(level)}`);
  const face = pic('millet', 'buddy');
  const mood = (m: '' | '-wow' | '-think') => { face.src = pic(`millet${m}`).src; };
  const dots = questions.map(() => h('i', {}));
  const text = h('h2', {}), body = h('div', { className: 'question' }), note = h('p', { className: 'hint-text', role: 'status' });
  let mistakes = 0, open = true, spoken = '';

  return new Promise((done) => {
    const close = (stars: number | null) => { if (!open) return; open = false; hush(); veil.remove(); done(stars); };
    const card = h('div', { className: 'card math', role: 'dialog', ariaModal: 'true', ariaLabel: title },
      h('div', { className: 'level-top' }, button(t('回地图', 'Map'), () => close(null), 'chip'), h('strong', {}, title), h('span', { className: 'dots', role: 'img', ariaLabel: t(`一共 ${questions.length} 题`, `${questions.length} questions`) }, ...dots), button(t('再听一遍', 'Hear it again'), () => speak(spoken), 'chip')),
      h('div', { className: 'asking' }, face, text), body, note);
    const veil = h('div', { className: 'veil' }, card);
    root().append(veil);
    // A new try: the hint has done its work.
    body.addEventListener('click', () => body.querySelectorAll('.glow').forEach((x) => x.classList.remove('glow')), true);
    void (async () => {
      for (const [i, q] of questions.entries()) {
        dots[i].className = 'now';
        text.textContent = q.ask;
        note.textContent = '';
        body.className = `question ask-${q.kind}`;
        body.replaceChildren();
        mood('');
        let missed = 0;
        const desk: Desk = {
          body, open: () => open,
          say: (line) => { note.textContent = line; speak(line); },
          miss: (el, right) => {
            mistakes++;
            missed++;
            sfx.no();
            mood('-think');
            if (el) wobble(el);
            note.textContent = q.help;
            speak(q.help);
            if (missed >= 2) right?.()?.classList.add('glow');
          },
        };
        const answered = ask(q, desk);
        spoken = [q.ask, ...(q.type === 'pick' ? q.clues ?? [] : [])].join(t('。', '. '));
        speak(spoken);
        body.querySelector<HTMLElement>('button:not(:disabled)')?.focus({ preventScroll: true });
        card.scrollIntoView({ block: 'start' });
        await answered;
        if (!open) return;
        dots[i].className = 'done';
        mood('-wow');
        note.textContent = cheers()[i % 4];
        speak(note.textContent);
        sfx.win();
        await pause(1300);
        if (!open) return;
      }
      close(starsFor(mistakes));
    })();
  });
}
