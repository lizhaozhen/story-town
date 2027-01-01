import Phaser from 'phaser';
import './style.css';
import { AccountStore, type Account } from './core/accounts';
import { Cloud } from './cloud/cloud';
import { t } from './core/i18n';
import { Session } from './core/session';
import type { GameId, Progress } from './core/progress';
import { CloudSync, type SyncStatus } from './core/sync';
import { ART_SCALE, renderArt } from './game/art';
import { BuildScene } from './game/BuildScene';
import type { WalkScene } from './game/WalkScene';
import { WorldScene } from './game/WorldScene';
import { FlyScene } from './magic/FlyScene';
import { MagicScene } from './magic/MagicScene';
import { NightScene } from './magic/NightScene';
import { SignalScene } from './magic/SignalScene';
import { IslandMap } from './math/IslandMap';
import { RedScene } from './red/RedScene';
import { TrainMap } from './train/TrainMap';
import { showAccounts } from './ui/accounts';
import { Hud, button, fatal, modal, root } from './ui/ui';
import { h } from './ui/dom';
import { loadLanguage } from './ui/language';
import { STORIES, showStories, type StoryInfo } from './ui/stories';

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
/** Number Island and The Number Express are pages, not Phaser games. */
let page: IslandMap | TrainMap | null = null;
const PAGES = { math: IslandMap, train: TrainMap };
let sync: CloudSync | null = null;
/** Shows the state of the cloud while a story is open. */
let showCloud: ((s: SyncStatus) => void) | null = null;
/** The first scene of a story is the map. */
const SCENES: Record<Exclude<GameId, keyof typeof PAGES>, { map: string; all: (new () => Phaser.Scene)[] }> = { pigs: { map: 'World', all: [WorldScene, BuildScene] }, magic: { map: 'Magic', all: [MagicScene, FlyScene, NightScene, SignalScene] }, red: { map: 'Red', all: [RedScene] } };
let leaving = false;

const size = () => [Math.round(window.innerWidth * dpr), Math.round(window.innerHeight * dpr)] as const;
window.addEventListener('resize', () => game?.scale.resize(...size()));

const title = () => showAccounts({ store, cloud, play });

function stopStory() {
  game?.destroy(true);
  game = null;
  page?.destroy();
  page = null;
  showCloud = null;
}

function close() {
  sync?.stop();
  sync = null;
  stopStory();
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

/** A player is chosen: keep their progress saved, and let them choose a story. */
function play(account: Account) {
  const session = new Session(store, account.id, account.save);
  // The account was deleted in another tab.
  session.onLost = () => setTimeout(close);
  session.onChange = () => sync?.changed();
  if (account.cloud && cloud) {
    sync = new CloudSync(cloud.api(account.cloud.id), {
      local: () => session.progress,
      adopt: (progress) => session.adopt(progress),
      synced: () => store.setPending(account.id, false),
      status: (s) => showCloud?.(s),
    });
    void sync.now();
  }
  choose(account, session);
}

function choose(account: Account, session: Session) {
  stopStory();
  showStories(account, session.progress, { play: (id) => void (id === 'math' || id === 'train' ? startPage(account, session, id) : start(account, session, id)), leave: () => void leave() });
}

/** Shows the state of the cloud, and every change of the save, in the bar at the top. */
function connect<K extends GameId>(session: Session, id: K, bar: Hud<Progress[K]>, changed: () => void = () => {}) {
  const mine = session.game(id);
  const report = (s: SyncStatus) => bar.cloud(s);
  showCloud = report;
  if (sync) report(sync.status);
  // Not after this story was closed.
  session.onChange = () => { if (showCloud === report) { bar.update(mine.save); changed(); } sync?.changed(); };
  bar.update(mine.save);
}

function startPage<K extends keyof typeof PAGES>(account: Account, session: Session, id: K) {
  root().replaceChildren();
  const mine = session.game(id), story = STORIES[id] as StoryInfo<Progress[K]>;
  const bar = new Hud(account, story, {
    hint: () => page?.find(),
    language: () => page?.draw(),
    leave: () => void leave(),
    stories: () => choose(account, session),
    exportCode: () => store.exportCode(account.id),
    replay: () => { void mine.set(story.replay(mine.save)); page?.replay(); },
  });
  connect(session, id, bar, () => page?.draw());
  const Page = PAGES[id] as unknown as new (host: HTMLElement, session: typeof mine, bar: Hud<Progress[K]>) => IslandMap | TrainMap;
  page = new Page(document.getElementById('game')!, mine, bar);
  if (import.meta.env.DEV) Object.assign(window, { __town: { page, session, store, sync } });
}

async function start<K extends keyof typeof SCENES>(account: Account, session: Session, id: K) {
  try {
    root().replaceChildren();
    const art = await pictures;
    const mine = session.game(id);
    const { map, all } = SCENES[id];
    const story = STORIES[id];
    const scene = () => game?.scene.getScene(map) as WalkScene<{ x: number; y: number }> | undefined;
    const bar = new Hud(account, story, {
      hint: () => scene()?.callGuide(),
      leave: () => void leave(),
      stories: () => choose(account, session),
      exportCode: () => store.exportCode(account.id),
      replay: () => { void mine.set(story.replay(mine.save)); scene()?.scene.restart(); },
    });
    connect(session, id, bar);

    const [width, height] = size();
    game = new Phaser.Game({
      type: Phaser.AUTO, parent: 'game', width, height, backgroundColor: id === 'magic' ? '#8a80c0' : '#7db557', banner: false,
      scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr },
      physics: { default: 'arcade' },
      audio: { noAudio: true },
      callbacks: {
        preBoot: (g) => { g.registry.set({ session: mine, hud: bar, dpr }); },
      },
      scene: [
        class Boot extends Phaser.Scene {
          constructor() { super('Boot'); }
          create() {
            // Phaser shows canvases with hard pixels unless it is told otherwise.
            for (const [key, canvas] of art) this.textures.addCanvas(key, canvas)!.setFilter(Phaser.Textures.FilterMode.LINEAR);
            this.scene.start(map);
          }
        },
        ...all,
      ],
    });
    if (import.meta.env.DEV) Object.assign(window, { __town: { game, session, store, sync } });
  } catch (e) {
    console.error(e);
    fatal(t('请换一个新一点的浏览器，或者刷新网页。', 'Please use a newer browser, or reload the page.'));
  }
}

void title();
