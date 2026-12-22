# Mesh Maker prototype

An independent, small browser-based box model editor, not a copy of Bloxdhub Mesh Studio. Open `index.html` in a modern browser, or serve the repository root with `python3 -m http.server 8000` and visit `/tools/mesh-maker/`. No build or dependencies are required.

Add boxes, edit their positions, dimensions and colors, drag to orbit, and scroll to zoom. Save or open a versioned JSON project. Generate code and copy it to a Bloxd Code Block. Coordinates are offsets from the block; the preview is approximate.

**Compatibility warning:** Generated code uses Bloxd mesh API calls inferred from publicly visible examples. `Box` dimensions and `diffuseColor` RGB byte-array options follow the official docs; coordinate behavior and execution context have not been verified in Bloxd. Test in a disposable world before relying on it. Rotation, textures, other shapes, terrain and parity with Bloxdhub are not implemented. Treat imported JSON as untrusted; it is parsed and validated, not executed.

Run the local logic tests with `node --test tools/mesh-maker/test.js` from the repository root.
