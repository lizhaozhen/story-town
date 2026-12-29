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
```

Everything runs in the browser. There are no network calls after the page has loaded.

## Tech stack

| Tool | Version | Use | Why |
|---|---|---|---|
| Phaser | 3.90.0 | Map, camera, collision, tweens, dragging | Complete 2D engine with touch support; writing these by hand would be more code |
| TypeScript | 7.1.2 | All code | Catches mistakes in task and save data |
| Vite | 7.3.8 | Dev server and build | Fast, static output, relative paths |
| Vitest | 4.1.12 | Unit tests | Shares the Vite setup |
| HTML/CSS | - | Menus, forms, dialogue | Text input, focus and screen readers work without extra code |

## Code structure

| File | Job |
|---|---|
| [src/main.ts](../src/main.ts) | Entry: starts and stops the game, handles resizing |
| [src/core/story.ts](../src/core/story.ts) | Rules, dialogue for tasks, save type, save repair |
| [src/core/accounts.ts](../src/core/accounts.ts) | Accounts, localStorage, save codes |
| [src/core/session.ts](../src/core/session.ts) | Save of the current player; writes on every change |
| [src/game/art.ts](../src/game/art.ts) | All pictures as SVG strings, rendered to canvas |
| [src/game/layout.ts](../src/game/layout.ts) | Positions of houses, items, candies, scenery |
| [src/game/WorldScene.ts](../src/game/WorldScene.ts) | Map, movement, pick-up, pigs, wolf finale |
| [src/game/BuildScene.ts](../src/game/BuildScene.ts) | House building screen |
| [src/ui/ui.ts](../src/ui/ui.ts) | HTML interface: accounts, task bar, dialogue, menus |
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

## Error handling

| Case | Behaviour |
|---|---|
| Game cannot start | Message with a "再试一次" (try again) button |
| Storage blocked or full | Play continues in memory; the account page says progress will be lost |
| Account deleted in another tab | Return to the account page at the next save |
| Wrong name or code | `AccountError` shown next to the field |
