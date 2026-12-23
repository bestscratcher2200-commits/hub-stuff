# Bloxd code snippets — experimental teleport input checks

Two code-block snippets are adapted from [bulebrainbrand/bloxd-code-snippets](../../github-repositories/bulebrainbrand/bloxd-code-snippets/) at `0ddb952dd32c6b9676a08fdc3d312bc8ea6f6511`; the original [CC0 license](LICENSE.txt) is included and the import is unchanged. Configure each file separately; these are examples, not a teleport management system.

The variants check for a player and finite coordinates. The random-range example requires ascending finite X and Z ranges; the selection example requires at least one three-coordinate finite destination. A mock shows the original selection example calls `setPosition` with an undefined destination when the configured list is empty. Run `node --test scripts/test-code-snippets.cjs` for five focused mocks.

**Input validation is not destination safety.** The original defaults—including Y=200—are examples and may put a player in the air, terrain, a hazard, or unloaded chunks. The scripts do not find safe ground, validate permissions, world bounds or runtime API signatures, and they do not provide rollback. Use only intentionally configured destinations in a disposable test world. There has been no live Bloxd validation.
