# BloxdStudio — experimental Base64 JSON Unicode fix

This is a narrowly scoped MIT-licensed derivative of `core/schematic-handler.js` from [notIfeanyiPlayzz/BloxdStudio](../../github-repositories/notIfeanyiPlayzz/BloxdStudio/) at `31c080c8c1d5a0673ea54e89d6e09ca7a307de59`; upstream files remain unchanged. It is an ES module intended for integration into a compatible browser/bundler, not a complete editor.

The original applies `btoa` directly to JSON and throws for names outside Latin-1. The variant escapes non-ASCII UTF-16 code units in JSON before Base64 encoding, so original and new decoders can read its Unicode output while ASCII output stays identical. `node --test scripts/test-bloxdstudio-json.cjs` runs five mocked tests, including 5,000 deterministic UTF-16 roundtrips and legacy Latin-1 decoding.

**This is Base64-encoded JSON, not a verified `.bloxdschem` encoder.** The import's native-format and complete-editor claims have not been established; the other core modules and landing page are not fixed here. JSON still cannot preserve arbitrary JS objects or cyclic values, malformed input returns `null`, large data can exceed memory, and browser/native Bloxd interoperability is untested. Do not label output as an import-ready schematic without independent validation.
