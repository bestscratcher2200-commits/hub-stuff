# Local improvement variants

These are **partial, locally modified derivatives**, not replacements certified by upstream authors. The pinned upstream imports remain unchanged under `github-repositories/` so provenance and characterization tests remain meaningful. Each derivative retains the upstream license; consult the original import manifest for source commit and scope. No variant has been tested in a live Bloxd world. Review callback ownership and keep world backups before any integration.

| Upstream | Changes in local variant | Important remaining limitations |
| --- | --- | --- |
| `timofeycacti/Bloxd-Task-Scheduler` | Added missing switch break; a one-shot now executes once in a mock. | The copied file still installs a global `tick` and includes upstream example tasks. Integrate manually; no in-game test. |
| `KingCobraTheGreat/cutscenes` | Preserve zero hold; ignore stale reset timers independently per player. | Timers are not cancelled; a player-leave cleanup hook and coordination with other camera controllers are not implemented. Requires the original plugin imports. |
| `GlitchHunterCoder/Bloxd-Async` | The optional custom microtask queue preserves work queued while a batch runs. | `CustomPromise.js` is not a complete standard Promise implementation; thenables are not assimilated, errors are not isolated, and this globally replaces `Promise` and `queueMicrotask`. Other source files are not included here. |
| `bulebrainbrand/bloxdio-asyncChain` | Reject nonpositive/non-finite intervals; cap dispatch at 100 callbacks per tick. | Timers still lack cancellation and queue limits; callback exceptions and global `tick` integration remain concerns. |
| `kentaki65/PathSnap` | Both language variants use full coordinate strings for placement deduplication. | Placement errors are still suppressed, globals are shared, and full world-edit behavior is untested. |
| `kentaki65/WorldGenerator` | Coordinate generator yields independent arrays; reject non-finite and overflowing weights. | Only two source files are provided as patches for the original project, not a standalone generator. Other runtime, terrain and bounds issues are untested. |
| `EPICOO00000/Bmusic-V2` | Export loop duration reflects step count; sequencer lays out up to 32 steps in one row; inaccurate save claim replaced; nonfunctional swing and length controls disabled. | Does not save editable projects. Preview remains approximate; generated callbacks must be integrated with existing World Code; not tested in Bloxd. |
| `polkkang047-jpg/bloxd-texture-pack-generator` | Debounced edits save the pack that was edited even after switching; autosave preference persists and can be disabled; manual save reports failures. | Imports still save to IndexedDB even if edit autosave is off. ZIP/3D depend on CDN libraries. No Bloxd import/export compatibility test; do not rely on saving sensitive data. |

Reproducible mock regressions: `NODE_PATH=/path/to/typescript/node_modules node --test scripts/test-improvements.cjs`. Browser regressions: serve `music-editor` and `texture-editor` on ports 8001 and 8002, then run `NODE_PATH=/path/to/playwright/node_modules CHROMIUM_PATH=/path/to/chromium node --test scripts/test-browser-improvements.cjs`. The tests do not use the game or external network.

## Removed

`GlitchHunterCoder/Bloxd-BCOP` contained only a title and a license, with no implementation or substantive documentation. Its source identity and removal reason remain in `github-repositories/imports.json`; it can be reimported from the recorded upstream commit if needed. No other project has been removed on the basis of an incomplete review.

## Scope still outstanding

This is a first improvement batch, **not** a completed deep audit or improvement of all 57 remaining imports. Many projects remain at first-pass triage only, and these variants do not fix every issue identified in the deeper review.

See [progress.md](progress.md) for a project-by-project status list.
