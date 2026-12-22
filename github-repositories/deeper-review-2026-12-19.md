# Deeper review: callbacks, schedulers and cutscenes

The first four sections cover selected projects, not all originally imported repositories; additional focused reviews follow. It combines source inspection with controlled local tests on the pinned files in [imports.json](imports.json). No code was run in a live Bloxd world, and no upstream code was changed. Mock tests demonstrate behavior under their stated assumptions, not live-game compatibility. Node's `vm` here provides an isolated test context, **not a security sandbox for hostile code**.

Current behavior documented below should not be interpreted as an assessment of the authors or their latest versions; the findings apply to the pinned snapshots only.

## 1. `kentaki65/bloxd-eventListener` — useful pattern, integration hazards

**What it does:** turns global Bloxd callbacks into per-player/per-mob listeners. Listeners have priorities and an option to run once.

**What worked in a mock:** a higher-priority `jump` listener ran first, and a non-throwing `once` listener ran only once.

**Findings:**

- The installation loop assigns new functions to `globalThis` for many callback names. An existing `onPlayerJump` in the mock was replaced, not composed. **Why it matters:** another mod's callback can stop firing depending on load order.
- Dispatch invokes callbacks without an error boundary. In a mock, a throwing high-priority listener stopped a later listener. A throwing `once` listener remained registered and threw again on the next event because removal occurs after invocation. **Why it matters:** one broken listener can suppress other listeners, including cleanup or prevention logic.
- The `effect` adapter ignores listener return values. In a mock, an effect listener returning `"preventEffect"` produced `undefined` from `onPlayerPotionEffect`. The [official callback snapshot](https://github.com/Bloxdy/code-api/blob/e2c21ac77c5a7dae61b4fcf644092311b8611f0f/CALLBACKS.md) documents `"preventEffect"` as a cancellation return. The adapter does not advertise support for effect cancellation, so this is a **missing capability**, not proof that its documented event contract promised one. **Why it matters:** a user must not assume returning that value from an event listener cancels the effect.

**Recommendation:** promising as a design reference, but don't drop it into an existing world unmodified. Define one callback owner; specify propagation rules per event; isolate errors and remove `once` listeners even if they throw. Check cleanup on player leave and in-game callback payloads separately.

## 2. `bulebrainbrand/bloxdio-asyncChain` — timing and runaway work

**What it does:** creates a Promise-like chain and implements timeouts/intervals with a queue driven by the global `tick`.

**Finding:** the tick loop runs all entries due at its captured `now`; an interval schedules its next occurrence before invoking the callback. With a mocked clock fixed at zero and a zero-delay interval, the local test timed out because the tick did not terminate; the callback ran repeatedly. **Why it matters:** a fixed/coarse clock or invalid interval could monopolize execution. This test does not prove how Bloxd's actual clock behaves during a tick.

**Recommendation:** validate a positive minimum interval; impose a per-tick task budget, queue cap and cancellation; integrate with other `tick` users. Test accurate timing and interruptions in the target engine.

## 3. `GlitchHunterCoder/Bloxd-Async` — flexible queue, no explicit work budget

**What it does:** schedules generators and includes timeout, interval and channel helpers.

**Finding:** the scheduler's `tick` walks tasks until it returns to the sentinel, and adding a task places it after the current cursor. In a finite mock, one task added a successor repeatedly and **100 tasks ran in one tick**. **Why it matters:** code that continually adds ready work can exceed a game's work budget instead of deferring the work. The test deliberately stopped at 100; it does not establish live-world timing or prove all uses are unsafe.

**Recommendation:** bound task steps/time per tick, cap queued work, define error isolation/cancellation, and test fairness and task creation during callbacks. Keep this separate from the other asyncChain project: these are two different schedulers.

## 4. `KingCobraTheGreat/cutscenes` — camera reset and default handling

**What it does:** converts camera keyframes to a path and schedules a return to the default camera.

**Findings using transpiled TypeScript and mocked camera/timer APIs:**

- A transition with `hold: 0` produced `holdMs: 200` because the code uses `transition?.hold || 200`. The [official camera documentation snapshot](https://github.com/Bloxdy/code-api/blob/e2c21ac77c5a7dae61b4fcf644092311b8611f0f/CLIENT_OPTIONS.md) describes an omitted hold as zero. **Why it matters:** a caller can't request an explicit zero-length hold through this helper.
- Starting two cutscenes for the same player leaves both reset timers active. In a mock, invoking the first timer after starting the second changed the camera sequence from `path`, `path` to `default`. **Why it matters:** a prior cutscene can interrupt a newer one. The mock does not prove the behavior of the author's external timer plugin or actual gameplay timing.

**Recommendation:** use a nullish fallback for explicit zero, and track a per-player cutscene generation/token or cancel previous reset timers. Also test player leave, interrupted scenes, and interaction with other camera controllers.

## Other confirmed checks

- **Task Scheduler:** one-shot function executed twice in a mock due to `switch` fallthrough.
- **PathSnap:** the isolated coordinate-key expression maps `(0,0,0)` and `(1024,0,0)` to the same key. A real build is affected only if colliding positions are encountered in that operation.

## Reproduce

From repository root, with Node.js installed:

```sh
node --test scripts/test-import-reviews.cjs
```

Eight characterization tests passed locally. They intentionally assert current behavior, including bugs; **a passing test is not an endorsement**.

The cutscene test additionally uses TypeScript 5.9.3 to transpile the source. This dependency was installed into temporary `/tmp` storage, not committed. To reproduce in an environment where npm is available:

```sh
npm install --prefix /tmp/bloxd-review-deps --ignore-scripts --no-audit --no-fund typescript@5.9.3
NODE_PATH=/tmp/bloxd-review-deps/node_modules node --test scripts/test-cutscenes-review.cjs
```

Both cutscene mock tests passed. An initial attempt with TypeScript 7.1.2 could not call the old `transpileModule` API; the recorded successful run uses 5.9.3. Transpilation is not type-checking, and mocked plugin timers are not the real plugin.

## Additional focused browser and utility checks

These are characterization tests on pinned snapshots, not fixes, full audits, or live Bloxd.io tests. Known-bad behavior is intentionally asserted to preserve a reproduction. Tests use synthetic files and block all nonlocal browser requests. Results can differ with a different browser, viewport, or game API.

### `EPICOO00000/Bmusic-V2` (Blockwave)

- **Data-loss risk:** the UI displays “Saved locally,” but a browser test cleared a nonempty pattern and reloaded the page; the original initial pattern returned, not the cleared pattern. Do not rely on local persistence without independently saving exported code.
- **Playback/export mismatch:** after adding four steps to the default 16 and adding a note on step 20, the exported event was at 2,591 ms while the export's bar is fixed at 16 steps. Running its generated code with mocked `api.now`/`broadcastSound` for 10 seconds produced zero notes for that event. This demonstrates the issue in that mock, not actual game execution. The browser test uses a synthetic click because of the overlapping layout below.
- **Grid overlap at tested viewport:** at 1280 × 900, the step-20 button is physically covered by a button in the next track, preventing normal Playwright pointer clicking. Other layouts were not tested.
- **Controls not reflected in export:** changing note duration and swing produced byte-identical exported code in the tested initial pattern. This does not establish whether the controls affect all preview behavior.

### `polkkang047-jpg/bloxd-texture-pack-generator`

- **Data-loss risk when changing packs:** the debounce callback saves whichever pack is active when it fires, rather than the pack edited when scheduled. In Chromium, paint in pack A and switch to pack B before 250 ms: IndexedDB still contains A's pre-edit state. The test switches immediately with a DOM click for determinism; practical timing depends on the device.
- **Autosave setting misleading:** unchecking the settings control did not prevent a subsequent edit being written to IndexedDB; after reload it was checked again. Do not treat the control as a working persistence/privacy switch. The test does not assess every settings control.
- External JSZip and Three.js are referenced through a CDN; without those scripts, ZIP functionality and 3D preview are unavailable. The above tests deliberately block external network, but do not test ZIP/3D behavior.

### `kentaki65/WorldGenerator` selected utilities

- `RLEChunkContainer.getRLECoords()` reuses one mutable coordinate array. Consumers collecting the generator via `Array.from()` get repeated references to the last coordinates; copying each yielded array avoids that behavior. No existing usage was found in the imported `procgen/src`, so this is an API/latent issue, not evidence that current generated worlds are corrupted.
- `WeightedDistribution` checks `weight <= 0` but accepts `NaN`, producing NaN cumulative probabilities; the sample example falls back to the last item regardless of the mocked random value. Real impact depends on callers supplying invalid numeric weights.
- A clean `npm ci --ignore-scripts` in a temporary copy followed by `tsc --noEmit -p procgen/tsconfig.json` passed. This establishes TypeScript compilation only; dependencies and actual generated worlds were not audited. Generated `output.js` was excluded from our import and the project was not exercised in-game.

### `GlitchHunterCoder/Bloxd-Async` additional checks

- The optional `CustomPromise.js` replaces global `Promise` and `queueMicrotask`. In a scheduler mock, a microtask that schedules another microtask causes the nested callback to be dropped when the queue is reset. Generic thenables are also fulfilled as objects rather than assimilated as native `Promise.resolve` would do. These are compatibility concerns when this optional module is installed, not claims about an unmodified runtime.

### Reproduction

```sh
node --test scripts/test-import-reviews.cjs
# Install TypeScript 5.9.3 separately, then point NODE_PATH to its node_modules:
NODE_PATH=/path/to/node_modules node --test scripts/test-worldgen-review.cjs scripts/test-cutscenes-review.cjs
# Serve the two pinned source folders locally on ports 8001 and 8002, respectively.
# Install playwright-core separately and provide a compatible Chromium executable:
NODE_PATH=/path/to/node_modules CHROMIUM_PATH=/path/to/chromium node --test scripts/test-browser-reviews.cjs
```

Chromium in the review environment also required NSS shared libraries on `LD_LIBRARY_PATH`. The browser tests do not modify the imported projects and do not require external services.

## Further characterization: simple-utils and shop helper

### `owcer/simple-utils`

- The `stp` v2 polyfill loses a zero-delay timeout scheduled inside another timeout: the callback appends to the array currently being iterated, and that array is then deleted. A fake-clock test confirms the inner callback never runs over ten simulated ticks. Its `queueMicroTask` function also never invokes its argument in the mock. These tests concern the documented polyfill, not native browser timing.
- `sbr` v1.5 samples chunk-loaded status by stepping 32 blocks starting from the region minimum, not from chunk boundaries. With a *mock* chunk boundary at x=32 and range x=31..32, it tests x=31 only and returns `true` even when the adjacent mock chunk is unloaded. Actual game chunk dimensions, loading and placement behavior were not verified here, so this is a conditional integration risk, not proof of a live-game failure.
- A separate time-bounded differential fuzzer compares `bta` cuboid output with an in-memory block oracle across randomized regions and block patterns; see `bta-fuzz-report.json` for live progress and the final state. This validates only generated small cases under a loaded-chunks mock. It is not an in-game test or exhaustive proof. The original documented example also uses `x+8` for its final Z coordinate; users should check the intended region.

### `owcer/Bloxd-Shop-API-Docs` (`ats.js`)

- A mocked trade with a randomly chosen cost of one coin and a 1–10 coin range was rejected for a player with one coin because the check uses the range maximum. This confirms the earlier static observation.
- Two separate costs using the same item are checked independently instead of summed. In a mock where insufficient removal takes only the available amount, a player with five coins receives the reward for a trade specifying five coins twice. Actual `removeItemName` behavior on an insufficient inventory was not established by the referenced API description; **do not assume the mock establishes live-game exploitation**. Test transaction semantics in an isolated world before relying on the helper.

Run the standalone tests with `node --test scripts/test-simple-utils-review.cjs scripts/test-shop-review.cjs`. These assert observed edge cases rather than corrected behavior. Official API descriptions used during review were pinned to `Bloxdy/code-api` commit `e2c21ac77c5a7dae61b4fcf644092311b8611f0f`.

The `bta` differential fuzzer completed its full 40-minute run (13:42:46–14:22:46 UTC): **9,869,013 generated cases and 423,315,491 voxel comparisons, with zero discrepancies** in the loaded-chunk mock. This result applies only to the tested small random regions and in-memory oracle; it does not establish correct game integration, unloaded-chunk behavior, or correctness outside the generated input distribution. The complete counts and run timestamps are in `bta-fuzz-report.json`. To repeat for 40 minutes: `REVIEW_MINUTES=40 node scripts/fuzz-block-conversion.cjs` (this overwrites the report).
