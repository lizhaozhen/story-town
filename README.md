English | [中文](README.zh-CN.md)

# Story Town: The Three Little Pigs

A small browser game for young children. An otter walks around a town, helps three pigs find materials, builds their houses, and faces the big bad wolf. The game can be played in Chinese or English. The story is a traditional folk tale; all pictures, dialogue and sounds here are original.

- A picture-book story with a small riddle, a different game in every chapter, a side quest, 20 candies, 7 stickers, no way to lose
- No arrows: bubbles show who is waiting, and a little bird shows the way
- Up to 6 player accounts on one device, each with its own automatic save
- Optional cloud saves: each player has a name and password and can go on playing on any computer ([not connected yet](docs/cloud-setup.md))
- Chinese and English, for text and voice; switch on the title screen or in the menu
- Mouse, touch and keyboard; tablet, phone and computer
- Static site: no tracking, ready for GitHub Pages; only cloud saves need an outside service

## Quick start

Needs Node.js 22.12 or newer.

```bash
npm ci
```

```bash
npm run dev
```

Open http://localhost:5180.

## Documentation

| Topic | File |
|---|---|
| Architecture, tech stack, code structure | [docs/architecture.md](docs/architecture.md) |
| Game rules | [docs/game-rules.md](docs/game-rules.md) |
| Accounts and save data | [docs/save-data.md](docs/save-data.md) |
| Cloud players: API, database, sync | [docs/cloud.md](docs/cloud.md) |
| Turning on cloud saves, step by step | [docs/cloud-setup.md](docs/cloud-setup.md) |
| Run, configure, deploy, troubleshoot | [docs/operations.md](docs/operations.md) |
| Testing and performance | [docs/testing.md](docs/testing.md) |
| Security and privacy | [docs/security.md](docs/security.md) |
| Decisions and limitations | [docs/decisions.md](docs/decisions.md) |
| Changelog | [docs/changelog.md](docs/changelog.md) |

To see every picture of the game on one page, run `npm run dev` and open http://localhost:5180/samples/pictures.html ([source](samples/pictures.html)).
