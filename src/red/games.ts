/** The small games of Little Red Riding Hood. Nothing here can be lost, and nothing has a time limit. */
import { t } from '../core/i18n';
import { h } from '../ui/dom';
import { panel, pause, wobble } from '../ui/games';
import { sfx, speak } from '../ui/sound';
import { button, pic } from '../ui/ui';
import { BISCUITS, Hops, PLATES, ROUNDS, STONES, Share, hops } from './puzzles';

/** A line under the game, also read aloud. */
type Panel = ReturnType<typeof panel>;
const say = (p: Panel, line: string, pitch?: number) => { p.note.textContent = line; speak(line, pitch); };

interface Option { art?: string; label: string; right?: boolean; /** What is said after a wrong choice. */ hint?: string }
/** Resolves when the right one was chosen; any other only gives a hint. */
function choices(p: Panel, box: HTMLElement, options: Option[], small = true): Promise<HTMLButtonElement> {
  return new Promise((done) => {
    box.replaceChildren(...options.map((o) => {
      const b = h('button', { type: 'button', className: `choice${small ? ' small' : ''}${o.art ? '' : ' words'}` }, o.art ? pic(o.art) : null, o.label);
      b.onclick = () => {
        if (!o.right) { sfx.no(); wobble(b); say(p, o.hint ?? ''); return; }
        box.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        done(b);
      };
      return b;
    }));
  });
}

/** Mum tells what to pack in small riddles. */
export async function packBasket(): Promise<void> {
  const names = (): Record<string, string> => ({ honey: t('蜂蜜', 'Honey'), boot: t('靴子', 'Boot'), cake: t('蛋糕', 'Cake'), frog: t('青蛙', 'Frog'), tea: t('热茶', 'Hot tea'), stone: t('石头', 'Stone') });
  const riddles = [
    { thing: 'cake', text: t('它软软的、甜甜的，头上戴着一颗草莓。', 'It is soft and sweet and wears a strawberry on its head.') },
    { thing: 'honey', text: t('它黄黄的、黏黏的，是小蜜蜂送的礼物。', 'It is yellow and sticky, and the bees made it.') },
    { thing: 'tea', text: t('它冒着热气。感冒的时候喝一口，喉咙就舒服了。', 'It is steaming hot, and good for a sore throat.') },
  ];
  const pot = h('div', { className: 'pot basket' }, pic('basketful')), ask = h('p', { className: 'say' }), picks = h('div', { className: 'choices packing' });
  const p = panel(t('妈妈说的是什么？把它放进篮子！', 'What does Mum mean? Put it in the basket!'), pot, ask, picks);
  const packed: string[] = [];
  for (const { thing, text } of riddles) {
    ask.textContent = text;
    speak(text);
    await choices(p, picks, Object.entries(names()).filter(([id]) => !packed.includes(id)).map(([id, label]) => ({ art: id, label, right: id === thing, hint: id === 'frog' ? t('呱！我可不想进篮子！', 'Ribbit! I do not want to go into a basket!') : t('再听一听妈妈说的话。', 'Listen to Mum once more.') })));
    packed.push(thing);
    const drop = pic(thing, 'drop');
    pot.append(drop);
    sfx.pick();
    p.note.textContent = t(`放好了！${packed.length} / 3`, `In it goes! ${packed.length} / 3`);
    await pause(900);
    drop.remove();
  }
  sfx.win();
  p.close();
}

/** Somebody you do not know asks questions. What is the wise answer? */
export async function strangerTalk(): Promise<void> {
  const rounds = [
    { wolf: t('小姑娘，你一个人吗？', 'Little girl, are you all alone?'), wise: t('对不起，这个我不告诉陌生人。', 'Sorry, I do not tell that to strangers.'), other: t('对呀，就我一个人！', 'Yes, I am all alone!'), why: t('小鸟说：你一个人的时候，不要告诉陌生人。', 'The bird says: do not tell a stranger that you are alone.') },
    { wolf: t('那你要去哪儿呀？', 'So where are you going?'), wise: t('这是我们家的事，不能说。', 'That is our family\'s business.'), other: t('去外婆家！她家就在……', 'To Grandma! Her house is...'), why: t('小鸟说：你要去哪里、家住哪里，都不要告诉陌生人。', 'The bird says: never tell a stranger where you live or where you are going.') },
    { wolf: t('我知道一条近路，还有糖吃！跟我来吧？', 'I know a shortcut, and I have sweets! Come with me?'), wise: t('不去！我走大路。再见！', 'No! I stay on the path. Goodbye!'), other: t('有糖？好呀，走吧！', 'Sweets? Yes, let\'s go!'), why: t('小鸟说：不跟陌生人走，也不拿陌生人的糖。', 'The bird says: never go with a stranger, and do not take sweets from one.') },
  ];
  const ask = h('p', { className: 'say' }), picks = h('div', { className: 'choices talkative' });
  const p = panel(t('小红帽该怎么回答？', 'What should Little Red answer?'), h('div', { className: 'book-scene low' }, pic('forest', 'book-back'), pic('red-think'), pic('ash-sly')), ask, picks);
  for (const [i, r] of rounds.entries()) {
    ask.textContent = `“${r.wolf}”`;
    p.note.textContent = `${i + 1} / ${rounds.length}`;
    speak(r.wolf, 0.7);
    const wise = { label: r.wise, right: true }, other = { label: r.other, hint: r.why };
    // Not always the same side.
    await choices(p, picks, i === 1 ? [wise, other] : [other, wise]);
    sfx.pick();
    say(p, [t('说得好！', 'Well said!'), t('就是这样！', 'Exactly!'), t('真聪明！大声说“不”，然后走开。', 'Clever! Say “no” loudly, and walk away.')][i]);
    await pause(1500);
  }
  sfx.win();
  p.close();
}

/** The frog jumps over the stones, and the child jumps the same way. */
export async function crossStones(): Promise<void> {
  const stones = Array.from({ length: STONES }, (_, i) => h('button', { type: 'button', className: `hop hop-${i}`, ariaLabel: t(`石头 ${i + 1}`, `Stone ${i + 1}`) }, pic('hop-stone'), h('span', { className: 'number' })));
  const frog = pic('frog', 'hopper');
  const p = panel(t('看青蛙怎么跳，你也这样跳！', 'Watch the frog, then jump the same way!'), h('div', { className: 'brook' }, ...stones, frog));
  const again = button(t('再看一遍', 'Show me again'), () => {}, 'btn quiet');
  p.note.before(h('div', { className: 'row' }, again));
  const sit = (i: number | null) => { frog.className = `hopper ${i === null ? 'waiting' : `at-${i}`}`; };
  const enable = (on: boolean) => { for (const b of [...stones, again]) b.disabled = !on; };
  for (const [n, length] of ROUNDS.entries()) {
    const game = new Hops(hops(length, Math.random));
    const count = `${n + 1} / ${ROUNDS.length}`;
    const show = async () => {
      enable(false);
      say(p, t('先看好……', 'Watch...'));
      sit(null);
      await pause(700);
      for (const [k, i] of game.way.entries()) {
        sit(i);
        sfx.sing(i);
        stones[i].classList.add('on');
        // After two slips the order stays on the stones.
        if (game.help) { const el = stones[i].querySelector('.number')!; el.textContent = [el.textContent, k + 1].filter(Boolean).join(' '); }
        await pause(620);
        stones[i].classList.remove('on');
        await pause(140);
      }
      sit(null);
      enable(true);
      say(p, t(`轮到你跳啦！${count}`, `Your turn! ${count}`));
      stones[0].focus({ preventScroll: true });
    };
    const clear = () => stones.forEach((s) => { s.querySelector('.number')!.textContent = ''; });
    clear();
    await show();
    await new Promise<void>((done) => {
      again.onclick = () => { game.restart(); clear(); void show(); };
      stones.forEach((b, i) => {
        b.onclick = async () => {
          const what = game.jump(i);
          if (what === 'slip') {
            enable(false);
            sfx.plop();
            wobble(b);
            say(p, t('扑通！没关系，再看一遍。', 'Splash! Never mind, watch once more.'));
            await pause(1500);
            clear();
            await show();
            return;
          }
          sit(i);
          sfx.sing(i);
          if (what === 'there') { enable(false); done(); }
        };
      });
    });
    await pause(350);
    sfx.win();
    say(p, t('跳过来啦！', 'You made it!'));
    await pause(1100);
  }
  p.close();
}

/** Is that really Grandma? Look at the ears, the eyes, the paws, and last the mouth. */
export async function lookClosely(): Promise<void> {
  const parts = [
    { key: 'ears', name: t('耳朵', 'Ears'), red: t('外婆，你的耳朵怎么这么大？', 'Grandma, why are your ears so big?'), wolf: t('为了……听清楚你说话呀。', 'So that... I can hear you well.') },
    { key: 'eyes', name: t('眼睛', 'Eyes'), red: t('外婆，你的眼睛怎么这么亮？', 'Grandma, why are your eyes so bright?'), wolf: t('为了……看清楚你呀。', 'So that... I can see you well.') },
    { key: 'paws', name: t('手', 'Hands'), red: t('外婆，你的手怎么毛茸茸的？', 'Grandma, why are your hands so furry?'), wolf: t('这是……新买的手套！', 'These are... my new mittens!') },
    { key: 'mouth', name: t('嘴巴', 'Mouth'), red: t('外婆，你的嘴巴怎么这么大？', 'Grandma, why is your mouth so big?'), wolf: t('为了……一口吃掉那块蛋糕！', 'So that... I can eat that cake in one bite!') },
  ];
  const stage = h('div', { className: 'in-bed' }, pic('bed'));
  const p = panel(t('外婆今天有点怪。点一点，哪里不对？', 'Grandma looks strange today. Tap what is wrong!'), stage);
  const find = (i: number) => new Promise<void>((done) => {
    const { key, name, red, wolf } = parts[i];
    const b = h('button', { type: 'button', className: `spot spot-${key}`, ariaLabel: name });
    b.onclick = async () => {
      stage.querySelectorAll('button').forEach((x) => { x.disabled = true; });
      b.classList.add('seen');
      sfx.pop();
      say(p, `${t('小红帽', 'Little Red')}: ${red}`, 1.5);
      await pause(2600);
      say(p, `${t('“外婆”', '“Grandma”')}: ${wolf}`, 0.7);
      await pause(2600);
      stage.querySelectorAll('button:not(.seen)').forEach((x) => { (x as HTMLButtonElement).disabled = false; });
      done();
    };
    stage.append(b);
  });
  await Promise.all([0, 1, 2].map(find));
  await find(3);
  p.close();
}

/** Three long blows, and help is on the way. */
export async function blowWhistle(): Promise<void> {
  const ring = h('button', { type: 'button', className: 'whistle', ariaLabel: t('吹哨子', 'Blow the whistle') }, pic('whistle'));
  const p = panel(t('不对劲！快吹三下哨子，叫獾伯伯来！', 'Something is wrong! Blow the whistle three times to call Uncle Badger!'), ring);
  ring.focus({ preventScroll: true });
  for (let i = 1; i <= 3; i++) {
    await new Promise<void>((done) => { ring.onclick = () => done(); });
    ring.disabled = true;
    sfx.whistle();
    const wave = h('i', {});
    ring.append(wave);
    p.note.textContent = `${t('嘟——！', 'Tweeeet!')} ${i} / 3`;
    await pause(800);
    wave.remove();
    ring.disabled = false;
  }
  sfx.win();
  await pause(300);
  p.close();
}

/** Somebody knocks back: where is Grandma? */
export async function knock(): Promise<void> {
  const picks = h('div', { className: 'choices' });
  const p = panel(t('外婆藏在哪里？敲一敲，听听谁会回答！', 'Where is Grandma hiding? Knock, and listen who answers!'), picks);
  await choices(p, picks, [
    { art: 'chest', label: t('箱子', 'Chest'), hint: t('咚咚！没有人回答。里面只有毛线球。', 'Knock knock! No answer. There is only wool in here.') },
    { art: 'wardrobe', label: t('衣柜', 'Wardrobe'), right: true },
    { art: 'clock', label: t('大钟', 'Clock'), hint: t('滴答，滴答。这是钟在走呢。', 'Tick, tock. That is only the clock.') },
  ], false);
  sfx.knock();
  say(p, t('咚咚咚！衣柜里有人在敲！', 'Knock knock knock! Somebody is in the wardrobe!'));
  await pause(2000);
  p.close();
}

/** The family's secret words. */
export const passwords = () => [
  { art: 'sunbanana', label: t('太阳香蕉', 'Sunny banana') }, { art: 'moonberry', label: t('月亮草莓', 'Moon strawberry') }, { art: 'starmelon', label: t('星星西瓜', 'Starry melon') },
];
export async function password(): Promise<void> {
  const picks = h('div', { className: 'choices' });
  const p = panel(t('我们家的暗号是什么？', 'What is our family\'s secret password?'), picks);
  await choices(p, picks, passwords().map((o) => ({ ...o, right: o.art === 'moonberry', hint: t('想一想，妈妈早上说的是哪一个？', 'Think back: what did Mum say this morning?') })), false);
  sfx.win();
  p.note.textContent = t('对啦！', 'Yes!');
  await pause(900);
  p.close();
}

/** Eight biscuits for four friends. */
export async function shareBiscuits(): Promise<void> {
  const friends = [{ art: 'red', name: t('小红帽', 'Little Red') }, { art: 'grandma', name: t('外婆', 'Grandma') }, { art: 'badger', name: t('獾伯伯', 'Uncle Badger') }, { art: 'ash', name: t('灰灰', 'Ash') }];
  const game = new Share();
  const jar = h('div', { className: 'jar', role: 'status' });
  const plates = friends.map((f) => { const on = h('span', { className: 'on-plate' }); return { on, el: h('button', { type: 'button', className: 'choice small guest' }, pic(f.art), h('span', { className: 'dish' }, pic('plate'), on), f.name), name: f.name }; });
  const p = panel(t('8 块饼干分给 4 个朋友，每人一样多！', 'Share 8 biscuits with 4 friends. Everybody gets the same!'), jar, h('div', { className: 'guests' }, ...plates.map((x) => x.el)));
  const draw = () => {
    jar.replaceChildren(...Array.from({ length: game.left }, () => pic('biscuit')));
    jar.ariaLabel = t(`还剩 ${game.left} 块`, `${game.left} left`);
    plates.forEach((x, i) => { x.on.replaceChildren(...Array.from({ length: game.plates[i] }, () => pic('biscuit'))); x.el.ariaLabel = `${x.name}: ${game.plates[i]}`; });
  };
  draw();
  await new Promise<void>((done) => {
    plates.forEach((x, i) => {
      x.el.onclick = () => {
        const what = game.tap(i);
        if (!what) { sfx.no(); wobble(x.el); return; }
        sfx[what === 'put' ? 'pick' : 'tap']();
        draw();
        if (game.fair) { done(); return; }
        if (what === 'back') { p.note.textContent = t('拿回来 1 块，再分给谁呢？', 'One is back. Who should get it?'); return; }
        if (game.left) { p.note.textContent = ''; return; }
        const most = Math.max(...game.plates), least = Math.min(...game.plates);
        say(p, t(`有人 ${most} 块，有人 ${least} 块，不一样多。点一点多的盘子，拿回来再分！`, `One has ${most}, another has ${least}. Tap the fuller plate to take one back!`));
      };
    });
  });
  sfx.win();
  say(p, t(`每人 ${BISCUITS / PLATES} 块，真公平！`, `${BISCUITS / PLATES} for everybody. That is fair!`));
  await pause(1900);
  p.close();
}
