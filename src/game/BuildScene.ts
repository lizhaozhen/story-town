import Phaser from 'phaser';
import type { Material } from '../core/story';
import { t } from '../core/i18n';
import { hint } from '../ui/ui';
import { sfx } from '../ui/sound';
import { ART_SCALE, HOUSE, houseParts, type HousePart } from './art';

interface Piece { part: HousePart; img: Phaser.GameObjects.Image; ghost: Phaser.GameObjects.Image; placed: boolean; index: number }

/** Put the house together: drag a piece near its place, or just tap it. */
export class BuildScene extends Phaser.Scene {
  private pieces: Piece[] = [];
  private view!: Phaser.GameObjects.Image;
  private material!: Material;
  private done!: () => void;
  private unit = 1;
  private house = { x: 0, y: 0, k: 1 };
  private finished = false;

  constructor() { super('Build'); }

  init(data: { material: Material; done: () => void }) {
    this.material = data.material;
    this.done = data.done;
    this.finished = false;
  }

  create() {
    this.cameras.main.setBackgroundColor('#b9dcec');
    this.view = this.add.image(0, 0, 'view').setDepth(-10);
    this.input.dragDistanceThreshold = 10;
    this.pieces = houseParts(this.material).map((part, index) => {
      const key = `part-${this.material}-${part.key}`;
      const ghost = this.add.image(0, 0, key).setAlpha(0.38).setTint(0xdfe9ff).setDepth(index);
      const img = this.add.image(0, 0, key).setDepth(20 + index).setInteractive({ useHandCursor: true, draggable: true });
      const piece: Piece = { part, img, ghost, placed: false, index };
      let dragged = false;
      img.on('pointerdown', () => { dragged = false; });
      img.on('dragstart', () => { dragged = true; img.setDepth(50).setScale(this.full()); });
      img.on('drag', (_p: unknown, x: number, y: number) => img.setPosition(x, y));
      img.on('dragend', (p: Phaser.Input.Pointer) => {
        const slot = this.slot(piece);
        // Check the finger too: after a fast flick the picture can lag behind it.
        const near = (at: { x: number; y: number }) => Phaser.Math.Distance.BetweenPoints(at, slot) < 120 * this.unit;
        if (near(img) || near(p)) this.place(piece);
        else this.tweens.add({ targets: img, ...this.tray(piece), duration: 250 });
      });
      img.on('pointerup', () => { if (!dragged) this.place(piece); });
      return piece;
    });
    this.arrange();
    this.scale.on('resize', this.arrange, this);
    const removeHint = hint(t('把零件拖到房子上，点一下也可以！', 'Drag each piece onto the house, or just tap it!'));
    this.events.once('shutdown', () => {
      removeHint();
      this.scale.off('resize', this.arrange, this);
    });
  }

  private full = () => (this.unit * this.house.k) / ART_SCALE;

  private slot({ part }: Piece) {
    const u = this.unit * this.house.k;
    return { x: this.house.x + (part.x + part.w / 2 - HOUSE.w / 2) * u, y: this.house.y + (part.y + part.h / 2 - HOUSE.h / 2) * u };
  }

  private tray({ part, index }: Piece) {
    const { width: w, height: h } = this.scale;
    const portrait = h > w;
    // A fixed shuffle, so the pieces are not lined up in building order.
    const n = [3, 0, 4, 1, 5, 2][index];
    const [bx, by] = portrait ? [(n % 3) - 1, Math.floor(n / 3)] : [n % 2, Math.floor(n / 2) - 1];
    const x = portrait ? w / 2 + bx * 200 * this.unit : w / 2 + (190 + bx * 190) * this.unit;
    const y = portrait ? h / 2 + (200 + by * 160) * this.unit : h / 2 + (by * 175 + 20) * this.unit;
    return { x, y, scale: (this.unit * Math.min(1, 165 / part.w, 140 / part.h)) / ART_SCALE };
  }

  private arrange() {
    const { width: w, height: h } = this.scale;
    const portrait = h > w;
    this.view.setPosition(w / 2, h / 2).setScale(Math.max(w / this.view.width, h / this.view.height));
    this.unit = portrait ? Math.min(w / 640, h / 1000) : Math.min(w / 1000, h / 620);
    this.house = portrait ? { x: w / 2, y: h / 2 - 170 * this.unit, k: 1.4 } : { x: w / 2 - 230 * this.unit, y: h / 2 + 10 * this.unit, k: 1.25 };
    for (const p of this.pieces) {
      const s = this.slot(p);
      p.ghost.setPosition(s.x, s.y).setScale(this.full());
      if (p.placed) p.img.setPosition(s.x, s.y).setScale(this.full());
      else { const t = this.tray(p); p.img.setPosition(t.x, t.y).setScale(t.scale); }
    }
  }

  private place(p: Piece) {
    if (p.placed) return;
    p.placed = true;
    p.img.disableInteractive();
    sfx.place();
    this.tweens.add({
      targets: p.img, ...this.slot(p), scale: this.full(), duration: 260, ease: 'Back.out',
      onComplete: () => {
        p.img.setDepth(p.index);
        p.ghost.setVisible(false);
        // Only this piece: another one may be in the child's other hand.
        p.img.setPosition(this.slot(p).x, this.slot(p).y).setScale(this.full());
        if (!this.finished && this.pieces.every((q) => q.placed)) {
          this.finished = true;
          sfx.win();
          this.time.delayedCall(1300, () => this.done());
        }
      },
    });
  }
}
