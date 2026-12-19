<<<<<<< HEAD
# Miv Games

122 original 3D browser games built with Three.js, in a bright glass-style portal with medals, daily missions, points and achievements. Made by **MIV Apps**.

## Deploy on Vercel

The site is fully static and already built: `index.html` at the repo root, plus `covers/` and `dev.jpg`.

1. In Vercel, choose **Add New → Project** and import this repository.
2. Framework preset: **Other**. Leave the build command and output directory empty (the root is served as-is).
3. Deploy.

`vercel.json` sets caching headers for the covers; `.vercelignore` keeps the source folders out of the deployment.

## Project layout

| Path | What it is |
| --- | --- |
| `index.html` | The built site (generated, do not edit by hand) |
| `covers/` | Cover art for every game |
| `src/games/` | One file per game (122) |
| `src/archive/` | 89 games removed because their gameplay repeated another game; kept for reference |
| `src/engine/` | Shared game engine (`kit.js`) and in-game styles (`kit.css`) |
| `src/portal/` | Website shell: `head.html` (styles), `body.html` (markup), `portal.js` (logic) |
| `data/games.txt` | Game list in library order: `id\|name\|category\|core loop\|hook\|controls` |
| `data/shelves.json` | Featured, trending, popular, new and updated shelves |
| `tools/build.py` | Builds `index.html` from the sources |

## Editing

1. Edit files under `src/` or `data/`.
2. Run `python3 tools/build.py --check` (the check needs Node.js; it syntax-checks every game).
3. Commit the updated `index.html` with your changes. Vercel redeploys on push.

To add a game: create `src/games/<id>.js`, add a line to `data/games.txt`, add `covers/<id>.jpg`, then rebuild.

Game code runs inside a sandboxed iframe together with the engine. These engine names are reserved, so games must not redeclare them: `R S C P SH AC T0 keys hud msg mat top pedals fit pm shake paused muted MIV SAYEL`.
=======
# miv-games
122 original 3D browser games built with Three.js, in a bright glass-style portal with medals, daily missions, points and achievements. Made by MIV Apps.
>>>>>>> 64f252e8837bd1cac08c1674d826034b59ed6056
