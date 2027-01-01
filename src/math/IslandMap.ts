/** The map of Number Island: five islands with five levels each, then the lighthouse. A page that scrolls sideways, without Phaser. */
import './math.css';
import { t } from '../core/i18n';
import type { GameSession } from '../core/session';
import { h } from '../ui/dom';
import { panel, pause, storybook } from '../ui/games';
import { sfx, speak } from '../ui/sound';
import { button, modal, modalOpen, pic, talk, toast, type Hud } from '../ui/ui';
import { ARMS } from './pictures';
import { playLevel } from './play';
import { levelName, type Grade } from './questions';
import * as S from './story';
import { confession, ending, found, FRIENDS, friendName, hello, inkyName, opening, PITCH } from './tale';

/** Where the levels of an island lie, in percent of its picture. */
const PLACES = [[13, 69], [31, 79], [50, 83], [69, 79], [87, 69]] as const;
const ages = () => [t('3–4 岁', 'Age 3–4'), t('5–6 岁', 'Age 5–6'), t('7–8 岁', 'Age 7–8')];
const starRow = (n: number) => h('span', { className: 'stars', role: 'img', ariaLabel: t(`${n} 颗星`, `${n} stars`) }, ...[0, 1, 2].map((i) => pic('sky-star', i < n ? '' : 'missing')));

export class IslandMap {
  private el = h('div', { className: 'islands' });
  private age = h('div', { className: 'age' });
  private busy = false;
  private closed = false;

  constructor(host: HTMLElement, private session: GameSession<S.MathSave>, private hud: Hud<S.MathSave>) {
    host.append(this.el, this.age);
    // A mouse wheel turns the other way.
    this.el.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { this.el.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    this.draw();
    this.find('auto');
    void this.begin();
  }

  destroy() { this.closed = true; this.el.remove(); this.age.remove(); }

  /** Make the map match the save; also after a change of language. */
  draw() {
    const s = this.session.save;
    this.session.stale = false;
    const islands = Array.from({ length: S.ISLANDS }, (_, i) => {
      const first = i * S.LEVELS_PER_ISLAND, done = s.level >= first + S.LEVELS_PER_ISLAND;
      return h('section', { className: `island${s.level < first ? ' far' : ''}`, ariaLabel: S.islandName(i) },
        h('h2', {}, S.islandName(i), done ? pic('pearl') : null),
        h('div', { className: 'land' }, pic(`isle-${i}`, 'ground'), pic(FRIENDS[i], 'friend'), ...PLACES.map(([x, y], j) => this.stop(first + j, x, y))));
    });
    const ready = s.level === S.LEVEL_TOTAL;
    const tower = h('section', { className: `island tower${ready ? '' : ' far'}`, ariaLabel: t('灯塔', 'Lighthouse') }, h('h2', {}, t('灯塔', 'Lighthouse')),
      h('div', { className: 'land' }, h('button', { type: 'button', className: `beacon${ready && !s.ended ? ' now' : ''}`, disabled: !ready, ariaLabel: t('去灯塔', 'Go to the lighthouse'), onclick: () => { sfx.tap(); void this.finale(); } }, pic(s.ended ? 'lighthouse-on' : 'lighthouse'), ready ? pic(s.ended ? 'inky-happy' : 'inky', 'inky') : null, ready && !s.ended ? pic('millet', 'here') : null)));
    this.el.replaceChildren(h('div', { className: 'water' }, ...islands, tower));
    this.age.replaceChildren(button(s.grade === null ? t('选年龄', 'Choose age') : ages()[s.grade], () => { if (!this.busy) void this.run(() => this.chooseAge()); }, 'chip'));
    this.age.hidden = s.grade === null;
  }

  private stop(level: number, x: number, y: number) {
    const s = this.session.save, now = level === s.level, open = S.isOpen(s, level);
    const b = h('button', { type: 'button', className: `stop${now ? ' now' : open ? ' done' : ''}${S.isLastOfIsland(level) ? ' last' : ''}`, disabled: !open, ariaLabel: t(`第 ${level + 1} 关 ${levelName(level)}`, `Level ${level + 1}: ${levelName(level)}`), onclick: () => { sfx.tap(); void this.play(level); } },
      h('b', {}, String(level + 1)), s.stars[level] ? starRow(s.stars[level]) : null, now ? pic('millet', 'here') : null);
    b.style.left = `${x}%`;
    b.style.top = `${y}%`;
    return b;
  }

  /** Bring the next level into view. */
  find(behavior: ScrollBehavior = 'smooth') {
    const now = this.el.querySelector<HTMLElement>('.now');
    now?.closest('section')?.scrollIntoView({ behavior, inline: 'center', block: 'nearest' });
    if (behavior === 'smooth' && now) { now.classList.remove('beat'); void now.offsetWidth; now.classList.add('beat'); }
  }

  /** Story, questions and choices: one after another, without the menu. */
  private async run(what: () => Promise<void>) {
    if (this.busy || modalOpen()) return;
    this.busy = true;
    this.hud.visible(false);
    try { await what(); } finally {
      this.busy = false;
      if (!this.closed) { this.hud.visible(true); this.draw(); }
    }
  }

  /** The storybook and the age, when they are still missing. */
  async begin() {
    const s = this.session.save;
    if (s.met && s.grade !== null) return;
    await this.run(async () => {
      if (!s.met) { await storybook(opening()); if (this.closed) return; await this.session.set(S.readIntro(this.session.save)); }
      if (this.session.save.grade === null) await this.chooseAge();
    });
    if (!this.closed) this.find();
  }

  private chooseAge() {
    const title = t('你几岁啦？', 'How old are you?');
    speak(title);
    return new Promise<void>((done) => {
      const pick = (g: Grade) => { m.close(); void this.session.set(S.chooseGrade(this.session.save, g)).then(done); };
      const about = [t('从数到 5 开始', 'Starts with counting to 5'), t('从数到 10 开始', 'Starts with counting to 10'), t('从数到 20 开始', 'Starts with counting to 20')];
      const m = modal(title, h('div', { className: 'choices' }, ...ages().map((label, g) => h('button', { type: 'button', className: 'choice', ariaPressed: String(this.session.save.grade === g), onclick: () => { sfx.tap(); pick(g as Grade); } }, pic(['duckling', 'millet', 'owl'][g]), label, h('small', {}, about[g])))),
        h('p', { className: 'note' }, t('每一关都从这里开始，越来越难，最后几题大人也要想一想。以后随时可以换，星星不会丢。', 'Every level starts here and gets harder and harder. The last questions make grown-ups think too. You can change this at any time. Your stars stay.')));
    });
  }

  private play(level: number) {
    return this.run(async () => {
      for (let at = level; ;) {
        const s = this.session.save, i = S.islandOf(at);
        if (at === s.level && at % S.LEVELS_PER_ISLAND === 0) await talk(FRIENDS[i], friendName(i), hello(i), PITCH[i]);
        const stars = await playLevel(at, s.grade ?? 1);
        if (stars === null || this.closed) return;
        const before = this.session.save;
        await this.session.set(S.finishLevel(before, at, stars));
        const after = this.session.save, won = after.level > before.level && S.isLastOfIsland(at);
        const next = await this.result(at, stars, won);
        if (this.closed) return;
        if (won) {
          await talk(FRIENDS[i], friendName(i), found(i), PITCH[i]);
          toast('pearl', t(`找到第 ${i + 1} 颗光珠！`, `You found pearl number ${i + 1}!`));
        }
        if (next === 'again') continue;
        if (next === 'map') break;
        at++;
      }
    }).then(() => { if (!this.closed) this.find(); });
  }

  private result(level: number, stars: number, won: boolean): Promise<'next' | 'again' | 'map'> {
    const praise = [t('闯关成功！', 'Level done!'), t('真厉害！', 'Very good!'), t('全都对啦！', 'All right the first time!')][stars - 1];
    speak(praise);
    sfx.tune();
    return new Promise((done) => {
      const end = (what: 'next' | 'again' | 'map') => { m.close(); done(what); };
      const m = modal(praise, h('div', { className: 'won' }, starRow(stars), pic('millet-wow')), h('div', { className: 'row' },
        won ? button(t('去看光珠', 'See the pearl'), () => end('map')) : S.isLastOfIsland(level) ? button(t('回地图', 'Map'), () => end('map')) : button(t('下一关', 'Next level'), () => end('next')),
        won ? null : button(t('再玩一次', 'Play again'), () => end('again'), 'btn quiet'),
        won || S.isLastOfIsland(level) ? null : button(t('回地图', 'Map'), () => end('map'), 'btn quiet')));
    });
  }

  /** Count the arms of Inky, and the light is back. */
  private finale() {
    return this.run(async () => {
      await talk('inky', inkyName(), confession(), 1.4);
      if (this.closed) return;
      await countArms();
      await storybook(ending());
      if (this.closed) return;
      const first = !this.session.save.ended;
      await this.session.set(S.lightUp(this.session.save));
      if (first) { sfx.tune(); toast('lighthouse-on', t('新贴纸：灯塔亮了！', 'New sticker: the light is back!')); }
    });
  }

  replay() { this.draw(); this.find('auto'); void this.begin(); }
}

async function countArms() {
  const face = pic('inky');
  const stage = h('div', { className: 'arms' }, face);
  const p = panel(t('点一点墨墨的手臂，一条一条数', 'Tap Inky’s arms and count them one by one'), stage);
  let n = 0;
  await new Promise<void>((done) => {
    for (const [i, [x, y]] of ARMS.entries()) {
      const b = h('button', { type: 'button', className: 'arm', ariaLabel: t(`第 ${i + 1} 条手臂`, `Arm ${i + 1}`), onclick: () => {
        b.disabled = true;
        b.textContent = String(++n);
        sfx.sing(n - 1);
        speak(String(n), 1.4);
        p.note.textContent = String(n);
        if (n === ARMS.length) done();
      } });
      b.style.left = `${(x / 360) * 100}%`;
      b.style.top = `${(y / 320) * 100}%`;
      stage.append(b);
    }
  });
  face.src = pic('inky-happy').src;
  p.note.textContent = t('8 条！墨墨有 8 条手臂！', '8! Inky has 8 arms!');
  speak(p.note.textContent, 1.4);
  sfx.win();
  await pause(2400);
  p.close();
}
