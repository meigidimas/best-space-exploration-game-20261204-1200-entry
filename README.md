[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/meigidimas/best-space-exploration-game-20261204-1200-entry/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/meigidimas/best-space-exploration-game-20261204-1200-entry/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

# Starlight Chart — Survey of the Vermilion Reach

Entry for [Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200) on make.fun.

You are the survey pilot of the *Kestrel*, alone in a star belt no chart has ever finished.
Nine sites wait out there — volcanic Ember Cauldron, the singing ice of Pale Choir, the drifting
colony ship *Mawar* — and a twelve-hour window to chart them all. Fuel is finite, the clock never
stops, and every discovery changes the route home.

## How to play

- **W / ↑** — thrust (burns fuel, ship drifts)
- **A D / ← →** — steer
- **S / ↓** — brake
- **Space / Click** — scan pulse (reveals nearby sites, costs fuel and time)
- **E** — dock and survey a site, or refuel at Waystation Halcyon
- **T** — call the tug when out of fuel (10 ore)
- **P** — pause, **R** — restart, **M** — mute

Survey all 9 sites before the window closes. Docking takes time, refuelling takes time,
and the tug takes time — every route is a decision.

## Play it

Open `game/index.html` in a desktop browser. No build step, no network: every file the
game loads lives under `game/`.

## Layout

- `main.ts` — hand-in program (Node 22, standard library only): copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json` with `buildDossier`
  from `vendor/makefun-game.ts`.
- `game/index.html` — the game page (canvas + HUD).
- `game/src/config.js` — world size, physics, the nine sites.
- `game/src/world.js` — resources, mission clock, discovery log, surveys, rescues.
- `game/src/ship.js` — the Kestrel's thrust and drift physics.
- `game/src/input.js` — keyboard and mouse.
- `game/src/render.js` — nebula backdrop, planets, ship, minimap, HUD.
- `game/src/audio.js` — tiny synthesised blips (WebAudio, no audio files).
- `game/src/main.js` — the game loop and the start/end screens.
- `screenshots/` — 3 renders of the game itself (cover first).

## License

MIT — see `LICENSE`.
