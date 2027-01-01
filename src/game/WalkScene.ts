import Phaser from 'phaser';
import type { GameSession } from '../core/session';
import { modalOpen, type Hud } from '../ui/ui';
import { ART_SCALE } from './art';
import { Guide, type GuideFace } from './Guide';
import type { BubbleIcon } from './pictures/props';

export interface Spot { x: number; y: number }
export type Img = Phaser.GameObjects.Image;
/** Somebody on the map. `face` is a picture that may also have `-blink`, `-step1` and `-step2`. */
export interface Actor { img: Img; face: string; walking: boolean; blinkAt: number }
export interface Waiting { at: Img; icon: BubbleIcon }
const SPEED = 270;
/** Less movement for people who asked their device for that. */
export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** What every story shares: a map to walk around on, friends to visit, a guide, a camera and saving the place. */
export abstract class WalkScene<T extends Spot> extends Phaser.Scene {
  protected session!: GameSession<T>;
  protected hud!: Hud;
  protected player!: Phaser.Physics.Arcade.Image;
  protected actors: Actor[] = [];
  protected guide!: Guide;
  protected solids: Phaser.GameObjects.Zone[] = [];
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private goal: Spot | null = null;
  private holding = false;
  /** Somebody or something the player tapped and is walking to. */
  protected visiting: number | null = null;
  protected busy = false;
  /** The friend just talked to; walk away (or tap the friend) before it starts again. */
  protected latch: number | null = null;
  private stuckFor = 0;
  private sinceSave = 0;

  constructor(key: string, protected readonly world: { width: number; height: number }) { super(key); }

  /** Where to stand to visit friend `i`. */
  protected abstract standAt(i: number): Spot;
  /** Make the map match the save. */
  protected abstract refresh(): void;
  /** Progress from another device came in: redraw, and do not leave the player inside a wall. */
  protected abstract catchUp(): void;
  /** Collecting and meeting friends, once per picture while the player can walk. */
  protected abstract walkAround(): void;
  /** The next place in the story, for the guide. */
  protected abstract nextPlace(): Spot | null;
  protected abstract waiting(): Waiting[];

  /** First thing in `create`: the scene object is used again when the story starts again. */
  protected begin() {
    this.session = this.registry.get('session');
    this.hud = this.registry.get('hud');
    this.solids = [];
    this.busy = false;
    this.goal = null;
    this.visiting = null;
    this.latch = null;
    this.holding = false;
    this.physics.world.setBounds(40, 60, this.world.width - 80, this.world.height - 80);
  }

  /** Last in `create`: the player, the others who move, keys, pointer and camera. */
  protected enter(face: string, others: [Img, string][], friends: () => unknown[], guide: GuideFace) {
    const { x, y } = this.session.save;
    this.player = this.physics.add.image(x, y, face).setOrigin(0.5, 1).setScale(1 / ART_SCALE).setCollideWorldBounds(true);
    this.player.body!.setSize(80, 40).setOffset(this.player.width / 2 - 40, this.player.height - 49);
    this.actors = [[this.player, face] as [Img, string], ...others].map(([img, f], i) => ({ img, face: f, walking: false, blinkAt: 1000 + i * 700 }));
    this.physics.add.collider(this.player, this.solids);
    this.guide = new Guide(this, 3, guide);

    // No key capture: Space and Enter must still reach the HTML buttons.
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT', false) as typeof this.keys;
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: unknown[]) => {
      if (this.busy || modalOpen()) return;
      // Tapping plants or the ground means: walk there.
      const all = friends();
      if (!over.some((o) => all.includes(o))) this.visiting = null;
      this.holding = true;
      // Set the goal now: a quick tap can start and end between two frames.
      this.goal = { x: p.worldX, y: p.worldY };
    });
    const release = () => { this.holding = false; };
    this.input.on('pointerup', release);
    this.input.on('pointerupoutside', release);

    this.cameras.main.setBounds(0, 0, this.world.width, this.world.height).startFollow(this.player, true, 0.12, 0.12);
    this.fit();
    this.cameras.main.centerOn(x, y);
    this.scale.on('resize', this.fit, this);
    const flush = () => this.savePosition();
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', flush);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.fit, this);
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', flush);
    });
  }

  /** The guide shows the way; also when the task at the top is tapped. */
  callGuide() { if (!this.busy && !modalOpen()) this.guide.call(this.player); }

  protected solid(x: number, y: number, w: number, h: number) {
    const z = this.add.zone(x, y, w, h);
    this.physics.add.existing(z, true);
    this.solids.push(z);
    return z;
  }
  protected open(wall: Phaser.GameObjects.Zone, on: boolean) { (wall.body as Phaser.Physics.Arcade.StaticBody).enable = !on; }

  protected sprite(key: string, x: number, y: number): Img {
    return this.add.image(x, y, key).setOrigin(0.5, 1).setScale(1 / ART_SCALE).setDepth(y);
  }

  protected look(face: string, img: Img) { this.actors.find((a) => a.img === img)!.face = face; }

  /** Blinking, breathing and moving feet. */
  private animate(time: number) {
    this.actors.forEach((a, i) => {
      if (time > a.blinkAt + 140) a.blinkAt = time + 2200 + Math.random() * 2800;
      const move = a.walking ? ['-step1', '', '-step2', ''][Math.floor(time / 95) % 4] : time > a.blinkAt ? '-blink' : '';
      const key = this.textures.exists(a.face + move) ? a.face + move : a.face;
      if (a.img.texture.key !== key) a.img.setTexture(key);
      // Not the player: its size also sets where it bumps into things.
      if (i && !calm()) a.img.scaleY = (1 + Math.sin(time / 520 + i) * 0.012) / ART_SCALE;
    });
  }

  private zoom() {
    const { width: w, height: h } = this.scale;
    const dpr: number = this.registry.get('dpr');
    return Math.max(w / this.world.width, h / this.world.height, dpr * Phaser.Math.Clamp(Math.min(w / 1150, h / 680) / dpr, 0.55, 1.6));
  }
  private fit() { this.cameras.main.setZoom(this.zoom()); }

  protected bob(img: Img, y: number) { this.tweens.add({ targets: img, y: y - 10, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); }

  update(time: number, delta: number) {
    this.animate(time);
    this.player.setDepth(this.player.y);
    if (this.busy || modalOpen()) {
      this.player.setVelocity(0).setAngle(0);
      this.actors[0].walking = false;
      this.holding = false;
      this.goal = null;
      // Phaser also hears taps on a panel that lies over the map.
      this.visiting = null;
      this.guide.hide();
      return;
    }
    if (this.session.stale) { this.session.stale = false; this.catchUp(); }
    this.move(time, delta);
    this.guide.update(time, delta, this.player, this.nextPlace(), this.waiting());
    this.walkAround();
    this.sinceSave += delta;
    if (this.sinceSave > 2000) this.savePosition();
  }

  /** Rounded, as it is saved. */
  protected here(): Spot { return { x: Math.round(this.player.x), y: Math.round(this.player.y) }; }

  private savePosition() {
    this.sinceSave = 0;
    const s = this.session.save;
    const at = this.here();
    if (Math.hypot(at.x - s.x, at.y - s.y) > 4) void this.session.set({ ...s, ...at });
  }

  /** The next point on the way to a place; a straight line, if the map knows nothing better. */
  protected route(to: Spot): Spot { return to; }

  private move(time: number, delta: number) {
    const k = this.keys;
    const v = new Phaser.Math.Vector2(
      Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown),
      Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown));
    if (v.lengthSq()) {
      this.goal = null;
      this.visiting = null;
    } else {
      if (this.visiting !== null) {
        this.goal = this.standAt(this.visiting);
      } else if (this.holding) {
        const p = this.input.activePointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
        this.goal = { x: p.x, y: p.y };
      }
      if (this.goal) {
        const to = this.route(this.goal);
        v.set(to.x - this.player.x, to.y - this.player.y);
        if (Math.hypot(this.goal.x - this.player.x, this.goal.y - this.player.y) < 8) { v.set(0, 0); this.goal = null; }
      }
    }
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    // Give up on a goal behind an obstacle, instead of walking into it forever.
    const moved = Math.hypot(body.deltaX(), body.deltaY());
    this.stuckFor = this.goal && !this.holding && moved < 0.5 ? this.stuckFor + delta : 0;
    if (this.stuckFor > 500) { this.goal = null; this.visiting = null; this.stuckFor = 0; v.set(0, 0); }
    if (v.lengthSq()) {
      v.normalize().scale(SPEED);
      if (Math.abs(v.x) > 20) this.player.setFlipX(v.x < 0);
    }
    this.player.setVelocity(v.x, v.y).setAngle(v.lengthSq() ? Math.sin(time / 95) * 3 : 0);
    this.actors[0].walking = v.lengthSq() > 0;
  }

  protected nearest(all: Spot[]): Spot | null {
    const d = (p: Spot) => Phaser.Math.Distance.BetweenPoints(p, this.player);
    return all.reduce<Spot | null>((best, p) => (!best || d(p) < d(best) ? p : best), null);
  }

  /** Dialogue and little films: the map waits, and the menu is out of the way. */
  protected async scenePlay(run: () => Promise<void>) {
    this.busy = true;
    this.visiting = null;
    this.hud.visible(false);
    try { await run(); } finally {
      this.busy = false;
      this.visiting = null;
      this.hud.visible(true);
      this.guide.progress();
    }
  }

  protected tween(config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((done) => { this.tweens.add({ ...config, onComplete: () => done() }); });
  }

  protected pan(x: number, y: number, ms = 900): Promise<void> {
    return new Promise((done) => {
      this.cameras.main.pan(x, y, ms, 'Sine.easeInOut', true, (_c: unknown, progress: number) => { if (progress === 1) done(); });
    });
  }
  protected follow() { this.cameras.main.startFollow(this.player, true, 0.12, 0.12); }

  /** Pictures flying out in a ring. */
  protected celebrate({ x, y }: Spot, art: (i: number) => string = (i) => (i % 3 ? 'heart' : `flower-${i % 4}`)) {
    for (let i = 0; i < 16; i++) {
      const heart = this.add.image(x, y - 120, art(i)).setScale(0.7 / ART_SCALE).setDepth(9500);
      const a = (i / 16) * Math.PI * 2;
      this.tweens.add({ targets: heart, x: x + Math.cos(a) * 230, y: y - 120 + Math.sin(a) * 190, alpha: 0, angle: 180, duration: 1300, ease: 'Cubic.out', onComplete: () => heart.destroy() });
    }
  }

  protected async walk(img: Img, to: Spot, ms: number) {
    const actor = this.actors.find((a) => a.img === img)!;
    actor.walking = true;
    img.setFlipX(to.x < img.x);
    const sway = this.tweens.add({ targets: img, angle: { from: -3, to: 3 }, duration: 150, yoyo: true, repeat: -1 });
    await this.tween({ targets: img, x: to.x, y: to.y, duration: ms, onUpdate: () => img.setDepth(img.y) });
    sway.remove();
    actor.walking = false;
    img.setAngle(0);
  }
}
