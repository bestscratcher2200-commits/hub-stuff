# Project-by-project improvement progress

This tracks all 57 currently retained imports. Triage is historical and not a full audit. A local variant addresses only the issues named in [README.md](README.md); it does not mean the project is finished or game-tested.

| Import | First-pass triage | Improvement status |
| --- | --- | --- |
| `owcer/simple-utils` | Focused SBR chunk precheck and STP scheduling review | Partial [variants](simple-utils/); approximate timers, editing safety and live behavior remain unverified |
| `notIfeanyiPlayzz/BloxdStudio` | Focused Base64 JSON Unicode review | Partial [variant](bloxdstudio-json/); not a complete editor or verified schematic format |
| `owcer/Bloxd-miscellaneous-docs` | Focused reference navigation | [Guide and caveats](../references/imported-reference-guide.md); claims not independently verified |
| `owcer/Bloxd-Shop-API-Docs` | Focused example purchase review | Experimental [ATS variant](shop-ats/); nontransactional, native behavior unverified |
| `owcer/awesome-bloxd` | Focused reference navigation | [Guide and caveats](../references/imported-reference-guide.md); claims not independently verified |
| `bulebrainbrand/bloxd-code-snippets` | Focused teleport input review | Partial [variant](code-snippets/); destination safety and native behavior unverified |
| `bulebrainbrand/bloxdio-asyncChain` | Focused timer ordering and failure review | Partial [variant](async-chain/); not standard promises or live-tested |
| `hackrband/Bloxd-Source-Code` | Focused crate delivery review | Partial [variant](source-code-crate/); inventory transactions and other scripts unverified |
| `timofeycacti/Bloxd-Task-Scheduler` | Focused queue and failure review | Partial [variant](task-scheduler/); interrupts and live behavior unverified |
| `polkkang047-jpg/bloxd-texture-pack-generator` | Focused browser persistence and selector review | Partial [variant](texture-editor/); imports and native compatibility unverified |
| `EPICOO00000/Bmusic-V2` | Focused browser catalog, pitch and export review | Partial [variant](music-editor/); native sound/timing unverified |
| `GlitchHunterCoder/Bloxd-Async` | Focused microtask batch review | Partial [variant](bloxd-async/); custom Promise and live behavior unverified |
| `GlitchHunterCoder/Bloxd-DevRef` | Focused reference navigation | [Guide and caveats](../references/imported-reference-guide.md); claims not independently verified |
| `GlitchHunterCoder/Bloxd-Transpiler` | Focused tokenizer review | Partial [variant](transpiler/); author says paused, generated code unverified |
| `Tridentify/plant-growing-system` | Focused growth review | Partial local [variant](plant-growing/); persistence and native behavior still need review |
| `KingCobraTheGreat/cutscenes` | Focused input and lifecycle review | Partial [variant](cutscenes/); native timing and camera conflicts unverified |
| `sulfrox/BloxdStorage` | Focused queue review | Partial local [variant](bloxd-storage/); unsafe storage and live-world behavior still need review |
| `sulfrox/bloxd.io_schematics` | Focused beacon cooldown review | Partial [variant](schematics-beacon/); binaries and other examples unverified |
| `kentaki65/bloxd-eventListener` | Focused dispatch review | Partial local [variant](event-listener/); API mappings and integration still need review |
| `owcer/bbs---bloxd-build-slop` | Focused reference navigation | [Guide and caveats](../references/imported-reference-guide.md); claims not independently verified |
| `owcer/bif` | Focused browser paste review | Partial [variant](bif/); generated world code and live behavior unverified |
| `owcer/Ocelote-Bloxd-Assistant` | Focused reference navigation | [Guide and caveats](../references/imported-reference-guide.md); claims not independently verified |
| `owcer/simple-code-editor` | Focused browser find/replace review | Partial [variant](simple-code-editor/); no persistence or comprehensive browser audit |
| `GlitchHunterCoder/Bloxd-AetherScript` | Focused reference navigation | [Guide and caveats](../references/imported-reference-guide.md); claims not independently verified |
| `GlitchHunterCoder/Bloxd-AutoDoc` | Focused unsafe-probe review | Partial [variant](auto-doc/); paused, guesses and real API behavior unverified |
| `GlitchHunterCoder/Bloxd-BatchTester` | Focused runner indexing review | Partial [variant](batch-tester/); interruption modules and native behavior unverified |
| `GlitchHunterCoder/Bloxd-BetterError` | Focused error reporting review | Partial [variant](better-error/); no interruption interception or live-engine validation |
| `GlitchHunterCoder/Bloxd-DataStructure` | Focused benchmark review | Partial local [variant](data-structure/); documented LRU example is incorrect |
| `GlitchHunterCoder/Bloxd-Essay` | Focused reference navigation | [Guide and caveats](../references/imported-reference-guide.md); claims not independently verified |
| `GlitchHunterCoder/Bloxd-GameEngine` | Focused isolated microtask review | Partial [variant](game-engine/); global overrides and full engine unverified |
| `GlitchHunterCoder/Bloxd-InfiniteMemory` | Focused addressing review | Experimental [incompatible variant](infinite-memory/); not an automatic data migration |
| `GlitchHunterCoder/Bloxd-NativeKit` | Focused conversion review | Partial local [variant](native-kit/); not a complete intrinsic emulation |
| `GlitchHunterCoder/Bloxd-ProtoTree` | Focused global-interception review | [Review only](prototree/); paused and unsafe to deploy, no safe small patch |
| `GlitchHunterCoder/Bloxd-ProxyLogger` | Focused accessor invariant review | Partial [variant](proxy-logger/); identity, native objects and live behavior unverified |
| `GlitchHunterCoder/Bloxd-TSDocs` | Focused reference navigation | [Guide and caveats](../references/imported-reference-guide.md); claims not independently verified |
| `Tridentify/animation-editor` | Focused browser interpolation and import review | Partial [variant](animation-editor/); export and live behavior unverified |
| `Tridentify/AutoExe` | Focused unreadable-source review | Partial [variant](auto-exe/); dynamic execution and retries remain high-risk |
| `sulfrox/BoardFormatter` | Focused encoding and UI review | Partial [variant](board-formatter/); execution context and native board behavior unverified |
| `sulfrox/simple-code-loader` | Focused incomplete-source review | Partial [variant](simple-code-loader/); dynamic execution and reload remain high-risk |
| `kentaki65/CodeLoader_V2` | Focused metadata overwrite review | Partial [variant](code-loader-v2/); dynamic execution and hot reload remain high-risk |
| `kentaki65/Day-night-cycle-v3` | Focused lifecycle review | Partial [variant](day-night-cycle/), no live validation |
| `kentaki65/PathSnap` | Focused geometry, access and job-isolation review | Partial [variant](path-snap/); destructive writes and live behavior unverified |
| `kentaki65/World-Builder-` | Focused access and chunk-boundary review | Partial [variant](world-builder/); destructive operations, licensing and live behavior require care |
| `kentaki65/WorldGenerator` | Focused sparse-map and sampling review | Partial [variants](world-generator/); changed internals, generator and native behavior unverified |

| `Souls-equal/aura-RNG` | Focused read-failure review | Partial [variant](aura-rng/); economy, corrupt values and live behavior remain unverified |
| `Souls-equal/Better-World-Edit---Bloxd.io` | Focused Full In One access/inventory review | Partial [variant](better-world-edit/); destructive jobs and native behavior unverified |
| `Souls-equal/block-pirate_v3` | Focused money read/write review | Partial [variant](block-pirate/); non-transactional economy and missing build module remain |
| `Souls-equal/BloxdBlock` | Focused browser persistence review | Partial [variant](bloxd-block/); nested validation, concurrency and native behavior unverified |
| `Souls-equal/C0NVICT-game` | Focused Arcane/quest persistence and limited leveling/waypoint review | Partial [variant](c0nvict/); nontransactional leveling, rewards and crafting, other systems, lost blocked rewards and live behavior unverified |
| `Souls-equal/christmas-party` | Focused score and leaderboard read review | Partial [variant](christmas-party/); non-transactional queue, other systems and live behavior remain unverified |
| `Souls-equal/Eldoria` | Focused player-save review | Partial [variant](eldoria/); changed corrupt-save policy and other systems unverified |
| `Souls-equal/Golf-Rush` | Focused personal-storage review | Partial [variant](golf-rush/); new chunk format is incompatible with upstream and not transactional |
| `Souls-equal/huss-valley` | Focused score/skin read review | Partial [variant](huss-valley/); purchases remain non-transactional |
| `Souls-equal/no-exit` | Focused record-read review | Partial [variant](no-exit/); original map templates missing and in-game behavior unverified |
| `Souls-equal/Shaders` | Focused archive and UI pack inventory | [Shader analysis](../shader-packs/Souls-equal/ANALYSIS.md) and [Nebula UI analysis](../ui-packs/Souls-equal/Nebula/README.md); not compiled or run |
| `Souls-equal/Silkbound` | Focused mesh structural inventory | [Mesh analysis](../meshes/Souls-equal/Silkbound/ANALYSIS.md); not rendered or game-tested |
| `Souls-equal/Tsunami-Game` | Focused record-validation review | Partial [variant](tsunami-game/); original map missing, writes nontransactional |

Removed: `GlitchHunterCoder/Bloxd-BCOP` was an empty placeholder; provenance remains in the import manifest.
