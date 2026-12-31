import Phaser from 'phaser';
import type { Img } from '../game/WalkScene';

/** A small game with its own picture, shown over the map. The view is at least 640 x 760, however the window is shaped. */
export abstract class StageScene extends Phaser.Scene {
  protected view = { w: 0, h: 0 };
  protected back!: Img;
  protected readonly wait = (ms: number) => new Promise<void>((done) => { this.time.delayedCall(ms, done); });

  /** First in `create`. */
  protected stage(back: string) {
    this.back = this.add.image(0, 0, back).setOrigin(0.5, 1).setDepth(-10);
    this.fit();
    this.scale.on('resize', this.refit, this);
    this.events.once('shutdown', () => { this.scale.off('resize', this.refit, this); });
  }

  /** Put everything where it belongs in `view`. */
  protected abstract arrange(): void;
  private refit() { this.fit(); this.arrange(); }

  private fit() {
    const { width, height } = this.scale;
    const zoom = Math.min(height / 760, width / 640);
    this.view = { w: width / zoom, h: height / zoom };
    this.cameras.main.setZoom(zoom).centerOn(this.view.w / 2, this.view.h / 2);
    this.back.setPosition(this.view.w / 2, this.view.h).setScale(Math.max(this.view.w / this.back.width, this.view.h / this.back.height) * 1.01);
  }

  protected tween(config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((done) => { this.tweens.add({ ...config, onComplete: () => done() }); });
  }
}
