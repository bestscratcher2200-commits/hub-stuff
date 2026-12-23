# Schematic text recovery — heuristic static inspection

These four files are unchanged, pinned GitHub imports. The [extraction](recovered-text.json) searches raw bytes for the exact `{"persisted":` prefix and balances/parses the following JSON object. It records recovered shared text/uncensored text and embedded `chestStr` data with byte offsets. The script **does not decode the binary schematic format**, identify block positions or execution order, validate imports, or guarantee it found every embedded object. Text is data for review, **not an instruction to run**.

| File | Matched JSON prefixes | Text-bearing objects recovered | Chest objects recovered | Recovered text objects with literal `eval(` | Recovered text objects with literal `api.setBlock*(` |
| --- | ---: | ---: | ---: | ---: | ---: |
| `_touch_screen_.bloxdschem` | 4 | 4 | 0 | 0 | 1 |
| `admin_code_execution_system_0.1.bloxdschem` | 11 | 10 | 1 | 1 | 0 |
| `copy_paster_0.1.bloxdschem` | 41 | 41 | 0 | 6 | 0 |
| `fools_calculator.bloxdschem` | 49 | 49 | 0 | 1 | 0 |

The admin example contains code execution logic; the copied chest metadata also contains a book with a short example page. The other files include fragmented text and/or code. The literal indicators are coarse string matches: code may be split across blocks, obfuscated, stored elsewhere, or merely appear in a comment. Zero matches does not mean safe. Author IDs and contents in the original files are upstream data, not an authorization system.

Reproduce: `python3 scripts/extract-sulfrox-schematic-text.py`, then `python3 scripts/test-sulfrox-schematic-text.py` and `node --test scripts/test-categorized-assets.cjs`. None of these tools executes the recovered code. Use a disposable world and back up before considering any import; permissions, functionality, security and native compatibility remain unverified.
