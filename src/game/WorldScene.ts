import Phaser from 'phaser';
import type { Session } from '../core/session';
import { t, tr } from '../core/i18n';
import * as S from '../core/story';
import { closeWindows, cookSoup, patterns, storybook } from '../ui/games';
import { choose, modalOpen, talk, toast, type Hud } from '../ui/ui';
import { sfx } from '../ui/sound';
import { ART_SCALE, GRASS_SIZE, GROUND_SCALE, type Look } from './art';
import { Ducks } from './Ducks';
import { Guide } from './Guide';
import { CANDIES, CLUES, DECOR, DEN, DUCKS, HIDERS, HOUSES, ITEMS, PIGS, POND, SIGNS, WOLF_SPOT, ZONES, type Item, type Spot } from './layout';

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
const HAPPY_END = [
  { zh: ['新的稻草房是大家一起扎的，扎得紧紧的！', '大灰狼每天给我讲睡前故事，呼……'], en: ['We all tied my new straw house together, nice and tight!', 'The wolf tells me a bedtime story every night. Yaaawn...'] },
  { zh: ['我和大灰狼比赛跳高，我赢了！', '下次你也一起来吧！'], en: ['I had a jumping contest with the wolf, and I won!', 'Come and join us next time!'] },
  { zh: ['原来，大家一起慢慢做，才最开心。', '谢谢你，小镇的好朋友。'], en: ['It is most fun when we all take our time together.', 'Thank you, good friend of our town.'] },
  { zh: ['我现在只吹三样东西：热汤、蒲公英，还有生日蜡烛！', '谢谢你给了我一个家。'], en: ['Now I blow on only three things: hot soup, dandelions and birthday candles!', 'Thank you for giving me a home.'] },
];
/** Who can be visited: pigs 0-2, the wolf (S.WOLF), his camp, and Mother Duck. */
const CAMP = 4;
const DUCK = 5;
const HIDER_ART = ['hedgehog', 'frog', 'butterfly', 'hedgehog'];

export class WorldScene extends Phaser.Scene {
  private session!: Session;
  private hud!: Hud;
  private player!: Phaser.Physics.Arcade.Image;
  private houses: Img[] = [];
  private walls: Phaser.GameObjects.Zone[] = [];
  private pigs: Img[] = [];
  private actors: Actor[] = [];
  private wolf!: Img;
  private camp!: Img;
  private campWall!: Phaser.GameObjects.Zone;
  private guide!: Guide;
  private ducks!: Ducks;
  private items = new Map<string, Img>();
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private goal: Spot | null = null;
  private holding = false;
  /** Somebody or something the player tapped and is walking to. */
  private visiting: number | null = null;
  /** Straw that the wind can still blow away, piles that were already searched, and things that are moving. */
  private hops = new Map<string, number>();
  private searched = new Set<string>();
  private moving = new Set<string>();
  private metDuck = false;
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
    this.visiting = null;
    this.latch = null;
    this.holding = false;
    this.hops.clear();
    this.searched.clear();
    this.moving.clear();
    this.metDuck = false;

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
      this.sprite(d.kind === 'tree' ? `tree-${i % 3}` : d.kind === 'flower' ? `flower-${i % 4}` : d.kind, d.x, d.y).setFlipX(d.kind === 'bush' && i % 2 > 0)
        .setInteractive().on('pointerdown', () => this.touch(d.kind, d, i));
      if (d.kind === 'tree') solid(d.x, d.y - 12, 34, 20);
    });
    solid(POND.x, POND.y, POND.rx * 1.7, POND.ry * 1.5);
    for (const [m, at] of Object.entries(SIGNS)) this.sprite(`sign-${m}`, at.x, at.y);
    this.camp = this.sprite('tent', DEN.x, DEN.y).setInteractive({ useHandCursor: true }).on('pointerdown', () => { this.visiting = CAMP; });
    this.campWall = solid(DEN.x, DEN.y - 40, 240, 60);
    this.ducks = new Ducks(this);
    this.ducks.mother.on('pointerdown', () => { this.visiting = DUCK; });
    this.houses = HOUSES.map((h) => this.sprite('plot', h.x, h.y));
    this.walls = HOUSES.map((h) => solid(h.x, h.y - 50, 290, 80));
    this.pigs = PIGS.map((p, i) => {
      const pig = this.sprite(PIG_ART[i], p.x, p.y).setInteractive({ useHandCursor: true });
      pig.on('pointerdown', () => { this.visiting = i; });
      return pig;
    });
    this.wolf = this.sprite('wolf', 0, 0).setVisible(false).setInteractive({ useHandCursor: true });
    this.wolf.on('pointerdown', () => { this.visiting = S.WOLF; });

    const { x, y } = this.session.save;
    this.player = this.physics.add.image(x, y, 'otter').setOrigin(0.5, 1).setScale(1 / ART_SCALE).setCollideWorldBounds(true);
    this.player.body!.setSize(80, 40).setOffset(60, 226);
    this.actors = [this.player, ...this.pigs, this.wolf].map((img, i) => ({ img, face: ['otter', ...PIG_ART, 'wolf'][i], walking: false, blinkAt: 1000 + i * 700 }));
    this.smoke();
    this.physics.add.collider(this.player, solids);
    this.guide = new Guide(this, 3);

    // No key capture: Space and Enter must still reach the HTML buttons.
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT', false) as typeof this.keys;
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: unknown[]) => {
      if (this.busy || modalOpen()) return;
      // Tapping plants or the ground means: walk there.
      const friends: unknown[] = [...this.pigs, this.wolf, this.camp, this.ducks.mother];
      if (!over.some((o) => friends.includes(o))) this.visiting = null;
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
    if (this.session.save.chapter === 0 && this.session.save.phase === 'meet') void this.scenePlay(() => this.letter());
  }

  /** The bird shows the way; also when the task at the top is tapped. */
  callBird() { if (!this.busy && !modalOpen()) this.guide.call(this.player); }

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
    const done = s.chapter === S.DONE_CHAPTER;
    this.houses.forEach((img, i) => {
      const m = S.QUESTS[i].material;
      const built = s.chapter > i;
      // Blown down by the wolf, and built again together at the end.
      const fallen = s.chapter === S.HOME_CHAPTER && i < 2;
      img.setTexture(!built ? 'plot' : fallen ? `pile-${m}` : `house-${m}`);
      // Plots and rubble lie on the ground, under everyone's feet.
      img.setDepth(built && !fallen ? HOUSES[i].y : 0);
      (this.walls[i].body as Phaser.Physics.Arcade.StaticBody).enable = built;
    });
    const plot = s.chapter === S.HOME_CHAPTER;
    this.camp.setTexture(done ? 'house-home' : plot ? 'plot' : 'tent').setDepth(plot ? 0 : DEN.y);
    (this.campWall.body as Phaser.Physics.Arcade.StaticBody).enable = !plot;
    this.pigs.forEach((p, i) => {
      this.look(PIG_ART[i], p);
      p.setPosition(PIGS[i].x, PIGS[i].y).setDepth(PIGS[i].y).setAlpha(1).setAngle(0).setFlipX(false);
    });
    this.look('wolf', this.wolf);
    this.wolf.setFlipX(false).setVisible(s.chapter > S.WOLF_CHAPTER).setPosition(WOLF_SPOT.x, WOLF_SPOT.y).setDepth(WOLF_SPOT.y).setAngle(0).setAlpha(1);
    this.ducks.set(S.has(s, 'duck'), s.found.includes('nest-0'), this.player);

    const q = S.currentQuest(s);
    const wanted: Item[] = CANDIES.filter((c) => !s.candies.includes(c.id));
    wanted.push(...DUCKS.filter((d) => !s.found.includes(d.id)));
    // The drawing is a riddle only until the wolf tells his story.
    if (s.chapter <= S.WOLF_CHAPTER) wanted.push(...CLUES.filter((c, i) => !s.found.includes(c.id) && s.chapter > Math.min(i, 1)));
    if (q?.material === 'wood' && s.phase === 'gather') wanted.push(...HIDERS.filter((h) => !this.searched.has(h.id)));
    if (q && s.phase === 'gather') wanted.push(...ITEMS[q.material].filter((i) => !s.collected.includes(i.id)));
    const ids = new Set(wanted.map((w) => w.id));
    for (const [id, img] of this.items) if (!ids.has(id)) { img.destroy(); this.items.delete(id); }
    for (const w of wanted) {
      if (this.items.has(w.id)) continue;
      const kind = w.id.split('-')[0];
      const key = { wood: 'leaves', duck: 'duckling', clue: 'paper' }[kind] ?? kind;
      const img = this.sprite(key, w.x, w.y);
      if (kind === 'straw' && !this.hops.has(w.id)) this.hops.set(w.id, Number(w.id.split('-')[1]) % 3);
      if (['straw', 'brick', 'clue'].includes(kind)) {
        this.bob(img, w.y);
        const glow = this.add.image(w.x, w.y - 26, 'glow').setDepth(1).setScale(1.35);
        this.tweens.add({ targets: glow, alpha: 0.45, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        img.setData('glow', glow);
        img.once('destroy', () => { this.tweens.killTweensOf(glow); glow.destroy(); });
      }
      this.items.set(w.id, img);
    }
  }

  private bob(img: Img, y: number) { this.tweens.add({ targets: img, y: y - 10, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); }

  update(time: number, delta: number) {
    this.animate(time);
    this.player.setDepth(this.player.y);
    this.ducks.update(time, this.player);
    if (this.busy || modalOpen()) {
      this.player.setVelocity(0).setAngle(0);
      this.actors[0].walking = false;
      this.holding = false;
      this.goal = null;
      this.guide.hide();
      return;
    }
    if (this.session.stale) this.catchUp();
    this.move(time, delta);
    this.pickUp();
    this.guide.update(time, delta, this.player, this.nextPlace(), this.waiting());
    this.meetFriends();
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
    if (Math.abs(this.player.x - DEN.x) < 175 && Math.abs(this.player.y - DEN.y + 50) < 75) this.player.setPosition(WOLF_SPOT.x + 95, WOLF_SPOT.y + 15);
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
      this.visiting = null;
    } else {
      if (this.visiting !== null) {
        const at = this.place(this.visiting);
        const beside = this.visiting < CAMP ? (this.player.x < at.x ? -75 : 75) : 0;
        this.goal = { x: at.x + beside, y: at.y + 12 };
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
    if (this.stuckFor > 500) { this.goal = null; this.visiting = null; this.stuckFor = 0; v.set(0, 0); }
    if (v.lengthSq()) {
      v.normalize().scale(SPEED);
      if (Math.abs(v.x) > 20) this.player.setFlipX(v.x < 0);
    }
    this.player.setVelocity(v.x, v.y).setAngle(v.lengthSq() ? Math.sin(time / 95) * 3 : 0);
    this.actors[0].walking = v.lengthSq() > 0;
  }

  /** Where to stand to visit a friend, the camp or the pond. */
  private place(i: number): Spot {
    if (i === CAMP) return { x: DEN.x, y: DEN.y + 45 };
    if (i === DUCK) return { x: Phaser.Math.Clamp(this.player.x, POND.x - 90, POND.x + 90), y: this.player.y < POND.y ? POND.y - POND.ry - 25 : POND.y + POND.ry + 45 };
    return i === S.WOLF ? this.wolf : this.pigs[i];
  }

  private pickUp() {
    for (const [id, img] of this.items) {
      if (this.moving.has(id)) continue;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y - 15, img.x, img.y - 15);
      const [kind, number] = id.split('-');
      if (kind === 'straw' && d < 125 && this.hops.get(id)) { this.blowAway(id, img); continue; }
      if (d > 62) continue;
      if (kind === 'leaves') { this.search(id, img, HIDER_ART[Number(number)]); return; }
      const before = this.session.save;
      const next = kind === 'candy' ? S.collectCandy(before, id) : kind === 'duck' || kind === 'clue' ? S.find(before, id) : S.collectMaterial(before, id);
      if (next === before) continue;
      this.items.delete(id);
      this.tweens.killTweensOf(img);
      this.guide.progress();
      void this.session.set({ ...next, x: Math.round(this.player.x), y: Math.round(this.player.y) });
      if (kind === 'duck') {
        img.destroy();
        sfx.quack();
        const n = S.has(next, 'duck');
        this.ducks.set(n, false, this.player);
        toast('duckling', n < 3 ? t(`小鸭子跟上来啦！${n} / 3`, `A duckling follows you! ${n} / 3`) : t('都找到啦！带它们回池塘吧', 'You found them all! Take them to the pond'));
        return;
      }
      if (kind === 'wood') { this.scatter(img); img.setTexture('wood'); }
      (img.getData('glow') as Img | undefined)?.setVisible(false);
      img.setDepth(8000);
      this.tweens.add({ targets: img, y: img.y - 90, alpha: 0, scale: 0.8, duration: kind === 'wood' ? 800 : 450, onComplete: () => img.destroy() });
      sfx.pick();
      if (kind === 'clue') { void this.scenePlay(() => this.showDrawing()); return; }
      if (next.stickers.length > before.stickers.length) { sfx.win(); toast('candy', t('得到贴纸：糖果大王', 'New sticker: Candy Champion')); }
      if (kind !== 'candy' && next.phase === 'build') {
        sfx.win();
        toast(S.currentQuest(next)!.material, t('找齐啦！回去盖房子吧', 'You found them all! Go back and build'));
        this.refresh();
      }
      return;
    }
  }

  /** The wind carries the straw a little further, but never out of the field. */
  private blowAway(id: string, img: Img) {
    this.hops.set(id, this.hops.get(id)! - 1);
    this.moving.add(id);
    const z = ZONES.straw;
    const inside = (p: Spot) => ((p.x - z.x) / (z.rx * 0.95)) ** 2 + ((p.y - z.y) / (z.ry * 0.95)) ** 2 < 1;
    const away = Math.atan2(img.y - this.player.y, img.x - this.player.x);
    let to: Spot = { x: z.x, y: z.y };
    for (const turn of [0.3, -0.3, 0.9, -0.9, 1.5, -1.5, 2.1, -2.1]) {
      const p = { x: img.x + Math.cos(away + turn) * 170, y: img.y + Math.sin(away + turn) * 150 };
      if (inside(p)) { to = p; break; }
    }
    sfx.gust();
    this.tweens.killTweensOf(img);
    const from = { x: img.x, y: img.y };
    const glow = img.getData('glow') as Img;
    glow.setVisible(false);
    this.tweens.addCounter({ from: 0, to: 1, duration: 650, ease: 'Sine.out', onUpdate: (tw) => {
      if (!img.active) return;
      const u = tw.getValue() ?? 1;
      img.setPosition(from.x + (to.x - from.x) * u, from.y + (to.y - from.y) * u - Math.sin(u * Math.PI) * 60).setAngle(u * 360).setDepth(to.y);
    }, onComplete: () => {
      this.moving.delete(id);
      if (!img.active) return;
      img.setAngle(0);
      glow.setPosition(to.x, to.y - 26).setVisible(true);
      this.bob(img, to.y);
    } });
  }

  private scatter({ x, y }: Spot, key = 'leaf', count = 12) {
    sfx.rustle();
    for (let i = 0; i < count; i++) {
      const leaf = this.add.image(x, y - 20, key).setScale(1 / ART_SCALE).setDepth(8000);
      const a = -Math.PI * Math.random();
      this.tweens.add({ targets: leaf, x: x + Math.cos(a) * 95, y: y + Math.sin(a) * 85 + 20, angle: 300, alpha: 0, duration: 800, ease: 'Cubic.out', onComplete: () => leaf.destroy() });
    }
  }

  /** No log in here, but somebody small. */
  private search(id: string, img: Img, who: string) {
    this.searched.add(id);
    this.items.delete(id);
    this.scatter(img);
    img.destroy();
    const names: Record<string, string> = {
      hedgehog: t('哎呀，是小刺猬在睡觉！', 'Oh, a sleepy hedgehog!'), frog: t('呱！是小青蛙！', 'Ribbit! A little frog!'), butterfly: t('飞出来一只蝴蝶！', 'Out flies a butterfly!'),
    };
    toast(who, names[who]);
    this.runOff(who, img);
  }

  private runOff(who: string, at: Spot) {
    const pet = this.sprite(who, at.x, at.y).setDepth(7000);
    const side = at.x < this.player.x ? -1 : 1;
    pet.setFlipX(side < 0);
    this.tweens.add({ targets: pet, y: at.y - (who === 'butterfly' ? 130 : 34), duration: 260, yoyo: who !== 'butterfly', repeat: 5, ease: 'Sine.out' });
    this.tweens.add({ targets: pet, x: at.x + side * 330, alpha: { from: 1, to: 0, ease: 'Expo.in' }, delay: 500, duration: 2400, onComplete: () => { this.tweens.killTweensOf(pet); pet.destroy(); } });
  }

  /** Plants answer when they are tapped. */
  private touch(kind: string, at: Spot, i: number) {
    if (this.busy || modalOpen()) return;
    if (kind === 'flower') { sfx.tap(); if (i % 3 === 0) this.runOff('butterfly', at); return; }
    if (kind === 'bush') { this.scatter(at, 'leaf', 6); if (i % 2) this.runOff(i % 4 === 1 ? 'butterfly' : 'frog', at); return; }
    this.scatter({ x: at.x, y: at.y - 110 }, 'leaf', 7);
    if (i % 3 !== 1) return;
    const apple = this.add.image(at.x + 30, at.y - 120, 'apple').setScale(1 / ART_SCALE).setDepth(at.y + 1);
    this.tweens.add({ targets: apple, y: at.y + 6, duration: 600, ease: 'Bounce.out' });
    this.tweens.add({ targets: apple, alpha: 0, delay: 2600, duration: 500, onComplete: () => apple.destroy() });
  }

  /** The next place in the story, for the bird. */
  private nextPlace(): Spot | null {
    const s = this.session.save;
    const near = (all: Spot[]) => all.reduce<Spot | null>((best, p) => (!best || Phaser.Math.Distance.BetweenPoints(p, this.player) < Phaser.Math.Distance.BetweenPoints(best, this.player) ? p : best), null);
    const friends = S.wanted(s);
    if (friends.length) return near(friends.map((i) => this.place(i)));
    const items = (kind: string) => [...this.items].filter(([id]) => id.startsWith(`${kind}-`)).map(([, img]) => img);
    const q = S.currentQuest(s);
    if (q) return near(items(q.material));
    if (!s.found.includes('nest-0')) return S.has(s, 'duck') === 3 ? { x: POND.x, y: POND.y } : near(items('duck'));
    return near(items('candy'));
  }

  private waiting() {
    const s = this.session.save;
    const icon = s.chapter === S.WOLF_CHAPTER ? 'alert' as const : s.chapter >= S.HOME_CHAPTER ? 'home' as const : s.phase === 'build' ? 'build' as const : 'talk' as const;
    const out: { at: Img; icon: 'alert' | 'home' | 'build' | 'talk' | 'duck' }[] = S.wanted(s).map((i) => ({ at: i === S.WOLF ? this.wolf : this.pigs[i], icon }));
    if (out.length < 3 && !s.found.includes('nest-0')) out.push({ at: this.ducks.mother, icon: 'duck' });
    return out;
  }

  private meetFriends() {
    const dist = (i: number) => { const p = this.place(i); return Phaser.Math.Distance.Between(this.player.x, this.player.y, p.x, p.y); };
    if (this.latch !== null && dist(this.latch) > 170) this.latch = null;
    const s = this.session.save;
    const tapped = this.visiting;
    const auto = S.wanted(s).find((i) => i !== this.latch && dist(i) < 105);
    const pond = ((this.player.x - POND.x) / (POND.rx + 70)) ** 2 + ((this.player.y - POND.y) / (POND.ry + 60)) ** 2 < 1;
    if (tapped !== null && dist(tapped) < (tapped >= CAMP ? 60 : 105)) void this.meet(tapped);
    else if (auto !== undefined) void this.meet(auto);
    else if (pond && !s.found.includes('nest-0') && (S.has(s, 'duck') === 3 || !this.metDuck)) void this.meet(DUCK);
  }

  /** Dialogue and little films: the map waits, and the menu is out of the way. */
  private async scenePlay(run: () => Promise<void>) {
    this.busy = true;
    this.visiting = null;
    this.hud.visible(false);
    try { await run(); } finally {
      this.busy = false;
      this.hud.visible(true);
      this.guide.progress();
    }
  }

  private meet = (i: number) => {
    this.latch = i;
    return this.scenePlay(() => (i === CAMP ? this.visitCamp() : i === DUCK ? this.visitDuck() : i === S.WOLF ? this.visitWolf() : this.visitPig(i)));
  };

  private otterSays = (face: 'otter' | 'otter-wave' | 'otter-wow' | 'otter-think', ...lines: string[]) => talk(face, t('小水獭', 'Little Otter'), lines);
  private wolfSays = (face: string, ...lines: string[]) => talk(face, t('大灰狼', 'Big Bad Wolf'), lines, 0.6);

  private letter() {
    return storybook([
      { art: ['pig-straw', 'pig-mama', 'pig-wood', 'pig-brick'], text: t('从前，猪妈妈有三个宝贝：爱睡觉的呼呼，爱蹦跳的跳跳，还有做事慢慢的稳稳。', 'Once upon a time, Mother Pig had three children: sleepy Snoozy, jumpy Hoppy, and slow, careful Steady.') },
      { art: ['pig-mama', 'plot'], text: t('有一天，猪妈妈说：“你们长大啦，去盖一个自己的家吧！记得要互相帮忙哦。”', 'One day she said, “You are big now. Go and build homes of your own! And remember to help each other.”') },
      { art: ['otter-wave', 'letter'], text: t('小水獭是小镇的邮递员。这天早上，他收到了一封给自己的信。', 'Little Otter brings the letters in town. This morning there was a letter for him.') },
      { art: ['letter', 'tent'], text: t('“亲爱的小水獭，请帮帮我的三个宝贝。还有，山坡上最近总有奇怪的叹气声……呼——。那是谁呢？”', '“Dear Little Otter, please help my three children. And lately there is a strange sigh from the hill... Whoooo. Who can it be?”') },
    ]);
  }

  private async visitPig(i: number) {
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
      if (i === 2) await patterns([0, 1, 2]);
      await this.build(q.material);
      // Step out of the way of the new walls.
      this.player.setPosition(PIGS[i].x + 85, PIGS[i].y + 15);
      void this.session.set({ ...S.finishBuild(this.session.save), x: PIGS[i].x + 85, y: PIGS[i].y + 15 });
      this.refresh();
      this.celebrate(HOUSES[i]);
      toast(`house-${q.material}`, t('得到一张新贴纸！', 'You got a new sticker!'));
      await say(tr(q.built));
      if (this.session.save.chapter === S.WOLF_CHAPTER) await this.wolfComes();
      else await this.stranger(i);
    } else if (s.chapter === i && s.phase === 'gather') {
      const left = q.need - s.collected.length;
      await say([t(`还差 ${left} ${q.unit}${q.materialName.zh}。`, `${left} more to go!`), t('找不到的话，点一下上面的任务牌，小鸟会来带路。', 'If you are lost, tap the task at the top. The bird will show you the way.')]);
    } else if (s.chapter === S.HOME_CHAPTER) {
      await this.present(i, say);
    } else if (s.chapter === S.DONE_CHAPTER) {
      await say(tr(HAPPY_END[i]));
    } else {
      await say(tr(SMALL_TALK[i]));
    }
  }

  /** After the first two houses somebody watches from far away, sighs, and loses a piece of paper. */
  private async stranger(i: number) {
    const at = CLUES[i];
    const cam = this.cameras.main;
    // The paper is seen only after he has dropped it.
    const paper = this.items.get(at.id);
    const showPaper = (on: boolean) => { paper?.setVisible(on); (paper?.getData('glow') as Img | undefined)?.setVisible(on); };
    showPaper(false);
    cam.stopFollow();
    this.look('wolf-sorry', this.wolf);
    this.wolf.setVisible(true).setPosition(at.x, at.y).setDepth(at.y).setAlpha(0);
    void this.tween({ targets: this.wolf, alpha: 1, duration: 500 });
    await this.pan(at.x, at.y - 60);
    sfx.gust();
    await talk('wolf-sorry', t('？？？', '???'), [i === 0 ? t('唉——……多暖和的房子呀。', 'Whoooo... What a cosy house.') : t('唉——……他们住得这么近，真好。', 'Whoooo... How nice that they live so close together.')], 0.6);
    showPaper(true);
    await this.walk(this.wolf, { x: at.x + (i === 0 ? 420 : -330), y: at.y + 40 }, 1300);
    this.wolf.setVisible(false);
    this.look('wolf', this.wolf);
    await this.otterSays('otter-wow', i === 0 ? t('咦？那个大大的影子是谁？', 'Oh? Who was that big shadow?') : t('又是他！每次都跑得好快。', 'Him again! He always runs away so fast.'), t('他掉了一张纸，去看看吧！', 'He lost a piece of paper. Let\'s have a look!'));
    await this.pan(this.player.x, this.player.y, 700);
    cam.startFollow(this.player, true, 0.12, 0.12);
  }

  private showDrawing() {
    const n = S.has(this.session.save, 'clue');
    return storybook([{ art: [`drawing-${n}`], text: [
      t('是一张画的碎片，上面有一座小房子。另外两片在哪里呢？', 'A piece of a torn drawing, with a little house on it. Where are the other two?'),
      t('又找到一片！房子旁边有个大个子，尖耳朵，长尾巴，还围着围巾……是谁呢？', 'Another piece! Next to the house stands somebody big, with pointed ears, a tail and a scarf... Who is it?'),
      t('拼好啦！画里的大个子站在自己的家门口，旁边是手拉手的朋友。画画的人，一定很想有个家。', 'Now it is complete! Somebody big in front of his own home, with friends beside him. Whoever drew this must wish for a home.'),
    ][n - 1] }]);
  }

  private async visitCamp() {
    const s = this.session.save;
    if (s.chapter === S.DONE_CHAPTER) return this.otterSays('otter-wave', t('稻草屋顶，木头墙，砖头底座。这是大家一起盖的家！', 'A roof of straw, walls of wood, and bricks below. We all built this home together!'));
    if (s.chapter === S.HOME_CHAPTER) return this.otterSays('otter-think', t('大灰狼的新家就盖在这里。', 'This is where the wolf\'s new home will stand.'));
    await this.otterSays('otter-think', t('一顶破破的帐篷，风会从洞里吹进去。', 'An old tent. The wind blows right through the hole.'), t('地上有大大的脚印……谁一个人住在这里呢？', 'There are big paw prints... Who lives here all alone?'));
  }

  private async visitDuck() {
    const s = this.session.save;
    const say = (...lines: string[]) => talk('duck', t('鸭妈妈', 'Mother Duck'), lines, 1.5);
    this.metDuck = true;
    sfx.quack();
    if (s.found.includes('nest-0')) return say(t('嘎嘎！孩子们，跟紧妈妈！', 'Quack! Stay close to me, children!'));
    if (S.has(s, 'duck') < 3) return say(t('嘎嘎！我的三只小鸭子去探险，走丢了。', 'Quack! My three ducklings went exploring and got lost.'), t('你在小镇里看到它们，就带它们回来，好吗？', 'If you see them in town, will you bring them back to me?'));
    await say(t('嘎！我的宝贝们都回来啦！', 'Quack! All my little ones are back!'));
    void this.session.set(S.find(this.session.save, 'nest-0'));
    this.ducks.set(3, true, this.player);
    this.celebrate({ x: POND.x, y: POND.y + 60 });
    sfx.win();
    toast('duck', t('得到贴纸：鸭子一家', 'New sticker: Duck Family'));
    await say(t('谢谢你！你走到哪里，它们就跟到哪里，真喜欢你呢。', 'Thank you! They followed you everywhere. They really like you.'));
  }

  /** Every pig gives what it knows best. */
  private async present(i: number, say: (lines: string[]) => Promise<void>) {
    if (this.session.save.found.includes(`gift-${i}`)) return say([t('我的礼物已经给你啦，去看看别人吧！', 'You have my present already. Go and see the others!')]);
    await say([
      [t('大灰狼也没有家吗？那他一定睡不好觉……', 'The wolf has no home? Then he cannot sleep well...'), t('这次我不偷懒！最软最软的稻草，给他做屋顶！', 'I will not be lazy this time! The softest straw of all, for his roof!')],
      [t('我和大灰狼说好了，明天一起玩跳高！', 'The wolf and I will have a jumping contest tomorrow!'), t('这些木头又香又暖，给他做墙！', 'This wood is warm and smells nice. It is for his walls!')],
      [t('他吹倒过房子，可是他说了对不起，也愿意改。', 'He did blow houses down. But he said sorry, and he wants to do better.'), t('最结实的砖头，给他做底座和烟囱！', 'The strongest bricks, for the bottom and the chimney!')],
    ][i]);
    const next = S.find(this.session.save, `gift-${i}`);
    void this.session.set(next);
    sfx.win();
    toast(S.QUESTS[i].material, [t('得到：最软的稻草', 'You got the softest straw'), t('得到：最暖的木头', 'You got the warmest wood'), t('得到：最稳的砖头', 'You got the strongest bricks')][i]);
    if (S.has(next, 'gift') === 3) await this.otterSays('otter-wave', t('都齐啦！快去山坡上找大灰狼！', 'That is everything! Off to the wolf on the hill!'));
  }

  private async visitWolf() {
    const s = this.session.save;
    if (s.chapter === S.DONE_CHAPTER) return this.wolfSays('wolf', ...tr(HAPPY_END[3]));
    if (S.has(s, 'gift') < 3) return this.wolfSays('wolf', t('我把地方打扫干净啦！三只小猪真的愿意帮我吗？', 'I have tidied up the place! Will the three pigs really help me?'));
    await this.wolfSays('wolf', t('稻草、木头、砖头……都是给我的？', 'Straw, wood, bricks... All of this for me?'), t('那，我们一起盖吧！', 'Then let\'s build it together!'));
    await this.build('home');
    const at = { x: WOLF_SPOT.x + 95, y: WOLF_SPOT.y + 15 };
    this.player.setPosition(at.x, at.y);
    void this.session.set({ ...S.finishHome(this.session.save), ...at });
    this.refresh();
    // Everybody comes to see it.
    this.pigs.forEach((p, i) => p.setPosition(DEN.x - 230 + i * 90, DEN.y + 95 + (i % 2) * 22).setDepth(DEN.y + 95 + (i % 2) * 22));
    this.celebrate(DEN);
    sfx.win();
    toast('house-home', t('得到贴纸：大家的家', 'New sticker: A Home from Everyone'));
    await this.wolfSays('wolf', t('稻草软软的，木头暖暖的，砖头稳稳的。', 'The straw is soft, the wood is warm, and the bricks are strong.'), t('这是我第一次有自己的家，还有这么多朋友！', 'It is my very first home. And I have so many friends!'));
    await storybook([
      { art: ['house-straw', 'wolf', 'pig-straw'], text: t('第二天，大灰狼也来帮忙。大家一起动手，稻草房和木头房又盖好了。', 'The next day the wolf came to help. Together they built the straw house and the wooden house again.') },
      { art: ['pig-straw', 'pig-wood', 'house-home', 'pig-brick'], text: t('从那以后，山坡上再也没有叹气声，只有大家的笑声。', 'From then on nobody sighed on the hill. You could only hear everybody laugh.') },
      { art: ['otter-wave', 'pig-mama', 'letter'], text: t('小水獭给猪妈妈回了一封信：“大家的心意加在一起，就是家。”故事讲完啦！', 'Little Otter wrote back to Mother Pig: “When everyone gives a little, it becomes a home.” The end!') },
    ]);
    this.refresh();
  }

  private build(material: Look): Promise<void> {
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
    const growl = (face: string, lines: string[]) => this.wolfSays(face, ...lines);
    const cam = this.cameras.main;
    cam.stopFollow();
    const front = (i: number): Spot => ({ x: HOUSES[i].x + 250, y: HOUSES[i].y + 60 });

    this.pigs.forEach((p, i) => this.look(`${PIG_ART[i]}-worried`, p));
    this.look('wolf-sly', this.wolf);
    this.look('otter-wow', this.player);
    this.wolf.setVisible(true).setPosition(front(0).x + 420, front(0).y + 60);
    await this.pan(HOUSES[0].x + 100, HOUSES[0].y);
    await this.walk(this.wolf, front(0), 1500);
    await growl('wolf-sly', [t('哈哈，我是大灰狼！', 'Ha ha, I am the Big Bad Wolf!'), t('你们都有家，就我没有，哼！', 'Everybody has a home. Everybody but me. Hmph!'), t('我的本领是吹气，什么房子我都能吹倒！', 'I huff and I puff, and I can blow any house down!')]);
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
    await closeWindows(8);
    blowing.remove();
    this.look('wolf-sorry', this.wolf);
    await this.tween({ targets: this.wolf, angle: { from: -14, to: 14 }, duration: 220, yoyo: true, repeat: 3 });
    this.wolf.setAngle(0);
    await growl('wolf-sorry', [t('呼……呼……没力气了，头好晕。', 'Huff... puff... I am worn out, and so dizzy.'), t('这房子怎么这么结实呀？', 'How can this house be so strong?'), t('对不起，我把你们的房子吹倒了。', 'I am sorry I blew your houses down.')]);
    this.look('otter', this.player);
    await this.otterSays(guess === 'brick' ? 'otter-wave' : 'otter-think', guess === 'brick' ? t('你猜对啦！砖房盖得慢，可是最结实。', 'You guessed right! The brick house was slow to build, but it is the strongest.') : t('原来砖房才最结实！试一试就知道啦。', 'So the brick house is the strongest! Now we know, because we tried.'));
    if (S.has(this.session.save, 'clue') === 3) await this.otterSays('otter-think', t('等等，大灰狼，这张画……是你画的吧？', 'Wait, wolf. This drawing... Did you make it?'));
    else await growl('wolf-sorry', [t('我……我有一张画，一直不敢给别人看。', 'I... I have a drawing. I never dared to show it to anybody.')]);
    await storybook([{ art: ['drawing-3'], text: t('画上有一座小房子、一只大灰狼，还有手拉手的朋友。', 'A little house, a big wolf, and friends beside him.') }]);
    await growl('wolf-sorry', [t('嗯。我一个人住在破帐篷里，晚上又冷又黑，只好叹气。', 'Yes. I live alone in a torn tent. At night it is cold and dark, so I sigh.'), t('其实我不想吹倒房子。我也想有个家，有朋友。', 'I do not really want to blow houses down. I just wish for a home, and friends.')]);
    this.pigs.forEach((p, i) => this.look(PIG_ART[i], p));
    this.pigs.forEach((p, i) => p.setPosition(HOUSES[2].x - 190 + i * 110, HOUSES[2].y + 90).setDepth(HOUSES[2].y + 90));
    await this.tween({ targets: this.pigs, alpha: 1, duration: 400 });
    const ending = await choose(t('大灰狼道歉了，我们怎么办？', 'The wolf said sorry. What should we do?'), [
      { id: 'soup', art: 'pot', label: t('请他喝热汤', 'Give him hot soup') }, { id: 'teach', art: 'brick', label: t('教他盖房子', 'Teach him to build') },
    ]);
    this.look('wolf', this.wolf);
    if (ending === 'soup') {
      await cookSoup();
      await growl('wolf', [t('好香的蔬菜汤！肚子暖暖的，心里也暖暖的。', 'What yummy vegetable soup! My tummy is warm, and so is my heart.'), t('以后我帮大家吹凉热汤，再也不吹房子了！', 'From now on I will only blow on hot soup, never on houses!')]);
    } else {
      await patterns([3, 4]);
      await growl('wolf', [t('原来要一块一块慢慢砌呀！', 'So you lay the bricks slowly, one by one!'), t('吹倒房子只要一口气，盖好它要花这么多力气。我再也不吹了！', 'Blowing a house down takes one breath, and building it takes so much work. I will never do it again!')]);
    }

    // Steady stands right here and is the first who wants to help: let him speak at once.
    this.latch = null;
    void this.session.set(S.finishWolf(this.session.save, guess, ending));
    this.refresh();
    this.celebrate(HOUSES[2]);
    sfx.win();
    toast('wolf', t('得到贴纸：新朋友', 'New sticker: New Friend'));
    await talk(PIG_ART[2], tr(S.QUESTS[2].pig), [t('我有个主意：我们一起给大灰狼盖个家吧！', 'I have an idea: let\'s build a home for the wolf, all together!'), t('认真做一件事，慢一点也没关系。我们每个人都送他一样最好的材料！', 'When you do something with care, it is fine to be slow. Each of us will give him our very best!')], 1.1);
    await this.pan(this.player.x, this.player.y, 700);
    cam.startFollow(this.player, true, 0.12, 0.12);
  }
}
