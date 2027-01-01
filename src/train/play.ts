/** One stop on the screen: the blackboard first, then the questions. Nothing here can be lost, and nothing has a time limit. */
import { t } from '../core/i18n';
import { h } from '../ui/dom';
import { pause, wobble } from '../ui/games';
import { hush, sfx, speak } from '../ui/sound';
import { button, pic, root } from '../ui/ui';
import { drawFig, type Fig } from './board';
import { gcd, type Answer, type Blank, type Problem } from './lesson';
import { lessonAt, makeTasks, stopName, type Task } from './lessons';
import { gradeOf, isTest, starsFor } from './story';

const FRACTION = /(\?|\d+)\/(\d+)/;
/** Text in which 3/4 is written as a real fraction. Always text nodes, never HTML. */
export function rich(text: string): (Node | string)[] {
  return text.split(/((?:\?|\d+)\/\d+)/).filter(Boolean).map((part) => {
    const m = part.match(FRACTION);
    return m ? h('span', { className: 'frac', role: 'img', ariaLabel: spoken(part) }, h('span', {}, m[1]), h('span', {}, m[2])) : part;
  });
}
/** The same text for the voice: signs become words. */
export const spoken = (text: string) => text.replace(/(\?|\d+)\/(\d+)/g, (_, n, d) => t(`${d}分之${n}`, `${n} over ${d}`))
  .replace(/\s*−\s*/g, t('减', ' minus ')).replace(/\s*×\s*/g, t('乘', ' times ')).replace(/\s*÷\s*/g, t('除以', ' divided by ')).replace(/\s*=\s*\?/g, t('等于几', ' equals what?')).replace(/\s*=\s*$/, t('等于几', ' equals what?')).replace(/\s*=\s*/g, t('等于', ' equals ')).replace(/π/g, t('派', 'pi'));
const say = (...lines: string[]) => speak(lines.map(spoken).join(t('。', '. ')));

function chart(fig: Fig): HTMLElement {
  const { svg, width } = drawFig(fig);
  const img = h('img', { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, alt: '', draggable: false });
  img.style.width = `${width}px`;
  return img;
}
const chalk = (fig?: Fig, lines: string[] = []) => h('div', { className: 'slate' }, fig ? chart(fig) : null, lines.length ? h('div', { className: 'chalk' }, ...lines.map((l) => h('p', {}, ...rich(l)))) : null);

/** What an answer can tell. `almost`: right, but not finished; it is no mistake. */
interface Listener { right: () => void; wrong: (el: HTMLElement) => void; almost: (line: string) => void }
interface Field { el: HTMLElement; show: () => void }

/** Number fields with a pad. A real keyboard works too. */
function typing(rows: Blank[], listen: Listener, frac?: { simplest?: boolean }): Field {
  const typed = rows.map(() => '');
  let at = 0, over = false;
  const fields = rows.map((_, i) => h('button', { type: 'button', className: 'blank', onclick: () => { at = i; draw(); } }));
  const draw = () => fields.forEach((f, i) => { f.textContent = typed[i] || '?'; f.classList.toggle('empty', !typed[i]); f.classList.toggle('now', !over && i === at && rows.length > 1); f.ariaLabel = `${t('你的答案', 'Your answer')}${rows.length > 1 ? ` ${i + 1}` : ''}: ${typed[i] || '?'}`; });
  const end = () => { over = true; el.querySelectorAll('button').forEach((b) => { b.disabled = true; }); draw(); };
  const press = (k: string) => {
    if (over) return;
    if (k === 'back') typed[at] = typed[at].slice(0, -1);
    else if (k === '.') { if (!typed[at].includes('.')) typed[at] = `${typed[at] || '0'}.`; }
    else if (typed[at].length < 9) typed[at] = typed[at] === '0' ? k : typed[at] + k;
    sfx.tap();
    draw();
  };
  const check = () => {
    if (over) return;
    const empty = typed.findIndex((x) => !x);
    if (empty >= 0) { at = empty; draw(); return; }
    const got = typed.map(Number);
    if (frac) {
      const [n, d] = got, [N, D] = rows.map((r) => r.value);
      if (d && n * D === d * N) {
        if (frac.simplest && gcd(n, d) > 1) { listen.almost(t('大小对了！再约分一下，写成最简分数。', 'The size is right! Now simplify it.')); return; }
        fields.forEach((f) => f.classList.add('right')); end(); listen.right(); return;
      }
    } else if (got.every((x, i) => Math.abs(x - rows[i].value) < 1e-9)) { fields.forEach((f) => f.classList.add('right')); end(); listen.right(); return; }
    typed.forEach((_, i) => { if (frac || got[i] !== rows[i].value) typed[i] = ''; });
    at = Math.max(0, typed.findIndex((x) => !x));
    draw();
    // Last, because the listener may show the answer.
    listen.wrong(line);
  };
  const line = frac ? h('div', { className: 'blanks' }, h('span', { className: 'frac big' }, ...fields))
    : h('div', { className: 'blanks' }, ...rows.flatMap((r, i) => [r.before ? h('span', {}, ...rich(r.before)) : null, fields[i], r.after ? h('span', {}, ...rich(r.after)) : null].filter((x): x is HTMLElement => !!x)));
  const key = (k: string, name = k, label = k, className = 'digit') => h('button', { type: 'button', className, ariaLabel: name, onclick: () => press(k) }, label);
  const el = h('div', { className: 'typing' }, line, h('div', { className: 'numpad' }, ...[...'1234567890'].map((k) => key(k)), key('.', t('小数点', 'Point')), key('back', t('擦掉', 'Delete'), '⌫'), button(t('好了', 'Done'), check)));
  el.addEventListener('keydown', (e) => {
    if (/^\d$/.test(e.key) || e.key === '.') press(e.key); else if (e.key === 'Backspace') press('back'); else if (e.key === 'Enter') check(); else return;
    e.preventDefault();
  });
  draw();
  return { el, show: () => { rows.forEach((r, i) => { typed[i] = String(r.value); fields[i].classList.add('right'); }); end(); } };
}

function picking(options: string[], right: number, listen: Listener): Field {
  const all = options.map((o, i) => h('button', { type: 'button', className: 'option', onclick: () => {
    if (i !== right) { all[i].disabled = true; listen.wrong(all[i]); return; }
    show();
    listen.right();
  } }, ...rich(o)));
  const show = () => all.forEach((b, i) => { b.disabled = true; b.classList.toggle('right', i === right); });
  return { el: h('div', { className: 'options' }, ...all), show };
}
function answering(a: Answer, listen: Listener): Field {
  if ('options' in a) return picking(a.options, a.right, listen);
  return 'frac' in a ? typing(a.frac.map((value) => ({ value })), listen, { simplest: a.simplest }) : typing(a.fill, listen);
}

const cheers = () => [t('答对啦！', 'That is right!'), t('真棒！', 'Great!'), t('你弄懂了！', 'You got it!'), t('就是这样！', 'Exactly!')];
/** Questions that are asked again after an explanation. */
const MORE = 3;

/** Resolves with the stars, or null when the child goes back to the map. `teach`: start with the blackboard. */
export function playStop(stop: number, teach: boolean): Promise<number | null> {
  const test = isTest(stop), title = stopName(stop), friend = gradeOf(stop);
  const face = pic('chestnut', 'buddy');
  const mood = (m: '' | '-wow' | '-think' | '-wave') => { face.src = pic(`chestnut${m}`).src; };
  const text = h('p', { className: 'telling' }), body = h('div', { className: 'lesson' }), note = h('p', { className: 'hint-text', role: 'status' }), foot = h('div', { className: 'row after' });
  const dots = h('span', { className: 'dots', role: 'img' }), stage = h('span', { className: 'stage' });
  let open = true, again = '', sayIt = () => {};

  return new Promise((done) => {
    const close = (stars: number | null) => { if (!open) return; open = false; hush(); veil.remove(); done(stars); };
    const card = h('div', { className: `card math train-card grade-${friend}`, role: 'dialog', ariaModal: 'true', ariaLabel: title },
      h('div', { className: 'level-top' }, button(t('回车站', 'Station'), () => close(null), 'chip'), h('strong', {}, title, stage), dots, button(t('再听一遍', 'Hear it again'), () => sayIt(), 'chip')),
      h('div', { className: 'asking' }, face, text), body, note, foot);
    const veil = h('div', { className: 'veil' }, card);
    root().append(veil);
    const tell = (line: string, ...more: string[]) => { text.replaceChildren(...rich(line)); again = line; sayIt = () => say(again, ...more); sayIt(); };
    const hint = (line: string) => { note.replaceChildren(...rich(line)); say(line); };
    const mark = (now: number, total: number, name: string) => { stage.textContent = name; dots.ariaLabel = `${now + 1} / ${total}`; dots.replaceChildren(...Array.from({ length: total }, (_, i) => h('i', { className: i < now ? 'done' : i === now ? 'now' : '' }))); };
    const top = () => veil.scrollTo({ top: 0 });

    /** Forwards, backwards, or straight to the questions. */
    async function blackboard() {
      const lesson = lessonAt(stop), steps = lesson.teach, known = new Set<number>();
      for (let i = 0; i <= steps.length;) {
        const step = steps[i];
        mark(i, steps.length + 1, t('讲解', 'Lesson'));
        mood(step ? '' : '-wave');
        note.textContent = '';
        const go = await new Promise<number>((turn) => {
          const back = i ? button(t('上一步', 'Back'), () => turn(i - 1), 'btn quiet') : null;
          const skip = step ? button(t('直接做题', 'Skip to questions'), () => turn(steps.length + 1), 'btn quiet') : null;
          const next = button(step ? t('下一步', 'Next') : t('开始做题', 'Start the questions'), () => turn(i + 1));
          foot.replaceChildren(...[back, next, skip].filter((b): b is HTMLButtonElement => !!b));
          if (!step) {
            body.replaceChildren(h('div', { className: 'slate tip' }, h('strong', {}, t('记住这一句', 'Remember this')), h('p', {}, ...rich(lesson.tip))));
            tell(t('你听得真认真！把这句话记在心里，我们去做题。', 'You listened so well! Keep this in mind, and off we go to the questions.'), lesson.tip);
            next.focus({ preventScroll: true });
            return;
          }
          body.replaceChildren(chalk(step.fig, step.lines));
          const ask = step.ask;
          if (ask) {
            let missed = 0;
            next.disabled = !known.has(i);
            const ready = () => { known.add(i); next.disabled = false; next.focus({ preventScroll: true }); };
            const field = typing([{ before: ask.q, value: ask.value, after: ask.after }], {
              right: () => { mood('-wow'); sfx.win(); hint(cheers()[i % 4]); ready(); }, almost: hint,
              wrong: (el) => { sfx.no(); wobble(el); mood('-think'); if (++missed < 2) hint(t('再看看黑板，想一想。', 'Look at the blackboard once more.')); else { field.show(); hint(t(`是 ${ask.value}。看着黑板再想一遍，就明白了。`, `It is ${ask.value}. Look at the blackboard again, and you will see why.`)); ready(); } },
            });
            body.append(field.el);
            if (known.has(i)) { field.show(); next.focus({ preventScroll: true }); } else field.el.querySelector<HTMLElement>('.digit')!.focus({ preventScroll: true });
          } else next.focus({ preventScroll: true });
          tell(step.say, ...(ask ? [ask.q] : []));
        });
        if (!open) return;
        i = go;
        top();
      }
    }

    const explain = (p: Problem) => h('div', { className: 'why' }, h('strong', {}, t('讲解', 'How it works')), ...p.why.map((l) => h('p', {}, ...rich(l))));
    async function questions() {
      const { tasks, again: another } = makeTasks(stop, Math.random), total = tasks.length;
      let missedOnes = 0, extra = 0;
      for (let i = 0; i < tasks.length; i++) {
        const task: Task = tasks[i], p = task.problem, bonus = i >= total;
        mark(i, tasks.length, bonus ? t('再来一题', 'One more like that') : t('练习', 'Practice'));
        mood('');
        note.textContent = '';
        foot.replaceChildren();
        body.replaceChildren();
        if (p.line) body.append(h('p', { className: 'sum' }, ...rich(`${p.line} = ?`)));
        if (p.fig) body.append(chalk(p.fig));
        const first = 'fill' in p.answer ? p.answer.fill[0].before : '';
        tell(p.ask, ...(p.line ? [p.line] : []), ...(first && /[+−×÷]/.test(first) ? [first] : []));
        const passed = await new Promise<boolean>((go) => {
          let missed = 0;
          const field = answering(p.answer, {
            right: () => go(true), almost: hint,
            wrong: (el) => {
              missed++;
              if (missed === 1 && !bonus) missedOnes++;
              sfx.no();
              wobble(el);
              mood('-think');
              if (missed === 1) { hint(p.hint); return; }
              // Twice wrong: time to explain, not to guess on.
              field.show();
              note.textContent = '';
              const why = explain(p);
              body.append(why);
              say(...p.why);
              const next = button(t('我懂了，继续', 'I see, go on'), () => go(false));
              foot.replaceChildren(next);
              next.focus({ preventScroll: true });
              card.scrollIntoView({ block: 'end', behavior: 'smooth' });
            },
          });
          body.append(field.el);
          field.el.querySelector<HTMLElement>('.digit, .option')?.focus({ preventScroll: true });
        });
        if (!open) return;
        if (!passed) { if (extra < MORE) { extra++; tasks.push(another(task)); } top(); continue; }
        mood('-wow');
        sfx.win();
        hint(cheers()[i % 4]);
        await pause(1200);
        if (!open) return;
        top();
      }
      close(starsFor(missedOnes, total));
    }

    void (async () => { if (teach && !test) await blackboard(); if (open) await questions(); })();
  });
}
