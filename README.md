# Miv Games

129 original 3D browser games built with Three.js, in a portal with a shared play-coin wallet, medals, daily missions, points and achievements. Made by **MIV Apps**.

## Deploy on Vercel

The site is fully static and already built: `index.html` at the repo root, plus `play/`, `covers/`, `vendor/` and `dev.jpg`.

1. In Vercel, choose **Add New → Project** and import this repository.
2. Framework preset: **Other**. Leave the build command and output directory empty (the root is served as-is).
3. Deploy.

`vercel.json` sets caching headers for the covers; `.vercelignore` keeps the source folders out of the deployment.

## Project layout

| Path | What it is |
| --- | --- |
| `index.html` | The built site (generated, do not edit by hand) |
| `play/` | The engine and each game's code, fetched when a game is opened (generated, do not edit by hand) |
| `covers/` | Cover art for every game |
| `vendor/three.min.js` | Three.js r128 (MIT), fetched once by the site and inlined into each game frame |
| `src/games/` | One file per game (129). A large game can be a folder instead: its `.js` files are joined in name order (see `palm-vice/`) |
| `models/`, `images/` | Optional files for the MIV City 7 hero, see below |
| `src/archive/` | 89 games removed because their gameplay repeated another game; kept for reference |
| `src/engine/` | Shared game engine (`kit.js`), genre kits (`cricket.js`, `neon.js`, `arcade.js`) and in-game styles (`kit.css`) |
| `src/portal/` | Website shell: `head.html` (styles), `body.html` (markup), `portal.js` (logic) |
| `data/games.txt` | Game list in library order: `id\|name\|category\|core loop\|hook\|controls` |
| `data/shelves.json` | Featured, trending, popular, new and updated shelves |
| `tools/build.py` | Builds `index.html` from the sources |
| `tools/make_cat_art.py` | Makes the dithered category tiles in `covers/cat/` (needs Pillow) |

## Editing

1. Edit files under `src/` or `data/`.
2. Run `python3 tools/build.py --check` (the check needs Node.js; it syntax-checks every game).
   To try it locally, run `python3 -m http.server` in the repo root and open http://localhost:8000. Opening `index.html` straight from disk cannot load games.
3. Commit the updated `index.html` and `play/` with your changes. Vercel redeploys on push.

To add a game: create `src/games/<id>.js`, add a line to `data/games.txt`, add `covers/<id>.jpg`, then rebuild. For a new category, also add it to `CATS` in `src/portal/portal.js` and to `CAT_PAL` in `tools/make_cat_art.py`, then run that script.

The engine adds a shared look layer to every game: boxes get rounded bevels, spheres and cylinders get smoother, the strongest sun casts soft shadows that follow the camera, lit materials get a soft rim light, and a flat `S.background` colour is drawn as a graded sky. A game can switch off any part by setting `MIV.look.round`, `MIV.look.shadows`, `MIV.look.sky` or `MIV.look.rim` to `false` at its top. Pass segment counts (for example `new THREE.BoxGeometry(1,1,1,1,1,2)`) to keep one box sharp. The "low" graphics setting turns shadows off.

### Cricket kit

`src/engine/cricket.js` is appended to the engine at build time and gives every cricket game the same broadcast look and the same rules of physics, as the global `CK`:

- `CK.stadium({night, R})`: mowed outfield, pitch with creases and wear, rope, boards, tiered stands with an instanced crowd, floodlights, sight screens and a big screen (`CK.screen(line1, line2, line3)`).
- `CK.player({bat, pads, helmet, gloves, keeper, kit, trim})`: a jointed cricketer. `p.pose('drive')` blends to a named pose (stance, backlift, drive, cut, pull, sweep, defend, leave, keep, bowlLoad, bowlRel, throwRel, celebrate and more); arms follow the bat or hand targets by two-bone IK. `p.run` drives a run cycle. `CK.umpire()` adds an umpire with signals.
- `CK.delivery({bx, bz, speed, swing, turn})`: a ball that swings in the air and seams or spins off the pitch; `CK.aiBat` and `CK.strike` turn timing and shot choice into a struck ball, and `CK.simHit` plays it against the fielders to decide catches, runs, fours and sixes. `CK.bowlGame` is the full bowling game shared by Fast Bowler and Spin Wizard.
- `CK.sb`, `CK.call`, `CK.com`: scoreboard strip, big call banner and commentary line. `CK.cheer` makes the crowd stand up and roar; `CK.cam.to` moves the camera smoothly.

### Neon racing kit

`src/engine/neon.js` is appended after the cricket kit and gives every Racing game the same night-city look and handling, as the global `NR`:

- `NR.night()` sets a deep violet sky with exponential fog, stars and a neon reflection map; `NR.post()` adds bloom, chromatic aberration and radial blur that grow with `NR.speed` and `NR.nitro`, speed lines and a vignette (off on the "low" setting).
- `NR.path(points)` makes a closed or open route; `NR.road(path)` lays wet asphalt with glowing curbs and lane dashes; `NR.cityAlong(path)` lines it with instanced towers (lit window grids), neon signs, light strips, beacons, street lamps, arches and wet-road reflections. `NR.cityGrid()` builds an open street grid with collision (`city.collide`), and `NR.traffic(city, n)` fills it with cars.
- `NR.car({color, accent})` is the cyber car: wedge body, glass, louvers, wing, LED tail bar, underglow, steering wheels and nitro flames, updated with `car.update(dt, state)`. `NR.drive()` is the arcade model with handbrake drifts, nitro and an automatic gearbox; `NR.cam.chase()` is the spring chase camera with FOV kick, bank and nitro shake.
- `NR.hud.make({drift, compass})` draws the SVG tach with gear, nitro and TCS/ABS, a minimap, a drift combo panel, a compass and dispatch toasts; `NR.pad()` reads WASD, Space, Shift, R and M plus touch buttons; `NR.audio` is the procedural engine, tyre and nitro sound; `NR.sparks` and `NR.trail` add sparks and light trails.

### Arcade kit

`src/engine/arcade.js` is appended last and serves the character, shooting, open-world and casino games, as the global `AX`:

- `AX.man()` is a jointed character with IK arms, walk, aim and fall; `AX.gun()` and `AX.auto()` build weapons and daytime cars; `AX.sky()`, `AX.env()`, `AX.facade()` and `AX.palm()` build the world.
- `AX.box()`, `AX.push()`, `AX.floor()`, `AX.ray()` and `AX.los()` handle collision and raycasts. `AX.trace`, `flash`, `smoke`, `boom`, `skid` and `pop` are effects; `AX.sfx` is synthesised sound.
- `AX.input()` reads keyboard, mouse (with pointer lock) and touch (stick and buttons); `AX.modes()`, `AX.count()` and `AX.over()` run the mode menu, the 3-2-1 and the results card.
- `AX.coins()`, `AX.earn(n)` and `AX.refill()` use the site's coin wallet. Coins are for play only: they cannot be bought or cashed out. The site accepts wallet messages only from the games listed in `PAYS` in `src/portal/portal.js`; other games pay 25 coins for a new best.

The home page starts with the four games in `HOT` (`src/portal/portal.js`), with wide art in `covers/hot/`. `CATS` sets the category order: Racing first, Cricket last.

Racing games read keys through `NR.pad()` rather than naming key codes, so the engine's automatic touch pad does not appear on top of the racing buttons.

Game code runs inside a sandboxed iframe together with the engine. These engine names are reserved, so games must not redeclare them: `R S C P SH AC T0 keys hud msg mat top pedals fit pm shake paused muted MIV SAYEL CK NR AX`.

### MIV City 7: your own hero

MIV City 7: Chennai lives in `src/games/palm-vice/`. The id stays `palm-vice` so players keep their saves.

The game ships with a built-in hero. Two optional files at the top of the repository replace parts of it. Without them nothing breaks.

- `models/player.glb`: a rigged human model. It needs a standard skeleton (Mixamo bone names work as they are). Clips named idle, walk, run and punch are used if the file has them; every other move copies the built-in rig. Textures must be inside the file, and Draco or KTX2 compression is not supported. Outfits from the wardrobe do not change a custom model.
- `images/hero-portrait.png`: a square picture, up to 6 MB, for the HUD, dialogue and wardrobe. Anyone who opens the site can see it.

Commit the files and deploy. No rebuild is needed.

### Saves

A game can keep one save of up to 20 KB with `MIV.send('save', object)` and read it back at start from `MIV._meta.save`. The site stores it in the browser under `miv.save.<game id>`.
