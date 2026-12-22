# User projects

The user supplied six labeled World Code sections in [`smth.txt`](../references/user-supplied/smth.txt). The original attachment is preserved unchanged. The files below contain the corresponding source lines verbatim, excluding the descriptive section labels and trailing Markdown fence. Each is intended to be considered separately, not combined into one World Code file.

| Project | Supplied label / description | Original lines | Syntax check |
| --- | --- | --- | --- |
| [Verdant Discovery](verdant-discovery/world-code.js) | Terrain generator; not necessarily a complete game | 3–275 | Passed |
| [Peekaboo](peekaboo/world-code.js) | Horror game; user says incomplete | 278–8038 | Passed |
| [Paint a Canvas](paint-a-canvas/world-code.js) | Painting game | 8041–14196 | Passed |
| [Lucky's World](luckys-world/world-code.js) | Lucky world | 14199–16366 | Passed |
| [Spider City](spider-city/world-code.js) | Code is titled Arachnid Kit and describes eight tools; a full city/game is not established | 16369–17371 | Passed |
| [Mine = Power / Mine for Upgrades](mine-for-upgrades/world-code.js) | Mining upgrade game | 17374–21743 | **Failed:** malformed comment near line 552 of the extracted file causes a syntax error at line 557. Preserved as supplied. |

Checks used `node --check` (Node 22); passing only confirms JavaScript parsing, not Bloxd compatibility, completeness, safety, or playability. None has been tested in Bloxd. Some code builds or modifies terrain and stores data: use a separate test world and backups, not an existing valuable world. Paint a Canvas references `CODE_BLOCKS.md` and `README.md`, which were not included in this attachment. Verdant and Lucky's World describe native testing as pending.

Future user-supplied games and projects belong in separate folders here, rather than in the third-party `github-repositories/` collection. Preserve originals and record project-specific setup and testing notes when available.
