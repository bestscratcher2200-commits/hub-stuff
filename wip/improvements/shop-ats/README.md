# Add-to-shop example — experimental, not transactional

A focused rewrite of Ocelote's `ats.js` example from [owcer/Bloxd-Shop-API-Docs](../../github-repositories/owcer/Bloxd-Shop-API-Docs/) at `0159c889a9658ce64962d2932c0b8c0093532622`. The original file declares itself CC0; the upstream repository's MIT license is also retained. The upstream documentation and example are unchanged.

The original tests each repeated requirement separately, so two five-coin costs can pass against five coins and still grant a reward. It also requires the maximum of each random cost range even if the sampled cost is lower. This rewrite aggregates sampled costs and rewards by name, checks all costs before writing, checks the observed inventory change after removals, and warns on uncertain removals or deliveries. Amounts are finite positive safe integers (bounded by one million by default); zero and oversized values are rejected. Unlike the example, trade keys start with `ats-`, callback metadata is not used as the source of prices, and other shop items can be dispatched separately:

```js
// Integrate deliberately with your existing callback; do not overwrite it blindly.
const shop = createAts(api)
shop.register('Example', [[1, 'Watermelon', -50, 'Gold Coin']])
onPlayerBoughtShopItem = (player, category, key, item, input) => {
  if (shop.handlePurchase(player, category, key)) return
  // Handle other shop items here.
}
```

Run isolated tests with `node --test scripts/test-shop-ats.cjs`. Native API behavior and shop UI fields are **not live-tested**.

**Do not use this for a production economy.** Inventory reads, removals, rewards, and UI registration are not atomic; races, concurrent callbacks, disconnected players, crashes or throws after mutation can cause losses or duplication. A partial failure explicitly stops without automatic rollback or retry and needs manual investigation, and the player is blocked from this helper until `shop.clearBlocked(player)` is called after review. The block is in-memory only and there is no persistent audit log or idempotency. Readback can be misleading if other code mutates inventory concurrently. Negative inventory results (documented as infinite by one API reference) are rejected rather than interpreted. Partial shop registration can occur if the native create call fails partway through. Other code must not reuse these keys; per-player restrictions and authorization are not implemented. Test only with disposable inventory and back up your world.

A separate 1,800-second sequential fault-injection mock completed **67,233,000 cases** with no observed discrepancy under its fixed-cost model. See [`references/shop-ats-fuzz-report.json`](../../references/shop-ats-fuzz-report.json) for counts and source hash. It does not model concurrent operations, interruption, persistence or native inventory behavior.
