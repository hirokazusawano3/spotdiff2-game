[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) [![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/hirokazusawano3/spotdiff2-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) [![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/hirokazusawano3/spotdiff2-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# TSUKIMATSURI — a moonlit spot-the-difference festival

**One moonlit festival, two memories: its lanterns breathe — mark a difference while it glows for gold, trust your memory while it sleeps for silver, or wait for the glow and pay in time. 24 scenes, 312 differences — 120 of them breathe — 705 props across 7 nights under one moon.**

Two near-identical pictures of the same festival moment hang side by side. Thirteen things differ in every scene: a lantern gone, a mask repainted, a drum grown, a stall vanished. Eight sit still. Five **breathe** — a flare brightens, a firework opens, a stone lantern's light goes out — surfacing and sinking on their own cycle:

- Catch a breathing difference **while it glows**: a gold mark, +100.
- Click the spot **from memory while it sleeps**: a silver mark, +150.
- Or **wait** for the next glow and pay in clock — every scene runs 180 seconds, and leftover seconds become points.

Golden shimmers drift over both pictures alike; they are on both sides and clicking one is a miss (−25), and every third miss gutters a lantern (−20 seconds). The **Moonbeam** hint (−40) lays a column of moonlight on one unfound difference for three seconds. Streaks pay bonuses; three stars want a quick, clean hunt.

## The festival

- **24 scenes** in 8 locales — Lantern Avenue, Kingyo Pools, Shrine Steps, Sweet Stalls, Mask Row, Moon River, Taiko Green, Hanabi Hill — each visited at duskfall, deep night and the small hours
- **312 differences**, counted from the scene data: 48 missing, 48 repainted, 48 resized, 24 mirrored, 24 apparitions of props, 48 flares, 24 light-flips, 48 apparitions
- **120 breathing differences**, five in every scene, on cycles of 7.5–12 seconds
- **705 props** placed from 15 hand-painted canvas prop kinds, across a **7-night campaign** with unlocks, per-scene records, stars and a ledger that quotes every total from the data itself

## Play it

Open `game/index.html` in a desktop browser — it plays offline from its own files, no build step, no network. Or serve it:

```
node serve.ts        # then http://localhost:8080
```

Click a difference on either picture to mark it. Keys: `H` for the Moonbeam, `Esc` for the festival map.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored library
- `game/` — the game itself: `index.html`, `style.css`, and `src/` modules with one job each — `scenes.js` builds the festival as data, `props.js` paints every prop, `render.js` bakes and composites the panels, `engine.js` runs the hunt, `screens.js` draws title/map/ledger/rules, `input.js`, `audio.js` (a WebAudio pocket synth, no audio files), `shots.js` stages the screenshots
- `screenshots/` — four real renders of the game's own code: a hunt under way, a breathing moment on the river, the seven-night map, the festival ledger
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed.
