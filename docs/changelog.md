English | [中文](changelog.zh-CN.md)

# Changelog

## 0.2.0 (not released)

- Players can have a password and a cloud copy, with recovery code, login lock and merging of two devices. Connected to a Supabase project on 2026-12-31; migration `0002` lets the `player` function read players, which new projects do not allow by default.
- The whole game in Chinese and English, text and voice.
- Save format 2 adds `round`; version 1 players are converted and their old data is kept as a backup.
- `AccountStore` and `Session` are asynchronous. A second tab can no longer remove candies or stickers.
- All pictures redrawn: fur, straw, wood, bricks and light from the top left; new ground, title view and interface style. Characters blink, breathe, lift their feet and change their faces with the story; the chimney smokes and cloud shadows drift. Devices set to reduced motion keep only blinking and walking.
- More story: Mother Pig's letter, a torn drawing to find, why the wolf blows houses down, and a new last chapter in which everybody builds him a home.
- More to play: straw that the wind blows away, piles of leaves, brick patterns, windows to shut (instead of tapping a button 10 times), cooking soup, a duckling side quest, and plants that react. 7 stickers instead of 5.
- No more arrows: bubbles and a guiding bird.
- Save format 3 adds `found`; versions 1 and 2 are converted, and finished players go on with the new chapter.
- No trees or flowers on the roads, and no trees in front of candies or materials.
- Second story, [The Cloud School](magic-school.md): complete, with 8 stickers and 20 star candies: tickling the gate, drawing signs, cooking a potion, flying a broom, finding shadows at night, and the big signal with a song or a rainbow. 3 runaway teacups are a side quest. After choosing a player, a page lets the child choose a story; the menu leads back to it.
- Third story, [Number Island](number-island.md): a math adventure with 25 levels, 20 kinds of questions made by chance, 3 ages, 75 stars and 7 stickers. It is a page without Phaser. Its save is the new part `math`; players from before start it anew and keep everything else. The story chooser shows three stories in a row on wide screens.
- Every level of Number Island climbs from easy to very hard: 5 questions, the last 3 a challenge (9 x 9 sudoku, remainders, liar puzzles and more). Most hard answers are typed, mistakes there cost no star, and "Show the answer" explains the way. Saves are unchanged.
- Fourth story, [The Number Express](number-express.md): math for grades 1 to 6 with 30 lessons and 6 mixed tests. Each lesson has a story, an explanation on a blackboard and 6 questions. Its save is the new part `train`; players from before start it anew and keep everything else.
- Fifth story, [Little Red Riding Hood](red-hood.md): a family password, wise answers to a stranger and asking for help, with nobody eaten. 7 small games, two endings, letters as a side quest, 20 strawberries and 8 stickers. Its save is the new part `red`; players from before start it anew and keep everything else. In the forest, a tap leads around trees and houses. The story chooser shows at most three stories in a row.
- Maple the fox has a neck; before, the background showed between head and sweater.
- Progress format 4 keeps one save per story, under the new key `story-town:v3`. Older players keep everything; their old data stays as a backup.
- The save of The Cloud School is now version 3: version 2 added `brewed`, version 3 `helped`, `signal` and `cups`. Players who had finished chapter 1 or 3 go on with the next one.
- Pictures on the maps are smoothed when shown smaller or larger; before, their edges were jagged.
- Tapping a panel or dialogue no longer makes the character walk to someone behind it.
- What both maps need moved from `WorldScene` to `WalkScene`; the first story plays as before. The browser title is now "Story Town".
- The project folder is now called `story-town`, like the game.

## 0.1.0 (2026-12-29)

First version: the Three Little Pigs story with three gathering and building tasks, the wolf finale, candies and stickers, player accounts with automatic saving and save codes, and a GitHub Pages workflow.
