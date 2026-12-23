# Custom Plant Growing Framework — experimental repair

This [separate variant](world-code.js) derives from [Tridentify/plant-growing-system](../../github-repositories/Tridentify/plant-growing-system/) at `3698620712b0370ccaff60b1db3147e927cf2ab3`. The original is unchanged and its [GPL-3.0 license](LICENSE) is retained.

## Findings and changes

The original `onPlayerJoin` calls `api.clearInventory` for each joining player. It also writes every changed block itself, repeats the first growth stage, and eventually clears the data associated with a mature crop. The variant removes the inventory clear and unrelated block writes, advances stages using the next index, retains mature metadata for harvest, and tracks growing coordinates independently of the player who planted them. It bounds the active queue to 1,024 coordinates and processes at most 64 per tick; when full, additional plants are not registered as custom-growing plants. It verifies matching block type and crop metadata before growth/harvest.

Run `node --test scripts/test-plant-growing.cjs` from the repository root. The six tests simulate block data, time, and callbacks with a mock; no Bloxd world, native growth, permissions, inventory charging or drop behavior has been tested.

## Limitations and safe use

- The grow queue is only in memory. Code reload/restart stops pending growth, with no automatic rescan or recovery; existing mature metadata and blocks may also behave differently in the real engine. A read/write error removes a job rather than risking a later overwrite. No persistence or retry guarantee is claimed.
- `onPlayerChangeBlock` is a **before-commit** callback according to the [callback reference](https://github.com/Bloxdy/code-api/blob/main/CALLBACKS.md). To attach custom data, the variant still writes the target plant inside that callback; later cancellation or permission handling may have unexpected effects. A notification for a subsequently canceled edit can also stop a previous growth job. This must be validated in an isolated test world before use.
- `setBlock`, `setBlockData` and item-drop calls are not transactional or independently confirmed. Failures may cause lost plants/drops or inconsistent state. The block-type check cannot distinguish an unnotified replacement with the same type. The framework does not validate complex stage configurations, clean up old upstream metadata or migrate prior jobs.
- The variant defines `tick`, `onPlayerChangeBlock`, and `onPlayerAttemptAltAction`. Compose them with existing World Code rather than overwriting callbacks. Back up world and inventories; do not use on a valuable world without an in-game review.
