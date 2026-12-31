import Phaser from 'phaser';
import { t } from '../core/i18n';
import { ART_SCALE, GROUND_SCALE } from '../game/art';
import { WalkScene, calm, type Img, type Spot, type Waiting } from '../game/WalkScene';
import { storybook } from '../ui/games';
import { sfx } from '../ui/sound';
import { choose, modalOpen, talk, toast } from '../ui/ui';
import { cookPotion, drawSign, tickleGate } from './games';
import type { Flight } from './FlyScene';
import type { Night } from './NightScene';
import type { BigSignal } from './SignalScene';
import type { Shadow } from './night';
import { BUTTON, CLOUDLETS, CUP_SPOTS, DRIZZLE, FLOWERS, FOOTPRINTS, GATE, GATE_WAY, GIFT, GUST, HEDGE, LANTERNS, MOSS, SCHOOL, STARS, TRAIL, via } from './layout';
import { RECIPES } from './potion';
import { SIGN_NAMES, type SignName } from './signs';
import * as M from './story';

/** Who can be visited, by number: the gate, Grandma Moss, the three lanterns, Button, Auntie Gust and Drizzle. */
const PLACES: M.MagicPlace[] = ['gate', 'moss', ...SIGN_NAMES, 'button', 'gust', 'drizzle'];
const BUTTON_PLACE = PLACES.indexOf('button');

interface CupOnMap { id: string; img: Img; to: Spot; ran: boolean; running: boolean }

/** The garden of the Cloud School: everything between the small games, which lie over it as scenes or panels of their own. */
export class MagicScene extends WalkScene<M.MagicSave> {
  private gate!: Img;
  private doors!: Phaser.GameObjects.Zone;
  private moss!: Img;
  private lanterns!: Record<SignName, Img>;
  private puddle!: Img;
  private button!: Img;
  private gust!: Img;
  private footprints!: Img;
  private drizzle!: Img;
  private drizzleWall!: Phaser.GameObjects.Zone;
  private gift!: Img;
  private dusk!: Phaser.GameObjects.Rectangle;
  private cups: CupOnMap[] = [];
  /** Teacups that follow Maple, or stand with Button. */
  private tail: Img[] = [];
  private trail: Img[] = [];
  private candies = new Map<string, Img>();

  constructor() { super('Magic', M.MAGIC_WORLD); }

  create() {
    this.begin();
    this.candies.clear();
    this.cups = [];
    this.tail = [];
    this.add.image(0, 0, 'magic-ground').setOrigin(0).setScale(1 / GROUND_SCALE).setDepth(-10);
    this.fireflies();

    this.sprite('school', SCHOOL.x, SCHOOL.y);
    this.solid(SCHOOL.x, SCHOOL.y - 45, 400, 90);
    HEDGE.forEach((h, i) => this.sprite('bush', h.x, h.y).setScale(1.15 / ART_SCALE).setFlipX(i % 4 > 1));
    const side = GATE.x - GATE_WAY;
    this.solid(side / 2, GATE.y - 14, side, 40);
    this.solid(GATE.x + GATE_WAY + side / 2, GATE.y - 14, side, 40);
    this.doors = this.solid(GATE.x, GATE.y - 14, GATE_WAY * 2, 40);
    const friend = (key: string, at: Spot, i: number) => this.sprite(key, at.x, at.y).setInteractive({ useHandCursor: true }).on('pointerdown', () => { this.visiting = i; }) as Img;
    this.gate = friend('gate', GATE, 0);
    this.moss = friend('moss', MOSS, 1);
    this.solid(MOSS.x, MOSS.y - 12, 70, 20);
    this.puddle = this.sprite('puddle', LANTERNS[M.DARK_LANTERN].x + 40, LANTERNS[M.DARK_LANTERN].y + 22).setDepth(0).setVisible(false);
    this.lanterns = Object.fromEntries(SIGN_NAMES.map((n, i) => [n, friend(`lantern-${n}`, LANTERNS[n], i + 2)])) as Record<SignName, Img>;
    for (const n of SIGN_NAMES) this.solid(LANTERNS[n].x - 36, LANTERNS[n].y - 10, 24, 16);
    this.button = friend('button', BUTTON, 5);
    this.gust = friend('gust', GUST, 6);
    this.sprite('broom', GUST.x + 74, GUST.y + 4).setDepth(GUST.y - 1);
    for (const at of [BUTTON, GUST]) this.solid(at.x, at.y - 12, 60, 20);
    this.drizzle = friend('drizzle', DRIZZLE, 7);
    this.drizzleWall = this.solid(DRIZZLE.x, DRIZZLE.y - 12, 60, 20);
    this.gift = this.sprite('shell', GIFT.x, GIFT.y).setInteractive({ useHandCursor: true });
    this.gift.on('pointerdown', () => { if (this.resting()) { this.squash(this.gift); this.playGift(); } });
    // Evening: blue and cosy, never black.
    this.dusk = this.add.rectangle(0, 0, this.world.width, this.world.height, 0x2a3580, 0.4).setOrigin(0).setDepth(7900);
    this.footprints = this.sprite('footprints', FOOTPRINTS.x, FOOTPRINTS.y).setDepth(0).setVisible(false);
    this.trail = TRAIL.map((at, i) => {
      const light = this.add.image(at.x, at.y, 'glow').setScale(0.42).setTint(0xffc531).setDepth(1).setVisible(false);
      if (!calm()) this.tweens.add({ targets: light, alpha: 0.45, duration: 900, delay: i * 130, yoyo: true, repeat: -1 });
      return light;
    });
    FLOWERS.forEach((at, i) => {
      const flower = this.sprite(`flower-${i % 4}`, at.x, at.y).setInteractive();
      let color = i;
      flower.on('pointerdown', () => { if (this.resting()) { flower.setTexture(`flower-${++color % 4}`); sfx.tap(); this.squash(flower); } });
    });
    for (const at of CLOUDLETS) {
      const cloud = this.sprite('cloudlet', at.x, at.y).setInteractive();
      cloud.on('pointerdown', () => { if (this.resting()) { sfx.chirp(); this.squash(cloud); } });
    }

    this.enter('maple', [[this.moss, 'moss'], [this.button, 'button'], [this.gust, 'gust'], [this.drizzle, 'drizzle']], () => [this.gate, this.moss, ...Object.values(this.lanterns), this.button, this.gust, this.drizzle, this.gift], 'glowleaf');
    this.refresh();
    if (this.session.save.chapter === 0) void this.scenePlay(() => this.invitation());
  }

  private resting() { return !this.busy && !modalOpen(); }

  private squash(img: Img) {
    this.tweens.killTweensOf(img);
    img.setScale(1 / ART_SCALE);
    this.tweens.add({ targets: img, scaleY: 0.82 / ART_SCALE, scaleX: 1.1 / ART_SCALE, duration: 110, yoyo: true, repeat: 1 });
  }

  private fireflies() {
    if (calm()) return;
    for (let i = 0; i < 16; i++) {
      const fly = this.add.image(200 + ((i * 397) % 1300), 220 + ((i * 263) % 900), 'glow').setScale(0.16).setTint(0xfff2a0).setDepth(8000).setAlpha(0.2);
      this.tweens.add({ targets: fly, x: fly.x + 70 - (i % 3) * 60, y: fly.y - 50 + (i % 4) * 25, alpha: 0.9, duration: 2600 + (i % 5) * 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
  }

  protected refresh() {
    const s = this.session.save;
    this.gate.setTexture(s.chapter > 0 ? 'gate-awake' : 'gate');
    this.open(this.doors, s.chapter > 0);
    for (const n of SIGN_NAMES) this.lanterns[n].setTexture(`lantern-${n}${M.shines(s, n) ? '-on' : ''}`);
    // The clues are gone once it is clear who left them.
    const riddle = s.chapter < M.SIGNAL_CHAPTER;
    this.puddle.setVisible(riddle && s.chapter > M.LIGHT_CHAPTER);
    this.footprints.setVisible(riddle && s.chapter > M.POTION_CHAPTER);
    for (const light of this.trail) light.setVisible(riddle && s.chapter > M.BROOM_CHAPTER);
    this.drizzle.setVisible(!riddle);
    this.open(this.drizzleWall, riddle);
    this.gift.setVisible(!!s.signal).setTexture(s.signal === 'rainbow' ? 'raindrop' : 'shell');
    this.dusk.setVisible(s.chapter === M.NIGHT_CHAPTER || s.chapter === M.SIGNAL_CHAPTER);
    this.placeCups();
    for (const at of STARS) {
      const there = this.candies.get(at.id);
      if (s.candies.includes(at.id)) { there?.destroy(); this.candies.delete(at.id); } else if (!there) {
        const img = this.sprite('star-candy', at.x, at.y);
        this.bob(img, at.y);
        this.candies.set(at.id, img);
      }
    }
  }

  private placeCups() {
    const s = this.session.save;
    const has = (id: string) => (s.cups as string[]).includes(id);
    for (const c of this.cups.filter((x) => has(x.id))) { this.tweens.killTweensOf(c.img); c.img.destroy(); }
    this.cups = this.cups.filter((c) => !has(c.id));
    CUP_SPOTS.forEach(({ id, from, to }, i) => {
      if (!has(id) && !this.cups.some((c) => c.id === id)) this.cups.push({ id, img: this.sprite(`teacup-${i}`, from.x, from.y), to, ran: false, running: false });
    });
    const found = CUP_SPOTS.map(({ id }, i) => ({ id, art: `teacup-${i}` })).filter(({ id }) => has(id));
    if (this.tail.length !== found.length || this.tail.some((img, i) => img.getData('art') !== found[i].art)) {
      this.tail.forEach((img) => img.destroy());
      this.tail = found.map(({ art }, i) => this.sprite(art, this.player.x - 30 - i * 30, this.player.y).setData('art', art));
    }
    if (M.cupsHome(s)) this.tail.forEach((img, i) => { const x = BUTTON.x - 85 - i * 38, y = BUTTON.y + 34; img.setTexture(img.getData('art')).setPosition(x, y).setDepth(y); });
  }

  update(time: number, delta: number) {
    super.update(time, delta);
    if (M.cupsHome(this.session.save)) return;
    const step = Math.floor(time / 90) % 2 ? '-step' : '';
    let lead: Spot = this.player;
    for (const img of this.tail) {
      const d = Math.hypot(lead.x - img.x, lead.y - img.y);
      // The first one keeps a little further back, or Maple would hide it.
      const gap = lead === this.player ? 78 : 48;
      const far = d > gap;
      if (far) { const k = Math.min(1, ((d - gap) / d) * delta / 90); img.setFlipX(lead.x > img.x).setPosition(img.x + (lead.x - img.x) * k, img.y + (lead.y - img.y) * k); }
      img.setTexture(img.getData('art') + (far && d > gap + 4 ? step : '')).setDepth(img.y);
      lead = img;
    }
    for (const c of this.cups) if (c.running) c.img.setTexture(`teacup-${c.id.slice(4)}${step}`).setDepth(c.img.y);
  }

  /** The first time a teacup sees Maple it runs away, giggling. */
  private runAway(c: CupOnMap) {
    c.ran = c.running = true;
    sfx.giggle();
    c.img.setFlipX(c.to.x > c.img.x);
    this.tweens.add({ targets: c.img, x: c.to.x, y: c.to.y, duration: 1500, ease: 'Sine.inOut', onComplete: () => { c.running = false; c.img.setTexture(`teacup-${c.id.slice(4)}`); } });
  }

  private takeCup(c: CupOnMap) {
    const next = { ...M.findCup(this.session.save, c.id), ...this.here() };
    void this.session.set(next);
    this.guide.progress();
    this.refresh();
    sfx.squeak();
    const n = M.cupsFound(next);
    toast(`teacup-${c.id.slice(4)}`, t(`茶杯找到了！${n} / 3`, `Teacup found! ${n} / 3`));
    if (n === 1) void this.scenePlay(async () => {
      await talk(`teacup-${c.id.slice(4)}`, t('小茶杯', 'Little teacup'), [t('嘻嘻，被你追上啦！厨房里太无聊，我们三个就跑出来玩了。', 'Hee hee, you caught me! The kitchen was so boring that the three of us ran away.')], 1.9);
      await this.mapleSays('maple-wave', t('长了腿的茶杯！跟我来，我带你们回扣扣那里。', 'Teacups with legs! Come with me. I will take you back to Button.'));
    });
  }

  private async cupsBack() {
    await this.buttonSays('button-wow', t('我的茶杯！我找了你们一整天！', 'My teacups! I looked for you all day long!'));
    void this.session.set({ ...M.bringCups(this.session.save), ...this.here() });
    this.refresh();
    this.celebrate(BUTTON);
    sfx.win();
    toast('teacup-0', t('得到贴纸：逃跑的茶杯', 'New sticker: Runaway Teacups'));
    await this.buttonSays('button', t('谢谢你，小枫！以后我每天都陪它们玩，它们就不会无聊了。', 'Thank you, Maple! From now on I will play with them every day, so they will not be bored.'));
  }

  protected catchUp() { this.refresh(); }

  private at(i: number): Spot {
    const place = PLACES[i];
    if (place === 'gate') return { x: GATE.x, y: GATE.y + 38 };
    if (place === 'moss') return { x: MOSS.x + (this.player.x < MOSS.x ? -95 : 95), y: MOSS.y + 14 };
    if (place === 'button' || place === 'gust' || place === 'drizzle') {
      const who = { button: BUTTON, gust: GUST, drizzle: DRIZZLE }[place];
      return { x: who.x + (this.player.x < who.x ? -90 : 90), y: who.y + 14 };
    }
    return { x: LANTERNS[place].x + 84, y: LANTERNS[place].y + 24 };
  }
  protected standAt(i: number): Spot { return this.session.save.chapter ? via(this.player, this.at(i)) : this.at(i); }

  protected nextPlace(): Spot | null {
    const s = this.session.save;
    const wanted = M.wantedMagic(s);
    const rest = () => (M.cupsHome(s) ? [...this.candies.values()] : this.cups.length ? this.cups.map((c) => c.img) : [this.at(BUTTON_PLACE)]);
    const to = this.nearest(wanted.length ? wanted.map((w) => this.at(PLACES.indexOf(w))) : rest());
    return to && s.chapter ? via(this.player, to) : to;
  }

  protected waiting(): Waiting[] {
    const s = this.session.save;
    return M.wantedMagic(s).map((w) => (w === 'gate' ? { at: this.gate, icon: 'talk' } : w === 'moss' || w === 'button' || w === 'gust' || w === 'drizzle' ? { at: this[w], icon: 'talk' } : { at: this.lanterns[w], icon: 'draw' }));
  }

  protected walkAround() {
    const s = this.session.save;
    for (const [id, img] of this.candies) {
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y - 15, img.x, img.y - 15) > 62) continue;
      const next = M.collectStar(s, id);
      if (next === s) continue;
      this.candies.delete(id);
      this.tweens.killTweensOf(img);
      this.guide.progress();
      void this.session.set({ ...next, ...this.here() });
      sfx.pick();
      img.setDepth(8000);
      this.tweens.add({ targets: img, y: img.y - 90, alpha: 0, duration: 450, onComplete: () => img.destroy() });
      if (next.stickers.length > s.stickers.length) { sfx.win(); toast('star-candy', t('得到贴纸：星星糖大王', 'New sticker: Star Candy Champion')); }
      if (next.candies.length === M.STAR_TOTAL) { sfx.win(); toast('star-candy', t('星星糖全部找到啦！', 'You found all the star candies!')); }
      return;
    }
    for (const c of this.cups) {
      const d = Math.hypot(this.player.x - c.img.x, this.player.y - c.img.y);
      if (c.running || d > (c.ran ? 62 : 150)) continue;
      if (!c.ran) { this.runAway(c); continue; }
      this.takeCup(c);
      return;
    }
    const far = (i: number) => { const p = this.at(i); return Math.hypot(this.player.x - p.x, this.player.y - p.y); };
    if (this.latch !== null && far(this.latch) > 170) this.latch = null;
    if (M.cupsFound(s) === M.CUPS.length && !M.cupsHome(s) && far(BUTTON_PLACE) < 90) { void this.scenePlay(() => this.cupsBack()); return; }
    const tapped = this.visiting;
    if (tapped !== null) { if (far(tapped) < 30) void this.meet(tapped); return; }
    const auto = M.wantedMagic(s).map((w) => PLACES.indexOf(w)).find((i) => i !== this.latch && far(i) < 70);
    if (auto !== undefined) void this.meet(auto);
  }

  private meet(i: number) {
    this.latch = i;
    const place = PLACES[i];
    return this.scenePlay(() => (place === 'gate' ? this.visitGate() : place === 'moss' ? this.visitMoss() : place === 'button' ? this.visitButton() : place === 'gust' ? this.visitGust() : place === 'drizzle' ? this.visitDrizzle() : this.visitLantern(place)));
  }

  private mapleSays = (face: 'maple' | 'maple-wave' | 'maple-wow' | 'maple-think', ...lines: string[]) => talk(face, t('小枫', 'Maple'), lines, 1.4);
  private mossSays = (...lines: string[]) => talk('moss', t('苔奶奶', 'Grandma Moss'), lines, 0.8);
  private gateSays = (awake: boolean, ...lines: string[]) => talk(awake ? 'gate-awake' : 'gate', t('学校大门', 'School gate'), lines, 0.6);

  private buttonSays = (face: 'button' | 'button-wow', ...lines: string[]) => talk(face, t('扣扣', 'Button'), lines, 1.5);
  private gustSays = (face: 'gust' | 'gust-wow', ...lines: string[]) => talk(face, t('风阿姨', 'Auntie Gust'), lines, 1.1);

  private drizzleSays = (face: 'drizzle' | 'drizzle-wow' | 'drizzle-cry', ...lines: string[]) => talk(face, t('毛毛雨', 'Drizzle'), lines, 1.7);
  private motherSays = (...lines: string[]) => talk('mother-awake', t('毛毛雨的妈妈', 'Drizzle\'s mother'), lines, 0.75);

  private invitation() {
    return storybook([
      { back: 'view', art: ['house-maple', 'maple'], text: t('小狐狸小枫住在一棵大树下面，最喜欢躺在草地上看云。', 'Maple is a little fox who lives under a big tree and loves to lie in the grass and watch the clouds.') },
      { back: 'sky', art: ['maple-wow', 'glowleaf'], text: t('一天晚上，一片发光的树叶从窗户飘进来，轻轻落在小枫的鼻子上。', 'One evening a glowing leaf floated through the window and landed softly on Maple\'s nose.') },
      { back: 'sky', art: ['glowleaf', 'maple-wave'], text: t('树叶小声说：“亲爱的小枫，云朵上有一把小椅子在等你。”', 'The leaf whispered, “Dear Maple, there is a chair waiting for you on the clouds.”') },
      { back: 'sky', art: ['maple-wow', 'school'], text: t('呼——！小枫抓住树叶，飞呀飞，飞到了云朵魔法学校！', 'Whoosh! Maple held on to the leaf and flew up, up, up to the Cloud School!') },
    ]);
  }

  private async visitGate() {
    if (this.session.save.chapter > 0) return this.gateSays(true, t('欢迎，欢迎！嘻嘻，我现在一点也不困。', 'Welcome, welcome! Hee hee, I am not sleepy at all now.'));
    await this.gateSays(false, t('呼……噜……呼……噜……', 'Zzz... snore... zzz...'));
    await this.mapleSays('maple-think', t('大门睡着了！怎么才能叫醒它呢？', 'The gate is asleep! How can I wake it up?'));
    await tickleGate();
    void this.session.set({ ...M.openGate(this.session.save), ...this.here() });
    this.refresh();
    this.sparkle(GATE);
    toast('glowleaf', t('得到贴纸：发光的树叶', 'New sticker: Glowing Leaf'));
    await this.gateSays(true, t('哈哈哈，好久没有人挠我痒痒了！', 'Ha ha ha! Nobody has tickled me for ages!'), t('你就是小枫吧？快进来，苔奶奶在等你上课呢。', 'You must be Maple. Come in! Grandma Moss is waiting to teach you.'));
  }

  private async visitMoss() {
    const s = this.session.save;
    if (s.chapter === 0) return;
    if (s.chapter === M.POTION_CHAPTER) return this.mossSays(t('下一课是泡泡药水。扣扣在学校左边等你。', 'The next lesson is the bubble potion. Button is waiting to the left of the school.'));
    if (s.chapter === M.BROOM_CHAPTER) return this.mossSays(t('泡泡做得真漂亮！风阿姨在学校右边等你学飞行。', 'What lovely bubbles! Auntie Gust is waiting to the right of the school to teach you to fly.'));
    if (s.chapter === M.NIGHT_CHAPTER) return this.nightWalk();
    if (s.chapter === M.SIGNAL_CHAPTER) return this.mossSays([
      t('先去右上角的星星灯笼那里，画一颗又大又亮的星星。', 'First go to the star lantern and draw a big, bright star.'), t('现在需要结实的泡泡。扣扣在等你！', 'Now we need strong bubbles. Button is waiting!'),
      t('把光送上高塔吧。风阿姨在等你！', 'Take the lights up to the tower. Auntie Gust is waiting!'), t('都准备好了！去找毛毛雨吧。', 'Everything is ready! Go to Drizzle.')][s.helped]);
    if (s.chapter > M.SIGNAL_CHAPTER) {
      await this.mossSays(t('想再去夜里的花园走一走吗？影子早就不可怕啦。', 'Shall we walk through the night garden again? The shadows are not scary any more.'));
      return this.overlay<Night>('Night', { again: true, found: (what) => this.shadowSays(what, true) });
    }
    if (!s.met) {
      await this.mossSays(t('你来啦，小枫。我是苔奶奶。', 'There you are, Maple. I am Grandma Moss.'), t('魔法不用快。你看我就知道啦！', 'Magic does not need to be fast. Look at me!'), t('今天学点灯魔法。花园里有 3 盏灯笼，每盏上面都有一个符号。', 'Today you learn the light spell. There are 3 lanterns in the garden, each with a sign on it.'), t('用手指照着画，灯笼就会亮起来。', 'Draw the sign with your finger, and the lantern will shine.'));
      await this.mapleSays('maple-wave', t('我有点紧张……不过我想试试！', 'I am a little nervous... but I want to try!'));
      void this.session.set(M.startLesson(this.session.save));
      return;
    }
    if (!M.allLit(s)) return this.mossSays(t(`还有 ${3 - s.lit.length} 盏灯笼在等你。慢慢来。`, `${3 - s.lit.length} more to light. Take your time.`));
    await this.mossSays(t('三盏都亮了！你的第一个魔法成功啦！', 'All three are shining! Your first spell worked!'));
    await this.goesDark();
    void this.session.set({ ...M.finishLesson(this.session.save), ...this.here() });
    this.refresh();
    this.sparkle(MOSS);
    sfx.win();
    toast('lantern-star-on', t('得到贴纸：点灯魔法', 'New sticker: Light Spell'));
    await this.mossSays(t('最近每天晚上，都有一盏灯笼自己灭掉。真奇怪。', 'Lately one lantern goes out by itself every night. How strange.'), t('别担心，小枫。等你学会更多魔法，我们一起去弄明白！', 'Do not worry, Maple. When you know more magic, we will find out together!'), t('下一课是泡泡药水。扣扣在学校左边等你！', 'The next lesson is the bubble potion. Button is waiting to the left of the school!'));
  }

  /** The first clue: a light goes out, and there is water where there was no rain. */
  private async goesDark() {
    const at = LANTERNS[M.DARK_LANTERN];
    this.cameras.main.stopFollow();
    await this.pan(at.x, at.y - 60);
    const lamp = this.lanterns[M.DARK_LANTERN];
    await this.tween({ targets: lamp, alpha: 0.55, duration: 260, yoyo: true, repeat: 2 });
    sfx.fade();
    lamp.setTexture(`lantern-${M.DARK_LANTERN}`);
    this.puddle.setVisible(true).setAlpha(0);
    await this.tween({ targets: this.puddle, alpha: 1, duration: 700 });
    await this.mapleSays('maple-wow', t('咦？灯笼自己灭了！', 'Oh? The lantern went out by itself!'), t('地上还有一个小水洼。可是没有下雨呀……', 'And there is a little puddle. But it did not rain...'));
    await this.pan(this.player.x, this.player.y, 700);
    this.follow();
  }

  private async visitLantern(name: SignName) {
    const s = this.session.save;
    if (s.chapter === M.SIGNAL_CHAPTER && !s.helped && name === 'star') return this.bigStar();
    if (!s.met) return this.mapleSays('maple-think', t('灯笼上有一个符号。苔奶奶会教我怎么点亮它吗？', 'There is a sign on this lantern. Will Grandma Moss teach me how to light it?'));
    if (s.chapter > M.LIGHT_CHAPTER && !M.shines(s, name)) return this.mapleSays('maple-think', t('这盏灯笼自己灭了，旁边还有一个小水洼。', 'This lantern went out by itself, and there is a little puddle next to it.'), t('是谁来过这里呢？', 'Who has been here?'));
    // A lantern that shines can be drawn again, just for fun.
    const again = s.lit.includes(name);
    await drawSign(name);
    if (again) { this.sparkle(LANTERNS[name]); return; }
    const next = M.lightLantern(this.session.save, name);
    void this.session.set({ ...next, ...this.here() });
    this.refresh();
    this.sparkle(LANTERNS[name]);
    if (M.allLit(next)) await this.mapleSays('maple-wave', t('三盏灯笼都亮啦！快去告诉苔奶奶！', 'All three lanterns are shining! Let\'s tell Grandma Moss!'));
    else toast(`lantern-${name}-on`, t(`灯笼亮了！${next.lit.length} / 3`, `It shines! ${next.lit.length} / 3`));
  }

  private async visitButton() {
    const s = this.session.save;
    if (s.chapter < M.POTION_CHAPTER) return this.buttonSays('button', t('你好！我是扣扣。我在找好吃的……不对，找做药水的材料！', 'Hello! I am Button. I am looking for snacks... I mean, for potion ingredients!'));
    if (s.chapter === M.SIGNAL_CHAPTER && s.helped === 1) {
      await this.buttonSays('button', t('把星星的光装进泡泡里，风就吹不灭啦！', 'If we put the starlight into bubbles, no wind can blow it out!'));
      await cookPotion(RECIPES.length - 1);
      this.celebrate(BUTTON, () => 'light-bubble');
      this.helped('button');
      return this.buttonSays('button', t('好多装着光的泡泡！风阿姨会教你把它们送上高塔。', 'So many bubbles of light! Auntie Gust will help you take them up to the tower.'));
    }
    if (s.chapter > M.POTION_CHAPTER) {
      await this.buttonSays('button', t('再来煮一锅泡泡吧！', 'Let\'s cook some more bubbles!'));
      await cookPotion(RECIPES.length - 1);
      this.celebrate(BUTTON, () => 'soap');
      return;
    }
    if (!s.brewed) {
      await this.buttonSays('button', t('你就是小枫吧？我是扣扣，我最爱煮药水！', 'You must be Maple. I am Button, and I love cooking potions!'), t('我想做出很结实的泡泡，结实得能把东西托起来。', 'I want to make bubbles so strong that they can carry things.'), t('配方上画着要放什么、放几个。我们一起数！', 'The recipe shows what goes in, and how many. Let\'s count together!'));
      await cookPotion(0);
      void this.session.set({ ...M.brewPotion(this.session.save), ...this.here() });
      await this.buttonSays('button-wow', t('咦？没有泡泡，勺子倒打起嗝来了！', 'Oh? No bubbles, but now the spoon has the hiccups!'), t('我是照着配方做的！嗯……就是吃掉了一点点。', 'I followed the recipe! Well... I ate a bit of it.'));
      await this.mapleSays('maple-wave', t('没关系，我们再试一次！', 'Never mind, let\'s try again!'));
    } else await this.buttonSays('button', t('你回来啦！我们再试一次，这次我保证不偷吃！', 'You are back! Let\'s try again. This time I promise not to eat any!'));
    await cookPotion(1);
    void this.session.set({ ...M.brewPotion(this.session.save), ...this.here() });
    await this.floatUp();
    this.celebrate(BUTTON, () => 'soap');
    sfx.win();
    toast('soap', t('得到贴纸：泡泡药水', 'New sticker: Bubble Potion'));
    await this.buttonSays('button', t('你看见了吗？泡泡把我托起来啦！', 'Did you see that? The bubble carried me!'));
    this.refresh();
    await this.buttonSays('button-wow', t('咦，少了一颗蓝莓！这次真的不是我吃的！', 'Oh, one blueberry is missing! And this time it really was not me!'));
    await this.mapleSays('maple-think', t('地上有湿湿的小脚印……是谁来过呢？', 'There are wet little footprints... Who was here?'));
    await this.buttonSays('button', t('去问问风阿姨吧，她在天上什么都看得见。她在学校右边！', 'Ask Auntie Gust. She sees everything from the sky. She is to the right of the school!'));
  }

  /** A bubble strong enough for a hedgehog. */
  private async floatUp() {
    const bubble = this.add.image(BUTTON.x, BUTTON.y - 58, 'soap').setScale(0.2 / ART_SCALE).setDepth(BUTTON.y + 1);
    sfx.magic();
    await this.tween({ targets: bubble, scale: 1.45 / ART_SCALE, duration: 500, ease: 'Back.out' });
    this.look('button-wow', this.button);
    await this.tween({ targets: [bubble, this.button], y: '-=120', duration: 1300, ease: 'Sine.inOut' });
    await this.tween({ targets: [bubble, this.button], x: '+=26', duration: 450, yoyo: true, ease: 'Sine.inOut' });
    await this.tween({ targets: [bubble, this.button], y: '+=120', duration: 1100, ease: 'Sine.inOut' });
    bubble.destroy();
    sfx.pop();
    this.button.setPosition(BUTTON.x, BUTTON.y);
    this.look('button', this.button);
  }

  private async visitGust() {
    const s = this.session.save;
    if (s.chapter < M.BROOM_CHAPTER) return this.gustSays('gust', t('嘎！我是风阿姨，教大家飞行。先学会前面的课，再来找我！', 'Honk! I am Auntie Gust, and I teach flying. Finish your other lessons first, then come to me!'));
    if (s.chapter === M.SIGNAL_CHAPTER && s.helped === 2) {
      await this.gustSays('gust', t('光都飘到天上去啦！骑上扫帚，把它们接住，送到高塔上！', 'The lights have floated up into the sky! Take the broom, catch them and bring them to the tower!'));
      await this.fly(() => this.mapleSays('maple-wave', t('高塔亮起来了！', 'The tower is shining!')), true);
      this.helped('gust');
      return this.gustSays('gust', t('飞得真漂亮！现在去叫毛毛雨，我们一起发信号！', 'Beautiful flying! Now go to Drizzle, and we will send the signal together!'));
    }
    if (s.chapter > M.BROOM_CHAPTER) {
      await this.gustSays('gust', t('想再飞一圈吗？出发！', 'Another round? Off we go!'));
      return this.fly(async () => {});
    }
    await this.gustSays('gust', t('嘎！小枫，欢迎来上飞行课！', 'Honk! Welcome to your flying lesson, Maple!'), t('看我完美降落！', 'Watch my perfect landing!'));
    await this.crashLand();
    await this.gustSays('gust-wow', t('……刚才没人看见吧？', '... Nobody saw that, right?'));
    this.look('gust', this.gust);
    await this.gustSays('gust', t('扫帚很听话，你的手指到哪里，它就飞到哪里。去接 10 颗星星吧！', 'The broom is easy. It flies wherever your finger is. Catch 10 stars!'), t('云朵软软的，碰到了也不疼。', 'Clouds are soft, so bumping into one does not hurt.'));
    await this.fly(async () => {
      await this.mapleSays('maple-wow', t('哇，看下面！有一条光的小路，一直通到花园里。', 'Wow, look down there! A trail of light, all the way into the garden.'));
      sfx.fade();
      await this.mapleSays('maple-think', t('嘘……好像有谁在吸鼻子。', 'Shh... I think I can hear somebody sniffling.'));
    });
    void this.session.set({ ...M.finishFlight(this.session.save), ...this.here() });
    this.refresh();
    this.sparkle(GUST);
    sfx.win();
    toast('rider', t('得到贴纸：飞天扫帚', 'New sticker: Flying Broom'));
    await this.gustSays('gust', t('你飞得比我还稳！', 'You fly even better than I do!'), t('一条光的小路？晚上才看得清楚。等天黑了，我们一起去看看！', 'A trail of light? It is easier to see at night. When it gets dark, let\'s go and look together!'));
  }

  /** Up with a flap, down with a bump. */
  private async crashLand() {
    sfx.gust();
    await this.tween({ targets: this.gust, y: GUST.y - 230, duration: 800, ease: 'Sine.out' });
    this.look('gust-wow', this.gust);
    sfx.honk();
    await this.tween({ targets: this.gust, y: GUST.y, angle: 360, duration: 900, ease: 'Bounce.out' });
    sfx.crash();
    this.gust.setAngle(0);
    this.celebrate({ x: GUST.x, y: GUST.y + 60 }, () => 'feather');
  }

  /** The flying lesson lies over the map until it is over. */
  private fly(clue: Flight['clue'], tower = false) { return this.overlay<Flight>('Fly', { clue, tower }); }
  private overlay<T extends { done: () => void }>(key: string, data: Omit<T, 'done'>) {
    return new Promise<void>((done) => {
      this.scene.setVisible(false);
      this.scene.launch(key, { ...data, done: () => { this.scene.stop(key); this.scene.setVisible(true); done(); } });
    });
  }

  private async nightWalk() {
    await this.mossSays(t('天黑了，小枫。我们一起去看看那条光的小路吧。', 'It is dark now, Maple. Let us look at that trail of light together.'), t('夜里的影子看起来有点怪。照亮了，就知道是什么啦。', 'Shadows look strange at night. Shine a light on them, and you will see what they are.'));
    await this.mapleSays('maple-think', t('有你在，我就不怕。', 'I am not afraid when you are with me.'));
    await this.overlay<Night>('Night', { again: false, found: (what) => this.shadowSays(what, false) });
    void this.session.set({ ...M.finishNight(this.session.save), ...this.here() });
    this.refresh();
    this.sparkle(DRIZZLE);
    sfx.win();
    toast('can', t('得到贴纸：勇敢的夜晚', 'New sticker: Brave Night'));
    await this.mossSays(t('三个小魔法合在一起，就能做成一个大信号。', 'Three small spells together can make one big signal.'), t('先去星星灯笼那里，画一颗又大又亮的星星！', 'First go to the star lantern and draw a big, bright star!'));
  }

  private async shadowSays(what: Shadow, again: boolean) {
    if (what === 'can') return this.mapleSays('maple-wave', t('我还以为是长鼻子怪兽，原来是洒水壶！', 'I thought it was a monster with a long nose. It is only a watering can!'));
    if (what === 'laundry') return this.mapleSays('maple-wave', t('这不是幽灵，是晾着的衣服！', 'That is not a ghost. It is the laundry!'));
    if (what === 'nibbler') return this.buttonSays('button-wow', t('哎呀，好亮！我……我只是出来找点心的。', 'Oh, how bright! I... I only came out for a little snack.'));
    if (again) return this.drizzleSays('drizzle', t('嘿嘿，又被你找到啦！', 'Hee hee, you found me again!'));
    await this.drizzleSays('drizzle-cry', t('呜……别生气。光是我拿走的。', 'Sniff... Please do not be angry. It was me who took the light.'), t('我不是想偷东西。我只是想让妈妈看见我。', 'I did not want to steal. I only wanted Mum to see me.'));
    await this.mossSays(t('原来是一只迷路的龙宝宝。别怕，妈妈一定也在找你。', 'So it is a little lost dragon. Do not be afraid. Your mum is surely looking for you too.'));
    await this.mapleSays('maple-wave', t('那我们就做一个最大最大的光，让她一定看得见！', 'Then let\'s make a light so big that she cannot miss it!'));
    await this.drizzleSays('drizzle-wow', t('真的吗？我叫毛毛雨。这是灯笼的光，还给你们！', 'Really? My name is Drizzle. Here is the light of your lantern. You can have it back!'));
  }

  /** One of the three spells for the signal is done. */
  private helped(who: (typeof M.HELPERS)[number]) {
    const next = M.help(this.session.save, who);
    void this.session.set({ ...next, ...this.here() });
    this.refresh();
    sfx.win();
    toast('light-bubble', t(`大信号准备中：${next.helped} / 3`, `The big signal: ${next.helped} / 3`));
  }

  private async bigStar() {
    await this.mapleSays('maple-wave', t('这次我要画一颗最亮的星星，送给毛毛雨！', 'This time I will draw the brightest star of all, for Drizzle!'));
    await drawSign('star');
    this.sparkle(LANTERNS.star);
    this.helped('star');
    await this.mapleSays('maple-wow', t('哇，好多星光！快去找扣扣，把它们装进泡泡里！', 'Wow, so much starlight! Quick, let\'s find Button and put it into bubbles!'));
  }

  private async visitDrizzle() {
    const s = this.session.save;
    if (s.chapter < M.SIGNAL_CHAPTER) return;
    if (s.helped < M.HELPERS.length) return this.drizzleSays('drizzle', t('你们真好。我也想帮忙！', 'You are so kind. I want to help too!'), t('妈妈很大很大，看起来就像一朵云。', 'My mum is very, very big. She looks just like a cloud.'));
    const first = s.chapter === M.SIGNAL_CHAPTER;
    await this.drizzleSays('drizzle', first ? t('光都准备好了！我们用什么来叫妈妈呢？', 'All the lights are ready! How shall we call my mum?') : t('我们再叫妈妈来玩，好不好？', 'Shall we call my mum again?'));
    const kind = await choose<M.Signal>(t('用什么信号？', 'Which signal?'), [{ id: 'song', art: 'note', label: t('一首歌', 'A song') }, { id: 'rainbow', art: 'rainbow', label: t('一道彩虹', 'A rainbow') }]);
    await this.overlay<BigSignal>('Signal', { kind, answer: () => this.motherComes(first, kind) });
    void this.session.set({ ...M.sendSignal(this.session.save, kind), ...this.here() });
    this.refresh();
    this.celebrate(DRIZZLE);
    if (!first) return;
    sfx.win();
    toast('drizzle', t('得到贴纸：毛毛雨', 'New sticker: Drizzle'));
    await this.drizzleSays('drizzle', t('妈妈说，我可以天天来学校玩！', 'Mum says I can come and play at school every day!'), kind === 'song' ? t('这个会唱歌的贝壳送给你们。点一点它！', 'This singing shell is for you. Tap it!') : t('这颗彩虹雨滴送给你们。点一点它！', 'This rainbow drop is for you. Tap it!'));
    await this.mossSays(t('看，小小的本领合在一起，就能做成大事。', 'You see, small skills together can do something big.'));
  }

  private async motherComes(first: boolean, kind: M.Signal) {
    if (!first) return this.motherSays(t('我又看见你们啦，小朋友们！', 'I can see you again, little ones!'));
    await this.motherSays(t('毛毛雨！我的宝贝，我找了你一整晚！', 'Drizzle! My darling, I looked for you all night!'), kind === 'song' ? t('我听见了你们的歌声。', 'I heard your song.') : t('我看见了你们的彩虹。', 'I saw your rainbow.'));
    await this.drizzleSays('drizzle-wow', t('妈妈！', 'Mum!'));
    await this.motherSays(t('谢谢你们，陪着我的孩子。', 'Thank you for looking after my child.'));
  }

  /** The shell sings, the drop makes a small rainbow. */
  private playGift() {
    if (this.session.save.signal !== 'rainbow') {
      sfx.tune();
      for (let i = 0; i < 6; i++) {
        const note = this.add.image(GIFT.x, GIFT.y - 40, 'note').setScale(0.6 / ART_SCALE).setDepth(8000);
        this.tweens.add({ targets: note, x: GIFT.x + (i - 2.5) * 34, y: GIFT.y - 190, alpha: 0, duration: 1500, delay: i * 200, onComplete: () => note.destroy() });
      }
      return;
    }
    sfx.magic();
    const bow = this.add.image(GIFT.x, GIFT.y - 30, 'rainbow').setOrigin(0.5, 0.9).setScale(0).setDepth(8000);
    this.tweens.add({ targets: bow, scale: 2.4 / ART_SCALE, duration: 600, ease: 'Back.out', hold: 1500, yoyo: true, onComplete: () => bow.destroy() });
  }

  private sparkle(at: Spot) { this.celebrate(at, () => 'spark'); }
}
