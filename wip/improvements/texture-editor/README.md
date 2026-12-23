# AI Bloxd TexturePack Generator

A browser-only texture workbench. Serve via HTTP (e.g. `python -m http.server`) and open the page. It uses IndexedDB for local projects, JSZip/Three.js from CDNs for ZIP and generic 3D preview, and requires no API key or backend.

## Features
Create and edit packs; batch import PNG/JPEG/WebP and ZIP; pixel pencil, eraser, flood fill, eyedropper, grid, zoom, compare, undo/redo and reset; search/category filtering; partial verified name-only manifest; autosave; generic rotatable Three.js cube preview; ZIP export and folder export where supported.

## Verified Bloxd.io format
The public [Bloxdy/texture-packs README](https://github.com/Bloxdy/texture-packs#structure-of-a-texture-pack) documents a pack as a folder with a `textures/` directory, where PNGs named like available game textures override those assets. It describes optional `skyBoxes/`, `models/`, and `css/` directories too. This project exports the documented textures folder layout. ZIP is only a convenient archive; compatibility with direct ZIP upload is **not claimed**. Extract the archive and use the game's current folder import mechanism. Check official documentation/game UI for current instructions.

The bundled manifest is intentionally partial and contains names only, sourced from the public default texture directory; no Bloxd images or models are bundled. The 3D display is a generic cube, not a Bloxd model. Projects remain in browser storage.

## Local variant: focused safety review

This is a partial MIT derivative of `polkkang047-jpg/bloxd-texture-pack-generator` at `68e9f38d3f3291d5bad576a4ee89ff7d6eb902ab`; the original import remains unchanged. It preserves pending per-project autosaves, respects disabled autosave for selected edits, inserts pack names into the selector as text instead of HTML, and waits for IndexedDB transaction completion before reporting save success, and disables pack creation after an initial database read failure. Four Chromium tests (`scripts/test-texture-editor-browser.cjs`) exercise the last two changes; separate browser tests cover selected save/switch behavior.

These checks do **not** certify persistence under all failure modes, imported ZIP/image safety, concurrent tabs, all user-supplied fields, rendering, or native pack compatibility. Other code paths still directly save or mutate in-memory projects, and CDN libraries are external dependencies. Import/export and privacy-mode behavior require more review. Back up work; do not rely on the local database as the sole copy.
