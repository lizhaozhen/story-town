/** The small games of the Cloud School. Nothing here can be lost, and nothing has a time limit. */
import { t } from '../core/i18n';
import { h } from '../ui/dom';
import { panel, pause, wobble } from '../ui/games';
import { sfx, speak } from '../ui/sound';
import { button, pic } from '../ui/ui';
import { Brew, INGREDIENTS, RECIPES, Stir, type Ingredient } from './potion';
import { SIGN_BOX, Trace, type Point, type SignName } from './signs';

/** The gate is asleep: tickle it where it giggles. */
export async function tickleGate(): Promise<void> {
  const spots = [t('左边', 'Left side'), t('右边', 'Right side'), t('头顶', 'Top')];
  const face = pic('gate');
  const stage = h('div', { className: 'windy gate-face' }, face);
  const p = panel(t('大门睡着了，挠挠它的痒痒！', 'The gate is asleep. Tickle it!'), stage);
  const laughs = [t('嘻嘻！', 'Hee hee!'), t('哈哈，好痒呀！', 'Ha ha, that tickles!'), t('哈哈哈！我醒啦！', 'Ha ha ha! I am awake!')];
  for (const [i, name] of spots.entries()) {
    await new Promise<void>((done) => {
      const b = h('button', { type: 'button', className: `hole tickle-${i}`, ariaLabel: name }, pic('spark'));
      b.onclick = () => {
        b.remove();
        sfx.giggle();
        p.note.textContent = laughs[i];
        face.classList.remove('wobble');
        void face.offsetWidth;
        face.classList.add('wobble');
        done();
      };
      stage.append(b);
      b.focus({ preventScroll: true });
    });
    await pause(450);
  }
  face.src = pic('gate-awake').src;
  sfx.win();
  await pause(1100);
  p.close();
}

const SVG = 'http://www.w3.org/2000/svg';
function svg<K extends keyof SVGElementTagNameMap>(tag: K, props: Record<string, string | number>, ...children: Node[]): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(props)) el.setAttribute(k, String(v));
  el.append(...children);
  return el;
}

const titles = (): Record<SignName, string> => ({
  circle: t('用手指画一个圆圈', 'Draw a circle with your finger'), wave: t('用手指画一条波浪', 'Draw a wave with your finger'), star: t('用手指画一颗星星', 'Draw a star with your finger'),
});

/** Follow the glowing line. Dots can also be tapped one after another, or chosen with the button. */
export async function drawSign(name: SignName): Promise<void> {
  const trace = new Trace(name);
  const line = (points: Point[], end: boolean) => `M${points.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('L')}${end ? 'z' : ''}`;
  const glow = svg('path', { class: 'sign-glow' });
  const ink = svg('path', { class: 'sign-ink' });
  const dots = trace.dots.map((d) => svg('circle', { class: 'sign-dot', cx: trace.points[d].x, cy: trace.points[d].y, r: 11 }));
  const pad = svg('svg', { viewBox: `0 0 ${SIGN_BOX} ${SIGN_BOX}`, class: 'sign', 'aria-hidden': 'true' },
    svg('path', { class: 'sign-way', d: line(trace.points, trace.closed) }), glow, ink, ...dots);
  const lamp = pic(`lantern-${name}`, 'sign-lamp');
  const step = button(t('点到下一个圆点', 'Go to the next dot'), () => { const n = trace.nextDot(); if (n !== null) { trace.tapDot(n); show(); } }, 'btn quiet');
  const p = panel(titles()[name], h('div', { className: 'sign-row' }, lamp, pad as unknown as HTMLElement), step);
  p.note.textContent = t('从亮亮的圆点开始。画歪了没关系，手也可以抬起来。', 'Begin at the bright dot. It need not be perfect, and you may lift your finger.');
  let finish = () => {};
  const finished = new Promise<void>((done) => { finish = done; });

  function show() {
    const { points, drawn, closed } = trace;
    let d = '';
    points.forEach((q, i) => {
      if (!drawn.has(i)) return;
      const before = i ? i - 1 : closed ? points.length - 1 : -1;
      d += drawn.has(before) ? `M${points[before].x.toFixed(1)} ${points[before].y.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}` : `M${q.x.toFixed(1)} ${q.y.toFixed(1)}h.1`;
    });
    glow.setAttribute('d', d);
    ink.setAttribute('d', d);
    const next = trace.nextDot();
    dots.forEach((dot, i) => { dot.setAttribute('class', `sign-dot${trace.drawn.has(trace.dots[i]) ? ' lit' : ''}${i === next ? ' next' : ''}`); });
    lamp.style.setProperty('--light', String(0.5 + trace.share * 0.5));
    if (trace.done) finish();
  }

  const at = (e: PointerEvent): Point => {
    const box = pad.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width) * SIGN_BOX, y: ((e.clientY - box.top) / box.height) * SIGN_BOX };
  };
  let finger: number | null = null;
  pad.addEventListener('pointerdown', (e) => {
    if (finger !== null) return;
    e.preventDefault();
    finger = e.pointerId;
    pad.setPointerCapture(finger);
    trace.down(at(e));
    show();
  });
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId !== finger) return;
    // Quick strokes: also the points between two pictures.
    for (const x of e.getCoalescedEvents?.() ?? []) trace.move(at(x));
    trace.move(at(e));
    show();
  });
  const up = (e: PointerEvent) => { if (e.pointerId === finger) { finger = null; trace.up(); } };
  pad.addEventListener('pointerup', up);
  pad.addEventListener('pointercancel', up);

  show();
  await finished;
  step.disabled = true;
  pad.classList.add('done');
  lamp.src = pic(`lantern-${name}-on`).src;
  lamp.style.setProperty('--light', '0.5');
  p.note.textContent = t('亮啦！', 'It shines!');
  sfx.magic();
  await pause(1300);
  p.close();
}

const NUMBERS = () => [t('一', 'One'), t('二', 'Two'), t('三', 'Three'), t('四', 'Four')];
const foods = (): Record<Ingredient, { name: string; add: (n: number) => string }> => ({
  blueberry: { name: t('蓝莓', 'Blueberry'), add: (n) => t(`放 ${n} 颗蓝莓`, `Add ${n} ${n > 1 ? 'blueberries' : 'blueberry'}`) },
  mint: { name: t('薄荷', 'Mint'), add: (n) => t(`放 ${n} 片薄荷`, `Add ${n} mint ${n > 1 ? 'leaves' : 'leaf'}`) },
  honey: { name: t('蜂蜜', 'Honey'), add: (n) => t(`放 ${n} 滴蜂蜜`, `Add ${n} ${n > 1 ? 'drops' : 'drop'} of honey`) },
  feather: { name: t('羽毛', 'Feather'), add: (n) => t(`放 ${n} 根羽毛`, `Add ${n} ${n > 1 ? 'feathers' : 'feather'}`) },
  moondrop: { name: t('月光糖', 'Moon sweet'), add: (n) => t(`放 ${n} 颗月光糖`, `Add ${n} moon ${n > 1 ? 'sweets' : 'sweet'}`) },
});

/** Follow the picture recipe, then stir. The last recipe fills the kitchen with bubbles. */
export async function cookPotion(recipe: number): Promise<void> {
  const brew = new Brew(RECIPES[recipe]);
  const good = recipe === RECIPES.length - 1;
  const food = foods();
  const lines = brew.steps.map(({ what, count }) => h('li', {}, ...Array.from({ length: count }, () => pic(what))));
  const pot = pic('cauldron', 'cauldron');
  const spoon = pic('spoon', 'spoon');
  const stage = h('div', { className: 'kitchen' }, pic('kitchen', 'book-back'), spoon, pot);
  const shelf = h('div', { className: 'shelf' });
  const p = panel(t('照着配方，从左边开始放', 'Follow the recipe from the left'), h('ol', { className: 'recipe' }, ...lines), stage, shelf);
  const ask = (aloud = true) => {
    const s = brew.step;
    if (!s) return;
    p.note.textContent = food[s.what].add(s.count);
    if (aloud) speak(p.note.textContent);
  };
  const show = () => lines.forEach((li, i) => {
    li.className = brew.inPot(i) === brew.steps[i].count ? 'done' : brew.steps[i] === brew.step ? 'now' : '';
    li.querySelectorAll('img').forEach((img, n) => img.classList.toggle('in', n < brew.inPot(i)));
  });
  show();
  ask(false);
  // After the title was read; not if the child has begun already.
  const first = setTimeout(ask, 2400);

  await new Promise<void>((done) => {
    shelf.append(...INGREDIENTS.map((what) => {
      const b = h('button', { type: 'button', className: 'choice small' }, pic(what), food[what].name);
      b.onclick = () => {
        clearTimeout(first);
        const before = brew.step;
        const added = brew.add(what);
        if (added !== 'in') {
          sfx.no();
          wobble(b);
          const now = food[before!.what].add(before!.count);
          p.note.textContent = added === 'enough' ? t(`${food[what].name}够啦！现在${now}。`, `That is enough of that! Now: ${now}.`) : t(`看看配方：现在${now}。`, `Look at the recipe: ${now}.`);
          speak(p.note.textContent);
          return;
        }
        sfx.plop();
        const drop = pic(what, 'drop');
        stage.append(drop);
        setTimeout(() => drop.remove(), 700);
        show();
        const i = brew.steps.indexOf(before!);
        const n = brew.inPot(i);
        p.note.textContent = NUMBERS()[n - 1];
        speak(p.note.textContent, 1.3);
        if (brew.step === before) return;
        if (brew.step) { const next = brew.step; setTimeout(() => { if (brew.step === next && brew.inPot(brew.steps.indexOf(next)) === 0) ask(); }, 900); } else done();
      };
      return b;
    }));
  });
  shelf.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  await pause(900);

  // Stirring: go round in the pot, or use the button.
  const stir = new Stir();
  const bar = h('progress', { max: 1, value: 0, ariaLabel: t('搅好了多少', 'Stirred so far') });
  p.note.textContent = t('用手指在锅里转圈圈，搅一搅！', 'Stir! Go round and round in the pot with your finger.');
  speak(p.note.textContent);
  stage.classList.add('stirring');
  await new Promise<void>((done) => {
    let angle = 0;
    const turn = () => {
      spoon.style.setProperty('--x', String(Math.cos(angle)));
      spoon.style.setProperty('--y', String(Math.sin(angle)));
      bar.value = stir.share;
      if (stir.done) done();
    };
    const b = button(t('搅一搅', 'Stir'), () => { stir.half(); angle += Math.PI; turn(); }, 'btn');
    shelf.classList.add('stir');
    shelf.replaceChildren(bar, b);
    b.focus({ preventScroll: true });
    const move = (e: PointerEvent) => {
      const box = pot.getBoundingClientRect();
      // The pot is seen from the side, so its opening looks flat.
      const dx = e.clientX - (box.left + box.width / 2), dy = (e.clientY - (box.top + box.height * 0.33)) * 2.4;
      stir.move(dx, dy);
      angle = Math.atan2(dy, dx);
      turn();
    };
    let finger: number | null = null;
    stage.addEventListener('pointerdown', (e) => { if (finger !== null) return; e.preventDefault(); finger = e.pointerId; stage.setPointerCapture(finger); move(e); });
    stage.addEventListener('pointermove', (e) => { if (e.pointerId === finger) move(e); });
    const up = (e: PointerEvent) => { if (e.pointerId === finger) { finger = null; stir.up(); } };
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    turn();
  });
  stage.classList.remove('stirring');
  bar.remove();

  if (!good) {
    shelf.replaceChildren();
    spoon.classList.add('hiccup');
    p.note.textContent = t('嗝！嗝！勺子打起嗝来了！', 'Hic! Hic! The spoon has the hiccups!');
    speak(p.note.textContent, 1.4);
    for (let i = 0; i < 4; i++) { sfx.hiccup(); await pause(800); }
  } else {
    pot.src = pic('cauldron-good').src;
    sfx.magic();
    p.note.textContent = t('好多泡泡！点一点！', 'So many bubbles! Pop them!');
    speak(p.note.textContent);
    stage.append(...Array.from({ length: 9 }, (_, i) => {
      const b = h('button', { type: 'button', className: 'soap', ariaLabel: t('泡泡', 'Bubble') }, pic('soap'));
      b.style.cssText = `left:${10 + ((i * 41) % 80)}%;--s:${0.7 + (i % 3) * 0.25};animation-delay:${(i * 0.45).toFixed(2)}s`;
      b.onclick = () => { sfx.pop(); b.style.visibility = 'hidden'; setTimeout(() => { b.style.visibility = ''; }, 1500); };
      return b;
    }));
    await new Promise<void>((done) => {
      const b = button(t('做好啦！', 'All done!'), done);
      shelf.replaceChildren(b);
      b.focus({ preventScroll: true });
    });
  }
  p.close();
}
