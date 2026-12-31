import Phaser from 'phaser';
import { t } from '../core/i18n';
import { ART_SCALE } from '../game/art';
import { calm, type Img } from '../game/WalkScene';
import { h } from '../ui/dom';
import { sfx, speak } from '../ui/sound';
import { modalOpen, pic, root } from '../ui/ui';
import { HIDEOUTS, NEAR, SHADOWS, Search, hiding, type Shadow } from './night';
import { StageScene } from './stage';

/** `again`: just for fun, and nobody is sad. `found`: what is said when a shadow turns out to be something else. */
export interface Night { again: boolean; found: (what: Shadow) => Promise<void>; done: () => void }

const PICTURE: Record<Shadow, string> = { can: 'can', laundry: 'laundry', nibbler: 'button', drizzle: 'drizzle' };
/** The hole in the dark picture is about a tenth of its width. */
const DARK_SIZE = 4200;

/** A circle of light in the dark garden. Shadows look odd until the light rests on them. */
export class NightScene extends StageScene {
  private night!: Night;
  private search!: Search;
  private shapes!: Record<Shadow, Img>;
  private dark!: Img;
  private light = { x: 0, y: 0 };
  private warm!: Img;
  private goal = { x: 0, y: 0 };
  private busy = false;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private bar!: HTMLElement;
  private rustled = 0;

  constructor() { super('Night'); }

  init(night: Night) {
    this.night = night;
    this.search = new Search();
    this.busy = false;
    this.rustled = 0;
  }

  create() {
    this.stage('night');
    this.shapes = Object.fromEntries(SHADOWS.map((s) => [s, this.add.image(0, 0, s === 'drizzle' && !this.night.again ? 'drizzle-cry' : PICTURE[s]).setOrigin(0.5, 1).setScale(1.15 / ART_SCALE).setTintFill(0x1d2150).setDepth(2).setVisible(s !== 'drizzle')])) as Record<Shadow, Img>;
    this.warm = this.add.image(0, 0, 'glow').setScale(3.2).setTint(0xffe9a0).setAlpha(0.35).setDepth(4);
    this.dark = this.add.image(0, 0, 'dark').setDepth(5).setDisplaySize(DARK_SIZE, DARK_SIZE);
    this.goal = { x: this.view.w * 0.5, y: this.view.h * 0.4 };
    this.moveLight(1);
    this.arrange();
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT', false) as typeof this.keys;
    // A mouse moves the light without pressing; a finger has to touch anyway.
    const shine = (p: Phaser.Input.Pointer) => { if (!this.busy && !modalOpen()) this.goal = { x: p.worldX, y: p.worldY }; };
    this.input.on('pointerdown', shine);
    this.input.on('pointermove', shine);

    const how = t('移动亮光，照一照奇怪的影子！', 'Move the light and shine it on the strange shadows!');
    this.bar = h('div', { className: 'hint fly-bar', role: 'status' }, pic('glowleaf'), h('span', {}, how));
    root().append(this.bar);
    speak(how);
    this.events.once('shutdown', () => { this.bar.remove(); });
  }

  protected arrange() {
    for (const s of SHADOWS) this.shapes[s].setPosition(HIDEOUTS[s].x * this.view.w, HIDEOUTS[s].y * this.view.h + this.shapes[s].displayHeight / 2);
    this.goal = { x: Math.min(this.goal.x, this.view.w), y: Math.min(this.goal.y, this.view.h) };
  }

  private moveLight(k: number) {
    this.light.x += (this.goal.x - this.light.x) * k;
    this.light.y += (this.goal.y - this.light.y) * k;
    this.warm.setPosition(this.light.x, this.light.y);
    this.dark.setPosition(this.light.x, this.light.y);
  }

  update(time: number, delta: number) {
    const s = Math.min(delta, 50) / 1000;
    if (!this.busy) {
      const k = this.keys;
      this.goal.x = Phaser.Math.Clamp(this.goal.x + (Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown)) * 420 * s, 0, this.view.w);
      this.goal.y = Phaser.Math.Clamp(this.goal.y + (Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown)) * 420 * s, 0, this.view.h);
    }
    this.moveLight(1 - Math.exp(-s * 9));
    if (this.busy) return;
    const on = hiding(this.search.found).find((x) => Math.hypot(this.light.x - this.shapes[x].x, this.light.y - (this.shapes[x].y - this.shapes[x].displayHeight / 2)) < NEAR) ?? null;
    const found = this.search.look(on, delta);
    for (const x of hiding(this.search.found)) this.shapes[x].setAngle(x === on && !calm() ? Math.sin(time / 45) * 3 * this.search.share : 0);
    if (found) void this.reveal(found);
    else if (this.search.needsHelp && time > this.rustled + 3500) this.rustle(time);
  }

  /** The nearest shadow gives itself away. */
  private rustle(time: number) {
    this.rustled = time;
    const next = hiding(this.search.found).map((x) => this.shapes[x]).sort((a, b) => Phaser.Math.Distance.BetweenPoints(a, this.light) - Phaser.Math.Distance.BetweenPoints(b, this.light))[0];
    if (!next) return;
    sfx.rustle();
    for (let i = 0; i < 5; i++) {
      const star = this.add.image(next.x + (i - 2) * 26, next.y - next.displayHeight * 0.6, 'spark').setScale(0.7 / ART_SCALE).setDepth(6);
      this.tweens.add({ targets: star, y: star.y - 70, alpha: 0, duration: 1500, delay: i * 120, onComplete: () => star.destroy() });
    }
  }

  private async reveal(what: Shadow) {
    this.busy = true;
    const img = this.shapes[what];
    this.goal = { x: img.x, y: img.y - img.displayHeight / 2 };
    img.setAngle(0).clearTint();
    sfx.magic();
    this.bar.querySelector('span')!.textContent = `${this.search.found.length} / ${SHADOWS.length}`;
    const size = 1.15 / ART_SCALE;
    await this.tween({ targets: img, scaleX: size * 1.15, scaleY: size * 1.15, duration: 220, yoyo: true });
    await this.night.found(what);
    if (what === 'drizzle') { this.night.done(); return; }
    // What was found stays bright.
    img.setDepth(5.5).setAlpha(0.92);
    if (hiding(this.search.found)[0] === 'drizzle') await this.sniffle();
    this.busy = false;
  }

  /** One more shadow, very small, and it is raining on it. */
  private async sniffle() {
    this.shapes.drizzle.setVisible(true).setAlpha(0);
    if (!this.night.again) sfx.sniff();
    this.bar.querySelector('span')!.textContent = this.night.again ? t('还有一个影子躲着呢！', 'One more shadow is hiding!') : t('嘘……谁在吸鼻子？', 'Shh... who is sniffling?');
    speak(this.bar.querySelector('span')!.textContent!);
    await this.tween({ targets: this.shapes.drizzle, alpha: 1, duration: 900 });
  }
}
