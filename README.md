# makefun-fishing-game-01

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/dayromadhon/makefun-fishing-game-01/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/dayromadhon/makefun-fishing-game-01/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**BAGAN SENJA — The Stilt-Light Fishery**: a complete fishing game on a bagan, the bamboo stilt platform Indonesian fishers light at dusk to draw fish up from deep water. Aim over the rings, charge and cast, read the nibbles, strike on the plunge — then fight the fish on a tension band: reel hard in its rests, ease off while it thrashes, or the line snaps. Every catch is counted in the creel, weighed, priced and logged; village orders and a daily kitchen quota show what the day was worth.

- **16 original species**, each drawn from its own body plan — Teri Perak to the legendary Naga Muara — with rarity, weight, price per kilo and fight strength. A red snapper never looks like a mullet.
- **4 spots × 4 watches**: Dermaga Bambu, Karang Dangkal, Muara Bakau and the deep Bagan Tengah; every cast advances Fajar → Siang → Senja → Malam, and species feed at their own hours, depths and baits.
- **Gear that changes the game**: 4 baits (earthworm to glimmer lure) and 4 rods that widen the tension safe band and speed the reel.
- **A day worth counting**: creel worth in the HUD, 3 village orders with bonuses, a shop to sell and re-rig, a logbook of discovered species with best weights, and a daily quota bar.
- **All original, all in code**: painted canvas scenes per watch (dawn birds, midday glitter, dusk lamps, night fireflies), procedural fish, splash particles and WebAudio-synthesized sea, plops, reel clicks and catch chimes. No external assets, fonts or network requests; runs offline from static files.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
# or hand in the entry exactly as the grader does:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: mouse aim, hold Space/click to charge and cast, strike on the plunge, hold to reel and ease off in the thrash. Keys `1-4` spots, `B` bait, `S` shop, `L` log, `H` help, `M` mute. Add `?seed=N` to fix a day's luck.

---

<sub>Entered on [make.fun](https://make.fun/?ref=sf3mmt2f&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
