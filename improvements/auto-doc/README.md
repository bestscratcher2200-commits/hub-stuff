# Bloxd-AutoDoc — experimental probe guard

This partial Apache-2.0 derivative of [GlitchHunterCoder/Bloxd-AutoDoc](../../github-repositories/GlitchHunterCoder/Bloxd-AutoDoc/) at `d6103ad46ab5900c485ddfef41b7da56a3cbb1f3` leaves the original unchanged. The upstream author marks the project paused due to incomplete type discovery.

The original invokes its target function repeatedly with fabricated arguments, including 1,000 arguments. The variant refuses to invoke a target unless constructed with `{allowUnsafeCalls: true}`, and handles selected unexpected error shapes, including null and hostile thrown values, without secondary exceptions. It also escapes function names used in regexes. Six VM tests run with `node --test scripts/test-auto-doc.cjs`, using disposable fake functions only.

**The opt-in is not a sandbox. Never probe a real world API or a function with side effects.** A probe can mutate data, allocate memory, send messages, or disrupt a world even with invalid arguments. Error messages are implementation-dependent; the guesses about arity and types can be wrong, and some successful returns/throw types are mishandled. The project remains incomplete and has not been tested in Bloxd.
