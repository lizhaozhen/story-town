import Phaser from 'phaser';
import { t } from '../core/i18n';
import { ART_SCALE } from '../game/art';
import { calm, type Img } from '../game/WalkScene';
import { h } from '../ui/dom';
import { sfx, speak } from '../ui/sound';
import { pic, root } from '../ui/ui';
import { CATCH, FLY_LIGHTS, FLY_STARS, MARGIN, cloudHeight, starHeight } from './flight';
import { StageScene } from './stage';

/** `tower`: gather lights and bring them to the school, instead of the lesson. `clue`: what is said over the last picture. */
export interface Flight { tower?: boolean; clue: () => Promise<void>; done: () => void }

const SPEED = 230;
/** Way between two stars. */
const GAP = 330;

/** The broom follows the finger. Stars are caught, clouds are soft, and nobody can fall. */
export class FlyScene extends StageScene {
  private flight!: Flight;
  private far: Img[] = [];
  private stars: Img[] = [];
  private clouds: Img[] = [];
  private rider!: Img;
  private goal = { x: 0, y: 0 };
  private push = 0;
  private way = 0;
  private sent = 0;
  private missed = 0;
  private caught = 0;
  private ending = false;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private bar!: HTMLElement;

  constructor() { super('Fly'); }

  init(flight: Flight) {
    this.flight = flight;
    Object.assign(this, { far: [], stars: [], clouds: [], push: 0, way: GAP * 0.6, sent: 0, missed: 0, caught: 0, ending: false });
  }

  create() {
    this.stage(this.flight.tower ? 'night' : 'sky');
    this.rider = this.add.image(0, 0, 'rider').setScale(1 / ART_SCALE).setDepth(10);
    this.far = Array.from({ length: 6 }, (_, i) => this.add.image((i / 6) * (this.view.w + 300), this.view.h * (0.15 + ((i * 37) % 60) / 100), 'sky-cloud').setScale((0.7 + (i % 3) * 0.25) / ART_SCALE).setAlpha(0.28).setDepth(-5));
    this.rider.setPosition(-120, this.view.h / 2);
    this.goal = { x: this.restX(), y: this.view.h / 2 };
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT', false) as typeof this.keys;
    const steer = (p: Phaser.Input.Pointer) => { if (p.isDown) this.goal = { x: p.worldX, y: p.worldY }; };
    this.input.on('pointerdown', steer);
    this.input.on('pointermove', steer);

    const how = this.flight.tower ? t('接住装着光的泡泡，送到高塔上！', 'Catch the bubbles of light and take them to the tower!') : t('按住屏幕，扫帚会跟着手指飞！', 'Hold your finger down and the broom will follow it!');
    this.bar = h('div', { className: 'hint fly-bar', role: 'status' }, pic(this.prize), h('span', {}, how));
    root().append(this.bar);
    speak(how);
    this.events.once('shutdown', () => { this.bar.remove(); });
  }

  private get prize() { return this.flight.tower ? 'light-bubble' : 'sky-star'; }
  private get needed() { return this.flight.tower ? FLY_LIGHTS : FLY_STARS; }

  /** Not too far left on a phone, so there is time to see what comes. */
  private restX() { return Math.max(110, this.view.w * 0.24); }

  protected arrange() {}

  update(time: number, delta: number) {
    const s = Math.min(delta, 50) / 1000;
    const { w, h: high } = this.view;
    const k = this.keys;
    const dx = Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown);
    const dy = Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown);
    this.goal.x = Phaser.Math.Clamp(this.goal.x + dx * 420 * s, 100, w * 0.7);
    this.goal.y = Phaser.Math.Clamp(this.goal.y + dy * 420 * s, MARGIN, high - MARGIN);
    this.push *= Math.exp(-s * 2.5);
    const near = 1 - Math.exp(-s * 5);
    const rise = this.goal.y + this.push - this.rider.y;
    this.rider.x += (this.goal.x - this.rider.x) * near;
    this.rider.y = Phaser.Math.Clamp(this.rider.y + rise * near, MARGIN * 0.7, high - MARGIN * 0.7);
    this.rider.setAngle(Phaser.Math.Clamp(rise * 0.08, -14, 14) + (calm() ? 0 : Math.sin(time / 300) * 2));

    for (const c of this.far) { c.x -= SPEED * 0.3 * s; if (c.x < -100) c.x = w + 100; }
    for (const c of this.clouds) {
      c.x -= SPEED * s;
      if (c.getData('soft') || Math.abs(c.x - this.rider.x) > 100 || Math.abs(c.y - 38 - this.rider.y) > 78) continue;
      c.setData('soft', true);
      this.push = this.rider.y < c.y - 38 ? -150 : 150;
      sfx.squeak();
      this.tweens.add({ targets: c, scaleY: 0.7 / ART_SCALE, scaleX: 1.2 / ART_SCALE, duration: 130, yoyo: true, repeat: 1 });
    }
    for (const star of [...this.stars]) {
      star.x -= SPEED * s;
      star.setAngle(Math.sin(time / 260 + star.y) * 10);
      if (Phaser.Math.Distance.BetweenPoints(star, this.rider) < CATCH) this.take(star);
      else if (star.x < -60) { this.stars.splice(this.stars.indexOf(star), 1); star.destroy(); this.missed++; }
    }
    this.clouds = this.clouds.filter((c) => c.x > -120 || (c.destroy(), false));
    this.way += SPEED * s;
    if (!this.ending && this.way >= GAP) { this.way -= GAP; this.send(); }
  }

  private send() {
    const { w, h: high } = this.view;
    const y = starHeight(this.sent, Phaser.Math.Clamp(this.rider.y, MARGIN, high - MARGIN), this.missed, high);
    this.stars.push(this.add.image(w + 60, y, this.prize).setScale(1 / ART_SCALE).setDepth(5));
    // The first two stars come alone.
    if (this.sent > 1 && this.sent % 2 === 0) this.clouds.push(this.add.image(w + 90, cloudHeight(y, high) + 38, 'sky-cloud').setOrigin(0.5, 1).setScale(1 / ART_SCALE).setDepth(4));
    this.sent++;
  }

  private take(star: Img) {
    this.stars.splice(this.stars.indexOf(star), 1);
    this.tweens.add({ targets: star, y: star.y - 90, alpha: 0, scale: 1.6 / ART_SCALE, duration: 420, onComplete: () => star.destroy() });
    if (this.ending) return;
    // Help fades slowly, so a child who needs it keeps catching stars.
    this.missed = Math.max(0, Math.min(this.missed, 4) - 1);
    this.caught++;
    sfx.pick();
    this.bar.querySelector('span')!.textContent = `${this.caught} / ${this.needed}`;
    if (this.caught === this.needed) void this.land();
  }

  private async land() {
    this.ending = true;
    sfx.win();
    this.rider.setTexture('rider-wow');
    this.goal = { x: this.view.w * 0.4, y: this.view.h * 0.35 };
    await this.wait(900);
    this.bar.hidden = true;
    await (this.flight.tower ? this.lightTower() : this.showTrail());
    await this.flight.clue();
    this.flight.done();
  }

  /** From up here a line of light can be seen, down between the clouds. */
  private async showTrail() {
    const { w, h: high } = this.view;
    for (let i = 0; i < 15; i++) {
      const x = w * (0.12 + (i / 14) * 0.76), y = high * (0.7 + Math.sin(i * 0.62) * 0.05);
      const light = this.add.image(x, y, 'glow').setTint(0xffc531).setScale(0.95).setAlpha(0).setDepth(6);
      const core = this.add.image(x, y, 'spark').setScale(0.75 / ART_SCALE).setAlpha(0).setDepth(7);
      this.tweens.add({ targets: [light, core], alpha: 1, duration: 350, delay: i * 90 });
    }
    sfx.magic();
    await this.wait(1900);
  }

  /** The school comes into view, and every light finds its place at the top. */
  private async lightTower() {
    const { w, h: high } = this.view;
    const tower = this.add.image(w + 320, high * 0.98, 'school').setOrigin(0.5, 1).setScale(0.9 / ART_SCALE).setDepth(3);
    this.goal = { x: w * 0.3, y: high * 0.3 };
    await this.tween({ targets: tower, x: w * 0.7, duration: 1300, ease: 'Sine.out' });
    const top = tower.y - tower.displayHeight + 20;
    for (let i = 0; i < FLY_LIGHTS; i++) {
      const light = this.add.image(this.rider.x + 60, this.rider.y, 'light-bubble').setScale(0.8 / ART_SCALE).setDepth(12);
      this.tweens.add({ targets: light, x: tower.x + (i - (FLY_LIGHTS - 1) / 2) * 38, y: top - 26 + Math.abs(i - (FLY_LIGHTS - 1) / 2) * 24, duration: 900, delay: i * 200, ease: 'Sine.inOut', onStart: () => sfx.pick() });
    }
    await this.wait(900 + FLY_LIGHTS * 200);
    this.tweens.add({ targets: this.add.image(tower.x, top, 'glow').setTint(0xffe27a).setDepth(4).setAlpha(0), alpha: 1, scale: 4, duration: 600 });
    sfx.magic();
    await this.wait(1000);
  }
}
