# ProtoTree — review only

The original [Bloxd-ProtoTree](../../github-repositories/GlitchHunterCoder/Bloxd-ProtoTree/) is pinned at `d434ecd6fdfef73a13e708d770a0d5119fb58e3b` (Apache-2.0). The author marks it paused. No derivative is provided: its core behavior changes the global object's prototype and deletes configurable global properties, so a small patch would not make it safe or demonstrate the claimed interception model.

The five characterization cases in `node --test scripts/test-prototree-review.cjs` run the original in disposable Node VM contexts, not Bloxd. They show that a nonconfigurable own global and a lexical binding bypass the prototype handler; an empty handler hides normal globals; the boot branch can hide lookups until a `Date` lookup; and wrapping a primitive throws. To make timing deterministic, these tests substitute `Date.now`. This does not establish behavior across engines.

Do not use the original as a sandbox, access-control mechanism, or on a live world. Node VM is used only to isolate these trusted experiments; it is not a security boundary for untrusted code. Constructor failure or partial global modification has no restoration path, and the callback machinery, identity, descriptors, and compatibility remain unreviewed.
