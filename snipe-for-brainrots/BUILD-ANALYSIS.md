# The 32 fed builds — player-POV analysis

Analysed 2026-12-23 by decoding every grid in
`wip/workshop/schematics/build-explorer/data/` (`00.bin.gz`–`31.bin.gz` +
registry + manifest) and rendering isometric surface views of all 32
(19 is a byte-identical grid to 12, so 31 distinct shapes). Judged from
**player POV** — silhouette, focal point, depth, colour discipline,
eye-level detail — not block counts.

Catalogue double-check: Bloxd Tools item list (bloxdtools.pages.dev/items)
agrees with official `BLOCK_NAMES.txt`: fences ×11 woods, fence gates ×11
(Pine #7671, Jungle #7735, Palm #7751, Pear #7767, Cherry #7783,
Spectral #7799, Mango #7815, …), slabs ×97 roots, stairs ×90 roots,
trapdoors ×11, doors ×11, carpets ×16, ladders ×12, item pedestals ×11,
portal blocks ×16 colours (#2028–2044).

## Universal principles (what makes every one of these appealing)

1. **Silhouette first.** Readable at 50–150 blocks: dome, fortress ring,
   giant trees, viaduct arches, split-colour slab.
2. **Focal centre + boundary.** Eye lands on one centre (gold pyramid,
   stump arena, fountain, portal), a ring/wall/rim orients you (28, 04, 20, 02, 18).
3. **Every face finished.** Strata bands, rim teeth, eaves, parapets —
   no bare back sides (13, 07, 30, 08).
4. **Partial blocks at every junction.** Slabs/stairs/fences/trapdoors/
   carpets soften transitions; the 32 builds contain ~197k partial cells.
   Full-cube-only building reads as toy blocks (our original strip).
5. **Colour discipline.** One material family + one saturated accent
   focal (00 red/white→portal, 05 grey→city accents, 18 grey→interior colour).
6. **Negative space.** Repetition reads because of voids between masses
   (01 towers, 15 stages, 06 sparse verticals) — not picket density.
7. **Eye-level clutter.** Counter-height props (furnace, trapdoor, books,
   carpets, crates) invisible in overview, delightful in first person (23, 24, 18).
8. **Outline matches type.** Organic lobed outlines for terrain (04, 07, 13);
   crisp rectangles for fortifications (01, 02, 17). Mismatch = toy.

## Per build

### Hub / settlement shapes (most directly stealable for SFA hub)
- **28 spawn+enchant+crate** — Circular-walled raised plaza on a cliff base,
  gold pyramid focal centre, green tree rim, red-roof annexes attached
  outside the ring. Player POV: instant orientation — centre, ring, exits.
  *Steal:* hub focal centre + ring + distinct destination buildings.
  *Done:* fountain focal, octagon inlay rings, four-arm spokes, corner towers.
- **00 ANGEL_AND_DEVIL…SKY_PORTAL_SPAWN** — Vast split red/white slab with a
  tiny colourful portal structure at centre. Player POV: ground contrast
  does the wayfinding; centre pops by colour alone. Caution: giant flat
  slab is boring at your feet — needs surface breakup.
  *Steal:* two-tone terminus ground + compact glowing focal (Subzero portal).
- **27 spawn dungeons 2** — Broad grey cross-shaped roof surface; appeal is
  the concealed interior beneath. Player sees layered decks.
  *Steal:* layered/overlapping roof decks on annexes; otherwise skip.
- **18 dungeon defence** — Walled compound, corner towers, dense lived-in
  interior (books, carpets, clutter at eye level).
  *Steal:* perimeter + corner towers (hub watchtowers done); interior
  clutter density for shop/pens (partly done: crates, pedestals, benches).

### Buildings
- **30 tavern** — Steep interlocking pitched roofs, tall gable/spire, stone
  base, timber lower edge. Player at street level reads roofline + eaves.
  *Steal:* Gun Shop stepped slab roof, chimney, supply annex (done).
- **02 CHRISTMASBASE_LIBRARY (ZAZ)** — Exterior: decorated red/green box,
  patterned roof with gold centre star. Interior: centre + four arms +
  organised perimeter. *Steal:* hub four-axis plan (done), patterned flat
  roof inlay; seasonal palette only fits Frost/Subzero accents.
- **26 mansion** — One dominant dome, clustered round towers/volumes,
  steep satellite roofs. Player: dome = landmark from anywhere.
  *Steal:* Subzero ice dome cluster (done); candidate for Kingdom.
- **21 hallway** — Long building, grey main roof, surprise green roof
  terrace, colonnaded side rhythm. *Steal:* grass-slab roof layer on annex;
  long colonnade rhythm already adapted as framed bays.
- **23 k1 also / 24 k11** — Dense castle-towns on rocky bases: teal roofs,
  layered elevations, red accents, hundreds of eye-level fixtures
  (furnace + trapdoor + rope at one counter in k11). Player POV:
  overwhelming richness, always something at hand height.
  *Steal:* landmark complexity recipe for late zones (clustered towers,
  accent roofs, counter props). Whole-building import would clash (medieval
  town vs SFA) and is far over scale.
- **25 k22** — Small island with tall stacked tower; fixtures stacked at
  several elevations (furnace → potion table → bookshelf). *Steal:*
  vertical stacking of interest on watchtowers/landmarks.

### Fortifications / structures
- **08 bridge** — Masonry viaduct: repeated pointed arches, narrow piers,
  parapet teeth. Player passes *through* the rhythm. *Steal:* entrance
  arches — pier collars/heads, stepped haunches, pointed centre profile,
  slab parapets (done).
- **01 ANIME_INFINITY_CASTLE pt.4** — Plain giant boundary wall containing
  a dense field of repeated timber/gold framed towers. Inside POV: framed
  bays + voids rhythm. *Steal:* framed bays (done). *Avoid:* blank slab
  perimeter walls — break them with towers/openings.
- **17 dungeon 4** — Fortress mass with corner towers on a green base;
  silhouette does the work from any angle. *Steal:* zone-gate tower pairs.
- **14 dungeon 1 / 15 dungeon 2 (2) / 16 dungeon 2 / 12 d3 actually / 19 dungeons 3.**
  Exterior: stacked grey slabs / separated rocky stages / lava contrast.
  Appeal is interior (modular floors, hazard colour). *Steal:* layered
  floorplates and hard colour contrast (volcano/alien done); two-tone
  chunky masses with contrasting roofs (12/19). Interiors don't fit
  outdoor SFA lanes.

### Terrain / landscape
- **07 bloxd.gun.schem** — Irregular floating island: layered cliff edges,
  waterfall, many tree silhouettes, detached satellite islet. Player:
  horizon never straight. *Steal:* pad rim teeth, hills, pools (done);
  waterfall columns on wet zones = next candidate.
- **13 d55** — Cliff-island diorama: grass top, waterfall, red mushroom,
  fully finished strata faces on every side. *Steal:* finish hill faces
  with strata bands; waterfall + pool pairings.
- **04 Golem_Hunt** — Lobed organic island, two giant framing trees, round
  stump arena centre. Player: canopy frames the focal centre perfectly.
  *Steal:* pens/training yard as lobed green enclosure framed by big
  trees — flagged as next pass (pens still read as rectangular cages).
- **03 Dr3am** — Separated flat colour masses (blue/purple/beige slabs)
  with small structures; abstract from above, platform-like at eye level.
  *Steal:* bold colour blocking only; structures unreadable, skip.
- **06 TowerofTrials** — Sparse verticals: diagonal stair ramp, thin tower,
  lone canopy. Player: climb/progression read, lots of sky.
  *Steal:* stair ramp to a sniping ledge; vertical accent spires.
  Alone too sparse to copy.
- **22 ice race 1st part v2** — Long flowing ice slide course with trees
  and checkpoints. Player-at-speed POV: flow and banking matter.
  *Steal:* Subzero ice slide/ridge feature on the pad.
- **10 cave part ice v2** — Grey rocky dome mass vs curved ice slide/spire
  + tiny tree islet. *Steal:* stone-vs-ice contrast landmark (Subzero
  dome done; slide = candidate).

### Props / small builds (eye-level heroes)
- **20 fountain** — Wide basin → rising tiers → spire, blue water centre.
  *Steal:* hub fountain (done, tiered + slab rim + stairs).
- **29 statue** — Compact stone humanoid; silhouette reads at distance,
  limited stone-slab palette. *Steal:* Subzero guardians (done, simplified).
  Exact asset would need meta for slab arms — see .bloxdschem note.
- **31 twee** — Slender trunk, irregular offset slab-canopy clusters with
  gaps, related greens. *Steal:* tweeTree (done, hub + backdrops).
- **09 cage** — Cylindrical cage prop: dark rim, wood slats, bone/antler
  protrusions, thin wires. Overview loses the wires; close-up it's a
  great prop. *Steal candidate:* display cage in pens for caught animals.
- **05 SpaceCityDone** — Dense grey city masses at varied heights,
  saturated accent zones, one dark volume. *Steal:* Robot City dark
  volume + spire (done); accent-colour wayfinding per zone.

### Reference only (not places)
- **11 colour palettes** — Flat physical swatch sampler. Use for palette
  picking (zone floor/accent pairs); never build it.

## .bloxdschem — resolved

The attached viewer is the newer build with a Download button; its
encoder (`Jx`) writes native `.bloxdschem` (version-5 header, 32³-chunk
RLE of Bloxd internal block IDs). `wip/scripts/export-bloxdschems.py`
replicates it byte-for-byte — verified identical to the viewer's own JS
(Node run on 08/09/20/29/31) and round-trip-decoded cell-for-cell for
all 32. The repo's stored viewer copy was updated to this attached
version (SHA-256 `75f53a5c…`). **All 32 schems are in
`schems/`** (3.9 MB total), ready to import in-game.

- Grid values are Bloxd internal IDs and every meta variant is its own
  ID, so rotations, slab halves/sides, stair corners, open states, door
  halves, fence connections and bookshelf book counts all survive.
- The only loss vs the originals: block-entity contents. Manifests
  claim ~5.4k metadata records (Code Block code, chest contents, sign
  text) but the extracted `.meta.json` maps are empty, so schems carry
  empty Code Blocks/chests. Geometry is exact; functionality would need
  re-adding. (The viewer's own notice says "not yet verified 1:1" —
  treat an in-game import as the final check.)
- Next quality step available: embed exact set pieces (28 hub ring,
  30 tavern frontage, 08 bridge bay, 20 fountain, 29 statue, 31 twee)
  into the SFA autobuilder, or import the schems in a test world and
  diff against the procedural adaptation.

## Status vs SFA map

Done from the builds: framed bays (01/08), pointed arches (08), hub
four-arm inlay plan (02/28), tiered fountain (20), tavern roof + annex
(30), island pad edges + pools + hills (07/13), twee trees (31),
Subzero portal/dome/guardians (00/26/29), Robot City dark volume (05),
partial-block catalogue throughout (verified vs BLOCK_NAMES + BloxdTools).

Still on the table (player-POV gaps): pens as lobed enclosure framed by
trees instead of cage rectangles (04); landmark clusters with layered
elevations in late zones (23/24/26); finished strata faces + waterfalls
on backdrop hills (13/07); ice slide on Subzero pad (22/10); grass-slab
roof layer on annex (21); cage prop in pens (09); real Portal blocks
(#2028–2044) as the Subzero membrane, pending live behaviour check.
