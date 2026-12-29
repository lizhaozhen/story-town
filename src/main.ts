import Phaser from 'phaser';
import './style.css';
import { AccountStore, type Account } from './core/accounts';
import { Cloud } from './cloud/cloud';
import { t } from './core/i18n';
import { Session } from './core/session';
import { replay } from './core/story';
import { CloudSync } from './core/sync';
import { ART_SCALE, renderArt } from './game/art';
import { BuildScene } from './game/BuildScene';
import { WorldScene } from './game/WorldScene';
import { showAccounts } from './ui/accounts';
import { Hud, fatal, modal, button } from './ui/ui';
import { h } from './ui/dom';
import { loadLanguage } from './ui/language';

function openStorage(): Storage | null {
  try { return window.localStorage; } catch { return null; }
}

loadLanguage();
const storage = openStorage();
const store = new AccountStore(storage);
/** null: no cloud service is set up in .env, so all players stay on the device. */
const { VITE_CLOUD_URL, VITE_CLOUD_KEY } = import.meta.env;
const cloud = VITE_CLOUD_URL && VITE_CLOUD_KEY ? new Cloud(VITE_CLOUD_URL.replace(/\/+$/, ''), VITE_CLOUD_KEY, storage) : null;
const pictures = renderArt();
const dpr = Math.min(window.devicePixelRatio || 1, ART_SCALE);
let game: Phaser.Game | null = null;
let sync: CloudSync | null = null;
let leaving = false;

const size = () => [Math.round(window.innerWidth * dpr), Math.round(window.innerHeight * dpr)] as const;
window.addEventListener('resize', () => game?.scale.resize(...size()));

const title = () => showAccounts({ store, cloud, play: (a) => void play(a) });

function close() {
  sync?.stop();
  sync = null;
  game?.destroy(true);
  game = null;
  void title();
}

/** Upload what is left, then log out, so the next child needs their own password. */
async function leave() {
  if (leaving) return;
  leaving = true;
  try {
    if (sync && cloud) {
      const wait = modal(t('正在保存……', 'Saving...'), h('p', {}, t('马上就好。', 'Just a moment.')));
      const last = sync;
      await Promise.race([last.now().then(() => last.now()), new Promise((r) => setTimeout(r, 6000))]);
      wait.close();
      if (last.status !== 'saved' && !await stillLeave()) return;
      last.stop();
      await cloud.logout();
    }
    close();
  } finally {
    leaving = false;
  }
}

const stillLeave = () => new Promise<boolean>((done) => {
  const m = modal(t('还没存到云端', 'Not in the cloud yet'), h('p', {}, t('进度已经存在这台设备上。下次在这台设备登录时，会自动存到云端。现在退出吗？', 'Your progress is safe on this device. It will go to the cloud the next time you log in here. Leave now?')),
    h('div', { className: 'row' }, button(t('继续玩', 'Keep playing'), () => { m.close(); done(false); }), button(t('退出', 'Leave'), () => { m.close(); done(true); }, 'btn quiet')));
});

// Fetch progress from other devices when coming back, and send ours when leaving.
window.addEventListener('online', () => void sync?.refresh());
document.addEventListener('visibilitychange', () => void (document.hidden ? sync?.now() : sync?.refresh()));

async function play(account: Account) {
  try {
    const art = await pictures;
    const session = new Session(store, account.id, account.save);
    const hud = new Hud(account, {
      hint: () => (game?.scene.getScene('World') as WorldScene | undefined)?.callBird(),
      leave: () => void leave(),
      exportCode: () => store.exportCode(account.id),
      replay: () => { void session.set(replay(session.save)); game?.scene.getScene('World').scene.restart(); },
    });
    session.onChange = (s) => { hud.update(s); sync?.changed(); };
    // The account was deleted in another tab.
    session.onLost = () => setTimeout(close);
    hud.update(session.save);
    if (account.cloud && cloud) {
      sync = new CloudSync(cloud.api(account.cloud.id), {
        local: () => session.save,
        adopt: (save) => session.adopt(save),
        synced: () => store.setPending(account.id, false),
        status: (s) => hud.cloud(s),
      });
      void sync.now();
    }

    const [width, height] = size();
    game = new Phaser.Game({
      type: Phaser.AUTO, parent: 'game', width, height, backgroundColor: '#7db557', banner: false,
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
    if (import.meta.env.DEV) Object.assign(window, { __town: { game, session, store, sync } });
  } catch (e) {
    console.error(e);
    fatal(t('请换一个新一点的浏览器，或者刷新网页。', 'Please use a newer browser, or reload the page.'));
  }
}

void title();
