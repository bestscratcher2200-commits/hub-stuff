# Peekaboo — experimental multiplayer fixes

[`world-code.js`](world-code.js) is a modified copy of the user's [original](../../user-projects/peekaboo/world-code.js), which remains unchanged. This is not a complete or in-game-tested release.

## Changes

- The Bone Charm / Totem four-second death-save cooldown is now per player rather than shared across the lobby, and a player's first use no longer depends on the clock already exceeding four seconds.
- The timestamp used as a fallback for death-screen attribution is now per victim. Previously a recent hit on one player could cause another player's unattributed death to be classified as an entity death. Player-specific timers are cleared when the player leaves.
- If consuming a charm throws an inventory-write error, the death save and its cooldown are not granted. The normal death path runs instead; a non-throwing write is still not independently confirmed.
- Vendor purchases abort when a token slot write throws, attempt to return partially removed tokens, and explicitly report an incomplete refund. Partial arrow, armor, diamond and pistol bundles also trigger a best-effort refund; the player keeps anything already delivered. Permanent upgrades reject duplicate purchases and require a confirmed saved flag before applying the effect.
- Permanent regeneration starts at most one scheduled loop per player; old callbacks cannot restart a loop after leave or shutdown.
- The original `/admin` grants the first non-admin caller control of the panel. This copy removes that claim and the display-name fallback; it compares `getPlayerDbId` to `ADMIN_DB_IDS` instead. **The list is empty by default:** the owner must configure trusted permanent player database IDs in World Code before admin controls will work. Obtain and verify IDs through a trusted owner-controlled process; do not accept an ID merely because a player claims it is theirs. This is a narrow authorization change, not an audit of all game controls.

## What the review found

The catalog's suggestion that a failed Grin spawn might consume the kit cooldown does **not** hold for this supplied snapshot: the code returns on failure before setting the cooldown. This is covered by a mock test.

There are still important open questions. The original currency matcher treats any item with the custom display name `Scare Coin` or `Scare Token` as spendable, including legacy items with other base types. Do not give valuable items those names; restricting this would require a migration policy for existing balances. `jumpHit` records the same fallback timestamp as a Grin hit, so some non-Grin effects may still receive the entity death screen; the intended distinction and Bloxd callback arguments need in-game confirmation. Inventory changes and refunds are not atomic; a failed refund can still cost tokens, and a saved permanent upgrade may succeed even if its confirmation fails. The inventory API can potentially fail without throwing, so successful inventory mutation is not established by these tests. Affected players need an owner-assisted resolution. The engine may omit an effect-end callback, in which case the regen cycle can still stop until restarted; it is not a guaranteed permanent effect. Shared boss-hit throttling, game balance, callbacks, and other systems were not fully reviewed. This version changes World Code callbacks and effects; test only in a disposable world with a backup.

Run `node --test scripts/test-peekaboo.cjs` from the repository root. The tests execute the actual original and modified callbacks with mocked Bloxd APIs; they are not proof of real-game behavior.
