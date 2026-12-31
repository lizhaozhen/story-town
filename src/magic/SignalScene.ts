import Phaser from 'phaser';
import { t } from '../core/i18n';
import { ART_SCALE } from '../game/art';
import { calm, type Img } from '../game/WalkScene';
import { h } from '../ui/dom';
import { sfx, speak } from '../ui/sound';
import { button, modalOpen, root } from '../ui/ui';
import type { Signal } from './story';
import { StageScene } from './stage';

/** `answer`: what is said when the biggest cloud opens its eyes. */
export interface BigSignal { kind: Signal; answer: () => Promise<void>; done: () => void }

const FRIENDS = ['moss', 'button', 'drizzle', 'maple-wave', 'gust'] as const;
const STRIPES = [0xf27a6a, 0xffb04d, 0xffe27a, 0x8fd07a, 0x7fb8ec];

/** Everybody helps once: each friend adds a tone or a stripe. Then the biggest cloud wakes up. */
export class SignalScene extends StageScene {
  private signal!: BigSignal;
  private friends: Img[] = [];
  private helped = new Set<number>();
  private tower!: Img;
  private mother!: Img;
  private arcs!: Phaser.GameObjects.Graphics;
  private stripes = 0;
  private lamps: Img[] = [];
  private bar!: HTMLElement;
  private awake = false;

  constructor() { super('Signal'); }

  init(signal: BigSignal) {
    this.signal = signal;
    this.helped.clear();
    Object.assign(this, { friends: [], lamps: [], stripes: 0, awake: false });
  }

  create() {
    this.stage('night');
    this.mother = this.add.image(0, 0, 'mother').setDepth(-5);
    this.arcs = this.add.graphics().setDepth(-6);
    this.tower = this.add.image(0, 0, 'school').setOrigin(0.5, 1).setDepth(0);
    this.lamps = Array.from({ length: 5 }, () => this.add.image(0, 0, 'glow').setTint(0xffe27a).setScale(0.8).setDepth(1).setAlpha(0.35));
    this.friends = FRIENDS.map((f, i) => {
      const img = this.add.image(0, 0, f).setOrigin(0.5, 1).setDepth(10 + i).setInteractive({ useHandCursor: true });
      img.on('pointerdown', () => { if (!modalOpen()) this.join(i); });
      return img;
    });
    this.arrange();
    const song = this.signal.kind === 'song';
    const how = song ? t('点一点每个朋友，大家一起唱歌！', 'Tap every friend and sing together!') : t('点一点每个朋友，一起画彩虹！', 'Tap every friend and paint a rainbow together!');
    this.bar = h('div', { className: 'signal-bar' }, h('span', { role: 'status' }, how), button(t('下一个朋友', 'Next friend'), () => this.join(FRIENDS.findIndex((_, i) => !this.helped.has(i))), 'btn quiet'));
    root().append(this.bar);
    speak(how);
    this.events.once('shutdown', () => { this.bar.remove(); });
  }

  protected arrange() {
    const { w, h: high } = this.view;
    const cx = w / 2;
    this.mother.setPosition(cx, high * 0.24).setScale((this.awake ? 0.95 : 0.62) / 1.5);
    this.tower.setPosition(cx, high * 0.79).setScale(0.62 / ART_SCALE);
    const wide = Math.min(w * 0.9, 820);
    this.friends.forEach((img, i) => img.setPosition(cx + (i - 2) * (wide / 5), high * (i % 2 ? 0.94 : 0.9)).setScale((i === 0 ? 0.9 : 0.95) / ART_SCALE));
    this.lamps.forEach((l, i) => l.setPosition(cx + (i - 2) * 26, this.tower.y - this.tower.displayHeight + 26 + Math.abs(i - 2) * 16));
    this.paint();
  }

  /** The rainbow, from the outside in. */
  private paint() {
    const r = Math.min(this.view.w * 0.46, 420);
    this.arcs.clear();
    for (let i = 0; i < this.stripes; i++) this.arcs.lineStyle(24, STRIPES[i], 0.85).beginPath().arc(this.view.w / 2, this.view.h * 0.72, r - i * 23, Math.PI, 0).strokePath();
  }

  private join(i: number) {
    if (i < 0 || this.helped.has(i) || this.helped.size === FRIENDS.length) return;
    const n = this.helped.size;
    this.helped.add(i);
    const img = this.friends[i];
    sfx.sing(n);
    this.tweens.add({ targets: img, y: img.y - 34, duration: 190, yoyo: true, ease: 'Sine.out' });
    this.lamps[n].setAlpha(1);
    if (this.signal.kind === 'song') this.notes(img);
    else { this.stripes = n + 1; this.paint(); this.arcs.setAlpha(0.6); this.tweens.add({ targets: this.arcs, alpha: 1, duration: 400 }); }
    this.bar.querySelector('span')!.textContent = `${n + 1} / ${FRIENDS.length}`;
    if (n + 1 === FRIENDS.length) void this.send();
  }

  private notes(from: Img) {
    for (let k = 0; k < 5; k++) {
      const note = this.add.image(from.x, from.y - from.displayHeight, 'note').setScale(0.8 / ART_SCALE).setDepth(20);
      this.tweens.add({ targets: note, x: this.view.w / 2 + (k - 2) * 60, y: this.view.h * 0.2, alpha: 0, angle: (k - 2) * 12, duration: 2100, delay: k * 170, ease: 'Sine.inOut', onComplete: () => note.destroy() });
    }
  }

  private async send() {
    this.bar.hidden = true;
    await this.wait(900);
    // The light goes up from the tower.
    if (this.signal.kind === 'song') { sfx.tune(); this.friends.forEach((f) => this.notes(f)); } else sfx.magic();
    this.lamps.forEach((l, i) => { this.tweens.add({ targets: l, scale: 1.9, duration: 700, delay: i * 90, yoyo: true, repeat: 1 }); });
    await this.wait(1900);
    const up = this.mother;
    if (!calm()) await this.tween({ targets: up, x: up.x + 12, duration: 160, yoyo: true, repeat: 2 });
    this.awake = true;
    up.setTexture('mother-awake');
    sfx.win();
    await this.tween({ targets: up, scale: 0.95 / 1.5, duration: 1100, ease: 'Back.out' });
    this.friends[2].setTexture('drizzle-wow');
    await this.signal.answer();
    this.bar.remove();
    // Home at last.
    const baby = this.friends[2].setTexture('drizzle').setDepth(30);
    sfx.gust();
    await this.tween({ targets: baby, x: up.x, y: up.y + 235, duration: 1500, ease: 'Sine.inOut' });
    sfx.tune();
    for (let i = 0; i < 18; i++) {
      const heart = this.add.image(up.x, up.y + 40, i % 3 ? 'heart' : 'sky-star').setScale(0.6 / ART_SCALE).setDepth(40);
      const a = (i / 18) * Math.PI * 2;
      this.tweens.add({ targets: heart, x: up.x + Math.cos(a) * 300, y: up.y + 40 + Math.sin(a) * 230, alpha: 0, duration: 1900, onComplete: () => heart.destroy() });
    }
    await this.wait(2300);
    this.signal.done();
  }
}
