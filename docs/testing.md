English | [中文](testing.zh-CN.md)

# Testing and performance

`npm test` runs 136 tests in 13 files, without a browser.

| File | Covers |
|---|---|
| [tests/story.test.ts](../tests/story.test.ts) | Whole story, steps out of order, repeats, candy sticker, replay, broken saves, ducklings, drawing and presents, converting versions 1 and 2, merging (500 random triples in any order) |
| [tests/accounts.test.ts](../tests/accounts.test.ts) | Separate saves, names, limit, save codes, deletion, corrupt or full storage, version 1 and 2 players, joining a local and a cloud player |
| [tests/progress.test.ts](../tests/progress.test.ts) | Old saves become the `pigs` part, broken data, newer versions, merging each story on its own |
| [tests/magic.test.ts](../tests/magic.test.ts) | The Cloud School: whole story, steps out of order, repeats, replay, broken saves, merging; drawing every sign in both directions, in parts, badly, or dot by dot; recipes, stirring, stars and clouds; finding shadows, the signal, teacups, candy sticker; converting versions 1 and 2; positions and the way through the gate |
| [tests/math.test.ts](../tests/math.test.ts) | Number Island: 400 questions of each of the 20 kinds and 3 ages (one right answer, no equal options, solvable), known pictures, English without Chinese, all levels; stars, stickers, replay, broken saves, merging (500 random triples in any order) |
| [tests/hard.test.ts](../tests/hard.test.ts) | The hard questions of Number Island, tiers 3 to 5 of all 20 kinds: every answer worked out again in another way from the text of the question, whole numbers, both languages |
| [tests/train.test.ts](../tests/train.test.ts) | The Number Express: 250 questions of each of the 30 lessons and 3 tiers; every equation in the explanations is worked out again, and the word problems of 35 kinds are solved again from the numbers in their text; drawings, both languages, no repeated question; stars, stickers, replay, broken saves, merging (500 random triples in any order) |
| [tests/red.test.ts](../tests/red.test.ts) | Little Red Riding Hood: whole story, steps out of order, repeats, letters, strawberries, replay, broken saves, merging (500 random pairs); the jumping and sharing games; positions, nobody hidden by a tree, and a simulated walk from every place to every other |
| [tests/sync.test.ts](../tests/sync.test.ts) | Upload timing, two devices at once, no network, newer game version |
| [tests/cloud.test.ts](../tests/cloud.test.ts) | Create, log in, lock, recover, remove; a second player cannot read or change the first; weak passwords; secret keys |
| [tests/i18n.test.ts](../tests/i18n.test.ts) | Every Chinese text in the code has an English one; switching; English password suggestions |
| [tests/layout.test.ts](../tests/layout.test.ts) | Item counts, unique ids, distance between items, no item inside or behind a tree, or in a pond or house |
| [tests/art.test.ts](../tests/art.test.ts) | Every picture is well formed and the same each time; every name used in the code exists |

Tests create their own data; there is no seed script. [tests/fake-supabase.ts](../tests/fake-supabase.ts) runs the real database script in real Postgres (PGlite) and the real Edge Function code, but only imitates Supabase Auth and its gateway.

## Checked in version 0.2.0

Little Red Riding Hood, 2027-01-01, in headless Chromium without the cloud: a script played with real clicks or taps and chose its answers from the screen. In Chinese at 1180 x 820 the first three chapters as a new player, at 768 x 1024 the stream and Grandma's house; in English at 375 x 667 the last chapter, all letters and all 20 strawberries; also parts at 667 x 375. In every game one wrong answer came first. Both endings, going on after a reload, the other ending afterwards, starting again, an old player without this story, and opening all five stories in the production build. No errors, and no Chinese on the English screen. The first runs found a tree that hid the start, trees and the woodpile blocking a tap, and panels too high for a phone; all are fixed. Not tried on a real device; the voice was not listened to.

The Number Express, 2027-01-01, in headless Chromium with the development server and no cloud: a script played a new player through all 36 stops to the rainbow in Chinese at 1180 x 820, and 15 stops in English at 375 x 812. It answered with the results of the question maker, with two wrong answers on purpose in some places. No errors and nothing wider than the screen. A second script checked going on after a reload, the choice between story, lesson and questions when a lesson is repeated, playing again, switching the language, and going to Number Island and back. Before the release, the production build with touch in the sizes of an iPhone 13 and an iPad Mini: an older save without `train` was imported, a lesson finished and reloaded, and the other three stories opened; the station fits 8 screen sizes from 375 x 667 to 1180 x 820. Not checked: a real phone or tablet, the sound of the voice, and children playing it.

In the Claude desktop browser (Chromium), with `npm run dev:cloud`: a version 1 player was given a password and kept their progress; a second session added candies during play and both sides kept everything; no network, leaving, logging in again and uploading; locking after 5 wrong passwords; recovery code; staying logged in after a reload; a new player from the first line to the end (375 x 812 for most of it). A script steered: the otter walked to each item, dialogue buttons were clicked, house pieces were placed by a simulated tap.

In English: a new player from the first line to the end, with no Chinese left on screen or in the 42 lines sent to the voice; switching back to Chinese during the game; title and menu at 375 x 812.

New pictures: the story to the end twice, at about 1050 x 1040 and at 1024 x 768 (steered by a script); title, building and sticker book at 375 x 812; every face of the wolf at the right moment.

Extended story (steered by a script that moves the otter and clicks buttons): in Chinese at 1024 x 768 with the soup ending, and in English at 375 x 812 with the teaching ending, both from the letter to the ducklings' return; no errors and no Chinese left in the English game. Also a finished version 2 player going on with the new chapter, the wolf's story without the drawing, the bird after a tap on the task, and a tree reacting to a tap.

Two stories, 2026-12-30: a new player from the storybook to all 10 star candies in The Cloud School at 1300 x 900. Real mouse clicks walked to the gate, Grandma Moss and the first lantern, and its circle was drawn with a mix of dragging, a tapped dot and the button; the rest was steered by a script. Also leaving and going on, changing the story, playing again, and in English at 375 x 700 the chooser, a sign and the storybook. The Three Little Pigs after the change: gathering straw, building the first house with clicks, and the wolf scene to the soup ending; the chapters between them were skipped. A version 1 player was shown with the right stickers, and their old data was not changed.

Chapters 2 and 3 of The Cloud School, 2026-12-30, in Chinese at 1100 x 800: a version 1 player who had finished chapter 1 went on with the potion. Ingredients were added with real clicks, also wrong ones and one too many; stirring was tried with one real drag and otherwise by a script and the button. The flight was steered once with a real drag and once with the down key; the rest by a script, or not at all to test the help. Also in English at 375 x 700 both games again; bumping into clouds; turning the screen while flying; reloading between the two recipes; and playing again from the gate up to the first recipe. The Three Little Pigs: gathering the straw and opening the first house. No errors.

Chapters 4 and 5 of The Cloud School, 2026-12-30: a version 2 player who had finished chapter 3 went on in Chinese at 1100 x 800, from the night to the reunion with the rainbow, then all teacups and 12 candies. In the night the light was moved with the real mouse; in the signal one choice and three friends were tapped with real clicks, one of them twice; the rest was steered by a script. After the end, in English at 375 x 700, the night walk again, half of it with simulated arrow keys, turning the screen during it, and the song with the button "Next friend". Also going on after a reload in the middle of chapter 5, both gifts, the sticker book with 8 stickers, playing again up to the storybook, and opening The Three Little Pigs. No errors.

Number Island, 2027-01-01, after the hard questions were added: a script played the built game, without the cloud, from a new player to the lighthouse for ages 3-4 (1180 x 820) and 7-8 (844 x 390), opening the answer of every question. Most hard questions were also looked at at 1180 x 820, some at 390 x 844; typing, a wrong answer, showing the answer and the stars were tried with real clicks and keys. Not tried on a real device.

Number Island, 2026-12-30: a new player from the storybook through all 25 levels to the ending, in Chinese for ages 5-6 at 1180 x 820. The first level was opened and its first question answered with real clicks, one of them wrong; the rest was steered by a script that tries all options. After a reload, the story again in English for ages 7-8 at 375 x 700: 110 questions, all solvable, no errors, no Chinese on screen or in the voice. That run found rows of the "how many more" question wider than a phone; fixed, and 40 of them checked again. Every level was opened 3 times for each age at 375 x 700, and nothing else was too wide. Some levels at 812 x 375, the sticker book, changing the age, playing again, and going from Number Island to each of the other two stories. For ages 3-4 levels were only opened, not played to the end.

Real Supabase project, 2026-12-31: `npm run check:cloud`, 17 of 17 checks passed. The first run failed, because the function had no right to read `players`; the stand-in now has the same default rights as a new project, and 12 tests failed there until migration `0002` was added.

**Not checked**: a real iPad or phone, Safari and Firefox, how voice and sounds are heard, printing the recovery code; creating a player and logging in through the browser page with the real cloud project.

## Checked by hand in version 0.1.0

In the Claude desktop browser (Chromium) at 1180 x 820 and 375 x 812: account creation, reload and resume, tapping a pig, dragging and tapping pieces, full story to the end, 13 candies, sticker book, save code export and import, replay, switching and deleting players, and the production build under a subfolder. Parts of the story were driven by a script that moved the otter to each item.

**Not checked**: a real iPad or phone, Safari and Firefox, how the voice and sounds are heard, and the deploy workflow on GitHub.

## Size

Measured from `npm run build`, version 0.2.0. A separate file of 230 kB (61 kB gzip) for the cloud comes on top; it is not built while `.env` is empty:

| File | Size | Gzip |
|---|---|---|
| JavaScript (mostly Phaser) | 1,794 kB | 551 kB |
| CSS | 38.3 kB | 10.0 kB |
| HTML | 0.9 kB | 0.6 kB |

Measured on a MacBook with M1 and 8 GB, in the Claude desktop browser: the pictures of the first two stories use about 118 MB of memory; drawing them all again while the game ran took 0.51 s (the first start was only measured for the earlier 83: about 0.4 s). At 1024 x 768 with double pixel density the first map runs at about 59 frames per second and the magic garden and the flying lesson at about 59 to 60; at 1100 x 800 the garden in the evening and the night walk reach 60. The 22 pictures of Number Island are only drawn when they are shown. Next: measure on the child's own tablet.
