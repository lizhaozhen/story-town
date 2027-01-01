/** The Number Express: six carriages to choose the grade, and the station with its stops. A page, without Phaser. */
import './train.css';
import { t } from '../core/i18n';
import type { GameSession } from '../core/session';
import { h } from '../ui/dom';
import { storybook } from '../ui/games';
import { sfx, speak } from '../ui/sound';
import { button, choose, modal, modalOpen, pic, talk, toast, type Hud } from '../ui/ui';
import { lessonAt, stopName } from './lessons';
import { playStop } from './play';
import * as S from './story';
import { beforeTest, confession, ending, FRIENDS, friendName, fuzzyName, lampLit, opening, PITCH } from './tale';

const starRow = (n: number) => h('span', { className: 'stars', role: 'img', ariaLabel: t(`${n} 颗星`, `${n} stars`) }, ...[0, 1, 2].map((i) => pic('sky-star', i < n ? '' : 'missing')));

export class TrainMap {
  private el = h('div', { className: 'express' });
  private busy = false;
  private closed = false;

  constructor(host: HTMLElement, private session: GameSession<S.TrainSave>, private hud: Hud<S.TrainSave>) {
    host.append(this.el);
    this.draw();
    void this.begin();
  }

  destroy() { this.closed = true; this.el.remove(); }

  /** Make the page match the save; also after a change of language. */
  draw() {
    const s = this.session.save, g = s.grade ?? 0, next = S.nextStop(s, g), lit = S.lampOn(s, g);
    this.session.stale = false;
    const row = this.el.querySelector('.carriages')?.scrollLeft ?? 0;
    const carriages = h('nav', { className: 'carriages', ariaLabel: t('选年级', 'Choose a grade') }, pic('toot', 'engine'), ...Array.from({ length: S.GRADES }, (_, i) => {
      const b = h('button', { type: 'button', className: `carriage grade-${i}${i === g ? ' chosen' : ''}`, onclick: () => { sfx.tap(); this.ride(i); } }, h('b', {}, S.gradeName(i)), h('small', {}, S.stationName(i)), pic(S.lampOn(s, i) ? 'lamp-on' : 'lamp', 'light'));
      if (i === g) b.ariaCurrent = 'true';
      return b;
    }));
    const finale = S.lamps(s) === S.GRADES ? h('button', { type: 'button', className: `btn big finale${s.ended ? ' quiet' : ''}`, onclick: () => { sfx.tap(); void this.finale(); } }, pic(s.ended ? 'fuzzy-happy' : 'fuzzy'), s.ended ? t('再去看看糊糊', 'Visit Fuzzy again') : t('去找糊糊', 'Go and find Fuzzy')) : null;
    this.el.replaceChildren(pic(`station-${g}`, 'scenery'), h('div', { className: 'inner' }, carriages, finale,
      h('section', { className: `platform grade-${g}`, ariaLabel: S.stationName(g) },
        h('div', { className: 'host' }, pic(FRIENDS[g], 'who'), h('h2', {}, S.stationName(g), h('small', {}, t(`${S.gradeName(g)} · ${friendName(g)}`, `${S.gradeName(g)} · ${friendName(g)}`))), pic(lit ? 'lamp-on' : 'lamp', 'signal')),
        h('div', { className: 'tickets' }, ...S.stopsOf(g).map((x, i) => this.ticket(x, i, x === next))))));
    this.el.querySelector('.carriages')!.scrollLeft = row;
  }

  private ticket(stop: number, i: number, now: boolean) {
    const s = this.session.save, open = S.isOpen(s, stop), done = s.done.includes(stop), test = S.isTest(stop);
    return h('button', { type: 'button', className: `ticket${now ? ' now' : ''}${done ? ' done' : ''}${test ? ' test' : ''}`, disabled: !open, onclick: () => { sfx.tap(); void this.play(stop); } },
      h('b', {}, test ? pic(done ? 'lamp-on' : 'lamp') : String(i + 1)),
      h('span', {}, stopName(stop), h('small', {}, test ? open ? t('10 道题，点亮信号灯', '10 questions to light the lamp') : t('学完 5 课就打开', 'Opens after the 5 lessons') : done ? t('学过了，可以再练', 'Learned. Practise again') : now ? t('从这里开始', 'Start here') : t('故事、讲解、练习', 'Story, lesson, practice'))),
      s.stars[stop] ? starRow(s.stars[stop]) : null);
  }

  private ride(grade: number) {
    if (this.busy) return;
    void this.session.set(S.chooseGrade(this.session.save, grade));
    this.draw();
    sfx.gust();
    this.show();
  }
  /** Bring the chosen carriage into view. */
  private show() { this.el.querySelector('.carriage.chosen')?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); }

  /** Show the next stop. */
  find() {
    const now = this.el.querySelector<HTMLElement>('.finale:not(.quiet), .ticket.now');
    now?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (now) { now.classList.remove('beat'); void now.offsetWidth; now.classList.add('beat'); }
  }

  /** Story, lessons and choices: one after another, without the menu. */
  private async run(what: () => Promise<void>) {
    if (this.busy || modalOpen()) return;
    this.busy = true;
    this.hud.visible(false);
    try { await what(); } finally {
      this.busy = false;
      if (!this.closed) { this.hud.visible(true); this.draw(); }
    }
  }

  /** The storybook and the grade, when they are still missing. */
  private async begin() {
    await this.run(async () => {
      if (!this.session.save.met) { await storybook(opening()); if (this.closed) return; await this.session.set(S.readIntro(this.session.save)); }
      if (this.session.save.grade === null) await this.chooseGrade();
    });
    if (!this.closed) this.show();
  }

  private chooseGrade() {
    const title = t('你上几年级？', 'Which grade are you in?');
    speak(title);
    return new Promise<void>((done) => {
      const m = modal(title, h('div', { className: 'choices grades' }, ...Array.from({ length: S.GRADES }, (_, g) => h('button', { type: 'button', className: 'choice', onclick: () => { sfx.tap(); m.close(); void this.session.set(S.chooseGrade(this.session.save, g)).then(done); } }, pic(FRIENDS[g]), S.gradeName(g), h('small', {}, S.stationName(g))))),
        h('p', { className: 'note' }, t('六个年级随时都可以换，想学哪一课就学哪一课。', 'You can switch between all six grades at any time and take any lesson you like.')));
    });
  }

  private play(stop: number) {
    const g = S.gradeOf(stop), test = S.isTest(stop);
    return this.run(async () => {
      for (let first = true; ; first = false) {
        let teach = !test;
        if (test) { if (first && !this.session.save.done.includes(stop)) await talk(FRIENDS[g], friendName(g), beforeTest(g), PITCH[g]); } else if (!first) teach = false;
        else {
          const how = this.session.save.stars[stop] ? await choose(stopName(stop), [{ id: 'story', art: FRIENDS[g], label: t('听故事', 'Story') }, { id: 'lesson', art: 'chestnut', label: t('看讲解', 'Lesson') }, { id: 'practice', art: 'sky-star', label: t('直接做题', 'Practice') }]) : 'story';
          if (how === 'story') await storybook(lessonAt(stop).story.map((text, i) => ({ back: `station-${g}`, art: i % 2 ? ['chestnut', FRIENDS[g]] : [FRIENDS[g], 'chestnut-think'], text })));
          teach = how !== 'practice';
        }
        if (this.closed) return;
        const stars = await playStop(stop, teach);
        if (stars === null || this.closed) return;
        const before = this.session.save;
        await this.session.set(S.finishStop(before, stop, stars));
        const won = test && !before.done.includes(stop);
        const again = await this.result(stars, won);
        if (this.closed) return;
        if (won) {
          this.draw();
          sfx.magic();
          await talk(FRIENDS[g], friendName(g), lampLit(g), PITCH[g]);
          toast('lamp-on', t(`${S.stationName(g)}的信号灯亮了！`, `The lamp of ${S.stationName(g)} is on!`));
        }
        if (!again) break;
      }
    }).then(() => { if (!this.closed) this.find(); });
  }

  private result(stars: number, won: boolean): Promise<boolean> {
    const praise = [t('完成啦！再练一次会更熟', 'Done! Practice makes it stick'), t('真不错！', 'Very good!'), t('全都对啦！', 'All right the first time!')][stars - 1];
    speak(praise);
    sfx.tune();
    return new Promise((done) => {
      const end = (again: boolean) => { m.close(); done(again); };
      const m = modal(praise, h('div', { className: 'won' }, starRow(stars), pic('chestnut-wow')), h('div', { className: 'row' },
        button(won ? t('点亮信号灯', 'Light the lamp') : t('回车站', 'Station'), () => end(false)), won ? null : button(t('再练一组', 'Practise again'), () => end(true), 'btn quiet')));
    });
  }

  /** Explain it to Fuzzy, and the fog is gone. */
  private finale() {
    return this.run(async () => {
      await talk('fuzzy', fuzzyName(), confession(), 1.5);
      if (this.closed) return;
      await storybook(ending());
      if (this.closed) return;
      const first = !this.session.save.ended;
      await this.session.set(S.clearFog(this.session.save));
      if (first) { sfx.tune(); toast('fuzzy-happy', t('新贴纸：雾散了！', 'New sticker: the fog is gone!')); }
    });
  }

  replay() { this.draw(); void this.begin(); }
}
