# BloxdStorage — experimental queue and scan repair

`main.js` is a modified copy of [sulfrox/BloxdStorage](../../github-repositories/sulfrox/BloxdStorage/) at `f4b7982c3a5aa7d402953c16a2472b1d1d46cf7b`; its [BSD-3-Clause license](LICENSE) is retained. The imported original is unchanged. This is not a drop-in production recommendation.

## Findings and changes

The upstream queue inserts new operations at its head. In a mock, two writes to the same key execute newest first, leaving the older value. This variant enqueues in arrival order. The original also reports a full hash bucket when the remaining *tick budget*, rather than the bucket, runs out. The variant retains a scan cursor across ticks; a missing read from a full bucket returns undefined without a capacity error, while a write still reports capacity exhaustion. Completed requests are removed before their callbacks run so callbacks can enqueue further work. Request ordering has deliberately changed.

Run `node --test scripts/test-bloxdstorage-review.cjs` from the repository root. These use a simplified in-memory mock of chest APIs, not Bloxd. They demonstrate the original behavior and the variant's intended queue behavior, but do not establish world compatibility, durability or concurrency safety.

## Important safety limits

- The existing signed-hash coordinate mapping and storage constants were deliberately retained to avoid silently relocating old data. Do not alter storage layout after creating data without a separately verified migration.
- This code places chests into a large fixed world region and may overwrite an unmarked block or chest. **Do not run it in a valuable or shared world.** Back up the world and reserve its entire storage area first. The correctness of chest behavior on empty/unloaded blocks is not verified in Bloxd.
- Writes to a new chest and its slots are not transactional. A thrown or silent failure can leave partial data; the change does not guarantee atomicity, durability, recovery, or safe concurrent access by other code. A failed chest read is treated as an unloaded chunk and retried forever, blocking later requests; the queue has no capacity limit. Leave/reload can discard pending operations. Callback exceptions are swallowed as upstream does.
- Upstream notes the hash is not suitable for adversarial user-chosen keys. This variant does not change that limitation. Upstream documentation and code disagree about maximum key/value length; check native limits before use.
- Both versions install global `tick`. If combining code, compose `hash_table_tick()` into one tick handler rather than overwriting callbacks. No live game testing has been performed.
