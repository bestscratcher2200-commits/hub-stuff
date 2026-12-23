# WorldGenerator — partial data-structure review

MIT derivatives of selected files from [kentaki65/WorldGenerator](../../github-repositories/kentaki65/WorldGenerator/) at `26ad2b82c185411f3bc3d513694d17566e6e05e3`. This is not a complete generator; upstream `output.js` was excluded from the import. The original files remain unchanged.

- `RLEChunkContainer.ts`: yield independent coordinate arrays instead of reusing a mutable array.
- `WeightedDistribution.ts`: reject invalid/overflowing weights, selected floating-point-lost cumulative weights, and random values outside `[0, 1)`; normal fallback remains for floating-point rounding.
- `Sparse3DMap.ts`: string-keyed safe-integer coordinates avoid the original bit-packed collision at offsets of 1,048,576 (for example 512 and 1,049,088), reject fractional/unsafe coordinates, and return shallow copies of entries. **Internal storage, exposed properties, iteration order and mutation behavior differ from upstream**; do not assume drop-in serialization or compatibility with consumers that access internals.

`scripts/test-worldgen-sparse-map.cjs` includes eight tests, including 20,000 deterministic operations against a local map model, and existing tests cover the first two derivatives. Run with TypeScript on `NODE_PATH`. The sparse file also passed isolated TypeScript 5.7.3 strict/no-emit checking. These tests do not build the complete project, validate stored-world migration, measure performance/memory, or establish native terrain correctness. Representable tiny weights may still be unreachable with a discrete random source; probability quality is not proven. The sampled coordinate collision matters only if such coordinates occur; supported Bloxd world bounds are not established here.

The separate 1,200-second deterministic sequential randomized model check completed **966,502,000 operations** with no observed discrepancy; reproducibility details and the exact source hash are in [`references/worldgen-sparse-fuzz-report.json`](../../references/worldgen-sparse-fuzz-report.json). Its bounded local model does not cover migration, concurrency, full generation or native-world behavior.
