# PathSnap — partial destructive-tool review

MIT-licensed derivative of [kentaki65/PathSnap](../../github-repositories/kentaki65/PathSnap/) at `892224595ffc0e5ef164c9ea34d088016077b746`. English and Japanese originals remain unchanged. Both local variants now:

- Default to an empty `PATH_SNAP_ALLOWED_DB_IDS` list; operators must add lower-case stable database IDs after independently verifying the authorization API.
- Avoid NaN placement coordinates for zero-length curve segments and ignore incomplete click coordinates.
- Bound one synchronous cross-section scan to 4,096 positions and the number of control points to 128 (not the number of subsequent curve writes).
- Reject selected malformed or non-finite persisted snap data without clearing current points.
- Keep endpoint coordinates local to each job rather than sharing them across players. The earlier local change replaced 10-bit packed coordinate keys to avoid 1,024-block deduplication collisions.

Sixteen isolated mock tests (`node --test scripts/test-path-snap.cjs`) cover both language variants, including concurrently scheduled jobs; existing tests additionally check deduplication. These are not live Bloxd tests.

**This remains destructive and unsafe for production.** Generated curves can overwrite blocks, scan or write huge areas over time, and replace endpoint blocks with diamond blocks and block data. There is no undo, complete write budget, robust chunk check, durable job state, or collision/region protection. Set-block failures are swallowed and success can be falsely announced; overlapping jobs, mutable selections, reloads, concurrent changes and persisted snap data remain unverified. Player state, per-job placement sets and preview particles can still consume significant resources. The code installs global `tick`, `playerCommand`, click and join callbacks and must be manually integrated with other world code. Authorization assumes `api.getPlayerDbId` semantics and is not independently validated. Only test in a disposable backed-up world.
