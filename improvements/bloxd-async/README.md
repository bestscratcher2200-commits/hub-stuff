# Bloxd-Async CustomPromise — partial microtask review

Apache-2.0 derivative of `modules/CustomPromise.js` from [GlitchHunterCoder/Bloxd-Async](../../github-repositories/GlitchHunterCoder/Bloxd-Async/) at `6f9ce0b7f674c5a0ce38fae7c31e425b9086447d`. The scheduler and other upstream modules are not copied here.

The local queue snapshots each batch so nested tasks survive, rejects non-function callbacks, isolates/logs ordinary callback errors so one task does not terminate its worker, and makes `allKeyed` create own data properties for keys such as `__proto__`. Four focused isolated tests run with `node --test scripts/test-bloxd-async-microtask.cjs`; the aggregate improvements suite tests nested scheduling.

**This globally replaces `Promise` and `queueMicrotask` and is not a standards-compliant implementation.** Ordinary thenables are not assimilated, timer/order and exception semantics differ from JavaScript microtasks, and scheduler interruption, queue size, starvation, and native Bloxd behavior are unverified. The external `TS` scheduler is required and may itself execute work without a bound. Logging an error does not reverse side effects. Avoid integrating it into a world that uses other libraries without a full compatibility review.
