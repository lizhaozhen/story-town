English | [中文](testing.zh-CN.md)

# Testing and performance

`npm test` runs 13 tests in 3 files, without a browser.

| File | Covers |
|---|---|
| [tests/story.test.ts](../tests/story.test.ts) | Whole story, steps out of order, repeats, candy sticker, replay, broken saves |
| [tests/accounts.test.ts](../tests/accounts.test.ts) | Separate saves, names, limit, save codes, deletion, corrupt or full storage |
| [tests/layout.test.ts](../tests/layout.test.ts) | Item counts, unique ids, no item inside a tree, pond or house |

Tests create their own data; there is no seed script.

## Checked by hand in version 0.1.0

In the Claude desktop browser (Chromium) at 1180 x 820 and 375 x 812: account creation, reload and resume, tapping a pig, dragging and tapping pieces, full story to the end, 13 candies, sticker book, save code export and import, replay, switching and deleting players, and the production build under a subfolder. Parts of the story were driven by a script that moved the otter to each item.

**Not checked**: a real iPad or phone, Safari and Firefox, how the voice and sounds are heard, and the deploy workflow on GitHub.

## Size

Measured from `npm run build`, version 0.1.0:

| File | Size | Gzip |
|---|---|---|
| JavaScript (mostly Phaser) | 1,252 kB | 348 kB |
| CSS | 6.2 kB | 2.0 kB |
| HTML | 0.8 kB | 0.5 kB |

Frame rate has not been measured, because the test window was limited in the background. Next: measure on the child's own tablet.
