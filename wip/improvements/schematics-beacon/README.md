# Schematics beacon — scoped cooldown fix

This code-block variant derives from `beacon_code.js` in [sulfrox/bloxd.io_schematics](../../github-repositories/sulfrox/bloxd.io_schematics/) at `32ca134c989400a72a86cf1b9e3d647f9eb26a69`, retaining its [MIT license](LICENSE). The original import and all `.bloxdschem` files are unchanged.

The original initializes the last-activation time to zero, so a first use during the first ten seconds of the API clock can be rejected. The variant recognizes a missing previous activation, scopes cooldowns by position, fails closed on an invalid clock, and records the cooldown only after the particle call returns. Five mocks run with `node --test scripts/test-schematics-beacon.cjs`.

The cooldown is in-memory, can grow with used positions and is reset on reload; a backwards clock can block a position until time catches up. If a particle call produces an effect and then throws, retry can duplicate it. The effect requests 3,600 particles, so native rate limits, performance, API semantics and display must be tested in a disposable world. Other files and binary schematics have not been fully reviewed or validated as importable. The repository's book-password door example should not be treated as a secure access-control system: its sample password is in code, and its inventory and world-write behavior is unverified. No live Bloxd test was performed.
