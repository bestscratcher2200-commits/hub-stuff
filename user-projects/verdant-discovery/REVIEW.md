# Verdant Discovery — scoped review

The supplied World Code is a terrain generator, not a confirmed complete game. Its header says it has not been executed natively. It uses an isolated reservation around x=52000, z=-52000 and stores edit ownership in lobby data; it can generate blocks and affect a world. Use a separate test world and backups.

`node --test scripts/test-verdant.cjs` checks mocked edit-ownership persistence across a reload and tile edges, bounds, one failing storage write, and representative malformed records. A 600-second deterministic in-memory run of `scripts/fuzz-verdant-edit-codec.cjs` completed 189,401 bitmap roundtrips and 1,895 neighbor-ownership checks with no observed failure. See [the recorded run](../../references/verdant-codec-fuzz-report.json).

These checks do not simulate the native database, its quotas, a crash between individual writes, chunk loading, multiplayer timing, actual terrain generation, fauna, presents or live-game behavior. No claim of full correctness or in-game validation is made. The original was not modified as part of this scoped review.
