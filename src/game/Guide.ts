import Phaser from 'phaser';
import { sfx } from '../ui/sound';
import { ART_SCALE } from './art';
import type { Spot } from './layout';
import type { BubbleIcon } from './pictures/props';

/** Nobody has made progress for this long: the bird comes by itself. */
const PATIENCE = 12000;
type Img = Phaser.GameObjects.Image;

/** Who flies ahead. Each has a second picture ending in `-down`, for moving wings. */
export type GuideFace = 'bird' | 'glowleaf';

/** Shows the way without arrows: bubbles over the friends who are waiting, and a small guide that flies ahead. */
export class Guide {
  private bird: Img;
  private bubbles: Img[];
  private since = 0;
  private flying = false;

  constructor(private scene: Phaser.Scene, friends: number, private face: GuideFace) {
    this.bird = scene.add.image(0, 0, face).setScale(1 / ART_SCALE).setDepth(9000).setVisible(false);
    this.bubbles = Array.from({ length: friends }, () => scene.add.image(0, 0, 'bubble-talk').setOrigin(0.5, 1).setScale(1 / ART_SCALE).setDepth(8900).setVisible(false));
  }

  /** Something was achieved: the bird has done its work. */
  progress() { this.since = 0; if (this.flying) this.leave(); }

  /** The player asked for help. */
  call(from: Spot) {
    if (this.flying) return;
    this.flying = true;
    this.scene.tweens.killTweensOf(this.bird);
    this.bird.setPosition(from.x - 500, from.y - 420).setVisible(true).setAlpha(1);
    sfx.chirp();
  }

  private leave() {
    this.flying = false;
    this.scene.tweens.add({ targets: this.bird, x: this.bird.x + 600, y: this.bird.y - 600, duration: 1500, ease: 'Sine.in', onComplete: () => this.bird.setVisible(false) });
  }

  hide() { this.bird.setVisible(false); this.flying = false; this.bubbles.forEach((b) => b.setVisible(false)); }

  update(time: number, delta: number, player: Spot, target: Spot | null, waiting: { at: Img; icon: BubbleIcon }[]) {
    this.bubbles.forEach((b, i) => {
      const w = waiting[i];
      b.setVisible(!!w);
      if (w) b.setTexture(`bubble-${w.icon}`).setPosition(w.at.x + 34, w.at.y - w.at.displayHeight + 6 + Math.sin(time / 300 + i) * 4);
    });
    if (this.bird.visible) this.bird.setTexture(Math.floor(time / 130) % 2 ? this.face : `${this.face}-down`);
    if (!target) { if (this.flying) this.leave(); return; }
    this.since += delta;
    if (this.since > PATIENCE && !this.flying) this.call(player);
    if (!this.flying) return;
    // Fly a little ahead of the player, and wait over the place itself.
    const dx = target.x - player.x, dy = target.y - 60 - (player.y - 60), d = Math.hypot(dx, dy) || 1;
    const ahead = Math.min(d, 190);
    const x = player.x + (dx / d) * ahead, y = player.y - 110 + (dy / d) * ahead * 0.8 + Math.sin(time / 260) * 10;
    const k = 1 - Math.exp(-delta / 260);
    if (Math.abs(x - this.bird.x) > 4) this.bird.setFlipX(x < this.bird.x);
    this.bird.setPosition(this.bird.x + (x - this.bird.x) * k, this.bird.y + (y - this.bird.y) * k);
  }
}
