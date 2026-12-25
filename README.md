# VELVET TIDE — 60 Landmarks, 40 Quests, 20 Rides, 320 Pearls, 72 Folk, 6 Biomes

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![GitHub](https://img.shields.io/badge/github-ZyanMicky%2Fopenworld--dec25--v5--src-blue)](https://github.com/ZyanMicky/openworld-dec25-v5-src)

A coral-reef open world you cross on foot, by sail, glider and reef-beast.
Sixty labeled landmarks across six biomes (Pearl Lagoon, Coral Spires, Glass
Dunes, Kelp Cathedral, Violet Shoals, Ember Atoll), a 40-quest routable chain
with a gold route line, 20 rides with real terrain rules (fast on one biome,
blocked by another), 320 tide-pearl collectibles and 72 named folk with speech.

## Play
Open `game/index.html` in a desktop browser, or `node serve.ts` then visit
http://localhost:8080. No network, no build step.

- WASD / arrows / click — move
- E — talk to the nearest named folk
- R — ride / dismount the nearest mount
- M — full labeled map of all 60 landmarks
- N — day / night

## Verify
- `node tools/selftest.mjs` — counts, uniqueness, quest routability, ride rules
- `MAKEFUN_OUTPUT_DIR=out node main.ts` — writes `out/dossier.json`

---
Built for make.fun · referral `3p4skphc` · https://make.fun/?ref=3p4skphc
