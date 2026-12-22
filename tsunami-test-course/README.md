# Basic Tsunami test course

A small **new test**, not the author's original map. It uses the unmodified World Code from [Souls-equal/Tsunami-Game](../github-repositories/Souls-equal/Tsunami-Game/) at commit `42b90080380166230e295c70a9f98cc4448b80d5`. The upstream code is Apache-2.0; its [license](LICENSE) is included. The other files here are local test helpers.

## Before you start

- Use a **new disposable test world and back it up**. Installing World Code can replace or conflict with existing callbacks; the build block **overwrites blocks** in the floor region. Do not run it in a valuable world.
- Coordinates are **absolute**: the floor is x **−10 to 30**, y **−5**, z **0 to 64** (41 × 65 = 2,665 Stone blocks). The code does not clear obstacles, place walls, create a spawn, or teleport you. The space above the floor must be open for players and wave carriers. The script expects carriers at y **−4**; adjust your world, not just the floor, if that height is unavailable.
- Place the Code Blocks **outside** the floor region (or above it), not at y −5 inside the floor. Chunk loading, permissions, AI pathfinding and world-height restrictions depend on the actual Bloxd world. This was tested in mocks, **not in-game**.

## Setup and play

1. Open [`01-world-code.js`](01-world-code.js), copy its **entire contents**, press **F8** in your test world, paste, and save. It is standalone World Code; don't append it blindly to another script.
2. Create a Code Block, paste [`02-build-floor-code-block.js`](02-build-floor-code-block.js), and run it. If it reports unloaded chunks, travel around the planned area, wait, and run again. It won't start writing until its chunk probes succeed; if a later placement fails it may leave a partial floor. **It overwrites the defined floor.** Alternatively, build that floor manually in empty space.
3. Create a second Code Block with [`03-wave-code-block.js`](03-wave-code-block.js). Stand near **[0, −4, 5]**, within the open course, and activate the block. One pair of waves should start near **[0, −4, 60]** and **[20, −4, 60]**, moving toward z=4. The wave system can damage and push you. Activate again for another pair; it is **not automatic**.
4. Optional: a third block with [`04-clear-waves-code-block.js`](04-clear-waves-code-block.js) removes the script's wave carriers and cancels pending wave requests. It does **not** remove the floor.

If nothing appears, check that World Code was saved, mobs are allowed, the path is open and chunks are loaded; try again after approaching the far end. Some failures may be reported only in the world logs. The default arrow in the upstream code points to **[8, 1, 300]**, which is unrelated to this small course; this demo doesn't use it. No finish detector, rounds, rewards, coins, NPCs or shop are installed by these helpers.

For a more complete game, create a real route and trigger blocks suited to it. The original project's README describes the optional coin/equipment hooks and explains why its original terrain and trigger positions are not included.
