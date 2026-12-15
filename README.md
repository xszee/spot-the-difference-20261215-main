# Lantern Harbor — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xszee/spot-the-difference-20261215-main/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xszee/spot-the-difference-20261215-main/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game set in a twin harbor at dusk, entered in the
[make.fun bounty](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
"Make the best spot the difference game".

Two near-identical harbor pictures sit side by side — lighthouse, cottages,
sailboat, dock lanterns and a harbor cat — and 10 to 12 details quietly
disagree between them. Click a difference in either picture to ring it on
both. Three evenings (Dusk Arrival, Lantern Festival, Midnight Tide) raise
the count and shorten the clock; wrong clicks cost 5 seconds, lantern hints
pulse toward a hiding place, and combo finds score more.

Play with mouse, or keyboard only: arrow keys steer a brass crosshair,
Enter marks, Tab switches picture, H hints, R restarts, 1–3 pick an evening.

## Run it

Serve `game/` with any static HTTP server and open `index.html` in a
desktop browser. No network requests, no build step.

`node main.ts` (Node 22) copies `game/` and `screenshots/` to
`$MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json`.

## Layout

- `game/index.html` + `game/style.css` — page shell and toolbar
- `game/src/harbor-scene.js` — paints one harbor panel
- `game/src/differences.js` — the three evenings and their differences
- `game/src/main.js` — hunt state, input, HUD, markers
- `game/src/sound.js` — synthesized WebAudio chimes
- `vendor/makefun-game.ts` — make.fun dossier library, unchanged from the kit

MIT licensed.
