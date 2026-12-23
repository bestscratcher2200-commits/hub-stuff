# Mine = Power — experimental repair

[`world-code.js`](world-code.js) is a separate modified copy of the user's [original](../../user-projects/mine-for-upgrades/world-code.js), extracted from their `smth.txt` attachment. The original is unchanged. This is not a verified or complete game release.

## Changes

- Repaired malformed block-comment delimiters throughout the supplied code. The original did not parse; the variant passes `node --check`.
- Fixed legacy `Dig` to `Haste` save migration checking the newly initialized state instead of the saved field.
- Replaced undefined `hasRegen` and `hasStarterHaste` references that stopped later status-effect handling inside a swallowed exception. Regen follows its upgrade level; Haste follows its upgrade level. The source has no defined starter-haste state, so this variant does not invent one.
- Restricted the special spectral mining speed to Spectral Staff; Astral Staff still retains the six-times point multiplier. This follows the source's explicit comments, but may need adjustment if the intended design differs.
- Corrected bulk refund dropdown amounts to match the existing refund calculation, which rounds after multiplying by the number of levels.
- A failed or malformed save read now blocks writing that player's defaults over their existing record and warns on join; a rejoin retries the read. Saved aura and curse toggle preferences are restored instead of silently resetting.

## Checks and limits

Run `node --test scripts/test-mine-for-upgrades.cjs` from the repository root. Eight mock tests cover startup, progress/save migration, save-read failures, preferences, status effects, staff detection, and refund display; they do not simulate Bloxd. A failed write on departure can still lose unsaved progress, and syntactically valid but semantically corrupt records are not fully validated. Owner/admin checks still include player-name comparisons and saved admin names; their trustworthiness depends on the platform's name and account guarantees. Review and configure staff permissions before any public deployment; they have not been hardened or live-tested. A syntax pass does not prove that callbacks, API calls, persistence, shop logic, spawn construction, or gameplay work in the game. The source refers to existing spawn structures and Code Blocks; their full setup is not supplied here. The code can modify the world and data; use a separate test world and backups. No live-game testing has been done.
