# Local improvement variants

These are **partial, locally modified derivatives**, not replacements certified by upstream authors. The pinned upstream imports remain unchanged under `github-repositories/` so provenance and characterization tests remain meaningful. Each derivative retains the upstream license; consult the original import manifest for source commit and scope. No variant has been tested in a live Bloxd world. Review callback ownership and keep world backups before any integration.

| Upstream | Changes in local variant | Important remaining limitations |
| --- | --- | --- |
| `notIfeanyiPlayzz/BloxdStudio` | Preserve Unicode in its experimental Base64 JSON codec. | Not a verified native schematic format or complete editor; see [review](bloxdstudio-json/README.md). |
| `hackrband/Bloxd-Source-Code` | Validate crate key stacks and warn on unconfirmed reward delivery. | Inventory operations remain nontransactional; see [review](source-code-crate/README.md). |
| `bulebrainbrand/bloxd-code-snippets` | Validate player and configured teleport coordinates. | Does not establish safe landing or native behavior; see [review](code-snippets/README.md). |
| `owcer/bif` | Preserve text paste while retaining image paste outside editable fields. | Generated world code and palette behavior unverified; see [review](bif/README.md). |
| `owcer/simple-code-editor` | Correct invalid-regex handling and capture-group replace-all corruption. | No persistent save; expensive regex and other editor behavior unreviewed; see [review](simple-code-editor/README.md). |
| `owcer/simple-utils` | Check intersecting 32-unit chunks in SBR and avoid selected STP callback losses. | Chunk semantics, destructive editing and approximate timer behavior unverified; see [review](simple-utils/README.md). |
| `timofeycacti/Bloxd-Task-Scheduler` | Fix one-shot fall-through; bound method submissions and isolate callback errors. | Queue is mutable, jobs are not durable; see [review](task-scheduler/README.md). |
| `KingCobraTheGreat/cutscenes` | Validate selected inputs, snapshot settings and ignore stale reset timers. | Timers remain uncancelled and camera behavior unverified; see [review](cutscenes/README.md). |
| `owcer/Bloxd-Shop-API-Docs` | Aggregate sampled item costs, check removals, warn on uncertain deliveries. | No transaction, idempotency or production safety; see [review](shop-ats/README.md). |
| `Tridentify/animation-editor` | Correct rotation wrapping and guard selected malformed imports. | Import parser, generated world code and live behavior remain unverified; see [review](animation-editor/README.md). |
| `GlitchHunterCoder/Bloxd-AutoDoc` | Require explicit opt-in before invoking probe targets. | Not a sandbox; paused upstream and guesses unverified; see [review](auto-doc/README.md). |
| `GlitchHunterCoder/Bloxd-Transpiler` | Retain token regex flags and reject zero-length matches. | Paused upstream; generated code and grammar behavior unverified; see [review](transpiler/README.md). |
| `GlitchHunterCoder/Bloxd-GameEngine` | Retain nested microtasks and disable automatic startup. | Global overrides and full engine remain unverified; see [review](game-engine/README.md). |
| `GlitchHunterCoder/Bloxd-Async` | Preserve nested microtasks and isolate selected callback errors. | Globally replaces Promise and is not standards-compliant; see [review](bloxd-async/README.md). |
| `bulebrainbrand/bloxdio-asyncChain` | Validate timer deadlines, preserve equal-deadline ordering, isolate exceptions and cap dispatch. | Not standard promises; no cancellation or queue bound; see [review](async-chain/README.md). |
| `sulfrox/bloxd.io_schematics` | Fix first-use beacon cooldown handling in a code-block variant. | Binary schematics and other examples unverified; see [review](schematics-beacon/README.md). |
| `sulfrox/BloxdStorage` | FIFO request ordering; resume scans after per-tick budget exhaustion. | Experimental chest-backed storage can overwrite blocks, has no atomicity or queue limit, and requires a reserved test area; see [review](bloxd-storage/README.md). |
| `Tridentify/plant-growing-system` | Remove join inventory clear and unrelated writes; correct stage progression; bound queue. | Experimental: before-commit writes, no restart recovery or transactional guarantees; see [review](plant-growing/README.md). |
| `kentaki65/bloxd-eventListener` | Do not suppress unhandled commands; fix unknown-attacker death dispatch and listener mutation behavior. | Global callback overrides, lifecycle and unreviewed API mappings still require manual integration; see [review](event-listener/README.md). |
| `GlitchHunterCoder/Bloxd-DataStructure` | Restore independent nested benchmark counters and avoid non-debug log allocation. | Upstream LRU example retains evicted entries; ledger and debug logs can grow without limit; see [review](data-structure/README.md). |
| `GlitchHunterCoder/Bloxd-InfiniteMemory` | Rewrite integer addressing and preserve raw cell bit patterns with bounded operations. | **Incompatible with old data**, in-memory only, and not proven to fit Bloxd memory; see [review](infinite-memory/README.md). |
| `Souls-equal/no-exit` | Do not overwrite an invalid existing player record with a new lower score. | Missing original map templates; database behavior and live game unverified; see [review](no-exit/README.md). |
| `Souls-equal/Eldoria` | Block saves after unreadable player data and retry dirty state after write errors. | Changes corrupt-save recovery behavior; blocked-session progress is not saved; see [review](eldoria/README.md). |
| `Souls-equal/aura-RNG` | Block per-key writes after read errors and avoid currency initialization from failed reads. | Blocked progress is lost on leave; economy and other persistence failures remain unreviewed; see [review](aura-rng/README.md). |
| `Souls-equal/huss-valley` | Disable score updates and skin purchases after unreadable stored data. | Purchases are still non-transactional and blocked-session progress is not retained; see [review](huss-valley/README.md). |
| `Souls-equal/Golf-Rush` | Refuse unreadable personal-save overwrites; stage chunk writes in alternating banks. | New chunk headers are incompatible with upstream, require more storage, and aren't transactional under concurrency; see [review](golf-rush/README.md). |
| `GlitchHunterCoder/Bloxd-NativeKit` | Fix copied static descriptors and basic primitive conversion; avoid public error-stack broadcasts. | Not a complete intrinsic emulation; global assignments and native edge cases remain; see [review](native-kit/README.md). |
| `kentaki65/Day-night-cycle-v3` | Guard commands, validate time, track emitters and handle large time steps. | Requires explicit admin IDs; visual restoration and runtime behavior unvalidated; see [review](day-night-cycle/README.md). |
| `Souls-equal/christmas-party` | Protect unreadable leaderboards, score updates and pending-score queues in both world versions. | Stricter record validation; queue and multi-key writes remain non-transactional; see [review](christmas-party/README.md). |
| `sulfrox/BoardFormatter` | Preserve CRLF and special UTF-16 code units through formatter wrappers; disable unsafe transformation by default. | Output uses eval; engine behavior and execution scope are unverified; see [review](board-formatter/README.md). |
| `kentaki65/CodeLoader_V2` | Preserve malformed metadata and avoid replacing an unreadable block; clear preset admin. | Dynamic execution and hot reload remain high-risk; see [review](code-loader-v2/README.md). |
| `Tridentify/AutoExe` | Avoid marking unavailable code as executed and retry later. | Direct eval and non-idempotent retries remain high-risk; see [review](auto-exe/README.md). |
| `sulfrox/simple-code-loader` | Do not execute an incomplete program when a source block's data is unavailable. | Dynamic code execution and destructive reload remain; see [review](simple-code-loader/README.md). |
| `Souls-equal/block-pirate_v3` | Guard incremental stat writes and return failure on rejected debits. | Economy remains non-transactional; missing build module and many unreviewed paths; see [review](block-pirate/README.md). |
| `Souls-equal/Better-World-Edit---Bloxd.io` | Default-disable owner access and destructive tool inventory grants; guard shop callbacks. | Editing jobs remain destructive and unverified; see [review](better-world-edit/README.md). |
| `Souls-equal/BloxdBlock` | Preserve unreadable saved projects and include backpack in project persistence. | Concurrent tabs and nested validation remain risky; see [review](bloxd-block/README.md). |
| `Souls-equal/C0NVICT-game` | Guard Arcane and quest saves; limit stale quest, level cache and waypoint problems. | Nontransactional rewards and leveling, blocked rewards and unreviewed systems remain; see [review](c0nvict/README.md). |
| `GlitchHunterCoder/Bloxd-BatchTester` | Correct runner step/test indexing and avoid default broadcast. | Optional modules can loop or allocate heavily; interruption behavior unverified; see [review](batch-tester/README.md). |
| `GlitchHunterCoder/Bloxd-ProxyLogger` | Preserve nonconfigurable accessor results while respecting key proxy invariants. | Not transparent; identity and Map operations differ; see [review](proxy-logger/README.md). |
| `GlitchHunterCoder/Bloxd-BetterError` | Remove global interruption hook, avoid default broadcast, handle common thrown values. | Executes trusted code; interruption detection removed, stack mapping and runtime unverified; see [review](better-error/README.md). |
| `Souls-equal/Tsunami-Game` | Refuse selected malformed records and block equipment actions on unreadable saves. | Original map absent and persistence nontransactional; see [review](tsunami-game/README.md). |
| `kentaki65/PathSnap` | Disable access by default; guard zero segments, selection size and concurrent endpoints. | Destructive writes, callbacks, authorization and native behavior unverified; see [review](path-snap/README.md). |
| `kentaki65/World-Builder-` | Default-disable editing, check configured owners and chunk boundaries; constrain brush inputs. | Destructive edits and other paths unverified; mixed source license notices; see [review](world-builder/README.md). |
| `kentaki65/WorldGenerator` | Fix selected sparse-map collisions, coordinate-array aliasing and invalid sampling. | Map internals changed; not a standalone generator or verified migration; see [review](world-generator/README.md). |
| `EPICOO00000/Bmusic-V2` | Fix selected grid/export, catalog rendering and preview pitch issues. | Exported callbacks, audio and native timing remain unverified; see [review](music-editor/README.md). |
| `polkkang047-jpg/bloxd-texture-pack-generator` | Preserve selected autosaves, render names as text, await IndexedDB commits. | Other imports, persistence paths and compatibility unverified; see [review](texture-editor/README.md). |

Reproducible mock regressions: `NODE_PATH=/path/to/typescript/node_modules node --test scripts/test-improvements.cjs`. Browser regressions: serve `music-editor` and `texture-editor` on ports 8001 and 8002, then run `NODE_PATH=/path/to/playwright/node_modules CHROMIUM_PATH=/path/to/chromium node --test scripts/test-browser-improvements.cjs`. The tests do not use the game or external network.

## User-supplied projects

Experimental variants of the user's own World Code are kept separately from the unchanged originals: [Mine = Power](mine-for-upgrades/README.md), [Peekaboo](peekaboo/README.md), [Paint a Canvas](paint-a-canvas/README.md), [Spider City / Arachnid Kit](spider-city/README.md), and [Lucky's World](luckys-world/README.md). These are narrow fixes with mock tests, not verified complete games. [Verdant Discovery](../user-projects/verdant-discovery/REVIEW.md) has a scoped data review but no modified variant.

## Removed

`GlitchHunterCoder/Bloxd-BCOP` contained only a title and a license, with no implementation or substantive documentation. Its source identity and removal reason remain in `github-repositories/imports.json`; it can be reimported from the recorded upstream commit if needed. No other project has been removed on the basis of an incomplete review.

## Scope still outstanding

This is a first improvement batch, **not** a completed deep audit or improvement of all 57 remaining imports. Many projects remain at first-pass triage only, and these variants do not fix every issue identified in the deeper review.

See [progress.md](progress.md) for a project-by-project status list.
