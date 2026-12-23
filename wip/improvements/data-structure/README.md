# Bloxd-DataStructure — experimental benchmark fix

[src.js](src.js) is a modified copy of [GlitchHunterCoder/Bloxd-DataStructure](../../github-repositories/GlitchHunterCoder/Bloxd-DataStructure/) at `e9da9831368748e2f8208aefd1c404d5efedf162`; [Apache-2.0 license](LICENSE). The original is unchanged.

In a nested `benchmark.run`, upstream resets the active counters and disables outer recording when the inner run finishes. This variant uses separate recording frames, restoring the outer frame even if an inner operation throws. **Outer counts exclude interactions inside the nested benchmark.** It also avoids building a debug log when debug output wasn't requested; debug runs can still allocate an unbounded log.

`node --test scripts/test-data-structure.cjs` covers those changes with Node mocks. The test additionally executes the upstream README's LRU example and finds that an evicted key remains accessible because eviction doesn't remove its hash-map entry. The upstream example is therefore **not a correct LRU implementation**; the example is not fixed by this source variant. Other examples and complexity claims have not been independently verified. Raw node access bypasses the counters, the ledger grows with allocations, state mutations persist between runs, and custom cost callbacks can have side effects. No Bloxd testing was performed.
