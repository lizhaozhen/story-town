English | [中文](game-rules.zh-CN.md)

# Game rules: The Three Little Pigs

The rules of the second story are in [magic-school](magic-school.md), those of the third in [number-island](number-island.md), those of the fourth in [number-express](number-express.md), those of the fifth in [red-hood](red-hood.md).

Source: [src/core/story.ts](../src/core/story.ts), [src/game/WorldScene.ts](../src/game/WorldScene.ts), [src/ui/games.ts](../src/ui/games.ts).

```mermaid
stateDiagram-v2
  [*] --> meet
  meet --> gather: talk to the pig
  gather --> build: enough materials
  build --> meet: house built, next pig
  build --> wolf: third house built
  wolf --> home: finale watched
  home --> done: the wolf's home is built
  done --> meet: replay
```

## Story

A letter from Mother Pig asks the otter to help her three children, and tells of a strange sigh from the hill. After each of the first two houses somebody big looks on from far away, sighs, and loses pieces of a torn drawing. When the wolf has blown and said sorry, the drawing explains why: he lives alone in a torn tent and wishes for a home. The pigs give straw, wood and bricks, and everybody builds that home together.

| Chapter | Who | Needs | Placed on map | House pieces | Sticker | What is played |
|---|---|---|---|---|---|---|
| 0 | 呼呼 / Snoozy | 5 straw | 7 | 5 | straw | The wind blows some bundles away, at most twice each, never out of the field |
| 1 | 跳跳 / Hoppy | 5 wood | 7 | 5 | wood | 11 piles of leaves: 7 hide a log, 4 a hedgehog, a frog or a butterfly |
| 2 | 稳稳 / Steady | 6 bricks | 8 | 6 | brick | Before building: which brick comes next? 3 patterns |
| 3 | The wolf | - | - | - | wolf | Guess the strongest house, shut 8 windows or doors, then cook soup (3 vegetables, not the boot or the stone) or teach the wolf (2 patterns) |
| 4 | A home for the wolf | 3 presents, one from each pig, in any order | - | 6 | home | Build a house of mixed materials |
| 5 | Finished, free walking | - | - | - | - | - |

- **Side quest**: 3 ducklings are on the map from the start and follow the otter in a line. Bringing all three to the pond gives the duck sticker.
- **Drawing**: piece 1 appears after the first house, pieces 2 and 3 after the second; they are gone once the wolf has told his story. Finding them is optional: with all three the otter recognises the wolf's drawing, otherwise the wolf shows it himself.
- **Finding the way**: a bubble is over everyone who is waiting. After 12 s without progress, or when the task at the top is tapped, a bird flies ahead to the next place.
- **Small surprises**: trees, bushes and flowers react when tapped; some let an apple fall or hide an animal. They are not saved.
- **Small games** have no time limit. A wrong answer only wobbles and gives a hint.

- **Language**: Chinese by default. The button on the title screen or in the menu switches all text and the voice at once and is remembered on this device; it is not part of the save.
- **Candies**: 20 on the map, available at any time. The candy sticker comes at 12.
- **Materials** appear only while their task is active. Repeated or wrong items are ignored.
- **Talking**: starts within 105 px of whoever is waiting, or after tapping any pig, the wolf, his tent or Mother Duck. The same one starts again by itself only after walking 170 px away.
- **Moving**: tap a place, hold and drag, or use arrow keys / WASD. After 0.5 s without progress toward a tapped place, the otter stops.
- **Building**: drag a piece within 120 units of its place, or tap it. Any order works.
- **Wolf**: the child guesses which house stands. The straw and wood houses fall; the pigs hide in the brick house. The last choice (soup, or teaching the wolf to build) changes the small game and the dialogue. The two fallen houses are built again at the end of chapter 4.
- **Leaving during building or the wolf scene**: that scene starts again from its beginning next time; earlier progress is kept.
- **Replay** resets the story, the things found and the position; stickers and candies stay.
