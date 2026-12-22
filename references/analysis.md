# AI Trainer — scoped analysis

Reviewed 2026-12-19. Source: [user-supplied AI Trainer](AI%20Trainer.txt), 36,475 lines / 1,132,842 bytes. This is a focused review of the introduction, technical field guide, API mesh entry, integrated source-review summary and selected workshop and tool-review notes. It is **not** a line-by-line verification of the attachment or every referenced repository.

## What it contains and how to use it

The file combines general Bloxd coding guidance, a historical API snapshot, selected code/repository reviews, Workshop leads and dated notes extending beyond its original October 2026 research baseline. It is useful as a discovery index and checklist, rather than an authoritative or executable library. Its own notes distinguish source inspection, mocks, descriptions, and live-world testing and say that coverage of the cited repositories is incomplete. The historical reviews and their results were not independently reproduced in this pass.

For future code tasks, start from the execution context (World Code, Code Block or external app); check current official signatures; use one deliberate dispatcher per callback; bound scheduled jobs; retain IDs of owned meshes; test failure/cleanup paths; and keep local preview claims separate from in-game results. For schematics, explicitly validate size, coordinates and unsupported data, and use a backup and test world. Treat imported code as untrusted and preserve creator attribution and license data.

The file's Workshop section says its earlier review used descriptions/comments and did not retrieve complete mod code. Those observations are leads and test ideas, **not** an imported archive or source audit. A December 7 note about BloxdBuilder says its preview executed code in the same browser realm and should not be treated as a sandbox; this is a report about the specific reviewed version, not an independent current verification.

## Independent check and correction to this repository

Checked [`MESH_ENTITY_DOCS.md` at Bloxdy/code-api commit e2c21ac77c5a7dae61b4fcf644092311b8611f0f](https://github.com/Bloxdy/code-api/blob/e2c21ac77c5a7dae61b4fcf644092311b8611f0f/MESH_ENTITY_DOCS.md), dated 2026-12-18. It documents `Box` dimensions and `diffuseColor` as a numeric RGB array; its red-box example uses `[255, 0, 0]`. Our former Mesh Maker prototype initially emitted `color` as a hex string; it was corrected to use `diffuseColor` with RGB byte values before the prototype was removed. The file's API snapshot also documents a nullable result from `attemptCreateMeshEntity`, which supports checking for failed creation and cleaning up owned IDs.

The now-removed prototype’s local tests passed both checks after the correction: input validation and a mock-based generation/rollback check, including RGB output. This is **not** a browser integration test or a Bloxd runtime test; it does not establish that generated meshes render or that their placement matches the preview. Texture, rotation, and production-ready compatibility remain unimplemented or unverified.

## Workshop transfer and browser constraint

On 2026-12-19, Playwright Core and a Chromium binary were installed temporarily from npm. Missing NSS/NSPR libraries were built from Mozilla source into `/tmp` (the full NSS build stopped later at a missing zlib development header, but the required shared libraries had already been built). Chromium then launched and loaded the local Mesh Maker (HTTP 200). With certificate errors ignored for this isolated test, GitHub loaded (HTTP 200), but Bloxdhub returned `net::ERR_CONNECTION_CLOSED`; no Workshop button was reached. A direct `curl` to Bloxdhub also failed. The workspace network policy only allows specified hosts. The page reader exposes public text, including some download links, but does not provide a byte-preserving file download into this workspace or interactive button/clipboard access. No claim of a complete Workshop transfer is made.

Next steps: obtain an authorized file export or use an environment with ordinary Bloxdhub browser/download access; preserve original files, attribution and checksums; then compare counts with a complete source inventory. For the tools, prioritize independent implementations and targeted live-game tests, using official API documentation and this trainer as research references rather than proof of parity.
