# AutoExe — experimental unavailable-source guard

This derivative of [Tridentify/AutoExe](../../github-repositories/Tridentify/AutoExe/) at `4d5b212031e84dbbbf20387093361506683985e5` retains the [AGPL-3.0 license](LICENSE); upstream remains unchanged. The code is extracted from the README into [`world-code.js`](world-code.js).

A mock reproduces the original recording an execution when source text is unavailable (`eval(undefined)` returns normally). That prevents its documented retry-on-tick pattern from trying again. This variant returns `null` without recording execution when the block type or its text is unavailable/non-text; readable empty code still records an execution. Thrown code is not recorded. Run `node --test scripts/test-auto-exe.cjs` for six Node VM mocks.

This **does not sandbox or authenticate code**: it uses direct `eval` and runs mutable board/code-block text with the loader's authority. Use only blocks controlled by trusted owners. A throwing program can already have changed the world before retry, so retries can duplicate effects. `null` indicates several different no-execution cases; block/chunk reads, engine APIs, native interruptions, concurrency and side effects are unverified. The execution log is only in memory and disappears on reload. Avoid combining it blindly with other global definitions. No live Bloxd test was performed.
