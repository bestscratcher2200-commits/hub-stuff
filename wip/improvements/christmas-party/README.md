# Christmas Party — experimental score and leaderboard read protection

Separate derivative of [Souls-equal/christmas-party](../../github-repositories/Souls-equal/christmas-party/) at `3639a8f3e4e5823a6a7019e69b6bb0fbf718eb07`, with its [Apache-2.0 license](LICENSE). Original files are unchanged. This directory includes two **alternative**, not combined, source trees and bundles: [`worldCode.js`](world-code/worldCode.js) and [`worldCode-v2.js`](world-code/worldCode-v2.js). See the upstream project for instructions, map requirements and standalone games.

## Focused changes

A reproducible original mock shows a failed carried-leaderboard read followed by a successful write can replace the stored leaderboard with incomplete data. Both variant source trees now skip leaderboard writes unless the carried and lobby snapshots are readable and structurally valid. A failed or invalid score read cannot be used as a zero when changing the score or awarding round points; an invalid pending-score queue is not replaced with an empty one. Score and leaderboard values are conservatively checked, and valid legacy zero-score leaderboard rows can still be cleaned. `addScore` and `setScore` now return `null` on a rejected or failed write instead of pretending it succeeded.

Snow Race also now treats an empty-but-present recovery manifest as invalid rather than as a new world; it refuses to replace the record or schedule terrain changes until the manifest can be read. A missing (`null`/`undefined`) manifest still initializes normally. This is a narrow guard, not a guarantee of crash-safe terrain recovery.

This is a **behavior change**: empty strings, negative/fractional or unsafe scores, and malformed leaderboard rows may block updates that upstream would normalize or discard. Repair data only after backup and investigation. Display-oriented `getScore` can still show zero on an unreadable score. A blocked credit may be deferred in the lobby or lost if the queue is also unavailable, and leaderboard display can be empty while a source is unreadable.

## Checks and limits

- `node --test scripts/test-christmas-storage.mjs scripts/test-christmas-race-recovery.mjs` — 14 targeted mocks, including upstream reproductions, on both source trees.
- `cd improvements/christmas-party && npm ci && npm test` — 645 copied/adapted upstream tests passed. One legacy test was changed to expect preservation, rather than cleanup, of a negative score in a malformed snapshot. `npm run build` and `npm run check` passed for both bundles.
- These are Node mocks and bundle checks, **not live Bloxd validation**. Player and lobby writes are separate, non-transactional operations; concurrent writers, exceptions after mutation, retry duplication or loss, DB limits, achievement/pending-win paths, and many game features remain unreviewed. The existing clear-before-credit queue can lose a credit if interrupted between operations. No promise of complete data safety or playability. Back up databases and use a disposable test world.
