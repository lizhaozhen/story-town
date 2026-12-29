English | [中文](save-data.zh-CN.md)

# Accounts and save data

Source: [src/core/accounts.ts](../src/core/accounts.ts). Players are kept in this browser. When cloud saves are on, a player can also have a password and a copy in the cloud; this copy stays the working one, see [cloud](cloud.md).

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
| `story-town:v2` | All players and saves (below) |
| `story-town:v1` | Players of version 0.1.0. Read only while `v2` does not exist, never changed: a backup |
| `story-town:player` | Id of the cloud player who is logged in |
| `story-town:auth` | Supabase session (tokens, never the password) |
| `story-town:lang` | `zh` or `en` |
| `story-town:sound` | `on` or `off` |

```json
{
  "version": 2,
  "accounts": [
    {
      "id": "my88ms4zojwqrf",
      "name": "小米",
      "avatar": "otter",
      "createdAt": 1798520438770,
      "updatedAt": 1798520438770,
      "save": {
        "version": 3, "round": 0, "chapter": 0, "phase": "meet", "collected": [], "candies": [],
        "found": [], "stickers": [], "guess": null, "ending": null, "x": 760, "y": 700
      },
      "cloud": null
    }
  ]
}
```

| Save field | Meaning |
|---|---|
| `round` | How often the story was started again; new in version 2, `0` in converted saves |
| `chapter`, `phase` | Place in the story, see [game rules](game-rules.md) |
| `collected` | Materials for the current pig, e.g. `straw-3` |
| `candies`, `stickers` | Collected so far |
| `found` | Found in this round, new in version 3: `duck-0..2`, `clue-0..2` (drawing), `gift-0..2` (presents), `nest-0` (ducklings are home) |
| `guess`, `ending` | Choices in the wolf scene |
| `x`, `y` | Position on the 2400 x 1500 map |

`cloud` is `null` or `{"id", "pending"}`; `pending` means this device has progress that is not in the cloud yet.

Data is checked on every read: unknown ids are dropped, numbers are limited to valid ranges, and a broken save becomes a new one.

## Save codes

`ST1.` followed by Base64 of the JSON `{name, avatar, save}`. In version 0.1.0 the code of a finished game was 460 characters. Importing accepts up to 10,000 characters and always adds a new account; if the name is taken it gets a number (`小米2`). A code is a copy: the two devices do not stay in sync.

## Changing the format

| From | Conversion |
|---|---|
| 1 | `round` becomes `0`, then as from 2 |
| 2 | `found` becomes empty. Chapter 4 used to be the end; it is now the new last chapter, so players who had finished can go on there. Candies and stickers stay |

Raise `SAVE_VERSION`, convert every older version in `sanitizeSave`, add the new field to `mergeSaves` and `sameSave`, and add tests. Raising the number alone would reset all old saves. Unknown versions become a new game on the device; in the cloud a newer version is never overwritten.
