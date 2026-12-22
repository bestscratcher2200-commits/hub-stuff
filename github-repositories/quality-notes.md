# Selected review notes

Review date: 2026-12-19. Scope is restricted to the files and checks stated below; no in-game runs. Retaining material is not an endorsement. All other imports are pending review.

## Bloxd-Task-Scheduler — `8909598da6378452d0e720df357b3b187dc26ab3`

In `World_Code.js`, `case 0` in `tick()` has no `break` and falls through to `case 1`. A Node `vm` test with a stub `api` scheduled one one-shot callback and invoked `tick()` 30 times: the callback ran **twice**. It also defines the global `tick`, so it can conflict with other World Code; the queue has no explicit maximum. This is an isolated mock test, not a Bloxd test. Don't use the scheduler unmodified for rewards, block placement or other non-idempotent work.

## simple-utils — `fdd428481be21e2290300eb840f3a6310e363703`

The `bta.md` example's upper position uses `x+8` for the Z coordinate; likely a typo for `z+8`, but verify intended bounds before use. Its scan repeatedly yields while a chunk is unavailable, with no explicit timeout in the inspected loop. Review job budgets and cancellation before running on large regions. Static inspection only.

## bloxdio-asyncChain — `5ec2fcdb363ea14d03252d9623b4acbf0e679fa4`

`code.js` installs `tick` and implements its own timeout queue; the tick loop processes all currently due entries without an explicit per-tick cap. Review composition, timing, cancellation and resource limits before integration. Static inspection only.

## BloxdStudio — `31c080c8c1d5a0673ea54e89d6e09ca7a307de59`

The included `core/schematic-handler.js` encodes JSON as Base64. This alone does **not** establish compatibility with Bloxd's binary `.bloxdschem` format; the README's format claims have not been validated. `index.html` is a download landing page, not evidence of a working editor. Upstream installer binaries were not imported or executed. Static inspection only.

## AutoExe — `4d5b212031e84dbbbf20387093361506683985e5`

The example in `README.md` obtains text from a code block or board and passes it to `eval`. This executes the source as code, not data; use only blocks controlled by trusted world owners and review callback composition. Static inspection; no game test.

## CodeLoader_V2 — `be6f0f8571836150f7252324f659fe81b442a704`

In `maincode.md`, `loadCode` reads shared code-block text and runs `eval(codeText)`. The function name `sandboxRequire` does not establish an isolation boundary: the evaluated code has access to `globalThis` in the same JavaScript environment. Loading a block that an untrusted person can edit is unsafe. Static inspection only.

## simple-code-loader — `1a58bae50b4a34fb72a5fa103234640ad0e4b14c`

`world code.js` concatenates code-block text, evaluates it indirectly, deletes/replaces callback globals and installs a global `tick`. These operations have significant trust and integration implications. Use trusted blocks only and test callback ownership and reload behavior in a disposable world. Static inspection only.

## PathSnap — `892224595ffc0e5ef164c9ea34d088016077b746`

The placement deduplication key in `src/maincode_ENG.js` masks each coordinate with `1023`, so coordinates that differ by multiples of 1,024 can collide. A local arithmetic check confirmed `(0,0,0)` and `(1024,0,0)` produce the same key; whether this affects a specific build depends on its extent. The placement code catches and suppresses `setBlock` errors, so failed writes may be hard to notice. No live-world test or full audit.
