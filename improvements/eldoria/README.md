# Eldoria — experimental player-save protection

This partial derivative is based on [Souls-equal/Eldoria](../../github-repositories/Souls-equal/Eldoria/) at `098ca0fb262302d3caee0b00d8f60e9aabbfda59`, under the included [Apache-2.0 license](LICENSE). Imported upstream files remain untouched. [`world-code/worldCode.js`](world-code/worldCode.js) is the generated bundle; the readable source tree and build tool are included.

## Changes

The original's database helper returns the same fallback for an absent value and a thrown read. It creates a fresh character and can save it over the unreadable record. Corrupt JSON is also intentionally replaced by the original. The variant blocks player saving for the entire session on a thrown/missing API read or a malformed, empty, or array-valued existing record, and warns that session progress will not be saved. Rejoining retries from storage. This changes original recovery behavior: owner-assisted recovery may be needed, and `/eld wipe` in a blocked session will not write over the record. Valid but semantically damaged objects are not comprehensively validated. Failed writes leave the session dirty so a later nonforced save can retry.

Run `node --test scripts/test-eldoria-save.mjs` for four targeted tests of the generated bundle using a locally adapted upstream mock harness. In a temporary copy, upstream build consistency passed; the **unmodified** upstream test suite passed 56/57 because one test explicitly expects replacing corrupt data, the behavior this variant deliberately changes. Replacing only that expectation with preservation yielded 57/57. The adapted suite is included and can be rerun with `node --test improvements/eldoria/tests/*.test.js`. These are mock checks, not live database or game validation.

Progress earned while saving is blocked is deliberately not persisted. A failed final save can still be lost when a session ends; successful-looking writes can fail silently; other systems and lobby persistence were not comprehensively reviewed. The game can build structures in-world: use a separate backed-up test world and check the [original setup](../../github-repositories/Souls-equal/Eldoria/README.md).
