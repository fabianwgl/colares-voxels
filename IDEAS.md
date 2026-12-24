# Ideas

Things to pick up later. Nothing here is being built yet. New ideas go at the end.

## 1. Hyper-realistic water

Added 2026-12-23.

**The idea:** the land stays squared, detailed voxel art. The water becomes a completely different thing: super realistic, with water physics and everything. The contrast between the two is the point.

**Where the water is today** (notes for whoever starts this):

- The open sea is voxel steps too: a grid of square cells with a height each, in 7 rings that get coarser with distance (`SEAC` and `SEA` in `site/js/shaders.js`).
- Waves are a sum of 7 swells plus breakers that follow the distance to the shore (`swell`, `breaker`, `seaAt`). It is a formula, not a simulation, so nothing pushes the water.
- The tidal pool, stream and waterfall are a separate shader (`WATER`) with traced reflections.
- `site/js/waves.js` gives the wave height to the player and the boats, so it has to match whatever the new sea does.

**To decide when we start:**

- How far the physics goes: ripples and wakes around the walker, dog and boats, waves that really break on the rocks, or a full simulation.
- Whether the pool, stream and waterfall change together with the sea.
- What phones get, since they have less graphics power to spare.

## 2. The way home to Lisbon

Added 2026-12-23.

**The idea:** the game gets a purpose beyond the tiles, which stay. The player is a tourist in Azenhas do Mar whose phone has died and who needs to get back to Lisbon.

- **First chapter, being built now:** find the old tram from Azenhas do Mar to Sintra.
- **Second chapter:** Sintra, from the tram to the train station (item 32 in `q.md`).
- **Later:** the train and Lisbon.

## 3. Weather that changes on the way to Sintra

Added 2026-12-23.

**The idea:** on the side of Azenhas do Mar, on the way to Sintra, there is a sort of mist: slightly foggy, but sunny. On the other side of Sintra the weather is different. It changes on the way, because Sintra has its own microclimate.

**To decide when we start:**

- Where along the line the weather changes, and how quickly.
- What the weather on the Sintra side is: thicker fog, low cloud, drizzle, or clear.
- Whether it is always like this or differs from ride to ride, and what it does at sunset and at night.
