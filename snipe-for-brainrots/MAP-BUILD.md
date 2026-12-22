# Snipe for Brainrots — map build instructions

The code expects this exact layout (all coordinates match `src/config.js`).
Build it in a Creative/Worlds draft world with commands or the Better World
Edit cube tool (`github-repositories/Souls-equal/Better-World-Edit---Bloxd.io/TOOLS/Cube-Tool.md`),
then paste `world-code.js` into World Code and test before publishing.

## Axis convention
- Lane runs along **+X** (east). Firing pens on the **west** side (negative X).
- Ground top surface at **y = 80** (blocks placed at y=80, entities stand at ~81.5).
- Lane is 8 blocks wide in Z (waypoints at z = −4 and z = +4).

## 1. Base plate
Fill the whole plot so nothing falls through:
- x from −34 to 290, z from −70 to 70, y 79–80: your ground theme per zone (below).
- Bedrock layer at y = 60 (safety net).

## 2. Zone grounds (x bands; colors = zone identity)
| Zone | x range | Ground suggestion | Tint in code |
|---|---|---|---|
| Meadow (start) | −34 … 60 | Grass Block | #A2DB76 |
| Desert | 65 … 115 | Sand / Sandstone | #E9B985 |
| Snow | 120 … 170 | Snow (top) / Packed Snow, Ice accents | #BFEFFF |
| Volcano | 175 … 225 | Magma / Obsidian / Stone Bricks | #F1747D |
| Cosmic | 230 … 290 | Obsidian pillars (verify accents in-editor) | #C09BF1 |

All block names above verified against the official BLOCK_NAMES list
(Bloxdy/code-api) on 2026-12-22 — note there is **no** Netherrack, Basalt,
or Glowstone in Bloxd; Magma and Obsidian carry the volcano look instead.

Divider walls with signs at each gate boundary (x = 60, 115, 170, 225) so
players read progress. Signs: "DESERT — 85 Range", "SNOW — 140 Range",
"VOLCANO — 200 Range", "COSMIC — 255 Range".

## 3. Lane rails
- Low rails (1 block high) along z = −7 and z = +7 for the whole lane, with
  gaps only at the far end so beasts visually stay in the lane.
- Decorative blocks: fences, cacti (desert), ice spikes (snow), lava pools
  beside the rails (volcano — keep the lane itself safe), stars are hard in
  Bloxd; cosmic gets Obsidian pillars (no Glowstone in Bloxd — check
  BLOCK_NAMES for accents, e.g. Ice).

## 4. Firing pens (8 pens, slots 0–7)
For `i` in 0..7, pen center z = −56 + i·16 (−56, −40, −24, −8, 8, 24, 40, 56):
- Platform: 6×6 plate at x −18…−12 (blocks at y=81), ground at y=80 beneath.
- Spawn point players teleport to: [−20.5, 81.5, penZ+0.5] — keep x −21 clear
  chest-height furniture so players don't suffocate.
- Dummy spot: [−16.5, 81.5, penZ+0.5] (code spawns an NPC there).
- Fence the pen on the back/sides; keep the front open facing +X (the lane).

16 players max but only 8 pens — overflow players get no pen (draft limit,
note in README). Raise pens to 16 later if the lobby fills.

## 5. Spawn Block
- Exactly **one Spawn Block** (required to publish). Place it at the lobby
  area near x = −30, z = 0, y = 81.
- If Spawn Protection is ON, mob spawns within ~10 blocks of /spawn can fail;
  pens are ≥12 away from x=−30 only if you keep pens at x≤−18 — dummy x=−16.5
  is 13.5 from −30, so you are fine. If spawn protection still blocks dummy
  spawns, move the Spawn Block to x = −34.

## 6. Signs / decoration suggestions
- Meadow sign: "Shoot the dummy → Range ↑ → farther zones open!"
- Zone signs with Range gates (above).
- A "captured brainrots" board is not wired yet (chat !board works).

## 7. What NOT to place
- No beds/checkpoint blocks (they hijack engine respawn; the game overrides
  respawn to your pen via `onRespawnRequest`).
- No code-block sign loaders (Persist World will break them on publish).
- Keep vaults/loaders outside the spawn-reset cuboid (192,192,192) … (−192,−99,−192) — the whole lane fits.
