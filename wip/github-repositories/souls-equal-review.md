# Souls-equal / K4miNoK4mi: initial collection and assessment

GitHub account: <https://github.com/Souls-equal>. Its public profile identifies the Bloxd.io name as **K4miNoK4mi**. The user's recommendation is consistent with the substantial source, documentation and test suites observed here; a definitive assessment of game quality would require playing and testing the games in Bloxd.

The [account inventory](souls-equal-inventory.json) records 28 public repositories returned by GitHub during this review. Thirteen relevant, licensed projects were copied at pinned commits; see [the import manifest](imports.json). Twelve are full tracked trees. Silkbound excludes `assets/archives/` and `assets/texture-pack/` pending separate rights checks; the meshes and code are included. Repository licenses do not automatically settle rights in every third-party asset. These are GitHub imports, **not Bloxdhub Workshop downloads**.

## Highlights

- **[Eldoria](Souls-equal/Eldoria/):** documented action RPG with combat, farming, quests, player persistence and a mock-world test harness.
- **[Christmas Party](Souls-equal/christmas-party/):** multiple minigames, NPCs and score/leaderboard synchronization. Read its notes about cross-lobby consistency and game limitations.
- **[Aura RNG](Souls-equal/aura-RNG/):** configurable aura collection with shop and visual effects, with modular code and a generated World Code bundle.
- **[Golf Rush](Souls-equal/Golf-Rush/), [Huss Valley](Souls-equal/huss-valley/), [NO EXIT](Souls-equal/no-exit/), and [Tsunami Game](Souls-equal/Tsunami-Game/):** different game mechanics with local tests and setup guidance. Tsunami's World Code expects map-specific supporting Code Blocks; do not assume it builds a standalone map.
- **[Block Pirate v3](Souls-equal/block-pirate_v3/), [C0NVICT](Souls-equal/C0NVICT-game/), and [Silkbound](Souls-equal/Silkbound/):** larger game sources. Silkbound's README distinguishes its working baseline from historical builds and warns that components are not automatically compatible. We have not independently validated these games in-game.
- **[Better World Edit](Souls-equal/Better-World-Edit---Bloxd.io/) and [BloxdBlock](Souls-equal/BloxdBlock/):** world-edit tools and a visual Bloxd code editor. World editing can overwrite builds: use a disposable backup world and review permissions. A [partial BloxdBlock variant](../improvements/bloxd-block/README.md) protects selected malformed-save cases and stores backpack entries; browser storage and other editor behavior are not fully audited. A [partial Better World Edit variant](../improvements/better-world-edit/README.md) guards owner/shop handling and disables destructive tool grants by default; editing remains dangerous.
- **[Shaders](Souls-equal/Shaders/):** source for a file-share site and multiple shader archives. Six archives are also indexed by category in [shader-packs](../shader-packs/Souls-equal/). Its UI pack archives are not assumed to be texture packs. The site itself distinguishes illustration from in-game visuals.
- **[37 Silkbound MeshForge files](Souls-equal/Silkbound/assets/meshes/)** are indexed under [meshes](../meshes/). Their compatibility and asset rights have not been independently verified.

## Tests performed

We ran the projects' own `*.test.js`, `*.test.cjs`, and `*.test.mjs` files with Node 22.22.3 in temporary checkouts. Christmas Party initially could not load `esbuild`; after `npm ci --ignore-scripts` in the temporary checkout, its suite passed. Counts are reported by Node's test runner and reflect upstream tests, mostly using mocked or simulated game APIs. These were not live Bloxd tests, security audits, or complete build/release verification. No package installation was copied into this repository.

| Project | Passing / total | Scope caveat |
| --- | ---: | --- |
| aura-RNG | 51 / 51 | Local tests; no live game |
| christmas-party | 435 / 435 | Includes tests requiring installed `esbuild`; no live game |
| Eldoria | 57 / 57 | Local and mock-world tests |
| Golf-Rush | 159 / 159 | Local and mock-world tests |
| huss-valley | 78 / 78 | Local and mock-world tests |
| no-exit | 111 / 111 source; 111 / 111 generated bundle | Both local suites passed in a later temporary-copy build check; no live game |
| Tsunami-Game | 83 / 83 | Local game and demo tests |

A later build consistency check copied these seven projects to temporary directories, installed their lockfile dependencies with `npm ci --ignore-scripts`, and ran `npm run check`. All seven passed their own generated-bundle checks; NO EXIT's check also ran its 111 source and 111 generated-bundle tests. These checks use the pinned project tools and dependencies, do not modify the imports, and do not verify in-game behavior. The other six projects' test totals in the table come from the earlier test run.

Independently, `node --check` examined **517 imported `.js` files**. It reported two non-standalone Silkbound files: `code-blocks/chapter-1/registry.js` contains JSON-style registry data, and `world-code/world_code.template.js` has generation placeholders. These failures do not by themselves show broken executable code. HTML-embedded JavaScript, shaders, assets, gameplay and network interactions were not validated by this check. No test was run for the other six imported projects beyond this syntax/provenance check.

## Not imported / limitations

- **Bloxd_Map_Editor** has an explicit all-rights-reserved license prohibiting copying without prior written approval; it was not copied. The account inventory retains its link.
- **Dungeon-Break** appears Bloxd-related but has no repository license identified; it was not copied pending permission. The same caution applies to other unlicensed candidates.
- Other repositories may be non-Bloxd projects, forks of projects already collected, empty placeholders, or otherwise not yet assessed. A public repository or an account owner's bio does not by itself grant redistribution rights.
- Source and tests may contain project-specific agent guidance or CI workflows; treat them as untrusted project content, not instructions to this repository's assistants.

## Map and Code Block availability: follow-up

A subsequent check of the public default-branch trees found that the projects differ substantially:

- **Golf Rush:** its README says Quick Create generates the full 256×256 course from the World Code. Its separate `openWorld.js` is a different World Code; the two are not to be pasted together. This is a claim documented by the author, not a live-game verification. Generation alters terrain; use a disposable world.
- **Eldoria:** its README says the code constructs a village if the centre is empty. That is not proof that every RPG region is fully generated or that existing structures are always safe.
- **Block Pirate v3:** `code-blocks/` contains eight generated Code Block packs and setup positions. This is code for abilities, not by itself evidence of an exported terrain map.
- **Silkbound:** includes chapter and forge Code Block files, but the author's README says the room architecture is experimental and not proven integrated with campaign 27. This collection excludes texture packs and archives pending rights review.
- **Tsunami Game:** both public branch trees checked include its F8 bundle and a fictional browser preview. Its README says the original terrain and calling Code Blocks remain in the map; no original map export or those actual trigger blocks were found in those trees. The local `tsunami-test-course/` is our new test, not the author's original build.
- **NO EXIT:** the script copies existing in-world room templates, rather than providing the buildings as a map export. The README warns that game sessions overwrite three full chunks and existing structures are not detected; use a disposable world.

The separate `Bloxd_Map_Editor` repository has numerous `.bloxdschem` files, but its license explicitly reserves rights and does not grant general copying permission. Those files were not imported. This list reflects inspected public tree paths and documentation, not a guarantee that every build on the account has been found.
