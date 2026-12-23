# Shader archive inventory

These six files are unchanged GitHub imports, not Bloxdhub Workshop downloads. A bounded read compared each ZIP byte-for-byte to the pinned source, read its entries with CRC checks, parsed the manifest and decoded WGSL as UTF-8 without extracting it. Reproduce with `python3 scripts/analyze-shader-archives.py` and `python3 scripts/test-shader-archives.py`; individual entry checksums are in [analysis.json](analysis.json).

No checked archive had a duplicate name, absolute/parent-traversal path, backslash path, symlink or encrypted entry under these limited checks. **This is not a security audit:** ZIP metadata checks and UTF-8 decoding do not validate WGSL, rendering, hidden dependencies, visual correctness, third-party rights or in-game compatibility. No shader was compiled or executed.

| Archive | Manifest name | Manifest author | API version | WGSL files | Uncompressed bytes read |
| --- | --- | --- | ---: | ---: | ---: |
| [aurora-original.zip](aurora-original.zip) | Aurora | K4miNoK4mi | 5 | 6 | 48370 |
| [aurora-v12.zip](aurora-v12.zip) | Aurora | K4miNoK4mi | 5 | 6 | 49110 |
| [aurora-v9.zip](aurora-v9.zip) | Aurora | K4miNoK4mi | 5 | 6 | 45074 |
| [emberfall-v5.zip](emberfall-v5.zip) | Emberfall | Arena Agent | 5 | 5 | 19765 |
| [frostbound-v5.zip](frostbound-v5.zip) | Frostbound | Arena Agent | 5 | 5 | 23696 |
| [sunrise-v5.zip](sunrise-v5.zip) | Golden Hour | Arena Agent | 5 | 4 | 19880 |
