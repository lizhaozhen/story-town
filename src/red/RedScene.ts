import Phaser from 'phaser';
import './red.css';
import { t } from '../core/i18n';
import { ART_SCALE, GRASS_SIZE, GROUND_SCALE } from '../game/art';
import { WalkScene, calm, type Img, type Spot, type Waiting } from '../game/WalkScene';
import { storybook } from '../ui/games';
import { sfx } from '../ui/sound';
import { choose, modalOpen, talk, toast } from '../ui/ui';
import { blowWhistle, crossStones, knock, lookClosely, packBasket, password, shareBiscuits, strangerTalk } from './games';
import { ASH, BADGER, BELLS, BERRIES, COTTAGE, DECOR, FORD, FROG, GRANDMA, GRANDMA_HOUSE, MAMA, MUSHROOMS, PICNIC, OBSTACLES, POSTMAN, STRANGER, STREAM, WOODPILE, around, via, type Decor } from './layout';
import * as R from './story';

/** Who can be visited, by number. */
const PLACES: R.RedPlace[] = ['mama', 'wolf', 'badger', 'frog', 'oak-house', 'grandma', 'postman', ...R.POSTS];

/** The forest between home and Grandma's house. The small games lie over it as panels. */
export class RedScene extends WalkScene<R.RedSave> {
  private friends!: Record<R.RedPlace, Img>;
  private grandmaWall!: Phaser.GameObjects.Zone;
  private crossing!: Phaser.GameObjects.Zone;
  private stones!: Img;
  private bridge!: Img;
  private picnic!: Img;
  private bells = new Map<string, Img>();
  private berries = new Map<string, Img>();

  constructor() { super('Red', R.RED_WORLD); }

  create() {
    this.begin();
    this.bells.clear();
    this.berries.clear();
    const { width: w, height: h } = this.world;
    this.add.tileSprite(0, 0, w, h, 'grass').setOrigin(0).setTileScale(GRASS_SIZE / this.textures.getFrame('grass').width).setDepth(-20);
    this.add.image(0, 0, 'forest-ground').setOrigin(0).setScale(1 / GROUND_SCALE).setDepth(-10);
    DECOR.forEach((d, i) => {
      this.sprite(d.kind === 'tree' ? `tree-${i % 3}` : d.kind === 'flower' ? `flower-${i % 4}` : d.kind, d.x, d.y).setInteractive().on('pointerdown', () => this.touch(d, i));
    });
    this.sprite('cottage', COTTAGE.x, COTTAGE.y);
    for (const at of WOODPILE) this.sprite('wood', at.x, at.y);
    this.sprite('mailbox', POSTMAN.x + 62, POSTMAN.y - 4);

    // The stream: closed, until the frog has shown the way over the stones.
    const top = FORD.y - FORD.half, bottom = FORD.y + FORD.half, wide = STREAM.half * 2;
    this.solid(STREAM.x, top / 2, wide, top);
    this.solid(STREAM.x, (bottom + h) / 2, wide, h - bottom);
    this.crossing = this.solid(STREAM.x, FORD.y, wide, FORD.half * 2);
    this.stones = this.add.image(STREAM.x, FORD.y, 'ford').setScale(1 / ART_SCALE).setDepth(0);
    this.bridge = this.add.image(STREAM.x, FORD.y - 4, 'bridge').setScale(1.1 / ART_SCALE, 1.15 / ART_SCALE).setDepth(1);
    this.picnic = this.sprite('picnic', PICNIC.x, PICNIC.y + 70).setDepth(0);

    const friend = (place: R.RedPlace, key: string, at: Spot): Img => this.sprite(key, at.x, at.y).setInteractive({ useHandCursor: true }).on('pointerdown', () => { this.visiting = PLACES.indexOf(place); }) as Img;
    this.friends = {
      mama: friend('mama', 'mama', MAMA), wolf: friend('wolf', 'ash-sly', STRANGER), badger: friend('badger', 'badger', BADGER), frog: friend('frog', 'frog', FROG),
      'oak-house': friend('oak-house', 'cottage-oak', GRANDMA_HOUSE), grandma: friend('grandma', 'grandma', GRANDMA), postman: friend('postman', 'hedgehog', POSTMAN),
      'post-0': friend('post-0', 'mushroom-0', MUSHROOMS[0]), 'post-1': friend('post-1', 'mushroom-1', MUSHROOMS[1]), 'post-2': friend('post-2', 'mushroom-2', MUSHROOMS[2]),
    };
    // The first wall is Grandma's: she comes out only at the end.
    [this.grandmaWall] = OBSTACLES.map((o) => this.solid(o.x, o.y, o.w, o.h));
    this.butterflies();

    const { mama, wolf, badger, grandma } = this.friends;
    this.enter('red', [[mama, 'mama'], [wolf, 'ash-sly'], [badger, 'badger'], [grandma, 'grandma']], () => Object.values(this.friends), 'bird');
    this.catchUp();
    if (this.session.save.chapter === R.HOME_CHAPTER) void this.scenePlay(() => this.opening());
  }

  private resting() { return !this.busy && !modalOpen(); }

  private butterflies() {
    if (calm()) return;
    for (let i = 0; i < 5; i++) {
      const b = this.add.image(900 + i * 110, 840 + (i % 3) * 70, 'butterfly').setScale(0.8 / ART_SCALE).setDepth(8000);
      this.tweens.add({ targets: b, x: b.x + 110 - (i % 2) * 190, y: b.y - 50 + (i % 3) * 40, duration: 2600 + i * 350, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tweens.add({ targets: b, scaleX: 0.25 / ART_SCALE, duration: 170, yoyo: true, repeat: -1 });
    }
  }

  /** Plants answer when they are tapped. */
  private touch(d: Decor, i: number) {
    if (!this.resting()) return;
    if (d.kind === 'flower') { sfx.tap(); return; }
    sfx.rustle();
    for (let k = 0; k < 6; k++) {
      const leaf = this.add.image(d.x - 30 + k * 12, d.y - (d.kind === 'tree' ? 120 : 30), 'leaf').setScale(1 / ART_SCALE).setDepth(d.y + 2);
      this.tweens.add({ targets: leaf, x: leaf.x - 40 + ((k * 37 + i * 13) % 80), y: d.y, angle: 220, alpha: 0, duration: 900 + k * 80, onComplete: () => leaf.destroy() });
    }
  }

  protected refresh() {
    const s = this.session.save, { wolf, grandma } = this.friends;
    const friends = s.chapter >= R.FRIEND_CHAPTER;
    const at = friends ? ASH : STRANGER;
    wolf.setVisible(friends || s.chapter <= R.STRANGER_CHAPTER).setPosition(at.x, at.y).setDepth(at.y).setFlipX(!friends).setAlpha(1);
    this.look(friends ? 'ash' : 'ash-sly', wolf);
    grandma.setVisible(friends);
    this.open(this.grandmaWall, !friends);
    this.open(this.crossing, R.streamOpen(s));
    this.stones.setVisible(s.ending !== 'bridge');
    this.bridge.setVisible(s.ending === 'bridge');
    this.picnic.setVisible(s.ending === 'picnic');
    const grow = (all: (Spot & { id: string })[], on: Map<string, Img>, art: string, here: (id: string) => boolean) => {
      for (const b of all) {
        const there = on.get(b.id);
        if (!here(b.id)) { if (there) { this.tweens.killTweensOf(there); there.destroy(); on.delete(b.id); } } else if (!there) {
          const img = this.sprite(art, b.x, b.y);
          this.bob(img, b.y);
          on.set(b.id, img);
        }
      }
    };
    grow(BERRIES, this.berries, 'strawberry', (id) => !s.berries.includes(id));
    grow(BELLS, this.bells, 'bellflower', (id) => s.chapter === R.FLOWER_CHAPTER && !R.enoughFlowers(s) && !s.flowers.includes(id));
  }

  /** The story on another device may be behind the stream: never leave Red on the wrong side, or in the water. */
  protected catchUp() {
    this.refresh();
    const s = this.session.save;
    if (!R.streamOpen(s) && this.player.x > STREAM.x - STREAM.half - 30) this.player.setPosition(R.RED_START.x, R.RED_START.y);
  }

  private at(i: number): Spot {
    const place = PLACES[i];
    if (place === 'oak-house') return { x: GRANDMA_HOUSE.x, y: GRANDMA_HOUSE.y + 32 };
    const post = MUSHROOMS.find((m) => m.id === place);
    if (post) return { x: post.x, y: post.y + 30 };
    const who = this.friends[place], side = this.player.x < who.x || place === 'badger' ? -1 : 1;
    return { x: who.x + side * (place === 'frog' || place === 'postman' ? 64 : 92), y: who.y + 14 };
  }
  /** Over the stones, and around whatever stands in the way. */
  protected route(to: Spot): Spot {
    const s = this.session.save;
    return around(this.player, R.streamOpen(s) ? via(this.player, to) : to, s.chapter >= R.FRIEND_CHAPTER ? OBSTACLES : OBSTACLES.slice(1));
  }
  protected standAt(i: number): Spot { return this.at(i); }

  /** Who waits now: the story first, then the letters. */
  private wanted(): R.RedPlace[] {
    const s = this.session.save, next = R.wantedRed(s);
    return next ? [next] : s.chapter === R.DONE_CHAPTER ? R.wantedPost(s) : [];
  }
  protected nextPlace(): Spot | null {
    const wanted = this.wanted();
    const to = this.nearest(wanted.length ? wanted.map((p) => this.at(PLACES.indexOf(p))) : this.bells.size ? [...this.bells.values()] : [...this.berries.values()]);
    return to && this.route(to);
  }
  protected waiting(): Waiting[] {
    return this.wanted().map((p) => ({ at: this.friends[p], icon: p === 'oak-house' ? 'home' : p === 'wolf' ? 'alert' : 'talk' }));
  }

  protected walkAround() {
    const s = this.session.save;
    for (const [from, take] of [[this.berries, R.collectBerry], [this.bells, R.pickFlower]] as const) {
      for (const [id, img] of from) {
        if (Phaser.Math.Distance.Between(this.player.x, this.player.y - 15, img.x, img.y - 15) > 62) continue;
        const next = take(s, id);
        if (next !== s) { this.pick(s, next, id, img, from); return; }
      }
    }
    const far = (i: number) => { const p = this.at(i); return Math.hypot(this.player.x - p.x, this.player.y - p.y); };
    if (this.latch !== null && far(this.latch) > 170) this.latch = null;
    const tapped = this.visiting;
    if (tapped !== null) {
      // The frog still waits where the stream is closed.
      if (far(tapped) < 30) void this.meet(tapped);
      return;
    }
    const auto = [...this.wanted(), ...(R.hasBag(s) ? R.wantedPost(s) : [])].map((p) => PLACES.indexOf(p)).find((i) => i !== this.latch && far(i) < (i < PLACES.length - R.POSTS.length ? 70 : 44));
    if (auto !== undefined) void this.meet(auto);
  }

  private pick(s: R.RedSave, next: R.RedSave, id: string, img: Img, from: Map<string, Img>) {
    from.delete(id);
    this.tweens.killTweensOf(img);
    this.guide.progress();
    void this.session.set({ ...next, ...this.here() });
    sfx.pick();
    img.setDepth(8000);
    this.tweens.add({ targets: img, y: img.y - 90, alpha: 0, duration: 450, onComplete: () => img.destroy() });
    if (from === this.bells) {
      if (!R.enoughFlowers(next)) return;
      this.refresh();
      sfx.win();
      toast('bouquet', t('够啦！去找獾伯伯扎花束', 'That is enough! Go to Uncle Badger'));
      return;
    }
    if (next.stickers.length > s.stickers.length) { sfx.win(); toast('strawberry', t('得到贴纸：草莓大王', 'New sticker: Strawberry Champion')); }
    if (next.berries.length === R.BERRY_TOTAL) { sfx.win(); toast('strawberry', t('草莓全部找到啦！', 'You found all the strawberries!')); }
  }

  private meet(i: number) {
    const place = PLACES[i];
    if (!this.friends[place].visible) { this.visiting = null; return; }
    this.latch = i;
    const visits: Record<string, () => Promise<void>> = { mama: () => this.visitMama(), wolf: () => this.visitWolf(), badger: () => this.visitBadger(), frog: () => this.visitFrog(), 'oak-house': () => this.visitHouse(), grandma: () => this.visitGrandma(), postman: () => this.visitPostman() };
    return this.scenePlay(visits[place] ?? (() => this.visitDoor(place)));
  }

  /** One chapter is over: save, show it, and celebrate. */
  private done(next: (s: R.RedSave) => R.RedSave, at: Spot, art: string, text: string) {
    void this.session.set({ ...next(this.session.save), ...this.here() });
    this.refresh();
    this.celebrate(at);
    sfx.win();
    toast(art, text);
  }

  private redSays = (face: 'red' | 'red-wave' | 'red-wow' | 'red-think', ...lines: string[]) => talk(face, t('小红帽', 'Little Red'), lines, 1.5);
  private mamaSays = (...lines: string[]) => talk('mama', t('妈妈', 'Mum'), lines, 1.15);
  private grandmaSays = (...lines: string[]) => talk('grandma', t('外婆', 'Grandma'), lines, 0.95);
  private badgerSays = (...lines: string[]) => talk('badger', t('獾伯伯', 'Uncle Badger'), lines, 0.75);
  private frogSays = (...lines: string[]) => talk('frog', t('青蛙呱呱', 'Croaky the frog'), lines, 1.3);
  private strangerSays = (...lines: string[]) => talk('ash-sly', t('陌生的狼', 'A strange wolf'), lines, 0.7);
  private ashSays = (face: 'ash' | 'ash-sorry', ...lines: string[]) => talk(face, t('灰灰', 'Ash'), lines, 0.8);

  private opening() {
    return storybook([
      { back: 'forest', art: ['cottage', 'red-wave'], text: t('森林边上住着一个小女孩。她总是戴着外婆缝的红帽子，大家都叫她小红帽。', 'At the edge of the forest lived a little girl. She always wore the red hood her grandma had made, so everybody called her Little Red Riding Hood.') },
      { back: 'forest', art: ['cottage-oak', 'grandma'], text: t('外婆住在森林的另一头，在一棵大橡树下面。今天，外婆感冒了。', 'Her grandma lived on the other side of the forest, under a big oak tree. Today Grandma had a cold.') },
      { back: 'forest', art: ['mama', 'basketful', 'red'], text: t('“我们给外婆送一篮好吃的吧！”妈妈说。', '“Let us send Grandma a basket of good things!” said Mum.') },
    ]);
  }

  private async visitMama() {
    const s = this.session.save;
    if (s.chapter === R.DONE_CHAPTER) return this.mamaSays(t('你今天又勇敢又聪明，妈妈真为你骄傲。', 'You were brave and clever today. I am so proud of you.'), t('我们的暗号，还是只有家里人知道哦！', 'And our password is still a family secret!'));
    if (s.chapter !== R.HOME_CHAPTER) return this.mamaSays(t('沿着小路走，别着急。', 'Stay on the path, and take your time.'), t('记住我们的暗号：月亮草莓！', 'Remember our password: moon strawberry!'));
    await this.mamaSays(t('小红帽，来帮我装篮子吧！', 'Little Red, help me pack the basket!'));
    await packBasket();
    await this.mamaSays(t('谢谢你！路上记住三件事。', 'Thank you! Now remember three things.'), t('第一，沿着小路走。', 'One: stay on the path.'), t('第二，不告诉陌生人你要去哪里。', 'Two: do not tell strangers where you are going.'), t('第三，我们家有一个暗号：月亮草莓！', 'Three: our family has a secret password: moon strawberry!'), t('说不出暗号的人，不管他说自己是谁，都不要相信。', 'If somebody does not know it, do not believe them, no matter who they say they are.'));
    await this.redSays('red-wave', t('月亮草莓！我记住啦！', 'Moon strawberry! I will remember!'));
    this.done(R.packBasket, MAMA, 'basketful', t('得到贴纸：小帮手', 'New sticker: Little Helper'));
  }

  private async visitWolf() {
    const s = this.session.save;
    if (s.chapter >= R.FRIEND_CHAPTER) return s.chapter === R.FRIEND_CHAPTER ? this.visitGrandma() : this.playAgain();
    if (s.chapter === R.HOME_CHAPTER) return this.redSays('red-think', t('那边有一只我不认识的狼。先去找妈妈吧。', 'There is a wolf I do not know. I will go to Mum first.'));
    await this.strangerSays(t('你好呀，戴红帽子的小姑娘！', 'Hello there, little girl with the red hood!'), t('哇，篮子里是什么？好香啊……', 'Oh, what is in your basket? It smells so good...'));
    await strangerTalk();
    await this.strangerSays(t('好吧，好吧……', 'All right, all right...'), t('咦？篮子上挂着一张小卡片：“送给大橡树下的外婆”。', 'Oh? There is a little card on the basket: “For Grandma, under the big oak tree”.'), t('嘿嘿，再见！', 'Hee hee, goodbye!'));
    const { wolf } = this.friends;
    await this.walk(wolf, { x: STRANGER.x + 150, y: STRANGER.y - 220 }, 1300);
    await this.tween({ targets: wolf, alpha: 0, duration: 400 });
    await this.redSays('red-think', t('他走了。可是……他好像看见卡片了。我把卡片收好。', 'He is gone. But... I think he read the card. I will put it away.'), t('看，草地上开满了风铃花！外婆最喜欢了。', 'Look, the meadow is full of bellflowers! Grandma loves them.'));
    this.done(R.leaveStranger, this.here(), 'red', t('得到贴纸：聪明的回答', 'New sticker: Clever Answer'));
  }

  private async visitBadger() {
    const s = this.session.save;
    if (s.chapter < R.FLOWER_CHAPTER) return this.badgerSays(t('你好，小红帽！我是护林员獾伯伯，你妈妈的老朋友。', 'Hello, Little Red! I am Uncle Badger. I look after the forest, and your mum is an old friend of mine.'));
    if (s.chapter === R.FLOWER_CHAPTER) {
      if (!R.enoughFlowers(s)) return this.badgerSays(t(`采 ${R.FLOWER_NEED} 朵风铃花，我帮你扎成一束！别的留给小蜜蜂。`, `Pick ${R.FLOWER_NEED} bellflowers, and I will tie them for you. Leave the rest for the bees!`));
      await this.badgerSays(t('真漂亮的风铃花！我用丝带帮你扎好。', 'What lovely bellflowers! Let me tie them with a ribbon.'));
      await this.redSays('red-think', t('獾伯伯，我遇到一只不认识的狼，他问了我好多问题。', 'Uncle Badger, I met a wolf I do not know. He asked me so many questions.'));
      await this.badgerSays(t('你告诉大人，做得很对！', 'You told a grown-up. That was just right!'), t('这个哨子送给你。觉得不对劲，就吹三下，我马上就来。', 'Take this whistle. If something feels wrong, blow it three times, and I will come at once.'));
      this.done(R.tieFlowers, BADGER, 'bouquet', t('得到贴纸：风铃花束', 'New sticker: Bellflowers'));
      return this.badgerSays(t('过小溪的时候，去问问青蛙呱呱！', 'Ask Croaky the frog how to cross the stream!'));
    }
    if (s.chapter < R.DONE_CHAPTER) return this.badgerSays(t('哨子带好了吗？觉得不对劲，就吹三下。', 'Do you have the whistle? Three times, if something feels wrong.'));
    return this.badgerSays(t('会求助的孩子，是最勇敢的孩子。', 'It is brave to ask for help.'));
  }

  private async visitFrog() {
    const s = this.session.save;
    if (s.chapter < R.STREAM_CHAPTER) return this.frogSays(t('呱！小桥坏了，要踩着石头过去。', 'Ribbit! The bridge is broken, so you have to jump over the stones.'), t('等你要过小溪的时候，来找我吧！', 'Come to me when you want to cross!'));
    if (s.chapter > R.STREAM_CHAPTER) {
      await this.frogSays(t('呱！再来跳一次吧！', 'Ribbit! Let us jump again!'));
      await crossStones();
      return this.frogSays(t('你跳得和青蛙一样好！', 'You jump as well as a frog!'));
    }
    await this.frogSays(t('呱！小桥坏了，有的石头滑溜溜的。', 'Ribbit! The bridge is broken, and some stones are slippery.'), t('看我怎么跳，你也跟着跳，就不会掉下去！', 'Watch how I jump and do the same, and you will stay dry!'));
    await crossStones();
    this.done(R.crossStream, FROG, 'frog', t('得到贴纸：跳石头', 'New sticker: Stone Jumper'));
    await this.hopOver();
    await this.redSays('red-wave', t('谢谢你，呱呱！外婆家就在前面！', 'Thank you, Croaky! Grandma\'s house is just ahead!'));
  }

  /** Over the five stones to the other side. */
  private async hopOver() {
    const way = [-88, -54, -21, 10, 42, 76, 125].map((d, i) => ({ x: STREAM.x + d, y: FORD.y + (i % 2 ? 2 : 8) }));
    this.player.setFlipX(false);
    for (const [i, to] of way.entries()) {
      await this.tween({ targets: this.player, x: to.x, y: to.y - (calm() ? 0 : 26), duration: i ? 150 : 420, ease: 'Sine.out' });
      await this.tween({ targets: this.player, y: to.y, duration: 130, ease: 'Sine.in' });
      if (i && i < way.length - 1) sfx.sing(i - 1);
    }
    void this.session.set({ ...this.session.save, ...this.here() });
  }

  private async visitHouse() {
    const s = this.session.save;
    if (s.chapter !== R.GRANDMA_CHAPTER) return s.chapter < R.GRANDMA_CHAPTER ? undefined : this.redSays('red-wave', t('外婆家总是香香的。', 'Grandma\'s house always smells so good.'));
    sfx.knock();
    await this.redSays('red-wave', t('咚咚咚！外婆，我是小红帽！', 'Knock knock knock! Grandma, it is me, Little Red!'));
    await talk('cottage-oak', t('屋里的声音', 'A voice inside'), [t('咳咳……门没有锁，快进来吧……', 'Cough, cough... The door is open. Come in...')], 0.6);
    await this.redSays('red-think', t('外婆的声音怎么粗粗的？是因为感冒吗？', 'Why is Grandma\'s voice so deep? Is it the cold?'));
    await lookClosely();
    await this.redSays('red-think', t('不对劲。我问问暗号吧！', 'Something is wrong. I will ask for the password!'), t('外婆，我们家的暗号是什么？', 'Grandma, what is our family\'s password?'));
    await talk('bed', t('“外婆”', '“Grandma”'), [t('暗号？呃……是……肉包子！', 'The password? Er... is it... meat dumpling!')], 0.7);
    await this.redSays('red-wow', t('错了！你不是外婆！', 'Wrong! You are not Grandma!'));
    await blowWhistle();
    await this.badgerSays(t('我来了！小红帽，到我身后来。', 'Here I am! Stand behind me, Little Red.'), t('原来是一只戴睡帽的狼！你先坐好，不许跑。', 'So it is a wolf in a nightcap! You sit down there, and do not run away.'));
    await this.ashSays('ash-sorry', t('我……我没有伤害外婆！她一听见我的声音，就自己藏起来了。', 'I... I did not hurt Grandma! When she heard my voice, she hid by herself.'));
    await knock();
    await this.grandmaSays(t('外面是谁呀？先说暗号！', 'Who is there? The password, please!'));
    await password();
    await this.grandmaSays(t('是我的小红帽！快让外婆抱抱。', 'It is my Little Red! Come and give me a hug.'), t('我听见门外的声音不对，说不出暗号，就躲进了衣柜。', 'The voice at the door was wrong and did not know the password, so I hid in the wardrobe.'));
    this.done(R.saveGrandma, GRANDMA, 'whistle', t('得到贴纸：求助的哨子', 'New sticker: Call for Help'));
    await this.grandmaSays(t('大家都到外面来坐一坐。我想听听这只狼怎么说。', 'Let us all sit down outside. I want to hear what this wolf has to say.'));
  }

  private async visitGrandma() {
    const s = this.session.save;
    if (s.chapter === R.DONE_CHAPTER) return this.grandmaSays(t('你送来的蛋糕和花，让我的感冒全好了！', 'Your cake and flowers have cured my cold!'), t('常来玩呀，我的小红帽。', 'Come again soon, my Little Red.'));
    await this.grandmaSays(t('小狼，你为什么要骗我们呢？', 'Little wolf, why did you trick us?'));
    await this.ashSays('ash-sorry', t('我叫灰灰。我闻到了蛋糕的香味……从来没有人请我吃过蛋糕。', 'My name is Ash. I smelled the cake... Nobody has ever invited me for cake.'), t('我怕你们说“不”，所以就骗人了。对不起。', 'I was afraid you would say no, so I played a trick. I am sorry.'));
    await this.grandmaSays(t('骗人和吓人是不对的。想要什么，可以好好问。', 'It is wrong to trick people and frighten them. If you want something, just ask nicely.'));
    await this.ashSays('ash-sorry', t('外婆……我可以吃一块吗？', 'Grandma... may I have a piece, please?'));
    await this.grandmaSays(t('会说“请”，会说“对不起”，当然可以！来，大家一起分饼干。', 'You said please, and you said sorry. Of course you may! Come, let us share the biscuits.'));
    await shareBiscuits();
    await this.ashSays('ash', t('真好吃！我也想为大家做一件事。', 'Delicious! Now I want to do something for all of you.'), t('我的表哥是小镇上的大灰狼，他说过：帮了忙，心里会暖暖的。', 'My cousin is the Big Bad Wolf from the town. He says that helping makes you feel warm inside.'));
    await this.ending();
  }

  private async playAgain() {
    await this.ashSays('ash', t('小红帽！我们再为大家做一件事，好不好？', 'Little Red! Shall we do something for everybody again?'));
    return this.ending();
  }

  private async ending() {
    const first = this.session.save.chapter === R.FRIEND_CHAPTER;
    const ending = await choose<R.Ending>(t('灰灰可以做什么呢？', 'What can Ash do?'), [{ id: 'bridge', art: 'bridge', label: t('修好小桥', 'Mend the bridge') }, { id: 'picnic', art: 'picnic', label: t('请大家野餐', 'Make a picnic for all') }]);
    await storybook(ending === 'bridge' ? [
      { back: 'forest', art: ['ash', 'wood', 'badger'], text: t('灰灰力气大，扛来了好多木头。獾伯伯教他量一量、钉一钉。', 'Ash is strong and carried lots of wood. Uncle Badger showed him how to measure and hammer.') },
      { back: 'forest', art: ['red-wave', 'bridge', 'frog'], text: t('小桥修好了！从此，大家过小溪都不会弄湿脚。', 'The bridge was mended! From now on nobody gets wet feet.') },
    ] : [
      { back: 'forest', art: ['ash', 'picnic', 'strawberry'], text: t('灰灰采来草莓，铺好桌布，给每一位邻居写了邀请卡。', 'Ash picked strawberries, spread the cloth and wrote a card to every neighbour.') },
      { back: 'forest', art: ['grandma', 'picnic', 'hedgehog', 'frog'], text: t('大家都来了！灰灰第一次知道，请别人吃蛋糕，比自己吃还开心。', 'Everybody came! And Ash found out that sharing a cake is even nicer than eating it alone.') },
    ]);
    if (!first) { void this.session.set({ ...R.makeUp(this.session.save, ending), ...this.here() }); this.refresh(); this.celebrate(ASH); return; }
    this.done((x) => R.makeUp(x, ending), ASH, 'ash', t('得到贴纸：新朋友灰灰', 'New sticker: Ash, a New Friend'));
    await this.grandmaSays(t('小红帽，今天你记住了暗号，还会找人帮忙，真了不起！', 'Little Red, you remembered the password, and you called for help. Well done!'));
    await this.redSays('red-wave', t('妈妈，外婆，还有灰灰，我们以后常常一起玩！', 'Mum, Grandma and Ash, let us all meet often!'));
  }

  // ---------- The letters ----------

  private postmanSays = (...lines: string[]) => talk('hedgehog', t('刺猬邮差', 'Hedgehog postman'), lines, 1.2);

  private async visitPostman() {
    const s = this.session.save;
    if (R.postDone(s)) return this.postmanSays(t('谢谢你，小小邮差！', 'Thank you, little postman!'));
    if (!R.hasBag(s)) {
      await this.postmanSays(t('哎哟，我的脚扎了一根刺……是我自己的刺。', 'Ouch, there is a prickle in my foot... One of my own.'), t('这 3 封信要送到 3 座蘑菇小屋：红的、蓝的和黄的。你能帮帮我吗？', 'These 3 letters go to the 3 mushroom houses: a red, a blue and a yellow one. Can you help me?'));
      await this.redSays('red-wave', t('没问题！我路过的时候就送。', 'Of course! I will deliver them on my way.'));
      void this.session.set({ ...R.takeBag(this.session.save), ...this.here() });
      toast('letter', t('拿到 3 封信', 'You have 3 letters'));
      if (!R.streamOpen(s)) await this.postmanSays(t('黄色的小屋在小溪那边，不着急。', 'The yellow house is on the other side of the stream. There is no hurry.'));
      return;
    }
    if (R.delivered(s) < R.POSTS.length) return this.postmanSays(t(`还有 ${R.POSTS.length - R.delivered(s)} 封信。找找红、蓝、黄三座蘑菇小屋！`, `${R.POSTS.length - R.delivered(s)} to go. Look for the red, blue and yellow mushroom houses!`));
    await this.postmanSays(t('全都送到啦？你真是了不起的小邮差！', 'All delivered? What a great little postman you are!'));
    this.done(R.finishPost, POSTMAN, 'letter', t('得到贴纸：小小邮差', 'New sticker: Little Postman'));
  }

  private async visitDoor(place: R.RedPlace) {
    const s = this.session.save, i = R.POSTS.indexOf(place as (typeof R.POSTS)[number]);
    const who = [{ art: 'snail', name: t('蜗牛', 'Snail') }, { art: 'butterfly', name: t('蝴蝶', 'Butterfly') }, { art: 'ladybird', name: t('瓢虫', 'Ladybird') }][i];
    sfx.knock();
    if (!R.hasBag(s)) return talk(`mushroom-${i}`, t('蘑菇小屋', 'Mushroom house'), [t('门上写着：等信中……', 'A note on the door says: waiting for a letter...')]);
    if (s.letters.includes(R.POSTS[i])) return talk(who.art, who.name, [t('谢谢你送的信！', 'Thank you for the letter!')], 1.6);
    await this.redSays('red-wave', t('咚咚咚，有你的信！', 'Knock knock knock, a letter for you!'));
    const next = R.deliver(this.session.save, place);
    void this.session.set({ ...next, ...this.here() });
    this.guide.progress();
    sfx.pick();
    await talk(who.art, who.name, [[
      t('是表姐寄来的信！她三年前就写好了，她也是蜗牛。', 'From my cousin! She sent it three years ago. She is a snail too.'), t('是春天寄来的信！里面有一片花瓣。', 'A letter from spring! There is a petal in it.'), t('是生日卡！哇，我又多了一个点点！', 'A birthday card! Hooray, one more spot for me!'),
    ][i]], 1.6);
    toast('letter', t(`信送到了！${R.delivered(next)} / 3`, `Delivered! ${R.delivered(next)} / 3`));
  }
}
