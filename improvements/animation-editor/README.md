# Animation editor — partial review

GPL-3.0 derivative of [Tridentify/animation-editor](../../github-repositories/Tridentify/animation-editor/) at `cf84cb22dfeb395df442ce6562299e54d8ffb06b`; upstream files remain unchanged. Serve this folder over HTTP to use JavaScript modules. Upstream image and font assets were not imported; this copy uses text buttons and system fonts instead.

Focused changes:
- Explicitly bind control elements rather than relying on browser-created named globals.
- Correct preview rotation interpolation across negative angle wrapping (for example, 170° to −170° follows the short path).
- Avoid an extra one-keyframe tail in segmented exports when the frame count is 15, 22, and similar.
- Replace the code importer’s dynamic `Function` arithmetic evaluation with a bounded parser for a limited arithmetic subset.
- Validate the consumed shape of Base64/file keyframes before replacing current state. Loading a valid empty file resets the previous pose rather than retaining it.

Eight Chromium tests in `scripts/test-animation-editor-browser.cjs` cover the wrap regression, selected malformed/valid file cases including extra node names, and malformed pasted Base64. Run with `playwright-core`, `CHROMIUM_EXECUTABLE`, and its required system libraries installed. Three additional VM tests (`node --test scripts/test-animation-segments.cjs`) check segment counts; three more (`scripts/test-animation-math.cjs`) characterize the arithmetic subset. Neither suite tests live Bloxd or all import/export paths.

**Limitations:** validation is not comprehensive, does not bound file size/keyframe counts or verify every semantic range, and does not make untrusted content safe. Code import is a heuristic parser, not full JavaScript; arithmetic and formatting compatibility is limited, and its other parsing stages are not a security audit. Do not import untrusted content. Segmented exports generate a global `tick` and queue and can conflict with existing world code; scheduling, interpolation and generated `api.animateEntity` calls are not verified in game. Animation previews may not match the game. Back up work before importing.
