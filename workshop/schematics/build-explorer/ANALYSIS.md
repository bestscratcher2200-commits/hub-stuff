# Build-by-build first-pass analysis

Sizes and non-air counts are from the supplied manifest and independently checked against decoded grids. Themes and observations below are **the supplied viewer’s interpretations**, not verified creator intent or live-game results. Counts include terrain and hidden/interior blocks.

| ID | Saved name | Declared size X × Y × Z | Non-air cells | Supplied study theme |
|---|---|---:|---:|---|
| 00 | ANGEL_AND_DEVIL_DEMON_SLAYER_SKY_PORTAL_SPAWN | 85 × 71 × 85 | 83,512 | A focal object against a split backdrop |
| 01 | ANIME_INFINITY_CASTLE_part04_y192 | 257 × 64 × 267 | 240,062 | Repeating framed volumes and voids |
| 02 | CHRISTMASBASE_LIBRARY_DESIGNED_BY_ZAZ | 67 × 37 × 67 | 37,784 | An elaborate interior inside a simple shell |
| 03 | Dr3am | 228 × 49 × 135 | 75,550 | Treat this as a collection of areas |
| 04 | Golem_Hunt | 87 × 85 × 103 | 74,970 | A central arena framed by an irregular site |
| 05 | SpaceCityDone | 137 × 65 × 150 | 85,101 | Controlled accents within a dense technological palette |
| 06 | TowerofTrials | 60 × 114 × 227 | 28,005 | Vertical progression and scale |
| 07 | bloxd.gun.schem | 92 × 95 × 126 | 20,160 | Floating terrain as a layered silhouette |
| 08 | bridge | 20 × 58 × 92 | 30,682 | Arch rhythm before surface texture |
| 09 | cage | 12 × 14 × 26 | 350 | Thin components and missing context |
| 10 | cave part ice v2 | 83 × 83 × 138 | 26,604 | Partial course and environmental landmark |
| 11 | colour pallettes | 68 × 1 × 159 | 917 | A physical block and color sampler |
| 12 | d3 actually | 47 × 41 × 60 | 18,935 | Repeated encounters and related saved layout |
| 13 | d55 | 94 × 74 × 80 | 98,022 | Landscape within strong boundaries |
| 14 | dungeon 1 | 49 × 35 × 79 | 27,152 | Layered modular floor plans |
| 15 | dungeon 2 (2) | 121 × 122 × 248 | 96,901 | Large selections can contain separated stages |
| 16 | dungeon 2 | 82 × 43 × 114 | 36,025 | Stone mass, openings and hazard contrast |
| 17 | dungeon 4 | 152 × 82 × 98 | 85,616 | Fortification and a related masonry family |
| 18 | dungeon defence | 208 × 57 × 159 | 133,350 | Dungeon Defence · extensive book-filled area |
| 19 | dungeons 3. | 47 × 41 × 60 | 18,935 | A duplicate grid with independent metadata |
| 20 | fountain | 17 × 25 × 16 | 813 | A prop composed in vertical layers |
| 21 | hallway | 100 × 34 × 52 | 26,506 | A long circulation space |
| 22 | ice race 1st part v2 | 312 × 41 × 107 | 11,419 | A course judged at player scale |
| 23 | k1 also | 243 × 91 × 242 | 213,573 | K1 · stripes built from different block shapes |
| 24 | k11 | 181 × 123 × 216 | 1,206,675 | K11 · a layered cooking cluster |
| 25 | k22 | 47 × 83 × 60 | 8,176 | K22 · fixtures across several elevations |
| 26 | mansion | 54 × 74 × 78 | 30,020 | One dominant dome, many connected volumes |
| 27 | spawn dungeons 2 | 151 × 46 × 108 | 40,841 | A surface can conceal lower spaces |
| 28 | spawn+enchant+crate | 87 × 57 × 80 | 36,228 | A central hub with distinct destinations |
| 29 | statue | 13 × 32 × 14 | 817 | Readable sculpture at small scale |
| 30 | tavern | 82 × 67 × 41 | 16,597 | Interlocking roofs and a detailed lower edge |
| 31 | twee | 14 × 23 × 16 | 408 | A tree assembled from unconventional shapes |

## Structural observations and limits

- This is a varied reference set: the manifest includes large multi-room or urban-looking works, dungeons, spawn areas, a bridge, a statue, a fountain, and a palette; saved names are not independently verified classifications.
- `k11` alone contains 1,206,675 non-air cells in a 192 × 160 × 256 padded grid. Counts alone do not measure artistic quality, detail, walkability, or actual visible geometry.
- `ANIME_INFINITY_CASTLE_part04_y192` is named as one part of a larger work. No other parts of that build are identified here; do not assume it is complete.
- `d3 actually` (12) and `dungeons 3.` (19) have identical decompressed voxel bytes. Preserve both labels: their original metadata and provenance are not established as identical.
- The viewer’s lesson data includes more specific observations, design interpretations, suggested exercises and examples for each ID in [lessons.json](data/lessons.json). These are not creator-confirmed; palette contact counts include unseen faces and may not match visually touching partial blocks.
- Claimed metadata counts total 5,421, while every embedded per-build metadata file is `{}`. Consequently there is no basis here for restoring those metadata records or claiming full fidelity. Registry block states are separate from per-cell metadata.
- There is no original native `.schem` supplied here. The decoded gzip grids are viewer data, **not proven import-ready schematics**. Size, positioning, unknown IDs, block state mappings, orientation, lighting and native compatibility need validation in a backed-up test world.
