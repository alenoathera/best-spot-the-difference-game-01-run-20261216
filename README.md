# best-spot-the-difference-game-01-run-20261216

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/alenoathera/best-spot-the-difference-game-01-run-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/alenoathera/best-spot-the-difference-game-01-run-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Stormglass Almanac** is an original spot-the-difference game set across five miniature weather-station dioramas drawn entirely in procedural HTML5 Canvas 2D: *Cloudbreak Roof* (6 differences), *Sparrow Kite Loft* (8), *Moonwater Tide-Clock* (10), *Frostmeasure Yard* (12), and *Galebeacon Tower* (14).

Every run uses a deterministic seeded PRNG to select fair, multi-family discrepancies (present/absent objects, shape-plus-colour shifts, counts, position shifts, patterns/glyphs, gauge needles/levels, and mirrored details). Play with mouse/touch or full keyboard navigation (`Arrows`/`WASD` + `Enter`/`Space`), recharge broad compass-quadrant hints (`H`), inspect fine details with a dual `2.0×` magnifier loupe (`M`), and chase fast chain bonuses for 3-star station stamps.

## Run it

Play locally in a desktop browser:

```bash
node serve.ts
```

Then open `http://127.0.0.1:8080` (or pass `--port 3000`).

Package the deliverable and generate `dossier.json`:

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
