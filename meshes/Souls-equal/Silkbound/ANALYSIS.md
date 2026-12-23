# Silkbound mesh inventory: static review

These are observations from the 37 pinned JSON assets, not a MeshForge specification, a rendering test, or proof of game compatibility. Reproduce with `python3 scripts/analyze-silkbound-meshes.py` and `python3 scripts/test-silkbound-meshes.py`. Machine-readable results are in [analysis.json](analysis.json); original/copy identity is checked by `node --test scripts/test-categorized-assets.cjs`.

- The files contain **1,888 parts**, all labeled `box`; all 37 `blocks` arrays are empty.
- Each part's `size`, `offset`, `rotation` and `color` is a finite numeric triple under this narrow structural check. That does **not** validate its units, ranges, shape, transforms, visual appearance or rendering.
- **16 models have 402 part references to `g_body` not found in that file's explicit `groups` list.** MeshForge may have an implicit default group; its semantics were not available to verify. We did not change or "repair" these assets.
- Six models reuse some labels. Labels may be descriptive rather than unique identifiers; this is a review flag, not proof of a defect.
- Size component ranges in the JSON report are raw local values, **not world-space bounds**; rotations and hierarchy are not accounted for. `visible`, `locked`, glow, parents, materials, animations and rendering are not audited.

| Mesh file | Title | Parts | Explicit groups | Group references not listed | Repeated labels |
| --- | --- | ---: | ---: | ---: | ---: |
| [BELLBEAST.meshforge.json](BELLBEAST.meshforge.json) | The Bellbeast | 25 | 3 | 0 | 4 |
| [BELLKEEPER.meshforge.json](BELLKEEPER.meshforge.json) | The Bellkeeper | 44 | 2 | 35 | 1 |
| [BOSS_BELLBEAST.meshforge.json](BOSS_BELLBEAST.meshforge.json) | IV · The Bellbeast | 52 | 1 | 49 | 0 |
| [BOSS_BURSAR.meshforge.json](BOSS_BURSAR.meshforge.json) | VI · The Ash Bursar | 36 | 3 | 24 | 0 |
| [BOSS_GLASSWRIGHT.meshforge.json](BOSS_GLASSWRIGHT.meshforge.json) | III · The Glasswright | 30 | 2 | 22 | 0 |
| [BOSS_SEAMER.meshforge.json](BOSS_SEAMER.meshforge.json) | I · The Brass Seamer | 43 | 2 | 27 | 0 |
| [BOSS_UNDERTOW.meshforge.json](BOSS_UNDERTOW.meshforge.json) | V · The Split Undertow | 27 | 1 | 18 | 0 |
| [BOSS_VEILMOTHER.meshforge.json](BOSS_VEILMOTHER.meshforge.json) | VII · Veilmother | 34 | 2 | 14 | 0 |
| [BOSS_WIDOW.meshforge.json](BOSS_WIDOW.meshforge.json) | II · The Tether Widow | 41 | 1 | 34 | 0 |
| [BRASS_SEAMER.meshforge.json](BRASS_SEAMER.meshforge.json) | The Brass Seamer | 19 | 3 | 0 | 1 |
| [GLASSWRIGHT.meshforge.json](GLASSWRIGHT.meshforge.json) | The Glasswright | 18 | 3 | 0 | 0 |
| [HORNET.meshforge.json](HORNET.meshforge.json) | Hornet | 63 | 4 | 0 | 0 |
| [HUB_FORGE.meshforge.json](HUB_FORGE.meshforge.json) | The Forge Smith | 105 | 10 | 0 | 0 |
| [HUB_GUIDE.meshforge.json](HUB_GUIDE.meshforge.json) | SilkFly, the Guide | 114 | 9 | 0 | 0 |
| [HUB_RANKS.meshforge.json](HUB_RANKS.meshforge.json) | The Ranks Herald | 95 | 11 | 0 | 0 |
| [HUB_SHOP.meshforge.json](HUB_SHOP.meshforge.json) | The Shopkeeper | 114 | 11 | 0 | 0 |
| [HUB_WARDEN.meshforge.json](HUB_WARDEN.meshforge.json) | The Chapter Warden | 114 | 9 | 0 | 0 |
| [IRI.meshforge.json](IRI.meshforge.json) | Iri, the Namekeeper | 42 | 2 | 33 | 0 |
| [MOB_CRAWLER.meshforge.json](MOB_CRAWLER.meshforge.json) | Crawler | 24 | 2 | 8 | 0 |
| [MOB_FLYER.meshforge.json](MOB_FLYER.meshforge.json) | Flyer | 19 | 1 | 13 | 0 |
| [MOB_GUARD.meshforge.json](MOB_GUARD.meshforge.json) | Guard | 27 | 2 | 18 | 0 |
| [MOB_SPITTER.meshforge.json](MOB_SPITTER.meshforge.json) | Spitter | 25 | 0 | 25 | 0 |
| [MOSS_GUARD.meshforge.json](MOSS_GUARD.meshforge.json) | The Moss Guard | 61 | 1 | 0 | 0 |
| [NPC_BELFRY.meshforge.json](NPC_BELFRY.meshforge.json) | The Belfry Keeper | 66 | 9 | 0 | 0 |
| [NPC_BELLKEEPER.meshforge.json](NPC_BELLKEEPER.meshforge.json) | The Bellkeeper | 74 | 12 | 0 | 0 |
| [NPC_BEYOND.meshforge.json](NPC_BEYOND.meshforge.json) | The Beyond Keeper | 75 | 11 | 0 | 0 |
| [NPC_PILGRIM.meshforge.json](NPC_PILGRIM.meshforge.json) | The Pilgrim | 82 | 11 | 0 | 0 |
| [NPC_WORKSHOP.meshforge.json](NPC_WORKSHOP.meshforge.json) | The Workshop Keeper | 73 | 8 | 0 | 0 |
| [PILGRIM.meshforge.json](PILGRIM.meshforge.json) | The Pilgrim | 46 | 3 | 29 | 0 |
| [SERA.meshforge.json](SERA.meshforge.json) | Sera, the Last Weaver | 48 | 3 | 27 | 0 |
| [TETHER_WIDOW.meshforge.json](TETHER_WIDOW.meshforge.json) | The Tether Widow | 23 | 3 | 0 | 4 |
| [THE_LANTERN_WARDEN.meshforge.json](THE_LANTERN_WARDEN.meshforge.json) | The Lantern Warden | 41 | 5 | 0 | 2 |
| [THE_MOSS_KNIGHT.meshforge.json](THE_MOSS_KNIGHT.meshforge.json) | The Moss Knight | 47 | 6 | 0 | 0 |
| [THE_WEAVER.meshforge.json](THE_WEAVER.meshforge.json) | The Weaver | 39 | 3 | 0 | 0 |
| [VEILMOTHER.meshforge.json](VEILMOTHER.meshforge.json) | Veilmother | 16 | 2 | 0 | 1 |
| [VESPER_THE_MAPKEEPER.meshforge.json](VESPER_THE_MAPKEEPER.meshforge.json) | Vesper the Mapkeeper | 43 | 6 | 0 | 0 |
| [WEAVER.meshforge.json](WEAVER.meshforge.json) | The Weaver | 43 | 3 | 26 | 0 |
