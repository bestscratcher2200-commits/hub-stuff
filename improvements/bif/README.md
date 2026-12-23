# BIF image converter — focused paste handling

This is a separate MIT-licensed derivative of [owcer/bif](../../github-repositories/owcer/bif/) at `8c044bbc7254e0f3612ecb16143a943a958f22b9`; the upstream import remains unchanged. Open [`convert.html`](convert.html) in a browser.

The original document-wide paste handler cancels ordinary text paste, including in the text overlay field. This variant intercepts actual image clipboard items outside editable fields and leaves text inputs and non-image paste alone. To paste an image, focus the page outside an input first. Four Chromium tests reproduce the original issue and check text and image handling, including a valid PNG reaching the preview: `NODE_PATH=/path/to/playwright/node_modules CHROMIUM_EXECUTABLE=/path/to/chromium node --test scripts/test-bif-browser.cjs`.

Only paste handling was changed. The image quantization, palette, generated World Code, block names, export limits, filesystem behavior, cross-browser compatibility and live Bloxd behavior have not been fully audited. Generated code can modify a world and may overwrite blocks; use a disposable world and backups, and only use images you are authorized to use.
