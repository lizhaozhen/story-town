import Phaser from 'phaser';
import type { Session } from '../core/session';
import { t, tr } from '../core/i18n';
import * as S from '../core/story';
import { choose, modalOpen, pushDoor, talk, toast, type Hud } from '../ui/ui';
import { sfx } from '../ui/sound';
import { ART_SCALE, GRASS_SIZE, GROUND_SCALE } from './art';
import { CANDIES, DECOR, HOUSES, ITEMS, PIGS, POND, type Item, type Spot } from './layout';

type Img = Phaser.GameObjects.Image;
/** Somebody on the map. `face` is a picture that may also have `-blink`, `-step1` and `-step2`. */
interface Actor { img: Img; face: string; walking: boolean; blinkAt: number }
const SPEED = 270;
/** Less movement for people who asked their device for that. */
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const PIG_ART = ['pig-straw', 'pig-wood', 'pig-brick'];
const SMALL_TALK = [
  { zh: ['稻草软软的，闻起来香香的。', '呼……我好像又困了。'], en: ['Straw is so soft, and it smells so nice.', 'Yawn... I think I am sleepy again.'] },
  { zh: ['你能像我一样蹦这么高吗？', '树林里有好多木头呢！'], en: ['Can you hop as high as me?', 'There is so much wood in the forest!'] },
  { zh: ['慢慢来，不着急。', '认真做的事情，会很结实哦。'], en: ['Take your time. There is no hurry.', 'Things made with care last a long time.'] },
];

export class WorldScene extends Phaser.Scene {
  private session!: Session;
  private hud!: Hud;
  private player!: Phaser.Physics.Arcade.Image;
  private houses: Img[] = [];
  private walls: Phaser.GameObjects.Zone[] = [];
  private pigs: Img[] = [];
  private actors: Actor[] = [];
  private wolf!: Img;
  private guide!: Img;
  private marker!: Img;
  private items = new Map<string, Img>();
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private goal: Spot | null = null;
  private holding = false;
  private wantsPig: number | null = null;
  private busy = false;
  /** The pig just talked to; walk away (or tap the pig) before it starts again. */
  private latch: number | null = null;
  private stuckFor = 0;
  private sinceSave = 0;

  constructor() { super('World'); }

  create() {
    this.session = this.registry.get('session');
    this.hud = this.registry.get('hud');
    this.items.clear();
    this.busy = false;
    this.goal = null;
    this.wantsPig = null;
    this.latch = null;
    this.holding = false;

    this.drawGround();
    this.physics.world.setBounds(40, 60, S.WORLD.width - 80, S.WORLD.height - 80);
    const solids: Phaser.GameObjects.Zone[] = [];
    const solid = (x: number, y: number, w: number, h: number) => {
      const z = this.add.zone(x, y, w, h);
      this.physics.add.existing(z, true);
      solids.push(z);
      return z;
    };
    DECOR.forEach((d, i) => {
      this.sprite(d.kind === 'tree' ? `tree-${i % 3}` : d.kind === 'flower' ? `flower-${i % 4}` : d.kind, d.x, d.y).setFlipX(d.kind === 'bush' && i % 2 > 0);
      if (d.kind === 'tree') solid(d.x, d.y - 12, 34, 20);
    });
    solid(POND.x, POND.y, POND.rx * 1.7, POND.ry * 1.5);
    this.houses = HOUSES.map((h) => this.sprite('plot', h.x, h.y));
    this.walls = HOUSES.map((h) => solid(h.x, h.y - 50, 290, 80));
    this.pigs = PIGS.map((p, i) => {
      const pig = this.sprite(PIG_ART[i], p.x, p.y).setInteractive({ useHandCursor: true });
      pig.on('pointerdown', () => { this.wantsPig = i; });
      return pig;
    });
    this.wolf = this.sprite('wolf', 0, 0).setVisible(false);

    const { x, y } = this.session.save;
    this.player = this.physics.add.image(x, y, 'otter').setOrigin(0.5, 1).setScale(1 / ART_SCALE).setCollideWorldBounds(true);
    this.player.body!.setSize(80, 40).setOffset(60, 226);
    this.actors = [this.player, ...this.pigs, this.wolf].map((img, i) => ({ img, face: ['otter', ...PIG_ART, 'wolf'][i], walking: false, blinkAt: 1000 + i * 700 }));
    this.smoke();
    this.physics.add.collider(this.player, solids);
    this.guide = this.add.image(0, 0, 'arrow').setScale(0.9 / ART_SCALE).setDepth(9000);
    this.marker = this.add.image(0, 0, 'arrow').setScale(1 / ART_SCALE).setAngle(90).setDepth(9000);

    // No key capture: Space and Enter must still reach the HTML buttons.
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT', false) as typeof this.keys;
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: unknown[]) => {
      if (this.busy || modalOpen()) return;
      if (!over.length) this.wantsPig = null;
      this.holding = true;
      // Set the goal now: a quick tap can start and end between two frames.
      this.goal = { x: p.worldX, y: p.worldY };
    });
    const release = () => { this.holding = false; };
    this.input.on('pointerup', release);
    this.input.on('pointerupoutside', release);

    this.cameras.main.setBounds(0, 0, S.WORLD.width, S.WORLD.height).startFollow(this.player, true, 0.12, 0.12);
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
    this.refresh();
  }

  private sprite(key: string, x: number, y: number): Img {
    return this.add.image(x, y, key).setOrigin(0.5, 1).setScale(1 / ART_SCALE).setDepth(y);
  }

  private drawGround() {
    this.add.tileSprite(0, 0, S.WORLD.width, S.WORLD.height, 'grass').setOrigin(0).setTileScale(GRASS_SIZE / this.textures.getFrame('grass').width).setDepth(-20);
    this.add.image(0, 0, 'ground').setOrigin(0).setScale(1 / GROUND_SCALE).setDepth(-10);
    if (calm()) return;
    // Shadows of clouds drifting over the town.
    for (const [y, delay, ms] of [[260, 0, 70000], [820, 0.4, 90000], [1280, 0.75, 80000]] as const) {
      const cloud = this.add.image(-500, y, 'shade').setScale(2).setDepth(8500);
      this.tweens.add({ targets: cloud, x: S.WORLD.width + 500, duration: ms, repeat: -1 }).seek(ms * delay);
    }
  }

  /** The chimney smokes once somebody lives in the brick house. */
  private smoke() {
    if (calm()) return;
    this.time.addEvent({ delay: 1100, loop: true, callback: () => {
      if (this.session.save.chapter < S.WOLF_CHAPTER) return;
      const home = HOUSES[2];
      const puff = this.add.image(home.x + 98, home.y - 332, 'puff').setScale(0.3 / ART_SCALE).setAlpha(0.7).setDepth(home.y + 1);
      this.tweens.add({ targets: puff, x: puff.x + 46, y: puff.y - 95, scale: 0.95 / ART_SCALE, alpha: 0, duration: 3400, onComplete: () => puff.destroy() });
    } });
  }

  private look(face: string, img: Img) { this.actors.find((a) => a.img === img)!.face = face; }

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
    return Math.max(w / S.WORLD.width, h / S.WORLD.height, dpr * Phaser.Math.Clamp(Math.min(w / 1150, h / 680) / dpr, 0.55, 1.6));
  }
  private fit() { this.cameras.main.setZoom(this.zoom()); }

  /** Make the map match the save. */
  private refresh() {
    const s = this.session.save;
    const over = s.chapter === S.DONE_CHAPTER;
    this.houses.forEach((img, i) => {
      const m = S.QUESTS[i].material;
      const built = s.chapter > i;
      img.setTexture(!built ? 'plot' : over && i < 2 ? `pile-${m}` : `house-${m}`);
      // Plots and rubble lie on the ground, under everyone's feet.
      img.setDepth(built && !(over && i < 2) ? HOUSES[i].y : 0);
      (this.walls[i].body as Phaser.Physics.Arcade.StaticBody).enable = built;
    });
    const home = HOUSES[2];
    const friends = [{ x: home.x - 190, y: home.y + 80 }, { x: home.x - 80, y: home.y + 100 }, PIGS[2]];
    this.pigs.forEach((p, i) => {
      const at = over ? friends[i] : PIGS[i];
      this.look(PIG_ART[i], p);
      p.setPosition(at.x, at.y).setDepth(at.y).setAlpha(1).setAngle(0).setFlipX(false);
    });
    this.look('wolf', this.wolf);
    this.wolf.setFlipX(false).setVisible(over).setPosition(home.x + 180, home.y + 90).setDepth(home.y + 90).setAngle(0).setAlpha(1);

    const q = S.currentQuest(s);
    const wanted: Item[] = CANDIES.filter((c) => !s.candies.includes(c.id));
    if (q && s.phase === 'gather') wanted.push(...ITEMS[q.material].filter((i) => !s.collected.includes(i.id)));
    const ids = new Set(wanted.map((w) => w.id));
    for (const [id, img] of this.items) if (!ids.has(id)) { img.destroy(); this.items.delete(id); }
    for (const w of wanted) {
      if (this.items.has(w.id)) continue;
      const key = w.id.split('-')[0];
      const img = this.sprite(key, w.x, w.y);
      if (key !== 'candy') {
        this.tweens.add({ targets: img, y: w.y - 10, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        const glow = this.add.image(w.x, w.y - 26, 'glow').setDepth(w.y - 1).setScale(1.35);
        this.tweens.add({ targets: glow, alpha: 0.45, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        img.once('destroy', () => { this.tweens.killTweensOf(glow); glow.destroy(); });
      }
      this.items.set(w.id, img);
    }
  }

  update(time: number, delta: number) {
    this.animate(time);
    this.player.setDepth(this.player.y);
    if (this.busy || modalOpen()) {
      this.player.setVelocity(0).setAngle(0);
      this.actors[0].walking = false;
      this.holding = false;
      this.goal = null;
      this.guide.setVisible(false);
      this.marker.setVisible(false);
      return;
    }
    if (this.session.stale) this.catchUp();
    this.move(time, delta);
    this.pickUp();
    this.pointTheWay(time);
    this.meetPigs();
    this.sinceSave += delta;
    if (this.sinceSave > 2000) this.savePosition();
  }

  /** Progress from another device came in: redraw the map, and do not leave the player inside a new wall. */
  private catchUp() {
    this.session.stale = false;
    this.refresh();
    HOUSES.forEach((h, i) => {
      if (this.session.save.chapter > i && Math.abs(this.player.x - h.x) < 175 && Math.abs(this.player.y - h.y + 50) < 75) {
        this.player.setPosition(PIGS[i].x + 85, PIGS[i].y + 15);
      }
    });
  }

  private savePosition() {
    this.sinceSave = 0;
    const s = this.session.save;
    const x = Math.round(this.player.x);
    const y = Math.round(this.player.y);
    if (Math.hypot(x - s.x, y - s.y) > 4) void this.session.set({ ...s, x, y });
  }

  private move(time: number, delta: number) {
    const k = this.keys;
    const v = new Phaser.Math.Vector2(
      Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown),
      Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown));
    if (v.lengthSq()) {
      this.goal = null;
      this.wantsPig = null;
    } else {
      if (this.wantsPig !== null) {
        const pig = this.pigs[this.wantsPig];
        this.goal = { x: pig.x + (this.player.x < pig.x ? -75 : 75), y: pig.y + 12 };
      } else if (this.holding) {
        const p = this.input.activePointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
        this.goal = { x: p.x, y: p.y };
      }
      if (this.goal) {
        v.set(this.goal.x - this.player.x, this.goal.y - this.player.y);
        if (v.length() < 8) { v.set(0, 0); this.goal = null; }
      }
    }
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    // Give up on a goal behind an obstacle, instead of walking into it forever.
    const moved = Math.hypot(body.deltaX(), body.deltaY());
    this.stuckFor = this.goal && !this.holding && moved < 0.5 ? this.stuckFor + delta : 0;
    if (this.stuckFor > 500) { this.goal = null; this.wantsPig = null; this.stuckFor = 0; v.set(0, 0); }
    if (v.lengthSq()) {
      v.normalize().scale(SPEED);
      if (Math.abs(v.x) > 20) this.player.setFlipX(v.x < 0);
    }
    this.player.setVelocity(v.x, v.y).setAngle(v.lengthSq() ? Math.sin(time / 95) * 3 : 0);
    this.actors[0].walking = v.lengthSq() > 0;
  }

  private pickUp() {
    for (const [id, img] of this.items) {
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y - 15, img.x, img.y - 15) > 62) continue;
      const before = this.session.save;
      const isCandy = id.startsWith('candy-');
      const next = isCandy ? S.collectCandy(before, id) : S.collectMaterial(before, id);
      if (next === before) continue;
      this.items.delete(id);
      this.tweens.killTweensOf(img);
      img.setDepth(8000);
      this.tweens.add({ targets: img, y: img.y - 90, alpha: 0, scale: 0.8, duration: 450, onComplete: () => img.destroy() });
      sfx.pick();
      void this.session.set({ ...next, x: Math.round(this.player.x), y: Math.round(this.player.y) });
      if (next.stickers.length > before.stickers.length) { sfx.win(); toast('candy', t('得到贴纸：糖果大王', 'New sticker: Candy Champion')); }
      if (!isCandy && next.phase === 'build') {
        sfx.win();
        toast(S.currentQuest(next)!.material, t('找齐啦！回去盖房子吧', 'You found them all! Go back and build'));
        this.refresh();
      }
      return;
    }
  }

  private pointTheWay(time: number) {
    const s = this.session.save;
    const pig = S.targetPig(s);
    let to: Spot | null = pig === null ? null : this.pigs[pig];
    if (s.phase === 'gather' && pig === null) {
      let best = Infinity;
      for (const [id, img] of this.items) {
        const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, img.x, img.y);
        if (!id.startsWith('candy-') && d < best) { best = d; to = img; }
      }
    }
    this.marker.setVisible(pig !== null);
    if (pig !== null) this.marker.setPosition(this.pigs[pig].x, this.pigs[pig].y - 155 + Math.sin(time / 180) * 8);
    const cx = this.player.x;
    const cy = this.player.y - 60;
    this.guide.setVisible(!!to && Phaser.Math.Distance.Between(cx, cy, to.x, to.y - 40) > 210);
    if (to) {
      const a = Math.atan2(to.y - 40 - cy, to.x - cx);
      const r = 105 + Math.sin(time / 180) * 6;
      this.guide.setPosition(cx + Math.cos(a) * r, cy + Math.sin(a) * r).setRotation(a);
    }
  }

  private meetPigs() {
    const dist = (i: number) => Phaser.Math.Distance.Between(this.player.x, this.player.y, this.pigs[i].x, this.pigs[i].y);
    if (this.latch !== null && dist(this.latch) > 170) this.latch = null;
    const wanted = this.wantsPig;
    const target = S.targetPig(this.session.save);
    if (wanted !== null && dist(wanted) < 105) void this.meet(wanted);
    else if (target !== null && target !== this.latch && dist(target) < 105) void this.meet(target);
  }

  private async meet(i: number) {
    this.busy = true;
    this.wantsPig = null;
    this.hud.visible(false);
    try {
      const s = this.session.save;
      const q = S.QUESTS[i];
      const say = (lines: string[]) => talk(PIG_ART[i], tr(q.pig), lines, 1.35 - i * 0.12);
      if (s.chapter === S.WOLF_CHAPTER && i === 2) {
        await this.wolfComes();
      } else if (s.chapter === i && s.phase === 'meet') {
        await say(tr(q.hello));
        void this.session.set(S.startGather(this.session.save));
        this.refresh();
      } else if (s.chapter === i && s.phase === 'build') {
        await say(tr(q.ready));
        await this.build(q.material);
        // Step out of the way of the new walls.
        this.player.setPosition(PIGS[i].x + 85, PIGS[i].y + 15);
        void this.session.set({ ...S.finishBuild(this.session.save), x: PIGS[i].x + 85, y: PIGS[i].y + 15 });
        this.refresh();
        this.celebrate(HOUSES[i]);
        toast(`house-${q.material}`, t('得到一张新贴纸！', 'You got a new sticker!'));
        await say(tr(q.built));
        if (this.session.save.chapter === S.WOLF_CHAPTER) await this.wolfComes();
      } else if (s.chapter === i && s.phase === 'gather') {
        await say([t(`还差 ${q.need - s.collected.length} ${q.unit}${q.materialName.zh}，跟着黄色箭头走吧！`, `${q.need - s.collected.length} more to go! Follow the yellow arrow.`)]);
      } else if (s.chapter === S.DONE_CHAPTER) {
        await say([t('大家住在一起，真热闹！', 'It is so much fun living together!'), t('谢谢你，小镇的好朋友。', 'Thank you, good friend of our town.')]);
      } else {
        await say(tr(SMALL_TALK[i]));
      }
    } finally {
      this.latch = i;
      this.busy = false;
      this.hud.visible(true);
    }
  }

  private build(material: S.Material): Promise<void> {
    return new Promise((resolve) => {
      this.scene.launch('Build', { material, done: () => { this.scene.stop('Build'); this.scene.setVisible(true); resolve(); } });
      this.scene.bringToTop('Build');
      this.scene.setVisible(false);
    });
  }

  private tween(config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((done) => { this.tweens.add({ ...config, onComplete: () => done() }); });
  }

  private pan(x: number, y: number, ms = 900): Promise<void> {
    return new Promise((done) => {
      this.cameras.main.pan(x, y, ms, 'Sine.easeInOut', true, (_c: unknown, progress: number) => { if (progress === 1) done(); });
    });
  }

  private celebrate({ x, y }: Spot) {
    for (let i = 0; i < 16; i++) {
      const heart = this.add.image(x, y - 120, i % 3 ? 'heart' : `flower-${i % 4}`).setScale(0.7 / ART_SCALE).setDepth(9500);
      const a = (i / 16) * Math.PI * 2;
      this.tweens.add({ targets: heart, x: x + Math.cos(a) * 230, y: y - 120 + Math.sin(a) * 190, alpha: 0, angle: 180, duration: 1300, ease: 'Cubic.out', onComplete: () => heart.destroy() });
    }
  }

  private async walk(img: Img, to: Spot, ms: number) {
    const actor = this.actors.find((a) => a.img === img)!;
    actor.walking = true;
    img.setFlipX(to.x < img.x);
    const sway = this.tweens.add({ targets: img, angle: { from: -3, to: 3 }, duration: 150, yoyo: true, repeat: -1 });
    await this.tween({ targets: img, x: to.x, y: to.y, duration: ms, onUpdate: () => img.setDepth(img.y) });
    sway.remove();
    actor.walking = false;
    img.setAngle(0);
  }

  private async blow(house: Img, at: Spot) {
    this.look('wolf-puff', this.wolf);
    sfx.blow();
    for (let i = 0; i < 9; i++) {
      const puff = this.add.image(this.wolf.x - 20, this.wolf.y - 98, 'puff').setScale(0.4 / ART_SCALE).setDepth(9000);
      this.tweens.add({ targets: puff, x: at.x - 60 - Math.random() * 90, y: at.y - 60 - Math.random() * 180, scale: 1.3 / ART_SCALE, alpha: 0, delay: i * 90, duration: 750, onComplete: () => puff.destroy() });
    }
    await this.tween({ targets: house, x: { from: at.x - 5, to: at.x + 5 }, duration: 60, yoyo: true, repeat: 9 });
    house.setX(at.x);
    // The last breath can end after the wolf has already given up.
    if (this.actors[4].face === 'wolf-puff') this.look('wolf-sly', this.wolf);
  }

  /** The finale. Progress is saved only at the end, so leaving halfway simply starts it again. */
  private async wolfComes() {
    const growl = (face: string, lines: string[]) => talk(face, t('大灰狼', 'Big Bad Wolf'), lines, 0.6);
    const cam = this.cameras.main;
    cam.stopFollow();
    const front = (i: number): Spot => ({ x: HOUSES[i].x + 250, y: HOUSES[i].y + 60 });

    this.pigs.forEach((p, i) => this.look(`${PIG_ART[i]}-worried`, p));
    this.look('wolf-sly', this.wolf);
    this.look('otter-wow', this.player);
    this.wolf.setVisible(true).setPosition(front(0).x + 420, front(0).y + 60);
    await this.pan(HOUSES[0].x + 100, HOUSES[0].y);
    await this.walk(this.wolf, front(0), 1500);
    await growl('wolf-sly', [t('哈哈，我是大灰狼！', 'Ha ha, I am the Big Bad Wolf!'), t('我的本领是吹气，什么房子我都能吹倒！', 'I huff and I puff, and I can blow any house down!')]);
    const guess = await choose(t('你猜，哪座房子吹不倒？', 'Which house will not fall down?'), [
      { id: 'straw', art: 'house-straw', label: t('稻草房', 'Straw house') }, { id: 'wood', art: 'house-wood', label: t('木头房', 'Wooden house') }, { id: 'brick', art: 'house-brick', label: t('砖头房', 'Brick house') },
    ]);

    for (const i of [0, 1]) {
      const m = S.QUESTS[i].material;
      if (i === 1) await growl('wolf-sly', [t('下一座！看我的！', 'Next one! Watch me!')]);
      await this.blow(this.houses[i], HOUSES[i]);
      sfx.crash();
      this.houses[i].setTexture(`pile-${m}`).setDepth(0);
      await talk(`${PIG_ART[i]}-worried`, tr(S.QUESTS[i].pig), [i === 0 ? t('哎呀，稻草太轻了！快跑到跳跳家去！', 'Oh no, straw is too light! Run to Hoppy\'s house!') : t('木头房也倒了！快去稳稳家！', 'The wooden house fell too! Quick, to Steady\'s house!')], 1.3);
      const to = HOUSES[i + 1];
      void this.pan(to.x + 60, to.y, 2000);
      const running = this.pigs.slice(0, i + 1).map((p, n) => this.walk(p, { x: to.x - 90 - n * 80, y: to.y + 80 }, 1900));
      await Promise.all([...running, this.walk(this.wolf, front(i + 1), 2300)]);
    }

    await talk(PIG_ART[2], tr(S.QUESTS[2].pig), [t('快进来！我的房子很结实。', 'Come in, quick! My house is strong.')], 1.1);
    await this.tween({ targets: this.pigs, x: HOUSES[2].x, y: HOUSES[2].y + 5, alpha: 0, duration: 700 });
    await growl('wolf-puff', [t('看我用最大的力气！呼——', 'Now I will blow as hard as I can! Whoosh!')]);
    const blowing = this.time.addEvent({ delay: 1300, loop: true, callback: () => void this.blow(this.houses[2], HOUSES[2]) });
    await pushDoor(10);
    blowing.remove();
    this.look('wolf-sorry', this.wolf);
    await this.tween({ targets: this.wolf, angle: { from: -14, to: 14 }, duration: 220, yoyo: true, repeat: 3 });
    this.wolf.setAngle(0);
    await growl('wolf-sorry', [t('呼……呼……没力气了，头好晕。', 'Huff... puff... I am worn out, and so dizzy.'), t('这房子怎么这么结实呀？', 'How can this house be so strong?'), t('对不起，我把你们的房子吹倒了。其实，我也想有个家。', 'I am sorry I blew your houses down. I just wish I had a home too.')]);
    this.look('otter', this.player);
    await talk(guess === 'brick' ? 'otter-wave' : 'otter-think', t('小水獭', 'Little Otter'), [guess === 'brick' ? t('你猜对啦！砖房盖得慢，可是最结实。', 'You guessed right! The brick house was slow to build, but it is the strongest.') : t('原来砖房才最结实！试一试就知道啦。', 'So the brick house is the strongest! Now we know, because we tried.')]);
    this.pigs.forEach((p, i) => this.look(PIG_ART[i], p));
    this.pigs.forEach((p, i) => p.setPosition(HOUSES[2].x - 190 + i * 110, HOUSES[2].y + 90).setDepth(HOUSES[2].y + 90));
    await this.tween({ targets: this.pigs, alpha: 1, duration: 400 });
    const ending = await choose(t('大灰狼道歉了，我们怎么办？', 'The wolf said sorry. What should we do?'), [
      { id: 'soup', art: 'heart', label: t('请他喝热汤', 'Give him hot soup') }, { id: 'teach', art: 'brick', label: t('教他盖房子', 'Teach him to build') },
    ]);
    this.look('wolf', this.wolf);
    await growl('wolf', ending === 'soup' ? [t('好香的蔬菜汤！谢谢你们。', 'What yummy vegetable soup! Thank you.'), t('以后我帮大家吹凉热汤，再也不吹房子了！', 'From now on I will only blow on hot soup, never on houses!')] : [t('原来要一块一块慢慢砌呀！', 'So you lay the bricks slowly, one by one!'), t('我来搬砖，帮呼呼和跳跳也盖座结实的家！', 'I will carry the bricks and help build strong homes for Snoozy and Hoppy!')]);

    void this.session.set(S.finishWolf(this.session.save, guess, ending));
    this.refresh();
    this.celebrate(HOUSES[2]);
    sfx.win();
    toast('wolf', t('故事完成！得到贴纸：新朋友', 'The end! New sticker: New Friend'));
    await talk('otter-wave', t('小水獭', 'Little Otter'), [t('认真做好一件事，慢一点也没关系。', 'When you do something with care, it is fine to be slow.'), t('小镇里还藏着糖果，我们再去找找吧！', 'There are still candies hidden in town. Let\'s go and find them!')]);
    await this.pan(this.player.x, this.player.y, 700);
    cam.startFollow(this.player, true, 0.12, 0.12);
  }
}
