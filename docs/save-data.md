English | [中文](save-data.zh-CN.md)

# Accounts and save data

Source: [src/core/accounts.ts](../src/core/accounts.ts), [src/core/progress.ts](../src/core/progress.ts). Players are kept in this browser. When cloud saves are on, a player can also have a password and a copy in the cloud; this copy stays the working one, see [cloud](cloud.md).

## Account rules

| Rule | Value |
|---|---|
| Accounts per browser | 6; logging in a cloud player always works |
| Name | 1-8 characters, spaces trimmed, unique on the device |
| Avatars | `otter`, `pig-straw`, `pig-wood`, `pig-brick`, `wolf`, `candy` |
| Deleting | Needs the answer to a multiplication; cannot be undone |

## Automatic saving

| When | What |
|---|---|
| A candy or material is picked up, a task step ends | Written at once |
| While walking | Position, about every 2 seconds if moved more than 4 px |
| Tab hidden or closed | Position |

## Keys in localStorage

| Key | Content |
|---|---|
| `story-town:v3` | All players and saves (below) |
| `story-town:v2`, `story-town:v1` | Players from before the second story, and of version 0.1.0. The newer one is read only while `v3` does not exist; neither is ever changed: a backup |
| `story-town:player` | Id of the cloud player who is logged in |
| `story-town:auth` | Supabase session (tokens, never the password) |
| `story-town:lang` | `zh` or `en` |
| `story-town:sound` | `on` or `off` |

```json
{
  "version": 3,
  "accounts": [
    {
      "id": "my88ms4zojwqrf",
      "name": "小米",
      "avatar": "otter",
      "createdAt": 1798520438770,
      "updatedAt": 1798520438770,
      "save": {
        "version": 4,
        "pigs": {
          "version": 3, "round": 0, "chapter": 0, "phase": "meet", "collected": [], "candies": [],
          "found": [], "stickers": [], "guess": null, "ending": null, "x": 760, "y": 700
        },
        "magic": {
          "version": 3, "round": 0, "chapter": 0, "met": false, "lit": [], "brewed": 0, "helped": 0, "signal": null,
          "cups": [], "candies": [], "stickers": [], "x": 850, "y": 1170
        },
        "math": {
          "version": 1, "round": 0, "met": false, "level": 0, "ended": false,
          "stars": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          "grade": null, "chosen": 0, "stickers": []
        }
      },
      "cloud": null
    }
  ]
}
```

`save` holds one part per story, so playing one never changes another. `pigs` is The Three Little Pigs, `magic` is The Cloud School, `math` is [Number Island](number-island.md), `train` is [The Number Express](number-express.md), `red` is [Little Red Riding Hood](red-hood.md). Each part has its own version.

| Field of `pigs` | Meaning |
|---|---|
| `round` | How often the story was started again; new in version 2, `0` in converted saves |
| `chapter`, `phase` | Place in the story, see [game rules](game-rules.md) |
| `collected` | Materials for the current pig, e.g. `straw-3` |
| `candies`, `stickers` | Collected so far |
| `found` | Found in this round, new in version 3: `duck-0..2`, `clue-0..2` (drawing), `gift-0..2` (presents), `nest-0` (ducklings are home) |
| `guess`, `ending` | Choices in the wolf scene |
| `x`, `y` | Position on the 2400 x 1500 map |

| Field of `magic` | Meaning |
|---|---|
| `round` | How often the story was started again |
| `chapter` | 0: the gate is asleep. 1: the light spell. 2: the bubble potion. 3: the broom. 4: shadows at night. 5: the big signal. 6: finished |
| `met` | Grandma Moss has explained the light spell |
| `lit` | Lanterns lit in this round: `circle`, `wave`, `star` |
| `brewed` | Recipes cooked in this round, 0 to 2; new in version 2 |
| `helped` | Spells ready for the big signal, 0 to 3, in the order star, bubbles, flight; new in version 3 |
| `signal` | `null` until the end of chapter 5, then `song` or `rainbow`; new in version 3 |
| `cups` | Teacups found in this round: `cup-0..2`, and `home` once they are back with Button; new in version 3 |
| `candies` | `star-0` to `star-19` |
| `stickers` | `leaf`, `lantern`, `bubble`, `broom`, `moon` (brave night), `dragon` (Drizzle), `teacup`, `candy` |
| `x`, `y` | Position on the 1700 x 1300 map |

| Field of `math` | Meaning |
|---|---|
| `round` | How often the story was started again |
| `met` | The storybook at the start was read |
| `level` | Levels finished in this round, 0 to 25; the next one is open |
| `ended` | Inky has counted his arms, and the lighthouse shines |
| `stars` | Best result of each of the 25 levels, 0 to 3 |
| `grade` | `null` until chosen, then `0` (3-4 years), `1` (5-6) or `2` (7-8) |
| `chosen` | How often the age was chosen; when two devices are merged, the higher count decides |
| `stickers` | `shell`, `shape`, `pond`, `hill`, `riddle`, `light`, `stars` |

| Field of `train` | Meaning |
|---|---|
| `round` | How often the story was started again |
| `met` | The storybook at the start was read |
| `done` | Stops finished in this round: grade (0 to 5) * 6 + lesson (0 to 4, or 5 for the mixed test) |
| `ended` | Fuzzy has understood, and the fog is gone |
| `stars` | Best result of each of the 36 stops, 0 to 3 |
| `grade` | The station on the screen, 0 to 5; `null` until chosen |
| `chosen` | How often the station was chosen; when two devices are merged, the higher count decides |
| `stickers` | `apple`, `pinecone`, `bricks`, `snow`, `windmill`, `telescope`, `rainbow`, `stars` |

| Field of `red` | Meaning |
|---|---|
| `round` | How often the story was started again |
| `chapter` | 0: the basket. 1: the stranger. 2: flowers. 3: the stream. 4: Grandma's house. 5: making up. 6: finished |
| `flowers` | Bellflowers picked in chapter 2, `bell-0..6`; empty again once they are tied |
| `ending` | `null` until the end of chapter 5, then `bridge` or `picnic` |
| `letters` | In this round: `bag` (letters taken), `post-0..2` (delivered), `home` (the postman knows) |
| `berries` | `berry-0` to `berry-19` |
| `stickers` | `basket`, `clever`, `flower`, `frog`, `whistle`, `friend`, `post`, `berry` |
| `x`, `y` | Position on the 2300 x 1250 map |

`cloud` is `null` or `{"id", "pending"}`; `pending` means this device has progress that is not in the cloud yet.

Data is checked on every read: unknown ids are dropped, numbers are limited to valid ranges, and a broken save becomes a new one.

## Save codes

`ST1.` followed by Base64 of the JSON `{name, avatar, save}`. With everything found in all five stories the code is about 2,720 characters. Codes made before the second to fifth story still work. Importing accepts up to 10,000 characters and always adds a new account; if the name is taken it gets a number (`小米2`). A code is a copy: the two devices do not stay in sync.

## Changing the format

| `save.version` | Conversion |
|---|---|
| 1 to 3 | The whole save becomes the `pigs` part (then see below); `magic` and `math` start new |
| 4 without `red` | `red` starts new; nothing else changes |
| 4 without `train` | `train` starts new, in the same way |
| 4 without `math` | `math` starts new; the version stays 4, because no existing part changed |

| `pigs.version` | Conversion |
|---|---|
| 1 | `round` becomes `0`, then as from 2 |
| 2 | `found` becomes empty. Chapter 4 used to be the end; it is now the new last chapter, so players who had finished can go on there. Candies and stickers stay |

| `magic.version` | Conversion |
|---|---|
| 1 | `brewed` becomes `0`, then as from 2. Chapter 2 used to be the end; it is now the bubble potion, so players who had finished can go on there |
| 2 | `helped` becomes `0`, `signal` `null` and `cups` empty. Chapter 4 used to be the end; it is now the night, so players who had finished can go on there. Candies and stickers stay |

To change one story, raise its own version (`SAVE_VERSION`, `MAGIC_VERSION` or `MATH_VERSION`), convert every older version in `sanitizeSave`, `sanitizeMagic` or `sanitizeMath`, add the new field to the functions that merge and compare (`mergeSaves`, `sameSave`; `mergeMagic`, `sameMagic`; `mergeMath`, `sameMath`), and add tests. Raising the number alone would reset all old saves. Unknown versions become a new game on the device; in the cloud a newer version, of the whole or of one story, is never overwritten.
