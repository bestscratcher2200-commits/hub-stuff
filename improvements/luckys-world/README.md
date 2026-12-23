# Lucky's World — experimental journal validation

[`world-code.js`](world-code.js) is a modified copy of the user's [original](../../user-projects/luckys-world/world-code.js), which remains unchanged.

The sparse mined-block journal decoder used `parseInt` without validating the whole index. For example, `1!` was silently read as index `1`, allowing corrupt data to be interpreted as a different record. This variant rejects malformed or noncanonical indexes instead of interpreting them. The current encoder produces canonical lowercase indexes; however, unknown historical journals containing noncanonical indexes will now be rejected rather than migrated. Back up data and test compatibility before use.

Run `node --test scripts/test-luckys-world.cjs`. Mock tests exercise invalid and valid bitmap records, the 109 × 109 spawn-planning coordinate sequence, sample terrain column encoding across revisions, and 160 generated strip-packing cases.

A separate [30-minute deterministic strip-packing run](../../references/lucky-strip-fuzz-report.json) checked 19,218,745 generated valid run grids and 15,224,305,008 expanded cells without an observed mismatch. Reproduce with `node scripts/fuzz-lucky-strip.cjs 1800 references/lucky-strip-fuzz-report.json`. It compares generated strip rectangles to their input runs in memory, not to native block placements or terrain generation, and it does not cover invalid input plans or all possible cases.

These tests do not test Bloxd's database, generation, block writes, game balance, multiplayer, or restoration of actual saves. The original itself says native acceptance is pending. Use a separate test world.
