English | [中文](save-data.zh-CN.md)

# Accounts and save data

Source: [src/core/accounts.ts](../src/core/accounts.ts). Accounts are profiles in this browser. There is no password and no cloud sync.

## Account rules

| Rule | Value |
|---|---|
| Accounts per browser | 6 |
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
| `story-town:v1` | All accounts and saves (below) |
| `story-town:sound` | `on` or `off` |

```json
{
  "version": 1,
  "accounts": [
    {
      "id": "my88ms4zojwqrf",
      "name": "小米",
      "avatar": "otter",
      "createdAt": 1798520438770,
      "updatedAt": 1798520438770,
      "save": {
        "version": 1, "chapter": 0, "phase": "meet", "collected": [], "candies": [],
        "stickers": [], "guess": null, "ending": null, "x": 760, "y": 700
      }
    }
  ]
}
```

| Save field | Meaning |
|---|---|
| `chapter`, `phase` | Place in the story, see [game rules](game-rules.md) |
| `collected` | Materials for the current pig, e.g. `straw-3` |
| `candies`, `stickers` | Collected so far |
| `guess`, `ending` | Choices in the wolf scene |
| `x`, `y` | Position on the 2400 x 1500 map |

Data is checked on every read: unknown ids are dropped, numbers are limited to valid ranges, and a broken save becomes a new one.

## Save codes

`ST1.` followed by Base64 of the JSON `{name, avatar, save}`. The code of a finished game was 460 characters. Importing accepts up to 10,000 characters and always adds a new account; if the name is taken it gets a number (`小米2`). A code is a copy: the two devices do not stay in sync.

## Changing the format

Raise `version`, convert the old shape in `sanitizeSave`, and add a test. An unknown version is treated as a new game.
