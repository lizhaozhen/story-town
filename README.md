English | [中文](README.zh-CN.md)

# Story Town

Play: <https://lizhaozhen.github.io/story-town/>

Small browser games for young children, in Chinese or English. All pictures, dialogue and sounds are original. After choosing a player, the child chooses a story:

| Story | What it is | State |
|---|---|---|
| The Three Little Pigs | An otter helps three pigs build their houses and finds out why the wolf blows them down. A traditional folk tale | Complete |
| Little Red Riding Hood | A walk through the forest to Grandma: a family password, wise answers to a stranger, and a wolf who learns to ask. A traditional folk tale, told anew | Complete |
| The Cloud School | A little fox learns magic at a school on the clouds. Our own story | Complete |
| Number Island | A math adventure: a hamster solves number puzzles on 5 islands and finds the pearls of the lighthouse. Our own story | Complete |
| The Number Express | Math for grades 1 to 6: a red panda drives a little train to 6 stations. Every lesson has a story, an explanation on the blackboard and questions. Our own story | Complete |

- The Three Little Pigs: a small riddle, a different game in every chapter, a side quest, 20 candies, 7 stickers
- Little Red Riding Hood: riddles, wise answers, a jumping game to remember, looking closely, fair sharing, two endings, letters to deliver, 20 strawberries, 8 stickers
- The Cloud School: tickling a sleepy gate, drawing magic signs with a finger, cooking a bubble potion by counting, flying a broom, finding shadows with a light, a big signal of song or rainbow, runaway teacups, 20 star candies, 8 stickers
- Number Island: 25 levels with 20 kinds of questions (counting, shapes, sums, measuring, logic), for 3-4, 5-6 or 7-8 years, 75 stars, 7 stickers
- The Number Express: 30 lessons and 6 mixed tests, questions made by chance, a worked explanation after two mistakes, 108 stars, 8 stickers
- Nobody can lose. No arrows: bubbles show who is waiting, and a bird or a glowing leaf shows the way
- Up to 6 player accounts on one device, each with its own automatic save for every story
- Optional cloud saves: each player has a name and password and can go on playing on any computer ([setup](docs/cloud-setup.md))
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
| Game rules: The Three Little Pigs | [docs/game-rules.md](docs/game-rules.md) |
| Little Red Riding Hood: story, chapters, rules | [docs/red-hood.md](docs/red-hood.md) |
| Game rules and story outline: The Cloud School | [docs/magic-school.md](docs/magic-school.md) |
| Number Island: story, levels, questions | [docs/number-island.md](docs/number-island.md) |
| The Number Express: story, lessons, questions | [docs/number-express.md](docs/number-express.md) |
| Accounts and save data | [docs/save-data.md](docs/save-data.md) |
| Cloud players: API, database, sync | [docs/cloud.md](docs/cloud.md) |
| Turning on cloud saves, step by step | [docs/cloud-setup.md](docs/cloud-setup.md) |
| Run, configure, deploy, troubleshoot | [docs/operations.md](docs/operations.md) |
| Testing and performance | [docs/testing.md](docs/testing.md) |
| Security and privacy | [docs/security.md](docs/security.md) |
| Decisions and limitations | [docs/decisions.md](docs/decisions.md) |
| Changelog | [docs/changelog.md](docs/changelog.md) |

To see every picture of the game on one page, run `npm run dev` and open http://localhost:5180/samples/pictures.html ([source](samples/pictures.html)).
