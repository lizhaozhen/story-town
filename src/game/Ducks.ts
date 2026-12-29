import Phaser from 'phaser';
import { ART_SCALE } from './art';
import { POND, type Spot } from './layout';

/** Mother Duck on the pond, and the ducklings that were found: in a line behind the otter, or swimming. */
export class Ducks {
  readonly mother: Phaser.GameObjects.Image;
  private line: Phaser.GameObjects.Image[] = [];
  private trail: Spot[] = [];
  private home = false;

  constructor(private scene: Phaser.Scene) {
    this.mother = scene.add.image(POND.x, POND.y, 'duck').setOrigin(0.5, 0.9).setScale(0.8 / ART_SCALE).setDepth(1).setInteractive({ useHandCursor: true });
  }

  /** Match the save. */
  set(found: number, home: boolean, player: Spot) {
    while (this.line.length > found) this.line.pop()!.destroy();
    while (this.line.length < found) {
      this.line.push(this.scene.add.image(player.x, player.y, 'duckling').setOrigin(0.5, 0.92).setScale(1 / ART_SCALE));
    }
    this.home = home;
  }

  update(time: number, player: Spot) {
    const swim = time / 5200;
    this.mother.setPosition(POND.x + Math.cos(swim) * POND.rx * 0.5, POND.y + 14 + Math.sin(swim) * POND.ry * 0.32).setFlipX(Math.sin(swim) > 0);
    const last = this.trail[0];
    if (!last || Math.hypot(last.x - player.x, last.y - player.y) > 6) {
      this.trail.unshift({ x: player.x, y: player.y });
      this.trail.length = Math.min(this.trail.length, 40);
    }
    this.line.forEach((d, i) => {
      let to: Spot;
      if (this.home) {
        const a = swim - 0.75 - i * 0.42;
        to = { x: POND.x + Math.cos(a) * POND.rx * 0.55, y: POND.y + 14 + Math.sin(a) * POND.ry * 0.38 };
      } else to = this.trail[Math.min(this.trail.length - 1, 9 + i * 7)];
      const dx = to.x - d.x, dy = to.y - d.y;
      const walking = Math.hypot(dx, dy) > 3;
      if (Math.abs(dx) > 1) d.setFlipX(dx < 0);
      d.setPosition(d.x + dx * 0.16, d.y + dy * 0.16).setAngle(walking && !this.home ? Math.sin(time / 70 + i) * 9 : 0).setDepth(this.home ? 2 : d.y);
    });
  }
}
