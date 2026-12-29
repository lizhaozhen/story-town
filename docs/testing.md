English | [中文](testing.zh-CN.md)

# Testing and performance

`npm test` runs 48 tests in 6 files, without a browser.

| File | Covers |
|---|---|
| [tests/story.test.ts](../tests/story.test.ts) | Whole story, steps out of order, repeats, candy sticker, replay, broken saves, converting version 1, merging (500 random triples in any order) |
| [tests/accounts.test.ts](../tests/accounts.test.ts) | Separate saves, names, limit, save codes, deletion, corrupt or full storage, version 1 players, joining a local and a cloud player |
| [tests/sync.test.ts](../tests/sync.test.ts) | Upload timing, two devices at once, no network, newer game version |
| [tests/cloud.test.ts](../tests/cloud.test.ts) | Create, log in, lock, recover, remove; a second player cannot read or change the first; weak passwords; secret keys |
| [tests/i18n.test.ts](../tests/i18n.test.ts) | Every Chinese text in the code has an English one; switching; English password suggestions |
| [tests/layout.test.ts](../tests/layout.test.ts) | Item counts, unique ids, no item inside a tree, pond or house |

Tests create their own data; there is no seed script. [tests/fake-supabase.ts](../tests/fake-supabase.ts) runs the real database script in real Postgres (PGlite) and the real Edge Function code, but only imitates Supabase Auth and its gateway.

## Checked in version 0.2.0

In the Claude desktop browser (Chromium), with `npm run dev:cloud`: a version 1 player was given a password and kept their progress; a second session added candies during play and both sides kept everything; no network, leaving, logging in again and uploading; locking after 5 wrong passwords; recovery code; staying logged in after a reload; a new player from the first line to the end (375 x 812 for most of it). A script steered: the otter walked to each item, dialogue buttons were clicked, house pieces were placed by a simulated tap.

In English: a new player from the first line to the end, with no Chinese left on screen or in the 42 lines sent to the voice; switching back to Chinese during the game; title and menu at 375 x 812.

**Not checked**: a real Supabase project, a real iPad or phone, Safari and Firefox, how voice and sounds are heard, the deploy workflow on GitHub, printing the recovery code.

## Checked by hand in version 0.1.0

In the Claude desktop browser (Chromium) at 1180 x 820 and 375 x 812: account creation, reload and resume, tapping a pig, dragging and tapping pieces, full story to the end, 13 candies, sticker book, save code export and import, replay, switching and deleting players, and the production build under a subfolder. Parts of the story were driven by a script that moved the otter to each item.

**Not checked**: a real iPad or phone, Safari and Firefox, how the voice and sounds are heard, and the deploy workflow on GitHub.

## Size

Measured from `npm run build`, version 0.2.0, cloud saves off. Turning them on adds a separate file of 230 kB (61 kB gzip):

| File | Size | Gzip |
|---|---|---|
| JavaScript (mostly Phaser) | 1,272 kB | 356 kB |
| CSS | 6.8 kB | 2.2 kB |
| HTML | 0.8 kB | 0.5 kB |

Frame rate has not been measured, because the test window was limited in the background. Next: measure on the child's own tablet.
