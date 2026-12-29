English | [中文](architecture.zh-CN.md)

# Architecture

```mermaid
flowchart LR
  UI[HTML interface src/ui] --> Main[src/main.ts]
  Main --> Game[Phaser scenes src/game]
  Game --> UI
  Game --> Session[Session]
  Session --> Rules[Story rules src/core]
  Session --> Store[AccountStore]
  Store --> LS[(localStorage)]
  Main --> Sync[CloudSync]
  Sync --> Session
  Sync --> Cloud[src/cloud]
  Cloud -.-> SB[(Supabase, optional)]
```

Everything runs in the browser. Without cloud saves there are no network calls after the page has loaded. With them, only [src/cloud](../src/cloud) uses the network; see [cloud](cloud.md).

## Tech stack

| Tool | Version | Use | Why |
|---|---|---|---|
| Phaser | 3.90.0 | Map, camera, collision, tweens, dragging | Complete 2D engine with touch support; writing these by hand would be more code |
| TypeScript | 7.1.2 | All code | Catches mistakes in task and save data |
| Vite | 7.3.8 | Dev server and build | Fast, static output, relative paths |
| Vitest | 4.1.12 | Unit tests | Shares the Vite setup |
| supabase-js | 2.121.0 | Login session and one player's row; loaded only when cloud saves are on | Official client; renews sessions correctly |
| PGlite | 0.6.4 | Tests only: real Postgres inside Node | Tests the access rules without an account or Docker |
| HTML/CSS | - | Menus, forms, dialogue | Text input, focus and screen readers work without extra code |

## Code structure

| File | Job |
|---|---|
| [src/main.ts](../src/main.ts) | Entry: starts and stops the game, handles resizing |
| [src/core/story.ts](../src/core/story.ts) | Rules, dialogue for tasks, save type, save repair |
| [src/core/accounts.ts](../src/core/accounts.ts) | Accounts, localStorage, save codes |
| [src/core/session.ts](../src/core/session.ts) | Save of the current player; writes on every change |
| [src/core/i18n.ts](../src/core/i18n.ts) | `t('中文', 'English')`: both languages stand side by side in the code |
| [src/ui/language.ts](../src/ui/language.ts) | Switches and remembers the language |
| [src/core/sync.ts](../src/core/sync.ts) | When to upload, conflicts, retries; no Supabase code |
| [src/cloud/cloud.ts](../src/cloud/cloud.ts) | The only file that talks to Supabase |
| [src/cloud/key.ts](../src/cloud/key.ts) | Refuses secret keys, also at build time |
| [src/cloud/password.ts](../src/cloud/password.ts) | Suggests passwords |
| [supabase](../supabase) | Database script and Edge Function |
| [scripts](../scripts) | `dev:cloud` and `check:cloud` |
| [src/game/art.ts](../src/game/art.ts) | List of all pictures by name and size; turns them into canvases |
| [src/game/pictures](../src/game/pictures) | The SVG drawings: `characters`, `houses`, `nature` (plants, items, ground, title view), `props` (small animals, letter, drawing, tent, food, bubbles), and `brush` (fur, straw, grass, light) |
| [src/game/layout.ts](../src/game/layout.ts) | Positions of houses, items, candies, scenery |
| [src/game/WorldScene.ts](../src/game/WorldScene.ts) | Map, movement, picking up, all story scenes |
| [src/game/Guide.ts](../src/game/Guide.ts) | Bubbles over waiting friends and the bird that shows the way |
| [src/game/Ducks.ts](../src/game/Ducks.ts) | Mother Duck and the ducklings that follow the otter |
| [src/game/BuildScene.ts](../src/game/BuildScene.ts) | House building screen |
| [src/ui/ui.ts](../src/ui/ui.ts) | HTML interface: task bar, dialogue, menus |
| [src/ui/games.ts](../src/ui/games.ts) | Picture-book pages and the small games: brick patterns, windows, soup |
| [src/ui/accounts.ts](../src/ui/accounts.ts) | Title screen: create, log in, recover, manage players |
| [src/ui/sound.ts](../src/ui/sound.ts) | Synthesised effects and browser speech |
| [src/ui/dom.ts](../src/ui/dom.ts) | Element helper |
| [src/style.css](../src/style.css) | Styles |

`src/core` knows nothing about Phaser or the page, so it can be tested alone. Rule functions take a save and return a new one, or the same object when the step is not allowed.

## Picking something up

```mermaid
sequenceDiagram
  participant W as WorldScene
  participant R as story.ts
  participant S as Session
  participant A as AccountStore
  participant H as Hud
  W->>R: collectMaterial(save, id)
  R-->>W: new save
  W->>S: set(save)
  S->>A: updateSave(id, save)
  A->>A: write localStorage
  S->>H: update(save)
```

`AccountStore` and `Session` return promises, but the write to localStorage happens before they return, so closing the page loses nothing.

## Error handling

| Case | Behaviour |
|---|---|
| Game cannot start | Message with a "再试一次" (try again) button |
| Storage blocked or full | Play continues in memory; the account page says progress will be lost |
| Account deleted in another tab | Return to the account page at the next save |
| Wrong name or code | `AccountError` shown next to the field |
| No network | Play goes on; a note at the bottom says the progress is on this device; it is uploaded later |
| Login expired or password changed | Play goes on; the note asks to log in again |
