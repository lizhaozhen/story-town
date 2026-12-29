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
| `VITE_CLOUD_URL` | empty | Supabase project URL. Cloud saves are on only when both are set |
| `VITE_CLOUD_KEY` | empty | Publishable key; the build stops on a secret key |

| Setting | Where | Value |
|---|---|---|
| Base path | [vite.config.ts](../vite.config.ts) `base` | `./`, works under any repository name |
| Dev port | [vite.config.ts](../vite.config.ts) `server.port` and `.claude/launch.json` | 5180 |
| Task amounts, candy goal | [src/core/story.ts](../src/core/story.ts) | `QUESTS`, `CANDY_GOAL` |
| Pictures | [src/game/art.ts](../src/game/art.ts) | Replace one entry with your own SVG; see them all at `/samples/pictures.html`, or some with `?q=pig&k=2` (name, enlargement) |

## Deploy to GitHub Pages

[.github/workflows/deploy.yml](../.github/workflows/deploy.yml) tests, builds and publishes on every push to `main`.

1. Push the project to a GitHub repository, on branch `main`.
2. In the repository open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Run the workflow again if the first run failed because of step 2.

The site is at `https://<user>.github.io/<repository>/`. On a free GitHub plan the repository must be public.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `Port 5180 is already in use` | Another program uses it | Change `server.port` |
| `npm i` fails with `Cannot read properties of null (reading 'edgesOut')` | Bug in npm 10.9.2 when resolving new packages | `npm ci` works; to add packages use `npm i --legacy-peer-deps` |
| Pages deploy step fails | Pages source not set | Step 2 above |
| Progress disappeared | Private window, cleared browser data, or a different browser or address | Use a save code |
| No voice | The device has no voice for the chosen language | Install one in system settings; text is always shown |
| Very slow in a hidden tab | Browsers limit background tabs | Bring the tab to the front |
