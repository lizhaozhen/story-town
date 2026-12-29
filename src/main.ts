import Phaser from 'phaser';
import './style.css';
import { AccountStore, type Account } from './core/accounts';
import { Session } from './core/session';
import { replay } from './core/story';
import { ART_SCALE, renderArt } from './game/art';
import { BuildScene } from './game/BuildScene';
import { WorldScene } from './game/WorldScene';
import { Hud, fatal, showAccounts } from './ui/ui';

function openStorage(): Storage | null {
  try { return window.localStorage; } catch { return null; }
}

const store = new AccountStore(openStorage());
const pictures = renderArt();
const dpr = Math.min(window.devicePixelRatio || 1, ART_SCALE);
let game: Phaser.Game | null = null;

const size = () => [Math.round(window.innerWidth * dpr), Math.round(window.innerHeight * dpr)] as const;
window.addEventListener('resize', () => game?.scale.resize(...size()));

function leave() {
  game?.destroy(true);
  game = null;
  showAccounts(store, (a) => void play(a));
}

async function play(account: Account) {
  try {
    const art = await pictures;
    const session = new Session(store, account.id, account.save);
    const hud = new Hud(account, {
      leave,
      exportCode: () => store.exportCode(account.id),
      replay: () => { session.set(replay(session.save)); game?.scene.getScene('World').scene.restart(); },
    });
    session.onChange = (s) => hud.update(s);
    // The account was deleted in another tab.
    session.onLost = () => setTimeout(leave);
    hud.update(session.save);

    const [width, height] = size();
    game = new Phaser.Game({
      type: Phaser.AUTO, parent: 'game', width, height, backgroundColor: '#a9dd8c', banner: false,
      scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr },
      physics: { default: 'arcade' },
      audio: { noAudio: true },
      callbacks: {
        preBoot: (g) => { g.registry.set({ session, hud, dpr }); },
      },
      scene: [
        class Boot extends Phaser.Scene {
          constructor() { super('Boot'); }
          create() {
            for (const [key, canvas] of art) this.textures.addCanvas(key, canvas);
            this.scene.start('World');
          }
        },
        WorldScene, BuildScene,
      ],
    });
    if (import.meta.env.DEV) Object.assign(window, { __town: { game, session, store } });
  } catch (e) {
    console.error(e);
    fatal('请换一个新一点的浏览器，或者刷新网页。');
  }
}

showAccounts(store, (a) => void play(a));
