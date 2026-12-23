# Bloxdhub Code Analysis — what we learned and adopted

Source: `bestscratcher2200-commits/bhub-code` @ `arena/526e1ec0-bhub-code`
(attached 2026-12-23), cloned and read in full for the building / cosmetic /
survival / mobs categories plus the `workshop-intake` NPC/pet codes.

The repo is a curated mirror of Bloxdhub Workshop mods: 18 reviewed mods under
`mods/<category>/<mod>/` (verbatim `world-code.js` + `INFO.md` + maintainer
reviews in `REVIEWS.md`), plus 64 raw captures under
`workshop-intake/untested-codes/`. Most PvP/admin/survival mods don't fit a
PvE sniping sim, but the **building, cosmetic and mob-behaviour** code contains
production-proven techniques we now use.

## Adopted (technique + where it lives now)

| Bloxdhub mod (creator) | Technique learned | Adopted as |
| --- | --- | --- |
| All Cosmetics and Characters (Aztec) | `attemptCreateMeshEntity("Person", {size, pose:"standing", textures:{skin,hat,head,eyebrows,eyes,back,body,hands,legs,shoes}})` + `setPosition` — a 46-character texture database | `SFB.NPC_SKINS` in `state.js`; `ensurePlazaNpcs` spawns textured Person meshes (Brent vendor, Robin bounty, Snowman frost, Gnome at the FREE chest, Knight at the Subzero gate) with NPC-mob fallback |
| The best Npc update (intake m8133) | Person mesh + `interactable`/`interactionPrompt` targeted settings + `setClientOption(pid,"dialogue",{line,speakerName,voice})` | Dialogue lines added to `SFB.plazaNpcAction` (guns/gnome/guard) on top of our existing `sayDialogue` system |
| Item Frames [UPD] (zachy) | Displayed items are **BloxdBlock meshes**: `attemptCreateMeshEntity("BloxdBlock",{blockName:itemName,size:[x,y,z],autoRotate:false})` mounted on the surface | `SFB._placeGunDisplays` — all 9 unique gun items mounted on the Gun Shop pegboard shelves (replaces colour-block "guns") |
| Chairs! (RedTurtle) | 18-part BloxdBlock swivel chair: parts table `{blockName,size}` + offset/rotation triples, pivot at `[0.1549,0,0]`, yaw rotation math, `setEntityRotation(id,rx,ry,rz)` | `SFB._CHAIR_PARTS` + `SFB._placeChair` — **static** baked chairs (no per-tick cost, no sit logic) at the Bounty board and Frost Machine |
| Custom Music! Autumn Adventure! (RedTurtle) | Music engine: `api.broadcastSound(sound, volume, pitch)` with semitone pitch multipliers (`harp_pling/harp/bass/bassattack/bd/snare/hat`), `api.setClientOption(pid,"musicVolumeLevel",v)`, tick scheduler over `Date.now` | `SFB.musicStep` hub loop — **original melody** (same engine shape, our own notes), `!music` toggle, volume 0.5 on join |
| Long Range Teleporter (Crownix) | `getPlayerFacingInfo`, `getBlockSolidity`, safe-landing search, `setPosition(pid,x,y,z)`, `sendFlyingMiddleMessage` | `SFB.warpTick` + `SFB.WARP_PADS`: step-on bronze pads plaza ↔ snipe ledge (QoL addition, flagged — not in SFA frames, easy to delete) |
| Updated Cats! (RedTurtle) | Mob behaviour state machine: `setMobAiState(id,"walkingToPosition",{pos},{hold})`, `"disabled"`, `"idleBeforeWalking"`; sleep = whole-body roll via `setEntityRotation(id,0,yaw,π/2)` + `lockHeadToBody` targeted setting; `animateEntity` node timelines (`HeadMesh`) | Beast naps in `sampleBeasts`: `_beastSleep`/`_beastWake` (roll + AI disable, restore rotation + walk on wake). `animateEntity` HeadMesh breathing **not** wired yet — node names vary per mob type, needs a live probe (`!animtest` already exists) |

## API patterns confirmed from shipped code

- `api.setPosition(id, [x,y,z])` and `api.setPosition(id, x, y, z)` both valid.
- `api.setEntityRotation(id, rx, ry, rz)` three-axis form (chairs, cats).
- `api.broadcastSound(name, volume, pitch)` — pitch is a multiplier (C4 = 1.0, each semitone ×1.0595); sounds: `harp_pling`, `harp`, `bass`, `bassattack`, `bd`, `snare`, `hat`.
- `api.setClientOption(pid, "musicVolumeLevel", 0..1)`; `"dialogue"` option takes `{line, speakerName, voice}`.
- `api.setTargetedPlayerSettingForEveryone(id, "lockHeadToBody", bool, true)`.
- `api.getMobIds()`, `api.now()` (ms clock), `api.getEntityRotation(id)`.
- `api.updateEntityNodeMeshAttachment(entityId, node, meshType, opts, offset, rotation)` (floating-pet intake code) — attach a BloxdBlock mesh to an entity node; candidate for future pet accessories/companion displays.
- Mesh budget awareness: cap 400 server-wide. Current static mesh spend ≈ 3 leaderboards + 5 Person NPCs + 9 gun displays + 36 chair parts ≈ 53.

## Reviewed but not adopted (and why)

- **Effortless Building** (mustarddd): creative-mode cuboid tool, 4,000-block cap, 50/tick drain. Our autobuilder already queues ~6,000 blocks/tick with probe fallbacks; a player-facing builder tool has no place in the SFA loop.
- **Hunger System / Durability+Mending**: SFA has no hunger or tool durability. (Their `REVIEWS.md` durability material-order bug is a nice cautionary tale for our fallback lists.)
- **PvP mods** (Crystal PvP, Mace, nukes, orbital strike, Jujutsu): SFA is PvE; several block all mob spawns or replace terrain temporarily. Jujutsu's assembled-source + VM-test workflow mirrors our own mock harness approach.
- **Ore Alert (staff only)**: no ores in SFA. Technique note for future staff worlds.
- **Armor HUD, Free.Skins, Not Enough Animations, All Cosmetics (as player skins)**: avatar replacement conflicts with our first-person scope aim; permissions "none found" — revisit only with creator OK. We use the character DB for **NPCs**, which is its intended Code-Block use.
- **Guard NPC** (intake m1042): `attemptSpawnMob("NPC", ...)` + `setMobSetting` armour/held item is a clean pattern, but their own review marks the tuning dangerous (55 dmg, 64-block radii, onDeathAura 405) — rejected as-is; pattern noted if a hostile guardian is ever needed.
- **Shop code / Custome Shop** (intake): their reviews flag fragile payment handling — our shop already verifies balances server-side.
- **Mesh Block Floating Pet**: whole file is one `updateEntityNodeMeshAttachment` call — kept as a known API for later (e.g. mask/accessory mesh on the Subzero statue or a carried-animal display).

## Caveats to verify in a live world (Phase 0 list additions)

1. Person-mesh default facing — NPCs may face -z or +z; one `setEntityRotation` line per spot if wrong.
2. BloxdBlock gun-display orientation/size on the pegboard — may need a rotation/size tweak per weapon class (bows vs rifles).
3. `animateEntity` HeadMesh timelines on non-cat mobs (beast breathing while asleep) — probe with `!animtest` style commands per species mob type.
4. Warp pads: QoL addition not present in SFA frames — remove `SFB.WARP_PADS` block + `warpTick` hook if strict 1:1 placement is wanted.
