English | [中文](game-rules.zh-CN.md)

# Game rules

Source: [src/core/story.ts](../src/core/story.ts), [src/game/WorldScene.ts](../src/game/WorldScene.ts).

```mermaid
stateDiagram-v2
  [*] --> meet
  meet --> gather: talk to the pig
  gather --> build: enough materials
  build --> meet: house built, next pig
  build --> wolf: third house built
  wolf --> done: finale watched
  done --> meet: replay
```

| Chapter | Pig | Needs | Placed on map | House pieces | Sticker |
|---|---|---|---|---|---|
| 0 | 呼呼 / Snoozy | 5 straw | 7 | 5 | straw |
| 1 | 跳跳 / Hoppy | 5 wood | 7 | 5 | wood |
| 2 | 稳稳 / Steady | 6 bricks | 8 | 6 | brick |
| 3 | The wolf | - | - | - | wolf |
| 4 | Finished, free walking | - | - | - | - |

- **Language**: Chinese by default. The button on the title screen or in the menu switches all text and the voice at once and is remembered on this device; it is not part of the save.
- **Candies**: 20 on the map, available at any time. The candy sticker comes at 12.
- **Materials** appear only while their task is active. Repeated or wrong items are ignored.
- **Talking**: starts within 105 px of the pig that the task points to, or after tapping any pig. The same pig starts again by itself only after walking 170 px away.
- **Moving**: tap a place, hold and drag, or use arrow keys / WASD. After 0.5 s without progress toward a tapped place, the otter stops.
- **Building**: drag a piece within 120 units of its place, or tap it. Any order works.
- **Wolf**: the child guesses which house stands. The straw and wood houses fall, then 10 taps on a button hold the door of the brick house. There is no time limit. The last choice (soup, or teaching the wolf to build) changes the dialogue only.
- **Leaving during building or the wolf scene**: that scene starts again from its beginning next time; earlier progress is kept.
- **Replay** resets the story and position; stickers and candies stay.
