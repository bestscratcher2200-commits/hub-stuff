# Bloxd-Transpiler — focused tokenizer guards

This partial Apache-2.0 derivative of [GlitchHunterCoder/Bloxd-Transpiler](../../github-repositories/GlitchHunterCoder/Bloxd-Transpiler/) at `4fcfbb6fb3c016641262c7bccf4c0e6479e90cd4` retains the engine and example grammar files; the original remains unchanged. The upstream author explicitly says the project is paused and recommends against using it.

A VM mock shows the original discards regular-expression flags when making sticky token regexes and can loop indefinitely when a token matches zero characters. The variant preserves non-stateful flags while using sticky matching, and throws if a token match is empty. `node --test scripts/test-transpiler.cjs` runs six focused tests, including a VM-time-limited reproduction of the original stall.

These changes **do not make the transpiler complete, safe, or semantically correct**. The sample grammars, parser memoization and context actions, left recursion, grammar performance, indentation, generated code, regex complexity and Bloxd compatibility remain unreviewed. A non-empty regex can still be very slow; do not parse untrusted grammars or execute converted code without independent review. No live Bloxd test was performed.
