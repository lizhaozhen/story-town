English | [中文](testing.zh-CN.md)

# Testing and performance

`npm test` runs 54 tests in 7 files, without a browser.

| File | Covers |
|---|---|
| [tests/story.test.ts](../tests/story.test.ts) | Whole story, steps out of order, repeats, candy sticker, replay, broken saves, ducklings, drawing and presents, converting versions 1 and 2, merging (500 random triples in any order) |
| [tests/accounts.test.ts](../tests/accounts.test.ts) | Separate saves, names, limit, save codes, deletion, corrupt or full storage, version 1 players, joining a local and a cloud player |
| [tests/sync.test.ts](../tests/sync.test.ts) | Upload timing, two devices at once, no network, newer game version |
| [tests/cloud.test.ts](../tests/cloud.test.ts) | Create, log in, lock, recover, remove; a second player cannot read or change the first; weak passwords; secret keys |
| [tests/i18n.test.ts](../tests/i18n.test.ts) | Every Chinese text in the code has an English one; switching; English password suggestions |
| [tests/layout.test.ts](../tests/layout.test.ts) | Item counts, unique ids, distance between items, no item inside or behind a tree, or in a pond or house |
| [tests/art.test.ts](../tests/art.test.ts) | Every picture is well formed and the same each time; every name used in the code exists |

Tests create their own data; there is no seed script. [tests/fake-supabase.ts](../tests/fake-supabase.ts) runs the real database script in real Postgres (PGlite) and the real Edge Function code, but only imitates Supabase Auth and its gateway.

## Checked in version 0.2.0

In the Claude desktop browser (Chromium), with `npm run dev:cloud`: a version 1 player was given a password and kept their progress; a second session added candies during play and both sides kept everything; no network, leaving, logging in again and uploading; locking after 5 wrong passwords; recovery code; staying logged in after a reload; a new player from the first line to the end (375 x 812 for most of it). A script steered: the otter walked to each item, dialogue buttons were clicked, house pieces were placed by a simulated tap.

In English: a new player from the first line to the end, with no Chinese left on screen or in the 42 lines sent to the voice; switching back to Chinese during the game; title and menu at 375 x 812.

New pictures: the story to the end twice, at about 1050 x 1040 and at 1024 x 768 (steered by a script); title, building and sticker book at 375 x 812; every face of the wolf at the right moment.

Extended story (steered by a script that moves the otter and clicks buttons): in Chinese at 1024 x 768 with the soup ending, and in English at 375 x 812 with the teaching ending, both from the letter to the ducklings' return; no errors and no Chinese left in the English game. Also a finished version 2 player going on with the new chapter, the wolf's story without the drawing, the bird after a tap on the task, and a tree reacting to a tap.

**Not checked**: a real Supabase project, a real iPad or phone, Safari and Firefox, how voice and sounds are heard, the deploy workflow on GitHub, printing the recovery code.

## Checked by hand in version 0.1.0

In the Claude desktop browser (Chromium) at 1180 x 820 and 375 x 812: account creation, reload and resume, tapping a pig, dragging and tapping pieces, full story to the end, 13 candies, sticker book, save code export and import, replay, switching and deleting players, and the production build under a subfolder. Parts of the story were driven by a script that moved the otter to each item.

**Not checked**: a real iPad or phone, Safari and Firefox, how the voice and sounds are heard, and the deploy workflow on GitHub.

## Size

Measured from `npm run build`, version 0.2.0, cloud saves off. Turning them on adds a separate file of 230 kB (61 kB gzip):

| File | Size | Gzip |
|---|---|---|
| JavaScript (mostly Phaser) | 1,351 kB | 385 kB |
| CSS | 9.8 kB | 3.0 kB |
| HTML | 0.8 kB | 0.5 kB |

Measured on a MacBook with M1 and 8 GB, in the Claude desktop browser: the 124 pictures use about 87 MB of memory; drawing the earlier 83 took about 0.4 s at the first start (not measured again for 124; drawing them a second time takes less than 0.1 s). The map runs at about 59 frames per second at 1024 x 768 with double pixel density. Next: measure on the child's own tablet.
