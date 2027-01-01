English | [中文](operations.zh-CN.md)

# Operations

| Command | Does |
|---|---|
| `npm ci` | Installs the exact versions in `package-lock.json` |
| `npm run dev` | Dev server at http://localhost:5180 |
| `npm test` | Unit tests |
| `npm run build` | Type check, then build into `dist/` |
| `npm run dev:cloud` | Game at http://localhost:5181 with a throw-away imitation of Supabase on port 5182. Needs Node.js 22.18+ or 23.6+ |
| `npm run check:cloud` | Tests the real Supabase project from `.env`. Same Node.js versions |
| `npm run preview` | Serves `dist/` |

## Configuration

Two environment variables in [.env](../.env), both public and read when building:

| Variable | Default | Effect |
|---|---|---|
| `VITE_CLOUD_URL` | `https://evyveomhulifzsgbwowa.supabase.co` | Supabase project URL. Cloud saves are on only when both are set |
| `VITE_CLOUD_KEY` | `sb_publishable_…`, public by design | Publishable key; the build stops on a secret key |

| Setting | Where | Value |
|---|---|---|
| Base path | [vite.config.ts](../vite.config.ts) `base` | `./`, works under any repository name |
| Dev port | [vite.config.ts](../vite.config.ts) `server.port` and `.claude/launch.json` | 5180 |
| Task amounts, candy goal (pigs) | [src/core/story.ts](../src/core/story.ts) | `QUESTS`, `CANDY_GOAL` |
| How far a finger may be from a magic sign | [src/magic/signs.ts](../src/magic/signs.ts) | `REACH`, 38 of the 300 units of the box; larger is easier |
| Recipes, turns of the spoon | [src/magic/potion.ts](../src/magic/potion.ts) | `RECIPES`; `TURNS`, 3 |
| Stars in the flying lesson, lights for the tower, how close is enough | [src/magic/flight.ts](../src/magic/flight.ts) | `FLY_STARS`, 10; `FLY_LIGHTS`, 6; `CATCH`, 74, larger is easier |
| Finding shadows: how close, how long, when help comes | [src/magic/night.ts](../src/magic/night.ts) | `NEAR`, 100, larger is easier; `LOOK`, 600 ms; `HELP`, 9,000 ms |
| Star candies in all, and for the sticker | [src/magic/story.ts](../src/magic/story.ts) | `STAR_TOTAL`, 20 (add places in `STARS` in [layout.ts](../src/magic/layout.ts)); `STAR_GOAL`, 12 |
| Number Island: how hard the questions of a level are, stars for the sticker | [src/math/questions.ts](../src/math/questions.ts), [src/math/story.ts](../src/math/story.ts) | `CLIMB` and `CLIMB_IN_MIX`, one tier per question; `CHALLENGES`, 3; `STAR_STICKER`, 60 |
| Pictures | [src/game/art.ts](../src/game/art.ts) | Replace one entry with your own SVG; see them all at `/samples/pictures.html`, or some with `?q=pig&k=2` (name, enlargement) |

## Deploy to GitHub Pages

[.github/workflows/deploy.yml](../.github/workflows/deploy.yml) tests, builds and publishes on every push to `main`.

1. Push the project to a GitHub repository, on branch `main`.
2. In the repository open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Run the workflow again if the first run failed because of step 2.

The site is at `https://<user>.github.io/<repository>/`; this project: <https://lizhaozhen.github.io/story-town/>, repository [lizhaozhen/story-town](https://github.com/lizhaozhen/story-town). On a free GitHub plan the repository must be public.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `Port 5180 is already in use` | Another program uses it | Change `server.port` |
| `npm i` fails with `Cannot read properties of null (reading 'edgesOut')` | Bug in npm 10.9.2 when resolving new packages | `npm ci` works; to add packages use `npm i --legacy-peer-deps` |
| Pages deploy step fails | Pages source not set | Step 2 above |
| Progress disappeared | Private window, cleared browser data, or a different browser or address | Use a save code |
| No voice | The device has no voice for the chosen language | Install one in system settings; text is always shown |
| Sound effects but no voice, in the Browser pane of the Claude desktop app | The pane lists voices but ends every line at once without speaking (measured 2026-12-31; the same lines are spoken in Chrome) | Play in Chrome; take the progress along with a save code |
| Very slow in a hidden tab | Browsers limit background tabs | Bring the tab to the front |
