English | [中文](README.zh-CN.md)

# Story Town: The Three Little Pigs

A small browser game for young children. An otter walks around a town, helps three pigs find materials, builds their houses, and faces the big bad wolf. The game text is in Chinese. The story is a traditional folk tale; all pictures, dialogue and sounds here are original.

- Tasks with a guide arrow, 20 candies, 5 stickers, no way to lose
- Up to 6 player accounts on one device, each with its own automatic save
- Mouse, touch and keyboard; tablet, phone and computer
- Static site: no server, no tracking, ready for GitHub Pages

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
| Run, configure, deploy, troubleshoot | [docs/operations.md](docs/operations.md) |
| Testing and performance | [docs/testing.md](docs/testing.md) |
| Security and privacy | [docs/security.md](docs/security.md) |
| Decisions and limitations | [docs/decisions.md](docs/decisions.md) |
| Changelog | [docs/changelog.md](docs/changelog.md) |

There is no HTTP API and no database, so those documents do not exist; the stored data format is in save-data.
