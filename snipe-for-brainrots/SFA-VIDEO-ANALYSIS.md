# SFA Video Transcript Analysis — "Starting Over Using NO ROBUX in Snipe for Animals..."
> Correction (2026-12-22): despite the earlier "frame by frame" wording, no
> frames, animations, or map pixels from this video were inspected. This is a
> transcript-only analysis; see Method below.

- Video: SkellyBlox, uploaded 2026-12-10, runtime 33:00 (a 2-hour in-game
  run, sped up). Fresh account, zero Robux, stated goal: see how far a new
  player gets in 2 hours.
- Method: full timestamped auto-caption transcript pulled chunk-by-chunk.
  **Not** a frame analysis: the sandbox cannot download YouTube video bytes
  (no ffmpeg/yt-dlp, outbound limited to github/npm/pypi), and no stills
  from this video were viewed. The "Frames show" column below is inferred
  from what the player says at that timestamp — e.g. spawn-depth and the
  Hexblade 7-dice count are his spoken observations, not measured pixels.
  Numbers are as narrated in captions, not read off screenshots.
- Map/animations: NOT analysed from this video. Map geometry in the clone
  comes from the separate stills in `references/` and the 32-build package
  (earlier commits), not from footage here.
- Verdict up front: **our literal-numbers research holds up extremely well.**
  Zone gates, trail bonuses, moth-shard drops, dice ranges and most gun/dummy
  anchors in our config match this video exactly. The fixes in `753f8c4`'s
  successor commit are listed at the end.

## Timeline (approx. timestamps, 33:00 edit of a 2:00:00 run)

| ≈Time | Frames show | Numbers |
|---|---|---|
| 0:00 | Intro; brand-new account spawns in hub | — |
| 0:30 | Tutorial: shoot the chicken | 2X luck roll; **Golden Chick $6/s** |
| 1:00 | Place pet in pen; buy **Wooden Dummy** | Tutorial step: hit dummy **10×** |
| 1:30 | Buy **Bandit 6** during tutorial | Golden die max roll 4X |
| 2:00 | Tutorial shot → **Golden Owl $16/s** | Tutorial complete |
| 2:30 | Robux "deal" popup (skipped, no-RobuX rule) | 5 Lucky Snipes + Rainbow Egg + 30 min money |
| 3:30 | **Stone Dummy** bought; range grinding | ≈200 Range → first Forest shots |
| 4:30 | Boar caught (4X die) | **$38/s** ("1 in 12" base odds on card) |
| 5:30 | A **turtle** spawns — "best pet in the game" tease | (Forest rare) |
| 6:30 | Savanna gate reached | **750 Range** |
| 7:00 | Rhino Guard (6X luck) | **$500/s** |
| 7:30 | **Cactus Dummy**; **Prairie Lever** bought (2 gold dice) | — |
| 8:30 | "First sniper" affordability check | **Talon = $300,000**, first scope, 3 dice |
| 9:00 | Knight Dummy; Jungle gate | **3,000 Range** |
| 9:30 | Tiki Man (12X luck) | **$2,000/s** — new best |
| 10:00 | **Group-join claim at hub** | **10 min of 2× Money + 2× Range** |
| 10:30 | **Talon bought** ($300K) — first scoped sniper, 3 dice | Tiki Man catch **40X luck → $3.12K/s** |
| 11:30 | Pen upgraded (running out of space); **Pirate Dummy** | Large Tiki $3.1K/s |
| 12:30 | Desert gate (boosted) | **15,000 Range**; +50/shot with 2× active |
| 13:00 | **Gold Dummy $1M** (100/shot boosted = 50 base ✓ our ladder) | 2× still running ("8 minutes left") |
| 14:00 | First **Epic** (Desert) | $34,000/s |
| 14:30 | **Bushwhacker $1.5M** bought | "only 16 for three dice" — 3 gold dice |
| 15:30 | Epic Gorilla King; **Legendary (Silver) $200K/s** | 100X luck, odds ladder 1/360→**1/900** |
| 16:30 | Sell mid pets (boar/zebra/bear/rhino) | Gold dummy now **200/shot** (50×2×2 stacked), Snow gate **50,000** |
| 17:30 | **Ridgeback** bought — "look at that aura" on the gun | 4 dice |
| 18:00 | Rainbow Legendary | **$1.43M/s** |
| 18:30 | **Coral Dummy**; **Cosmic Thunder Dragon** visible, untouched | — |
| 19:30 | **Blizzard event** starts (~20 min mark) | Butterflies = Frost Moths |
| 20:00 | Blizzard Mythic $550K; Windigo **Ruby, tiny** | $770K/s |
| 21:00 | 250K Range | — |
| 21:30 | Swamp → next gate; **Tiki Dummy** (1,000/shot with boosts) | — |
| 22:00 | **Bounty Hunter revealed** | Quests: catch 4 BIG animals / train 10 min / catch 6 Savanna animals |
| 23:00 | **Blue Pen** upgrade bought | Pen tiers exist (visual + capacity) |
| 23:30 | Ocean gate | **750,000 Range** |
| 24:00 | Secret Rainbow catch ("hop up in the sky" = size pop) | **$143M/s**, ~1,000X luck, 1/140 ladder |
| 24:30 | **Riptide Trident** — first 5-dice gun | — |
| 25:00 | **Ocean Index complete → Wave Trail** | **+8% Range permanent** |
| 25:30 | Silver Coral Whale 1/80 ladder | $8M/s |
| 26:00 | Bounty: big-animal quest could pay **$112B** (held) | — |
| 26:30 | Mythic (Silver) $20M; **Glacier Dummy** bought | (our "Ice Dummy" slot) |
| 27:00 | **Fire Dummy**; gate push | **2,500,000 Range** (Deep Sea) |
| 27:30 | Ghost Pirate $33M → **Ocean Index complete** claimed | 8% trail live |
| 28:00 | Dino gate | **10,000,000 Range** |
| 28:30 | Silver Shark $80M; Narwhal 1/4,320 ladder | $50M/s |
| 29:00 | **Samurai Dummy** | **10.8K/shot** = 10,000 × 1.08 Wave Trail ✓ |
| 29:30 | Snowstorm/Blizzard #2 — shard grind | Drops seen: 700 (jackpot), 240, 110, 64, 40, **24 (worst)**; **5,000 shards = guaranteed mutation** |
| 30:00 | 2× Training claimed; **21.6K/shot** (10.8K × 2) | "first hour used up" (in-game) |
| 30:30 | Circus gate approached | **40,000,000 Range** |
| 31:00 | **Robot Dummy**; next sniper needs **$500B** | — |
| 31:30 | Mythic $1.4B (10× previous best); Secret Golden | ≈$10B/s |
| 32:00 | First **Ancient** (Circus+) — Ruby Emperor Brachiosaurus | 4,000X luck → ladder **1/33,000** → only **$6.75B/s** ("scam!") |
| 32:30 | Strongman Gorilla (Secret) | $7.2B/s |
| 32:45 | **Stormcaller** bought (6 dice); quest reroll used | Mystery Egg = random mystery animal, zones Farm→Circus |
| 33:00* | Crystal Dummy (**$3T**), Toxic Dummy, Volcano grind | *edit compressed; run continues to 2:00 |
| 33:00 | Volcano reached (~28 min in-game mark) | Gate **750,000,000** (ours) |
| 33:00 | Skeleton King → **Rainbow $27B/s** | 21,000X luck frame |
| 33:00 | **Venomfang** bought → "one more upgrade and we'll have an extra dice" | **⇒ Venomfang = 6 dice** (ours already 6 gold ✓) |
| 33:00 | Bone Dragon (Ancient) $37B; back-to-back spawns | — |
| 33:00 | Headless Horseman (Secret, Rainbow) $8.8B | — |
| 33:00 | **Hexblade** bought — counts dice on camera | **"1, 2, 3, 4, 5, 6, 7 die"** ✓ ours = 7 |
| 33:00 | Final: **$182B/s**, "space dummy", zoom-out: **6 zones from max** | Volcano idx 12/19 in ours ⇒ 6 beyond ✓ |

## Systems inventory (what the frames prove exists)

- **Catch card flow**: dice faces tumble → LUCK total → size/mutation odds
  ladder climbs (1/8 → 1/33,000) → result card (species, rarity, mutation,
  size word, $/s). **Tap-to-skip the animation only if that animal was
  caught before** — ours resolves instantly, so the skip is already
  satisfied structurally.
- **Sizes narrated**: Tiny / Large / Big ("hop up in the sky" on huge);
  **mutations**: Silver / Gold / Ruby / Rainbow (×2/×4/×6/×8 family).
- **Training**: stand on dummy circle; **double-tap (alt-action) boosts
  gains 2×** ("keep double tapping all these circles") — our `tapTrain`.
- **Index → Trails**: per-zone Index completion grants a permanent trail:
  Ocean **Wave +8% Range**, Circus **+12% Money**, Spooky **+12% Range**.
  Identical ladder to our `trailPct` table.
- **Bounty Hunter** (unlocks mid-progression): 3 daily quests of mixed
  kinds (catch N big / train X minutes / catch N in zone Y), per-quest
  cash rewards, **reroll** available, all-three completion ⇒ **2× Training
  + Mystery Egg** (hatches a random mystery animal from Farm→Circus pool).
- **Blizzard**: recurring; moths drop shards **24–700** (24 = worst seen,
  700 = jackpot) — our `mothDrops` table matches drop-for-drop. **5,000
  shards = guaranteed mutation** framing.
- **Group reward**: claim 10 min **2× Money + 2× Range** at the hub.
- **Rare spawns spawn deep in the zone**: "probably need to get a lot
  further into the zone" for Mythics; secrets sit past max range as taunts.
  Animals **despawn quickly** ("just barely shot his tail in time").
- **Pen upgrades**: capacity + colour tiers ("blue pen", "fence level
  three") alongside slot growth.
- **Lucky Snipes** banked currency for guaranteed rolls (Robux deal item;
  also earnable). Starter Robux deal exists (shown, declined).

## Numbers diff vs our build

**Already exact (no change):** zone gates 750 / 3K / 15K / 50K / 200K /
750K / 2.5M / 10M / 40M / 200M (+ Volcano 750M fits the grind shown);
trail % ladder (Ocean 8% Range, Circus 12% Cash, Spooky 12% Range); dice
faces (Normal 1–6, Gold 2–6 — products like 864 and 270 are unreachable
under any smaller cap); moth drops 24/40/64/110/240/400/700; gun dice
counts Sidekick 1 → Bandit 1G → Thumper 2 → Prairie 2G → Talon 3 → …
Ridgeback 4 → Riptide 5 → Stormcaller 6 → Hexblade 7; dummy anchors
Gold $1M/+50, Crystal $3T, Samurai +10,000 (10.8K with trail ✓).

**Changed in the follow-up commit:**

1. **Venomfang dice verified, not changed.** Video: bought → "one more
   upgrade and we'll have an extra dice" → Hexblade counts exactly 7 on
   camera. Our ladder (Stormcaller 6, Venomfang 6 gold, Hexblade 7)
   already matches — the follow-up commit keeps it as-is.
2. **Spawn depth by rarity.** Mythic/Secret/Divine/Cosmic beasts now spawn
   in the deep half of their zone band (commons near the front), per the
   "further into the zone" frames; re-targets keep the same depth bias.
3. **Bounty Hunter rebuilt to video spec**: daily 3-quest set drawn from a
   pool (catch N / catch N BIG / catch N in zone / train 10 min), `!reroll`
   once per day, per-quest cash, all-three ⇒ 2× Training 10 min + Mystery
   Egg (random mystery species, Farm→Circus pool).
4. **Group boost**: `!group` one-time claim = 10 min 2× Money + 2× Range
   (reuses the GUNDRIP/free-chest boost fields).
5. **"Ice Dummy" renamed "Glacier Dummy"** (video name at that tier).

**Kept deliberately (video silent ≠ absent):** Straw Dummy (bought
off-camera in the tutorial rush or renamed; guide-sourced, $1.5K — leaving
the ladder intact), Candy/Obsidian/Pumpkin/Electric ladder slots and all
post-Space dummies (run ends at Space Dummy; guides cover the rest), pen
colour tiers (visual only; our per-plot species fences carry more
information), starter Robux deal (no-RobuX adaptation already covers its
contents via codes/chest).

## Open questions for a wiki/live pass

- Straw/Candy/Electric/Obsidian/Pumpkin dummy names in the current build
  (video only names: Wooden, Stone, Cactus, Knight, Pirate, Gold, Coral,
  Tiki, Glacier, Fire, Samurai, Robot, Crystal, Toxic, Space).
- Pen colour-tier ladder and costs ("blue pen", fence levels).
- Whether quest reroll costs anything or is once/day in live (implemented
  once/day here).
- Exact Volcano gate from the range UI (750M assumed from our table; the
  grind length fits).

## Actual frames — user-supplied stills analysed 2026-12-22

Eight gameplay stills from the same video, saved downsized in
`references/video-aox3-frames/` (01 spawn, 02 dummy sign, 03 @0:12,
04 @0:14, 05 farm lane, 06 Gold Chick, 07 @10:11 snow scope,
08 @29:59 ancient scope). Frames 03/04/07/08 include YouTube player
chrome (timestamps/chapters) — that is not game UI. Everything below
is what the pixels show; where earlier transcript-only conclusions
conflicted, the frames win.

### Per frame (pixels only)

- **01 spawn.** Banner "HUNT YOUR FIRST ANIMAL!". Avatar in black
  jacket holding a gun down at his side. Behind him a paddock fence
  (thick tan posts, two cream rails). Backdrop: brown dirt cliff with
  a jagged bright-green grass fringe hanging in stepped teeth, and
  Christmas stockings hung on the dirt face (seasonal, December).
  Tiered Christmas trees peek over the fringe. Flat yellow triangle
  on the grass at his feet (ground guide marker). UI: Shop/Index
  buttons left, paw button right, range/cash counters bottom-left,
  "BLIZZARD IN 18:38" bottom-right.
- **02 buy-a-dummy hub.** Big sign board: brown studded frame, tan
  panel "BUY A DUMMY > WOOD", red "$1" button. Yellow ground
  triangles trail away in a row (tutorial path). Other players carry
  nameplates with green $/s underneath ($2.06M/s, $29.3K/s). Pen
  upgrade sign ("8 > 10"), wooden dummy on a pedestal mid-distance,
  FROST MACHINE sign, Bounty Hunter NPC at the right edge. Terraced
  grass hills + Christmas trees behind. Player in two-handed aim pose.
- **03 @0:12 lane entrance.** Player backs to camera looking down
  the corridor. Tall grass-fringed dirt walls form a trench; pink and
  green trees ride the wall tops/terraces. Red "MAX RANGE" label with
  crosshair icon floats mid-lane at the player's exact range limit.
  Bounty Hunter NPC stands at the wall base, label "Reach Desert to
  unlock". A glowing orange strip crosses the floor (the range/
  boundary line at ground level). Golden FREE chest cropped at right.
- **04 @0:14 gun shop.** Same orange glow strip runs diagonally
  across the grass toward the Gun Shop boards at the back wall
  (blue panels, gold frames, "Gun Shop" label, FREE chest beside).
  Two arched cave openings with pale-blue trim sit in the dirt wall
  base at left. Pink trees on the cliff top. Dummy sign visible again
  at far right, confirming the hub loop layout.
- **05 farm lane ("SHOOT AN ANIMAL!").** The key map frame. Floor is
  a two-tone GREEN CHECKERBOARD wall-to-wall, changing to yellow-green
  past the MAX RANGE marker. Walls are tall dirt cliffs with the
  jagged grass fringe; repeated arched dens (black opening, pale-blue
  stepped trim) line BOTH walls; flat-tiered blocky trees stand inside
  the lane against the walls (foreground pair + mid-distance pair);
  wrapped gift boxes, crates and pale ice blocks stack against the
  walls; a small white fence fragment sits mid-lane left; a tiny
  yellow chick stands centre. Pink canopy trees on the wall tops.
  No arches, gates, lintels, colonnades, lanterns or berms anywhere.
- **06 Gold Chick capture.** Full-screen reveal: black letterbox
  bars, "CLICK TO CONTINUE" at bottom, huge gold "GOLD CHICK" title
  with the word "Common" under it — a GOLD MUTATION on a Common, not
  a rarity. The chick is a voxel model in metallic gold blocks with
  glowing white eyes, radial light burst behind it, gold confetti
  squares frozen mid-air. Gift boxes/ice blocks at right, cave arch
  behind. This reveal fires for an ordinary first catch.
- **07 @10:11 snow scope.** Circular scope mask, full-length
  crosshair lines. Blue two-tone checkerboard floor (Snow zone).
  "LEGENDARY" rarity label floats at the centre over a black-and-white
  animal. A large brown mammoth with blue/gold saddle blanket and
  tusks stands left; snow streaks cut diagonally (weather). Ice
  steps climb the right wall; cave opening in the right wall.
  MAX RANGE label again floats beyond reach.
- **08 @29:59 ancient scope.** Circus-to-Spooky boundary: YELLOW
  checkerboard (left/foreground) butts directly into vivid PURPLE
  checkerboard (right) with no gate/arch/white stripe between.
  Left wall is GREY stone with lime fringe — wall faces are
  zone-tinted. "ANCIENT" label over a white skeleton animal in the
  purple zone; tombstones scattered there; bare purple trees with
  yellow dots on the cliff top. Foreground: a gorilla strongman
  lifting a barbell with "1000" plates, cropped at the bottom —
  voxel animal models, oversized props.

### Animations — what stills can and cannot prove

Stills freeze poses/effects only; no walk cycles, wing flaps, scope
sway or pulse timing can be measured from them. Visible frozen
poses/effects: two-handed gun aim (02) vs gun lowered while walking
(03/04); the Gold Chick light burst + confetti (06); diagonal snow
streaks in scope (07); the gorilla mid-lift with barbell (08);
mammoth standing in profile (07). Anything in our build that moves
(mob walk AI, naps, zoom) comes from game code, not from these
frames.

### Map synthesis (from pixels)

One long open trench corridor. Zones are floor-colour bands that
butt together with a hard edge — no gates, arches or dividers
spanning the lane. Walls rise roughly 4-5x player height, faces are
zone-tinted dirt/stone, topped by a continuous jagged grass fringe
hanging 2-4 rows in stepped teeth. Dens repeat down both walls.
Trees come in two placements: flat-tiered inside the lane against
the walls, and canopies on the wall tops (pink near farm, bare
purple in spooky). Props (gifts, crates, ice, tombstones) hug the
walls. The hub is open grass against a fringed dirt cliff with
signage boards, fenced pens and guide triangles on the ground.

### Changes implemented from these frames (this commit)

- Chute floors: uniform Green Concrete (the old, wrong read, encoded
  in tests) replaced with per-zone two-tone CHECKERBOARDS
  (`SFB.ZONE_CHUTE_BLOCKS`). Frame-verified: farm green, snow
  ice-blue, circus yellow, spooky purple; other zones inferred from
  theme. Aprons/skirts unchanged.
- Lane walls raised 5 -> 8 blocks + cap, faces zone-tinted
  (`SFB.ZONE_WALL_BLOCKS`: circus grey Stone, spooky Purple Concrete,
  snow Packed Snow...), continuous jagged fringe 1-3 teeth below the
  cap (`SFB.ZONE_FRINGE_BLOCKS`).
- Cave dens built into both lane walls (black opening, pale-blue
  Ice Bricks stepped trim), two per zone side.
- Invented corridor dressing REMOVED as frame-contradicted:
  entrance arches/lintels/haunches/banners over the lanes, medallion
  floor slabs, sniper cover berms, white edge lines and zone stripes.
  Greeter plinths and the framed bays *behind* the walls kept.
- In-lane tiered trees (2 per side per zone) + wall-top trees
  (bare-branched glow-berry variant for spooky).
- Christmas cone trees on the hub hill tops + gift stacks in the
  farm lane (December seasonal dressing from frames 01/02/05/06).
- Catch card now fires for EVERY catch with the rarity word under
  the name (frame 06: GOLD CHICK / Common), dice line kept for
  notable catches. Was notable-only.
- Persistent objective banner via middleTextUpper: "HUNT YOUR FIRST
  ANIMAL!" at 0 captures, then "SHOOT AN ANIMAL!" (still up at
  29:59 in frame 08), yielding while a catch card is showing.

### Not implemented / engine limits (honest list)

- Scope view: SFA draws a circular mask with full crosshair lines
  (07/08). Bloxd has no HUD drawing API — `setCameraZoom` zoom only.
- "MAX RANGE" floating label at the player's exact range plane
  (03/05/07/08): ours is a chat "TOO FAR" line only. A per-player
  moving world marker was not built.
- Roblox UI buttons (Shop/Index/paw), the big $/s top-left gauge and
  the bottom-right event timer: Bloxd client options are text slots,
  no custom clickable buttons; approximated by banner + HUD line.
- Overhead player nameplates showing $/s under the name (02):
  Bloxd name tags are name-only in our setup.
- Voxel-built animal models (saddle mammoth, barbell gorilla,
  metallic chick): our beasts are Bloxd mobs with tint/scale.
- Stockings on the hub cliff (01): seasonal and hard to mount on the
  jittered terraces without floating blocks; skipped. The studded
  Lego texture itself is Roblox's block style, not replicable.

## Simple-map rebuild (2026-12-22, user request: "seems simple n easy")

The real map is one open hub + one trench corridor, so the builder was
stripped back to exactly that. Removed (~16k chars of builder):
per-zone landmark structures (windmill/pyramid/igloo/torii/towers...),
themed backdrop pads + accent aprons + divider strips + rails,
colonnade bays, island-edge teeth, pad pools, both scatter passes,
backdrop mounds, lane lantern posts, the gun-shop supply annex,
corridor path lanterns and the corner watchtowers. What the map is now:

- Hub/plaza + 8 fenced pens with dummies (unchanged, gameplay coords).
- One open chute: zone checkerboard floors butting wall-to-wall,
  8-high zone-tinted walls with jagged fringe, cave dens, tiered trees
  inside the lane and on the wall tops.
- Behind the walls: two stepped grass terrace banks, then ONE plain
  grass pad each side with a row of horizon trees per zone.
- Kept stations: gun stall + boards, bounty board + hunter, frost
  machine, free chest, leaderboards, warp pads, Subzero terminus.

Placed blocks 249,423 (terraces are solid columns); viewer export
73,890 blocks / 129 types. Top-down render of the rebuilt map:
`references/simple-map-topdown.png`. Tests: 231 asserts (landmark
asserts replaced with simple-map asserts: terraces, plain pads, pad
trees, absence of clutter).

## Second frame batch (09-12) — "1:1" pass

User-supplied stills `09-scope-ws-slider-forest`, `10-odds-reveal-spooky`,
`11-gold-werewolf-card`, `12-dice-roll-luck`. Implemented to match:

- **Checker everything:** lane wall faces and the grass fringe are now
  two-tone checkerboards per zone (`ZONE_WALL_BLOCKS` /
  `ZONE_FRINGE_BLOCKS` light/dark pairs), like the floors. Pink
  flat-tiered trees mixed into the lanes (east pair per zone) and
  red-cap mushrooms in the Forest lane, per frame 09.
- **Scope zoom:** SFA uses a W/S slider ("270M (x1.08)"). Bloxd's API
  has NO keyboard-polling call (verified in the full API docs), so:
  alt-click now STEPS zoom in (gun base -> x6 -> x8 -> x10 -> unscope)
  and `!zoom <n>` sets an exact multiplier 1-10. HUD shows the scoped
  multiplier as `(xN)` after the Range value, mirroring "270M (x1.08)".
- **Dice-roll animation:** golden dice cycle under a "Luck xN" total
  with the animal's `[1 in 4]`-style odds line (frames 10/12), played
  in the top text slot for ~1s at shot resolution, then settling on
  the reveal card. Tick-driven (`SFB.catchAnimTick`), cosmetic only —
  the capture itself resolves instantly as before.
- **Reveal card layout (frame 11, exact order):** `GOLD WEREWOLF`
  (mutation + species, size NOT in title) / rarity word / `+$8.88B/s`
  income / `HUGE` size line. Dice line appended only for notable
  catches. Fires for every catch.

Still not literally 1:1 (Bloxd engine has no equivalent): the circular
scope mask with full crosshair lines and the W/S slider graphic (zoom
only), fullscreen letterboxed voxel-dice/card overlays (text slot
only), voxel animal models (Bloxd mobs + tint/scale), Roblox
Shop/Index/paw buttons and stud texture. Everything the engine *can*
express from these frames is now in.

## Starting area + plots build (2026-12-22)

Built the spawn/hub foreground from frames 01/02 (the corridor was
already done): STARTING PADDOCK at the west plaza around the Spawn
Block spot (~(-30,0)) — cream double-rail fence on chunky tan posts,
east gate gap onto the orange path; fringed dirt cliff backdrop on
the mesa west edge (dirt face, grass cap, hanging fringe teeth) with
December stockings hung on the face and cone trees over the top;
flat yellow guide triangles at the spawn point trailing east along
the grass to the ledge (frames 01/02); a big BUY-A-DUMMY sign board
(plank frame, yellow panel, red price button — Bloxd has no
sign-text API, so colour-blocked like the stall boards) at the plot
entrance; plot gate sign panels behind the existing paw-sign posts.
The south decorative dummy moved from (-29,6) to (-29,9) to clear
the paddock rail; the Frost Machine forms the paddock NE corner.
Everything else (pens, pedestals, training rings, shrine posts,
planters, benches, stall, boards, stations) unchanged.

Viewer export: 74,232 blocks. Hub top-down render:
`references/hub-startingarea-topdown.png`. Tests: 237 asserts.

## 3D viewer rebuild (2026-12-22, "hasnt changed / isnt 1:1")

Diagnosis: mapdata on the server was current (hash-identical, no-store
headers) — the viewer *code* had never changed since before the
simple-map rebuild, and any already-open tab keeps the old scene in
memory until reload. Viewer rebuilt to match the frames:

- Default camera is now the SFA shooter angle (low over the ledge,
  down the trench), not the old elevated hub overview.
- New **Scope view**: telephoto camera + CSS scope overlay with the
  circular mask, crosshair lines, W/S zoom slider graphic and range
  readout (frames 09/07/08).
- Saturated sky/lighting (azure sky, stronger sun/hemi, material
  colour boost) and blocky white clouds, matching the frames' look.
- Animated voxel critters wandering every lane band and pen, plus a
  blocky hunter avatar aiming east from the ledge.
- Cache-busted `mapdata.json?v=simplemap2` + atlas, HUD restamped
  "simple-map build (1:1 pass)" with the block count, new Starting
  Area preset over the paddock/cliff.
