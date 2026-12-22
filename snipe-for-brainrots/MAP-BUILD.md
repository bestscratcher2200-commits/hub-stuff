# Snipe for Brainrots — map build instructions

The code expects this exact layout (all coordinates match `src/config.js`).
Build it in a Creative/Worlds draft world with commands or the Better World
Edit cube tool, then paste `world-code.js` into World Code and test.

## Axis convention
- Lane runs along **+X** (east). Player plots on the **west** side (x −24…−8).
- Ground top surface at **y = 80** (blocks at y=80, entities stand at ~81.5).
- Lane is 26 blocks wide in Z (rails at z = −13 and z = +13); the 3 hunting
  lanes the beasts walk are at z = −8, 0, +8 (code-assigned).
- Leave gaps in the rails every zone — players must be able to walk the lane
  (Phase 0 checks projectile reach; walking is the fallback).

## 1. Base plate
- x from −34 to 268, z from −70 to 70, y 79–80: your ground theme per zone (below).
- Bedrock layer at y = 60 (safety net).

## 2. Zone bands (18 zones, 14 blocks wide from x=6)
Range gates are literal SFA numbers checked in code — the bands only decide
where beasts physically stand. Put a sign at each band start with the gate.

| # | Zone | x range | Gate | Ground suggestion (verified names) |
|---|---|---|---|---|
| 1 | Farm | 6–20 | 0 | Grass Block |
| 2 | Forest | 20–34 | 25 | Grass Block |
| 3 | Savanna | 34–48 | 750 | Sand |
| 4 | Jungle | 48–62 | 3,000 | Grass Block |
| 5 | Desert | 62–76 | 15,000 | Sand / Sandstone |
| 6 | Snow | 76–90 | 50,000 | Snow / Packed Snow |
| 7 | Swamp | 90–104 | 200,000 | Grass Block |
| 8 | Ocean | 104–118 | 750,000 | Sand |
| 9 | Deep Sea | 118–132 | 2.5M | Stone Bricks |
| 10 | Dino | 132–146 | 10M | Sandstone |
| 11 | Circus | 146–160 | 40M | Grass Block |
| 12 | Spooky | 160–174 | 200M | Stone Bricks |
| 13 | Volcano | 174–188 | 750M | Magma / Obsidian |
| 14 | Sakura | 188–202 | 3B | Grass Block |
| 15 | Robot City | 202–216 | 15B | Stone Bricks |
| 16 | Kingdom | 216–230 | 75B | Sandstone |
| 17 | Myth | 230–244 | 300B | Obsidian |
| 18 | Alien Planet | 244–258 | 2T | Obsidian |

All block names verified against the official BLOCK_NAMES list (no
Netherrack/Basalt/Glowstone exist in Bloxd).

## 3. Lane rails + decor
- Low rails (1 block high) along z = −13 and z = +13 the whole lane, with a
  walking gap at each zone divider. Beasts stay inside; players can hop in.
- Decor per zone beside the rails: fences/trees (forest), cacti (desert),
  ice spikes (snow), lava pools beside the rails (volcano — lane stays safe),
  pillars (myth/alien). Keep the 3 lane lines (z −8/0/+8) clear of obstacles
  so beasts don't path-block.

## 4. Player plots (8 plots)
For `i` in 0..7, plot center z = −56 + i·16 (−56, −40, −24, −8, 8, 24, 40, 56):
- Platform: x −24…−8, z plotZ±7, ground at y=80 (blocks) + a floor plate at y=81.
- Spawn point (players teleport here on join/respawn): [−20.5, 81.5, plotZ+0.5].
- Dummy spot: [−16.5, 81.5, plotZ+0.5] (code spawns an NPC there). Ring it with
  a contrasting 5×5 outline at y=81 — that's the training circle players stand
  in to auto-train. Keep the circle itself clear.
- Pen display grid (code places your caught brainrots here, 4 cols × 3 rows):
  rows at x −17.5 / −19.7 / −21.9, cols at z plotZ−2.7 … plotZ+2.7 (step 1.8).
  Keep that whole rectangle furniture-free above floor level.
- Low fence around the back/sides of the plot; front (east) open to the lane.

16 players max but only 8 plots — overflow players get no plot/dummy (draft
limit; they can still walk the lane and shoot). Raise plots to 16 later if needed.

## 5. Spawn Block
- Exactly **one Spawn Block** (required to publish). Place it at the lobby
  area near x = −30, z = 0, y = 81.
- If Spawn Protection is ON, mob spawns within ~10 blocks of /spawn can fail;
  plot dummies at x=−16.5 are 13.5 blocks from −30 — fine. If dummy spawns
  still fail, move the Spawn Block to x = −34.

## 6. Signs
- At plots: "Stand in the circle to train Range!"
- At each zone divider: gate sign, e.g. "SNOW — 50,000 Range". The 18 gates:
  0 / 25 / 750 / 3K / 15K / 50K / 200K / 750K / 2.5M / 10M / 40M / 200M /
  750M / 3B / 15B / 75B / 300B / 2T.

## 7. What NOT to place
- No beds/checkpoint blocks (code controls respawn to your plot).
- No code-block sign loaders (Persist World breaks them on publish).
- Keep loaders outside the spawn-reset cuboid (192,192,192) … (−192,−99,−192) — the lane fits, but the far end (x→258) is outside ±192: fine for blocks, just don't rely on chunk-paste loaders out there.
