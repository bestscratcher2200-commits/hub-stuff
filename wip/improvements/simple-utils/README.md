# simple-utils — focused SBR chunk precheck patch

This partial variant extracts the `sbr v1.5` code from [owcer/simple-utils](../../github-repositories/owcer/simple-utils/) at `fdd428481be21e2290300eb840f3a6310e363703`, preserving its [CC0 license](LICENSE). The upstream files remain unchanged. Only its chunk precheck is modified; the extracted file deliberately omits the example global `tick` assignment. Integrators must call `sbr.tick()` from their existing tick callback.

The original scans from the selection's minimum coordinate in steps of 32, so a selection such as x=31..32 probes only x=31 and can miss an unloaded adjacent chunk. This variant checks each intersecting 32-unit chunk, including negative coordinates and reversed endpoints, and rejects non-integer or unsafe coordinates. Each probe is inside the requested box. `node --test scripts/test-simple-utils-review.cjs scripts/test-simple-utils-sbr.cjs` reproduces the original miss and checks 3,000 deterministic mock boxes against an independent per-coordinate reference.

**Limitations:** The 32×32×32 chunk assumption is inherited and not confirmed against live Bloxd. Chunk loading can change after the check, API calls may throw or have different signatures, and very large ranges may make the check expensive or exceed a tick budget. The rest of SBR—including destructive world writes, queues, copying, special block data, errors, rate limits and interruption recovery—has not been established correct. A chunk check is not a transaction. No live test was performed; use a disposable world and backups.

The upstream files remain unchanged; the other simple-utils utilities are not modified.

## STP timer variant

[`stp.js`](stp.js) separately extracts the unminified STP v2 timer and omits its example `tick` replacement. Call `setTimeout.t()` from your own tick if deliberately using it. It avoids discarding zero-delay callbacks scheduled while the current bucket is being processed, implements the previously inert `queueMicroTask` as a deferred timer, and logs callback errors through `api.log` rather than broadcasting them. `node --test scripts/test-simple-utils-stp.cjs` covers four mocked scheduling cases.

**Not a standards-compliant timer or microtask implementation:** `queueMicroTask` is not the standard `queueMicrotask` and does not run at JavaScript microtask checkpoints. Timing and catch-up are approximate, callback ordering differs from browser/Node behavior, and no live-engine timings are verified. It replaces global timer names and may conflict with other code. String callbacks still execute via `eval`; never pass untrusted strings. Queue growth, exception behavior under interruption, huge/negative delays, system clock jumps, and compatibility with other scheduling systems remain unreviewed.

## BTA scan-origin warning

A focused mock shows upstream BTA returns coordinates **relative to the minimum scan corner**, not absolute world coordinates. Passing that output straight to SBR will therefore target offsets near world origin unless they are translated first. For example, for integer corners `a` and `b`, add `Math.min(a[i], b[i])` to axis `i` of both corners in every output cuboid before using world coordinates. This is a characterization, not a modified BTA; check the original source's `Math.floor` behavior for non-integer input. Its documented example also uses `x+8` as the upper Z coordinate, so check the intended selection before running it.
