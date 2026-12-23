# Selected review notes

Review date: 2026-12-19. Scope is restricted to the files and checks stated below; no in-game runs. Retaining material is not an endorsement. All other imports are pending review.

## Bloxd-Task-Scheduler — `8909598da6378452d0e720df357b3b187dc26ab3`

In `World_Code.js`, `case 0` in `tick()` has no `break` and falls through to `case 1`. A Node `vm` test with a stub `api` scheduled one one-shot callback and invoked `tick()` 30 times: the callback ran **twice**. It also defines the global `tick`, so it can conflict with other World Code; the queue has no explicit maximum. This is an isolated mock test, not a Bloxd test. Don't use the scheduler unmodified for rewards, block placement or other non-idempotent work.

## simple-utils — `fdd428481be21e2290300eb840f3a6310e363703`

The `bta.md` example's upper position uses `x+8` for the Z coordinate; likely a typo for `z+8`, but verify intended bounds before use. Its scan repeatedly yields while a chunk is unavailable, with no explicit timeout in the inspected loop. Review job budgets and cancellation before running on large regions. A focused BTA mock also shows output cuboids are relative to the minimum scan corner, so directly feeding them to a world-coordinate writer targets a different location unless translated.

Additional focused mocks reproduce SBR missing an adjacent unloaded chunk across a 32-unit boundary and STP losing a nested timeout and failing to invoke its microtask callback. The [partial extracted variants](../improvements/simple-utils/README.md) address those narrow cases. Real chunk geometry, destructive edits and approximate timer behavior remain unverified.

## bloxdio-asyncChain — `5ec2fcdb363ea14d03252d9623b4acbf0e679fa4`

`code.js` installs `tick` and implements its own timeout queue; the tick loop processes all currently due entries without an explicit per-tick cap. Review composition, timing, cancellation and resource limits before integration. Static inspection only.

## BloxdStudio — `31c080c8c1d5a0673ea54e89d6e09ca7a307de59`

The included `core/schematic-handler.js` encodes JSON as Base64. This alone does **not** establish compatibility with Bloxd's binary `.bloxdschem` format; the README's format claims have not been validated. `index.html` is a download landing page, not evidence of a working editor. Upstream installer binaries were not imported or executed. A [partial Base64 JSON variant](../improvements/bloxdstudio-json/README.md) fixes a Unicode `btoa` failure, but neither variant has been validated against native schematics.

## AutoExe — `4d5b212031e84dbbbf20387093361506683985e5`

The example in `README.md` obtains text from a code block or board and passes it to `eval`. This executes the source as code, not data; use only blocks controlled by trusted world owners and review callback composition. A mock reproduces unavailable code being marked executed, blocking retries; the [partial derivative](../improvements/auto-exe/README.md) guards that case but still runs mutable source and can repeat partial effects. No game test.

## CodeLoader_V2 — `be6f0f8571836150f7252324f659fe81b442a704`

In `maincode.md`, `loadCode` reads shared code-block text and runs `eval(codeText)`. The function name `sandboxRequire` does not establish an isolation boundary: the evaluated code has access to `globalThis` in the same JavaScript environment. Loading a block that an untrusted person can edit is unsafe. A focused mock also reproduces overwriting malformed metadata and replacing an unavailable block; a [partial derivative](../improvements/code-loader-v2/README.md) guards those cases, but execution and reload remain high-risk.

## simple-code-loader — `1a58bae50b4a34fb72a5fa103234640ad0e4b14c`

`world code.js` concatenates code-block text, evaluates it indirectly, deletes/replaces callback globals and installs a global `tick`. These operations have significant trust and integration implications. Use trusted blocks only and test callback ownership and reload behavior in a disposable world. Static inspection only.

## PathSnap — `892224595ffc0e5ef164c9ea34d088016077b746`

The placement deduplication key in `src/maincode_ENG.js` masks each coordinate with `1023`, so coordinates that differ by multiples of 1,024 can collide. A local arithmetic check confirmed `(0,0,0)` and `(1024,0,0)` produce the same key; whether this affects a specific build depends on its extent. The placement code catches and suppresses `setBlock` errors, so failed writes may be hard to notice. No live-world test or full audit.

## BloxdStorage — `f4b7982c3a5aa7d402953c16a2472b1d1d46cf7b`

A focused in-memory mock (`node --test scripts/test-bloxdstorage-review.cjs`) reproduces reverse execution of queued writes and a false collision-exhaustion error when the tick budget runs out partway through a scan. Reads from fully occupied buckets also report a capacity error rather than a missing value. A separate [experimental variant](../improvements/bloxd-storage/README.md) changes FIFO ordering and resumes scans. This is not an engine or persistence test: the original can place chests in a fixed region and overwrite unmarked blocks, and operations are not transactional. Do not test against an important world.

## plant-growing-system — `3698620712b0370ccaff60b1db3147e927cf2ab3`

The original clears a player's inventory in `onPlayerJoin`, writes every notified player block change, and repeats a growth stage before later clearing mature metadata. The first and growth sequence are reproduced in a mock (`node --test scripts/test-plant-growing.cjs`). A separate [experimental variant](../improvements/plant-growing/README.md) removes the inventory clear, scopes writes to configured plants and adjusts the queue. The replacement still writes plant blocks in a before-commit callback and does not recover queued jobs after reload, so it needs in-game validation in a disposable, backed-up world.

## bloxd-eventListener — `712b786c5f5c84b4c655f1c5d6d7f7083e8d27ca`

A local mock (`node --test scripts/test-event-listener.cjs`) shows the original returns `false` for unhandled commands, returns `null` for ordinary chat and skips attempted-death listeners when the attacker is unknown. The [callback reference](https://github.com/Bloxdy/code-api/blob/main/CALLBACKS.md) states any non-undefined command return prevents native commands and a null chat return suppresses broadcast. A partial [variant](../improvements/event-listener/README.md) changes those cases and fixes listener mutation during dispatch; it still overwrites numerous callbacks and is not an in-game validation.

## Bloxd-DataStructure — `e9da9831368748e2f8208aefd1c404d5efedf162`

Nested benchmark runs in the original overwrite the outer counters and turn off its recorder; a focused Node test reproduces this. The upstream README's LRU example also returns an allegedly evicted key because it leaves its map entry behind. See `node --test scripts/test-data-structure.cjs` and the [partial benchmark variant](../improvements/data-structure/README.md). Other examples, complexity claims and live Bloxd behavior remain unverified.

## Bloxd-InfiniteMemory — `b5fc6e102968e9f52000d883a423c26d93075782`

Node tests show numeric cell addresses 1,000,000 and 1,000,001 map to the same original cell, and a raw binary NaN payload is normalized when stored as a floating-point number. Bit operations also use 32-bit shifts. An explicitly [incompatible experimental rewrite](../improvements/infinite-memory/README.md) uses integer indexing and raw bit strings; see `node --test scripts/test-infinite-memory.cjs`. It cannot recover or migrate ambiguous original state automatically, and actual Bloxd memory capacity remains unknown.

## NO EXIT — `55550199a3f96f86cb9b7a2d1544633aeff08e32`

A focused mock shows that although thrown record reads are protected, malformed stored values are converted to zero and can later be overwritten by a new score. A separate [source and generated-bundle variant](../improvements/no-exit/README.md) refuses to overwrite invalid existing records. Its two focused tests and the upstream 111 source plus 111 generated-bundle mock tests passed in a temporary build checkout. No live game or native persistence test was performed; the original map templates are not supplied.

## Eldoria — `098ca0fb262302d3caee0b00d8f60e9aabbfda59`

The original player DB helper treats a thrown read like absent data, and its normal corrupt-save recovery intentionally replaces unreadable JSON with a fresh character. Failed writes also clear the dirty flag. A focused [variant](../improvements/eldoria/README.md) blocks saving for an unreadable session and preserves dirty state after failed writes. Four generated-bundle mock tests cover the changed behavior. The original 57-test suite has one intentional expectation conflict; changing that single expectation to preserve the broken save yields 57/57. Native DB, game logic, and lobby data were not fully reviewed.

## Aura RNG — `e43ad1bf748a8e22d9c5864bd5a73ffa2efafd5b`

Focused source tests reproduce a thrown money read overwriting a saved balance with zero in fallback mode, and a thrown discovery read replacing the existing collection with the next discovery. A separate [variant](../improvements/aura-rng/README.md) blocks writes to keys after read errors for the session and avoids initializing persistent currency from failed balance/migration reads. Three targeted mock tests and 51 upstream tests passed; generated bundle consistency was checked. This is not an audit of the economy, inventory, other storage failure modes, or a live Bloxd test. The root `Aura-RNG.js` remains the original upstream bundle.

## Huss Valley — `2900f53d1b3dafd931906eaf7319ff03658e24b2`

Focused source mocks reproduce initialization of persistent score from zero after a failed score read, and loss of old skin ownership after a failed skin read followed by a purchase. A [partial variant](../improvements/huss-valley/README.md) blocks those actions for unreadable sessions; four local tests and 78 upstream tests passed against mocks. Native currency, transactionality and broader gameplay remain unverified.

## Golf Rush — `026b23e1d034019dfb73faf25d78424f65ccd396`

Focused source mocks reproduce an unreadable personal-map archive being replaced with an empty archive and an unreadable personal best being replaced by a worse result. The [experimental variant](../improvements/golf-rush/README.md) refuses these writes and stages long records in alternating banks before switching headers. Eight targeted tests and 159 adapted upstream tests passed with mocks; build consistency was checked. The new chunk headers are incompatible with upstream and consume additional storage; this is not a transaction or a concurrency guarantee. A 3,600-second single-writer fault-injection mock completed 74,524,977 cases without discrepancy under its documented assumptions. Native persistence, other storage paths and gameplay remain unverified.

## Bloxd-NativeKit — `39c6986b034218a0bba12b07b5c3b7b887c06435`

A Node VM mock shows `convertNative(Number)` puts descriptor objects where methods should be, so e.g. `isFinite` is not callable; construction failures are broadcast with stack traces. A [partial derivative](../improvements/native-kit/README.md) fixes the tested Number/String conversions and propagates errors without broadcasting. It is not a general intrinsic emulator, and other built-ins and Bloxd behavior remain unverified.

## Day-night-cycle-v3 — `dadb5cf53aa8b49fc8edbe5d932b278d70f4bc85`

A Node VM mock shows any player can issue weather changes. Emitters are also stored without a player-to-emitter mapping or leave cleanup; large ticks discard elapsed time. A [partial derivative](../improvements/day-night-cycle/README.md) adds configurable access, lifecycle cleanup and time handling. Visual restoration and actual runtime behavior remain unverified.

## Christmas Party — `3639a8f3e4e5823a6a7019e69b6bb0fbf718eb07`

An original-source mock reproduces overwriting a carried leaderboard after its read throws. A [partial derivative](../improvements/christmas-party/README.md) guards leaderboard, score and pending-score reads in both world versions. The queue and cross-database writes are still non-transactional; live-game behavior is not established.

## BoardFormatter — `12b8dbccb727fe09e64ddd8568a03350b10e2b8c`

The original board/book/code-block `Autoformat` helpers can emit literal carriage returns inside JavaScript strings, causing syntax errors. The original optional transformation is checked by default and can turn a JavaScript keyword into invalid syntax. The [partial derivative](../improvements/board-formatter/README.md) encodes wrapper strings and makes that mode opt-in; source execution and native Bloxd limits remain unverified.

## simple-code-loader — `1a58bae50b4a34fb72a5fa103234640ad0e4b14c`

An original-source VM mock shows absent block data becomes an empty fragment and a partial program executes. A [partial derivative](../improvements/simple-code-loader/README.md) waits and retries when text is unavailable. It still executes code from mutable blocks with global `eval`, has a destructive reload and is not a sandbox or an authentication system.

## block-pirate_v3 — `56a950ca1253ad0222cacc3e528c9013b1d30c53`

Focused original-source mocks reproduce an existing balance being replaced after a read error and `payMoney` returning success after a write exception. The [partial derivative](../improvements/block-pirate/README.md) guards incremental updates and debit status. Purchases and sales remain non-transactional; several callers ignore money-change failures. Optional world bundling inserted an empty stub for the missing `path` module; this is not evidence of a complete game.

## C0NVICT-game — `79cad46d0ea87c1773b0c5dcfcfd0376fdfd743b`

An original-source mock shows a transient Arcane DB-read exception can lead to default progress overwriting a saved spell profile; failed writes also clear the dirty flag. The [partial derivative](../improvements/c0nvict/README.md) blocks writes for unreadable records and retains dirty state on exceptions. Quest mocks additionally reproduce reset kill counts, malformed-save overwrites, stale quest offers and missing-ingredient crafting; the derivative guards these narrow cases. Blocked rewards are lost; quest rewards and crafting remain nontransactional, and other persistence and gameplay are not audited.

## Bloxd-BetterError — `9d739e930d9aaa124ff7a4a9c6ef6cd6922f45d7`

The source immediately changes the global `InternalError` prototype; a mock shows it fails to load when that nonstandard constructor is absent, and its logger throws if `myId` is undeclared. The [partial variant](../improvements/better-error/README.md) drops interruption interception and default broadcasting while handling common thrown values. It still dynamically executes trusted code, is not a sandbox, and stack mapping needs engine validation.

## Bloxd-BatchTester — `e7270f0432ec576c21f9bf155f32758e58727aec`

A Node mock reproduces the core runner skipping its final step and associating boundary steps with the next test. The [partial runner variant](../improvements/batch-tester/README.md) separates current and next indices. Optional upstream modules include intentional unbounded loops and large allocations and have not been validated against live interruptions.

## Bloxd-ProxyLogger — `1cc2f0adbb38c0a31b24d2efd25fafec5ff2521f`

A mock reproduces a nonconfigurable accessor getter yielding `undefined` instead of its value. The [partial variant](../improvements/proxy-logger/README.md) distinguishes accessor descriptors, but wrapping still changes identity and breaks `Map` method receivers in a mock. This is not a transparent or fully audited proxy.

## World-Builder- — `358c14dc868452a30ad44175bf998b7aff4168c9`

Original-source mocks show unrestricted brush configuration and a chunk-boundary precheck miss. The [partial derivative](../improvements/world-builder/README.md) starts disabled, gates editing on configured IDs, corrects chunk probes and selected brush parsing, and adds brush limits. Large/destructive edits, other paths and native semantics remain unverified. The source header lists AGPL and component licenses despite the repository-level MIT license; consult all notices.

## simple-code-editor — `e10010d0173f8307747ba93663083bc0cf1000b9`

Chromium tests reproduce invalid-regex errors and capture-group replace-all corruption. The [partial variant](../improvements/simple-code-editor/README.md) guards these cases and checks full matches correctly. It does not save work persistently, and regex performance and other editor behavior remain unreviewed.

## BloxdBlock — `b753e6186af7da4d78a7d7036fc884658fd5e51f`

Chromium mocks reproduce an unreadable saved project being overwritten by the default project and backpack entries omitted from saved project data. The [partial variant](../improvements/bloxd-block/README.md) blocks writes after failed/conservatively rejected reads and persists backpack entries. Cross-tab concurrency, nested validation and full editor behavior remain unverified.

## bif — `8c044bbc7254e0f3612ecb16143a943a958f22b9`

Chromium reproduces the original image-paste handler canceling ordinary text paste. The [partial variant](../improvements/bif/README.md) limits interception to image paste outside editable fields. Conversion fidelity and generated World Code are not audited or live-tested.

## Better World Edit — `ab19303d58bba78e41c5d2ceb9cff723ec3e52b3`

Focused mocks show the original Full In One clears a matching display-name player's inventory on join and accepts non-owner shop callbacks that can clear inventory. The [partial derivative](../improvements/better-world-edit/README.md) defaults to no trusted DB IDs, guards World Edit shop callbacks, and requires explicit opt-in for inventory-destructive tool grants. World edits, other tools and real authorization are not audited or live-tested.

## bloxd.io_schematics — `32ca134c989400a72a86cf1b9e3d647f9eb26a69`

A mock shows the beacon can reject its first activation when the API clock is below ten seconds. The [partial variant](../improvements/schematics-beacon/README.md) corrects the narrow cooldown handling. Binary schematics and other examples are not live-tested; the sample book-password door is not established secure.

## Bloxd-Source-Code — `2142a3a5d59798fe62d38b5cfe5f28a1e77a801e`

An original-source mock shows the Mythical Crate can broadcast success when item delivery reports zero. The [partial variant](../improvements/source-code-crate/README.md) validates selected inventory conditions and warns on unconfirmed delivery. It cannot make key removal and rewards transactional; other scripts and live API behavior remain unverified.

## Bloxd-GameEngine — `88eb33059f4b44983a0181cf4780f82a129a2682`

An isolated module mock reproduces nested queued microtasks being discarded. The [partial variant](../improvements/game-engine/README.md) retains them and disables auto-start; activating it still replaces globals and its Promise/scheduler are not standards-compliant or fully tested.

## Bloxd-Transpiler — `4fcfbb6fb3c016641262c7bccf4c0e6479e90cd4`

The author marks this project paused and recommends against use. VM mocks reproduce ignored regex flags and a zero-length token stall; the [partial variant](../improvements/transpiler/README.md) addresses those narrow tokenizer problems without establishing correct translation.

## Bloxd-AutoDoc — `d6103ad46ab5900c485ddfef41b7da56a3cbb1f3`

The paused project calls target functions with fabricated arguments, potentially mutating the world. The [partial derivative](../improvements/auto-doc/README.md) requires explicit opt-in, but does not sandbox calls or guarantee valid type/arity inference. Use disposable mocks only.

## Animation editor — `cf84cb22dfeb395df442ce6562299e54d8ffb06b`

The upstream preview interpolates the long way across some rotation wraps and malformed file imports can partially replace the current animation. The [partial browser variant](../improvements/animation-editor/README.md) addresses selected cases. Generated world code, import parser and in-game behavior remain unverified; imported source excludes upstream images and fonts.

## Shop API documentation / ATS example — `0159c889a9658ce64962d2932c0b8c0093532622`

The example checks repeated costs independently and can grant an item after a partial debit. The [experimental rewrite](../improvements/shop-ats/README.md) aggregates costs and reports uncertain outcomes; native shop callbacks and inventory transactions remain unverified.

## ProtoTree — `d434ecd6fdfef73a13e708d770a0d5119fb58e3b`

[Focused review](../improvements/prototree/README.md): paused global-prototype experiment, not a sandbox. Disposable-VM cases show nonconfigurable and lexical access bypass, hidden globals, and primitive wrapping errors. No derivative provided.

## PathSnap follow-up — `892224595ffc0e5ef164c9ea34d088016077b746`

[Partial variant](../improvements/path-snap/README.md) now defaults to disabled access and addresses zero-length segment coordinates, scan size, and shared endpoint positions. Destructive world operations and integration remain unaudited and unverified in Bloxd.

## WorldGenerator sparse map follow-up — `26ad2b82c185411f3bc3d513694d17566e6e05e3`

The packed-key map aliases selected coordinates 2^20 apart and silently truncates fractional coordinates. The [partial variant](../improvements/world-generator/README.md) uses safe integer string keys with changed internals; complete generator integration and supported world coordinate bounds remain unverified.

## Tsunami Game persistence — `42b90080380166230e295c70a9f98cc4448b80d5`

The [partial variant](../improvements/tsunami-game/README.md) rejects selected records that the original would normalize and overwrite. Five mock tests and the 83 adapted upstream tests pass; the original map and triggers remain absent and persistence is nontransactional.
