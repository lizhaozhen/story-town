English | [中文](architecture.zh-CN.md)

# Architecture

```mermaid
flowchart LR
  UI[HTML interface src/ui] --> Main[src/main.ts]
  Main --> Game[Phaser scenes src/game, src/magic, src/red]
  Main --> Page[Pages: Number Island src/math, The Number Express src/train]
  Page --> UI
  Page --> Session
  Game --> UI
  Game --> Session[Session]
  Session --> Rules[Progress: rules of each story]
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
| Supabase CLI | 3.8.0 | Database changes, settings and the function of the cloud project; development only | Changes stay in files in the repository instead of clicks in the Dashboard |
| PGlite | 0.6.4 | Tests only: real Postgres inside Node | Tests the access rules without an account or Docker |
| HTML/CSS | - | Menus, forms, dialogue | Text input, focus and screen readers work without extra code |

## Code structure

| File | Job |
|---|---|
| [src/main.ts](../src/main.ts) | Entry: player, then story chooser, then the scene of that story; stops it again, handles resizing |
| [src/core/progress.ts](../src/core/progress.ts) | Everything one player has done: one save per story; converting, merging and comparing |
| [src/core/story.ts](../src/core/story.ts) | The Three Little Pigs: rules, dialogue for tasks, save type, save repair |
| [src/core/accounts.ts](../src/core/accounts.ts) | Accounts, localStorage, save codes |
| [src/core/session.ts](../src/core/session.ts) | Progress of the current player; writes on every change. `game(id)` gives a story its own part only |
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
| [src/game/WalkScene.ts](../src/game/WalkScene.ts) | What both maps share: walking, camera, blinking, saving the position, tapping friends, camera moves in story scenes |
| [src/game/layout.ts](../src/game/layout.ts) | The Three Little Pigs: positions of houses, items, candies, scenery |
| [src/game/WorldScene.ts](../src/game/WorldScene.ts) | The Three Little Pigs: map, picking up, all story scenes |
| [src/game/Guide.ts](../src/game/Guide.ts) | Bubbles over waiting friends, and the bird or glowing leaf that shows the way |
| [src/game/Ducks.ts](../src/game/Ducks.ts) | Mother Duck and the ducklings that follow the otter |
| [src/game/BuildScene.ts](../src/game/BuildScene.ts) | House building screen |
| [src/magic/story.ts](../src/magic/story.ts) | The Cloud School: rules, save type, repair, merging |
| [src/magic/signs.ts](../src/magic/signs.ts) | The magic signs and following a finger along them; no page or Phaser code |
| [src/magic/potion.ts](../src/magic/potion.ts) | Recipes, adding ingredients, measuring turns of the spoon; no page or Phaser code |
| [src/magic/flight.ts](../src/magic/flight.ts) | Where stars and clouds fly, and the help after missed stars; no Phaser code |
| [src/magic/night.ts](../src/magic/night.ts) | Where the shadows hide, and how long the light has rested on one; no Phaser code |
| [src/magic/layout.ts](../src/magic/layout.ts) | Positions in the garden, and the way through the gate |
| [src/magic/MagicScene.ts](../src/magic/MagicScene.ts) | Garden map and story scenes |
| [src/magic/FlyScene.ts](../src/magic/FlyScene.ts) | Flying: the lesson, and bringing the lights to the tower |
| [src/magic/NightScene.ts](../src/magic/NightScene.ts) | The circle of light and the four shadows |
| [src/magic/SignalScene.ts](../src/magic/SignalScene.ts) | Song or rainbow, and Drizzle's mother |
| [src/magic/stage.ts](../src/magic/stage.ts) | What these three share: a full-screen picture over the hidden map that fits every screen |
| [src/magic/games.ts](../src/magic/games.ts) | Small games: tickling the gate, drawing a sign, cooking a potion |
| [src/magic/pictures.ts](../src/magic/pictures.ts) | SVG drawings of the Cloud School: places, Maple, Grandma Moss, lanterns |
| [src/magic/lessons.ts](../src/magic/lessons.ts) | SVG drawings for chapters 2 and 3: Button, Auntie Gust, kitchen, broom, sky star |
| [src/magic/dragons.ts](../src/magic/dragons.ts) | SVG drawings for chapters 4 and 5: Drizzle, his mother, the shadows, teacups, night, signal and gifts |
| [src/math/story.ts](../src/math/story.ts) | Number Island: levels, stars, save type, repair, merging |
| [src/math/questions.ts](../src/math/questions.ts) | Makes all questions by chance; no page code |
| [src/math/tale.ts](../src/math/tale.ts) | Story text |
| [src/math/play.ts](../src/math/play.ts) | One level on the screen, and the 7 ways to answer |
| [src/math/figures.ts](../src/math/figures.ts) | Shapes, clocks and shape pictures for the page |
| [src/math/IslandMap.ts](../src/math/IslandMap.ts) | Map of the islands, age, results, story scenes |
| [src/math/pictures.ts](../src/math/pictures.ts) | SVG drawings of Number Island |
| [src/math/math.css](../src/math/math.css) | Styles of Number Island |
| [src/train/story.ts](../src/train/story.ts) | The Number Express: stops, stars, save type, repair, merging |
| [src/train/lessons](../src/train/lessons) | The 30 lessons: story, explanation and question maker of each; no page code |
| [src/train/lesson.ts](../src/train/lesson.ts) | What a lesson and a question are made of |
| [src/train/board.ts](../src/train/board.ts) | Blackboard drawings as SVG text; no page code |
| [src/train/play.ts](../src/train/play.ts) | One stop on the screen: blackboard, questions, number pad |
| [src/train/TrainMap.ts](../src/train/TrainMap.ts) | Carriages, stations, results, story scenes |
| [src/train/tale.ts](../src/train/tale.ts), [pictures.ts](../src/train/pictures.ts), [train.css](../src/train/train.css) | Story text, SVG drawings, styles |
| [src/red/story.ts](../src/red/story.ts) | Little Red Riding Hood: rules, save type, repair, merging |
| [src/red/puzzles.ts](../src/red/puzzles.ts) | The jumping and sharing games as rules; no page or Phaser code |
| [src/red/layout.ts](../src/red/layout.ts) | Positions in the forest, and the way over the stones and around obstacles |
| [src/red/RedScene.ts](../src/red/RedScene.ts) | Forest map and story scenes |
| [src/red/games.ts](../src/red/games.ts) | Small games: basket, wise answers, stones, looking closely, whistle, password, biscuits |
| [src/red/people.ts](../src/red/people.ts), [pictures.ts](../src/red/pictures.ts), [red.css](../src/red/red.css) | SVG drawings, styles |
| [src/ui/ui.ts](../src/ui/ui.ts) | HTML interface: task bar, dialogue, menus |
| [src/ui/stories.ts](../src/ui/stories.ts) | `STORIES`: title, cover, task, candies and stickers of each story; the chooser page |
| [src/ui/games.ts](../src/ui/games.ts) | Picture-book pages and the small games: brick patterns, windows, soup |
| [src/ui/accounts.ts](../src/ui/accounts.ts) | Title screen: create, log in, recover, manage players |
| [src/ui/sound.ts](../src/ui/sound.ts) | Synthesised effects and browser speech |
| [src/ui/dom.ts](../src/ui/dom.ts) | Element helper |
| [src/style.css](../src/style.css) | Styles |

`src/core` and `story.ts`, `signs.ts`, `potion.ts`, `flight.ts` and `night.ts` in `src/magic`, and `story.ts` and `questions.ts` in `src/math` know nothing about Phaser or the page, so they can be tested alone. Rule functions take a save and return a new one, or the same object when the step is not allowed.

## From the title screen to a story

```mermaid
flowchart LR
  T[Title: players] --> P[play: session and sync] --> C[choose: showStories]
  C -->|pigs| W[WorldScene]
  C -->|magic| M[MagicScene]
  C -->|red| H[RedScene]
  H -->|menu: another story| C
  C -->|math| I[IslandMap]
  C -->|train| E[TrainMap]
  E -->|a stop| B[playStop]
  B --> E
  E -->|menu: another story| C
  I -->|a level| Q[playLevel]
  Q --> I
  I -->|menu: another story| C
  M -->|chapters 3 and 5| F[FlyScene]
  M -->|chapter 4| N[NightScene]
  M -->|chapter 5| G[SignalScene]
  F --> M
  N --> M
  G --> M
  W -->|menu: another story| C
  M -->|menu: another story| C
  C -->|another player| T
```

**Adding a story:** write its rules and save type, add its part to `Progress` in [progress.ts](../src/core/progress.ts), an entry to `STORIES`, a scene that extends `WalkScene`, and that scene to `SCENES` in [main.ts](../src/main.ts). A story without Phaser is added to `PAGES` there, like `IslandMap` and `TrainMap`; its pictures are marked `page` in [art.ts](../src/game/art.ts), so no canvases are made for them. The type check names the places that are still missing. Raise `PROGRESS_VERSION` only if existing parts change their place.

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
  S->>A: updateSave(id, progress)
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
