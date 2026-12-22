# Bloxd Custom Games to make — stealing Roblox loops (v2, 2026-12-22)

**Scope correction:** Bloxd.io **Custom Games** only. Roblox is a *loop source*, not a platform to build for.
Replaces v1, which wrongly included Roblox development pitches and only skimmed the games.

**What was actually looked at this time:**

- Bloxd front page Custom Games chart (fetched 2026-12-22): Top / Minigames / PvP / Modded Survival / New / Updated / Simulator / Parkour Obby / PvE / Horror / Roleplay / Other, with live player counts.
- Official **Bloxdy/developedCustomGames** repo — the five Bloxd-developed custom games you can learn/fork from: **Arena PVP, Doors, Granny, Manhunt, Tower Defense**.
- Every game in this repo, properly: Souls-equal's 13 imported games **plus** the unimported ones in its account inventory (Backrooms, Dungeon-Break, Tower-Defense FR, Conquete, Bloxd-music-player), the 6 user projects, and the full `MESH_TOOL_BOSS_CATALOG.md` (Peekaboo's Grin, hallucination events, vendor economy, the Stag world — none of which I mentioned in v1).
- Publishing mechanics: official docs (plugins, project schematics, changelog) + the community engine-tested field guide (Sep 2026 probes — flagged where it's community-sourced).
- GlitchHunterCoder's essay on how custom-game ranking actually works (`github-repositories/GlitchHunterCoder/Bloxd-Essay/Games/`).

---

## 1. How publishing a Custom Game actually works (design constraints first)

You don't ship a "world you pasted code into". You ship one of two published formats, and they behave differently:

| | **Published schematic** (most games) | **Published world** (`//exportworld`) |
|---|---|---|
| What it is | A captured bounding box + its World Code, listed in Custom Games with sequential lobby numbers (`/1`, `/2`, …) | "Altered chunks" auto-detected + paired with the world seed |
| Best for | Competitive / round-based games — this is the format `sessionBasedGame` games ship in | Persistent SMP-style worlds |
| Catch | Owner/mod powers do **not** transfer — nobody is staff in-engine. Rebuild ranks/kick/`!`-commands in code (detect owner by `dbId`) | Chunk auto-detection is buggy (chunks can cut off); updating is painful — no schematics-UI updates, player-edited chunks may not refresh |
| Plugin toggles | Limited set, chosen in the publish dialog (see below) | Same limitation |

**Hard publish requirements & traps (engine-tested, Sep 2026 field guide):**

- **Exactly one Spawn Block** (creative menu → "Custom Lobby Block" → set type to Spawn Block) inside the captured region. Zero or two = publish fails. This is the #1 first-publish failure.
- **Publish dialog choices that matter:** Default Gamemode · **Game Category** (this is your discovery tag — pick deliberately) · Disable Keep Inventory · Disable Lobby Spawn · Void Death Height (set deliberately if you build below y=0) · Disable Mobs · World Border · **Persist Player Data: Global / Per Lobby / None** · Hide Code · toggles for TP Requests, Spawn Protection, Spawn Reset, SMP Marketplace, Survival Guns, Fall Damage, Day & Night.
- **Persist Player Data scope is your progression design:** in custom games, player DB values and persistent currencies are shared **across all variations** and persist between lobbies/sessions — but only if you set the scope to Global. Per Lobby = resets when they hop lobbies.
- **Do NOT tick "Persist World"** if your game loads code from code blocks: engine-tested failure where published code blocks/signs break with *"only game created codeblocks/signs are permitted"* on update. This is the single biggest production bug source in the guide.
- **Spawn reset cuboid is huge:** `(192,192,192)` to `(-192,-99,-192)` — 384×291×384, not centred on your build, lower bound y=-99 catches "safely deep" builds. Keep code-block loaders, template vaults and anything you care about **outside** it, or accept resets.
- **Spawn Protection side-effect:** `attemptSpawnMob` returns `null` within ~10 blocks of `/spawn` at (0,0,0). Either disable it or keep NPC spawns ≥12 blocks away and retry on null.
- **Beds and checkpoint blocks set the engine respawn point** — if your game needs a fixed respawn, keep them out of the map or override position in code after respawn.
- **Thumbnail:** upload via `//schematic list`. Policy: in-game assets/characters/items only, limit text, **no copyrighted content**, no official Bloxd logo/store imagery, cannot claim "popular/limited", must reflect the actual game. Takes a few hours to register. Since Apr 2026 you upload your own — thumbnail is your storefront; design it like Roblox thumbnails (one big readable subject) within those rules.

**Variations (Custom-Games-only feature, Aug 2026):** one published game can host multiple variations (`default` + named ones, 1–32 chars, letters/numbers/hyphens/underscores) sharing one codebase. The variation is read **once at load** and branches everything — perfect for map/mode/killer-kit selection. Worlds cannot have variations. Test drafts in a player world via Code Editor → "reload lobby code as variation" or `api.matchmakeToVariation`. Note: Christmas Party (in this repo) is already built this way — NPC click → join variation — which is the pattern to copy.

**Round-game plumbing:** `@plugins/sessionBasedGame` (first-party plugin, importable in TS/JS projects) gives you lobby → teams → map voting → map loading (world rect **or** project schematic source) → spectators → auto-reset, and already handles ad-wait joins (`setJoinsWaitForAds(false)`). Project schematics: up to **5** `.bloxdschem` files per project, placeable chunk-by-chunk via `api.setChunkAsSchematic` (Silkbound's pipeline doc in this repo does the maths: chunk copies collapse a 105-second block-by-block build into ~144 calls — but only if your layout is 32-aligned; their lane pitch had to go 88→96 for exactly this reason).

**Code organisation (2026 rules):** multi-file JS **or TypeScript** projects, 512,000-character total budget (characters, not bytes), callbacks must live in the entry file (`index.js`/`index.ts`) — imported modules can't register them, first-party `@plugins/*` modules are the exception. Code blocks have a separate 32,000-char cap each. The old Bloxdy templates (Arena PVP/Manhunt/Doors/Granny) instead store logic in code blocks inside the world and `eval`-load them from World Code — still valid, and "Hide Code" + block storage stops casual F8 code theft (community loader notes in this repo are honest that a dedicated client can still extract blocks). Runtime: tick is still 50 ms; since Aug 2026 there's no soft runtime limit in custom games/worlds, just a ~10 s runaway backstop — budget expensive work by **iteration count**, not clock checks (`Date.now()`/`api.now()` are frozen within a tick).

**Money (optional):** custom games can sell SuperGems products (Monetise tab in Studio → `api.promptProductPurchase`, testable in your source world, needs Bloxd approval before players can buy). Keep paid stuff cosmetic; paid RNG is an approval/policy risk.

## 2. How Custom Games rank — design for the formula, not the thumbnail alone

GlitchHunterCoder's reverse-engineered engagement model (community essay in this repo — treat as a strong model, not official): ranking runs on an `engagementScore` built from plays, activeDays, uniquePlayers, totalPlaytimeMs and playtimeSamples, and the **relationships** matter more than raw totals:

- **Unique-player flood without returns is a drain** (retention = plays/uniquePlayers, exponent ~1): "the brainrot killer". A viral thumbnail that brings 10k one-time joins and no second plays can rank *worse* than a smaller sticky game.
- **Many tiny sessions are a drain** (avgPlaytime = totalPlaytime/playtimeSamples, exponent ~1): every leave adds a sample. Forced leave-and-rejoin loops actively hurt you.
- **Returning players across days only help if plays/day rises with them** (activeDays exponent ~0.75 drain otherwise).

**Translation into design rules for every idea below:** 8–15 minute sessions with instant rematch; a reason to queue *again in the same session*; a daily rotating hook (seed claim, weather/restock rotation, daily boss) that converts tomorrow's visit into extra plays; progression saved under Persist Player Data = Global so returning is rewarded; first 60 seconds must teach and hook (contrast: a one-time join that leaves in 30 s is a double drain — sample + no playtime).

## 3. What's already taken (front-page chart, fetched 2026-12-22)

Custom-game category leaders are much weaker than the official-mode numbers — the top *custom* game overall is Killer Mystery at 512, and most category leaders sit at 50–150. That's the opening: categories like Simulator (leader: 60) are winnable.

| Category | Current leaders (players) | Roblox loop already stolen there |
|---|---|---|
| Top custom | 🍬Killer Mystery 512, The Cartoon Cat 442, Color Fall 363, Kill For HP 212, 1v1 SIMULATOR 205 | Murder Mystery 2, spring-cleaning color-run, 1v1 duels |
| Minigames | Lucky Towers 115, Infinite Skyisland 116, Doodle Cube 101 | lucky-block runs |
| PvP | PvP Civilisation 92, Saber Wars 51 | structured duels are **not** present — Mod­ern PvP/ffa fragments only |
| Simulator | **Tsunami Steal Brainrots 60**, JUMP TO GET FASTER 57, Shoot For Animals 53, Fishing 43 | Steal a Brainrot, speed training, Snipe For Animals, basic fishing — all shallow versions |
| Modded Survival | Tame ANY mob 124, Jump = Random Items 93, Beatable Bloxd 78 | pet taming, chaos-jump |
| Parkour Obby | Parkour Place 382, Evil Tower 149, 2-player-obby 100 | fixed towers; **randomised generation not present** |
| PvE | Build-A-Home 94, Last Stand 48 (official-ish) | housing; no extraction/roguelite loop |
| Horror | Mimic Stalker 57, Manfromthefog2.0 39, THE MIST 32 | AI-stalker horror; **player-killer ability horror not present** |
| Roleplay | School 73, URBAN SCHOOL 59, Dress Up 27 | school RP; jobs/runway not present |
| New | 🥚Steal An Egg 104, APOCALYPTIC 90, HORROR CAMP 54, Difficulty Tower 43 | Roblox's #1 game, already cloned — *shallower* (new, no guardians/biomes yet) |

## 4. Forkable templates

### Official Bloxdy-developed custom games (`Bloxdy/developedCustomGames` on GitHub)

- **Arena PVP** — zone system, practice dummies, kill-tracking UI, floating item shop, `api.setMaxPlayers(13,15)`, instant respawn, logic in 4 code blocks loaded via `exe`/`eval`, custom tick timers. *Fork for: duels, deflect arena, any PvP.*
- **Doors** — room-chain generator, fake elevator (particle streams sell motion while rooms build underneath), closets, dark rooms + progressive darkness, entities (Void, A15/A60/A90/A120), guiding light. *Fork for: room-run horror structure. Note Bloxd already has an official Doors — don't clone it, extend the pattern.*
- **Granny** — `Person`-mesh Granny with patrol/vision runtimes, closet hiding, puzzle-item gating (wire/rod/boards/chest/tripwire), floor handoffs, catch/days/win loop, credits shop, lobby matchmaking displays. *Fork for: asymmetric chase horror — replace AI Granny with a player killer and you're at Forsaken.*
- **Manhunt** — 1 runner must fetch a rolled item quota (e.g. 80–100 Coal … 1 Moonstone), hunters can't see runner nametag through walls, lobby schematic + code-block managers (scoreboard/queue/shop). *Fork for: fetch-quest race modes.*
- **Tower Defense** — TypeScript + `@plugins/sessionBasedGame`, five schematic maps (Tutorial/Desert/Pine/Snow/Unlimited), 7 towers (Archer→Sniper), path-walking enemies, endless mode. Publishes via `//exportworld`. *Fork for: any team/map-vote game — the plugin usage is the lesson, not TD itself. (Souls-equal also has an unlicensed French Tower-Defense in its account — inspiration only.)*

### In this repo (all mock-tested, none live-verified — validate in a draft world first)

- **Christmas Party** — the variation-based hub pattern: shared spawn, NPCs teleport you into per-game variations, per-game music, spectator mode, and a leaderboard that **merges across lobbies** (top-20 carried player-to-player). Copy this architecture for any multi-mode custom game.
- **Eldoria** — persistent RPG spine: PlayerDb save repair, Lv1–500 curve, classes/evolutions, contracts, farm plots, single-item-table shop. Copy for: persistent progression (Persist Data = Global).
- **Aura RNG** — rarity engine: 150 auras, 11 tiers to 1-in-100M, rotating market, permanent upgrades, Currency API shop. Copy for: any roll/hatch/bestiary economy.
- **NO EXIT / Dungeon-Break lineage** — `copyChunk` room templates swapped at runtime, party create/join in-lobby. Copy for: generated rooms/towers (mind the 32-alignment + spawn-reset cuboid rules above).
- **Golf Rush** — the only physics ball in Bloxd (NPC with collision), fully code-generated seeded courses from an empty world (no hand-built schematic needed), terrain-material effects. Copy for: ball-deflect and ball-race games.
- **Tsunami-Game** — wave-carrier NPCs whose hitbox follows the carrier walking a target path, coin hooks, equipment shop. Copy for: chases, horde pressure, train runs.
- **Huss Valley** — tag-conversion with Hero/Chicken draft vote, dash with 0.5 s capture i-frames, cosmetic shop. Copy for: round votes and chase rules.
- **Peekaboo** (deeper than v1 credited) — boss **"Null"/the Grin** in two stages (Smoke Stalker 1,000 HP → Drift Wraith 3,000 HP; burst/freeze/commit ranges, pull-grapple, 3 hits to kill), battery-drives-light-range flashlight, vendor stall selling gear for scare tokens (up to M1911+ammo), free rations kit that can *release the entity yourself* on a 15-min cooldown, one-time death saves (Bone Charm/Totem), −20% damage armour, and a weighted hallucination-event table: **Mirror You** (exact copy puppeteering you in real time, damage shared), **Watchers** ring wearing other players' names, **Mimic** (your clone chats in your name), **Doppelganger**, 20-clone swarms, corpse meshes. Plus the Stag Test World described in the catalog (93-box patronus mesh, aurora event) — catalog only, source not in repo. *This is your horror asset mine.*
- **Spider City / Arachnid Kit** — 8 finished web tools (slinger-reel, tri-shot, lasso, venom fang, impact web, web wings, wall climber), still no game. **Lucky's World** — 25 lucky blocks / 13 loot families / 8 biomes / 2 leaderboards. **Paint a Canvas** — 50×50 per-player painting with brush/bucket/undo, and the hard-learned lesson that most items are stripped in lobbies. **Verdant Discovery** — staged terrain writer with strict per-tick write budgets. **Mine for Upgrades** — incremental stat game (fix its documented syntax error before reuse). **C0NVICT** — spells/dragons/pets/weather/trades toolkit. **Silkbound** — boss-ladder campaign + forge/crate economy design + schematic pipeline maths. **Block Pirate** — 41-power ability catalogue (IP: reskin original, don't ship One-Piece-named powers). **Bmusic-V2** — browser music sequencer that exports patterns as game callbacks. Small parts bin: hackrband's custom items (Moonstone armour set, Knockback Stick, Speed Boots, mythical crate).

---

## 5. The ideas — Roblox loop → Bloxd Custom Game

Format per idea: **Category to publish under** · Roblox loop stolen · the Bloxd gap · fork from · loop · session/engagement hook · thumbnail (policy-safe) · publish format · MVP cut.

### C1. Steal an Aura 🥚💎 — *Simulator* → **full spec: [`steal-an-aura-spec.md`](steal-an-aura-spec.md)**
- **Steal from Roblox:** Steal An Egg's full loop (it's been Roblox's #1 most-played; treadmill speed gates 9 biomes from Forest to Cosmic at 900 → 700M speed, each biome has a guardian, carried eggs slow you down by weight, caught-in-biome = egg returns to nest, pets in your pen print income, mutations/sizes, 78 to collect).
- **Bloxd gap:** Bloxd's own `🥚Steal An Egg` (104, New) is brand new and shallow — no guardians/biome gating yet. Nobody owns steal-the-*aura*.
- **Fork from:** Aura RNG (rarity tiers → egg weights, rotating market, permanent upgrades, 3D aura forms for pen display) + Huss Valley dash (escape tool) + Tsunami carrier as biome guardian (hitbox follows it).
- **Loop:** Train speed on your pen's treadmill pad (Mine-for-Upgrades stat curve) → biome gates check speed → grab an egg from a nest (heavier = rarer = slower) → guardian chases, rivals dash-block you → hatch at pen into an aura that both displays (Aura RNG mesh forms) and earns coins → rivals can steal **unhatched eggs** from pens during spotlight windows (your auras themselves are never stealable — no grief-deletion of a 1-in-100M pull).
- **Engagement:** treadmill sessions are the 10-minute unit; next-biome goal + daily "golden nest" biome pulls tomorrow's plays.
- **Thumbnail:** player sprinting with a huge glowing egg, guardian silhouette behind, pen of shining auras beyond. All in-game assets.
- **Publish:** published schematic (pen plots + biome ring in one bounding box), Persist Player Data = Global (collection/treadmill carry across lobbies), category Simulator.

### C2. Deflect ⚔️🏓 — *PvP*
- **Steal from Roblox:** Blade Ball — a homing ball targets a random player; parry/click to deflect it at someone else; ball speed rises every deflect; touching it (undeflected) kills you; ability unlocks (dash, teleport, grapple) bought with wins.
- **Bloxd gap:** no deflect arena exists. PvP category leader is PvP Civilisation (92) — a soft target.
- **Fork from:** Arena PVP template (zones, practice dummies become parry trainers, floating-item ability shop, kill UI) + Golf Rush NPC-ball physics / Tsunami carrier targeting (ball must be an NPC whose targetPos *is* the mechanic — retarget on deflect, speed scalar per bounce; hitbox follows carrier exactly like wave carriers).
- **Loop:** 8-player arena → ball locks a target (red nametag + ground arrow in their colour, Golf Rush pattern) → target parries by click-timing (Peekaboo click handling) → speed ↑, target re-rolls → last one standing wins; abilities between rounds from floating shop.
- **Engagement:** 2–3 minute rounds, instant rematch queue — high plays, low samples-per-play waste.
- **Thumbnail:** ball streaking at camera, player mid-parry. **Publish:** published schematic, one arena map built-in (small schematic), `sessionBasedGame` optional — manual roster (Arena PVP) is simpler; set max players in code.

### C3. The Killer Is a Player 👑🔦 — *Horror*
- **Steal from Roblox:** Forsaken — asymmetric horror: one player is the killer with an ability kit and stamina management, survivors loop objectives, buy items, and gamble on last-man-standing.
- **Bloxd gap:** Horror chart is AI stalkers (Mimic Stalker 57, Manfromthefog 39). Official Granny *is* Bloxdy's own custom game, but it's AI-run. Player-killer horror is unclaimed.
- **Fork from:** Granny systems (Person-mesh chase, vision/patrol logic *becomes* the killer's vision cone UI, closet hiding, puzzle items as generators, lobby matchmaking) + Peekaboo (Grin stages as killer forms, hallucination clones as killer abilities, vendor death-saves/string items, battery flashlights) + Huss dash i-frames for survivors + NO EXIT room-swap so the facility layout changes per run.
- **Loop:** draft (killer kit vote — Huss Hero/Chicken pattern, weekly rotation) → survivors power 3 puzzle stations (Granny wire/rod) while battery drains → killer hunts, can spend a "hallucination" charge to spawn a Mirror/mimic decoy → escape elevator or be the last one standing.
- **Engagement:** killer queue politics (everyone wants a turn — rotate fairly, bonus plays for survivor wins) + daily killer rotation = tomorrow's reason to return.
- **Publish:** published schematic facility map; variations = killer kits (read-at-load branching fits perfectly). **Risk:** killer griefing — cap kit power early, tune with the vendor price curve (Peekaboo already priced a whole economy).

### C4. Grow a Garden 🌻 — *Simulator* (winnable chart)
- **Steal from Roblox:** Grow a Garden — seed shop restocks on a timer, crops grow through stages, weather events mutate value, sprinklers/boosts, harvest-and-sell, gardens as social display spaces. Still top-5 all-time Roblox by visits.
- **Bloxd gap:** Simulator's #1 is Tsunami Steal Brainrots at **60 players**. A garden sim with mutation weather is wide open (the old recognised Grow & Farm isn't charting).
- **Fork from:** Tridentify plant-growing stages (configurable `stage_0..N` + `timeTakenPerStage`) + Eldoria plots/shop + C0NVICT weather (rain = fast growth, gold storm = mutation ×value) + C1's steal-ripe-crops rule + C0NVICT pets as garden guards.
- **Loop:** buy seeds at restock → plant → weather rolls every few minutes mutate/grow → harvest for coins or push for the 1-in-X rainbow mutant → sell, upgrade sprinklers, display in your plot; ripe crops can be grabbed by visitors (bounty to owner).
- **Engagement:** restock + weather rotation is a stay-in-session metronome; daily mutant = return hook. **Publish:** published schematic (plot grid map), Persist Player Data = Global. Small schematic = easy capture.

### C5. Pixel Legends 🎴 — *PvE*
- **Steal from Roblox:** Anime Pixel Legends — summon figures, build a 3-figure party, turn-based waves/raids, guild world boss. Most-played Roblox game on Dec 11 (~1.4M concurrent).
- **Bloxd gap:** PvE chart is Build-A-Home (94) and Last Stand (48); Jujutsu Bloxd (action) sits at 17. Turn-based party RPG is empty — and it's the genre that fits Bloxd UI (shop/dialogue turns) and mobile best.
- **Fork from:** Aura RNG summon engine (rates shown, collection %) → figures; Peekaboo mesh-gallery Person skins + C0NVICT pets as the figure roster; Eldoria attribute/enemy numbers converted to strict turn order; Christmas Party travelling leaderboard for the world-boss damage board.
- **Loop:** summon (earned currency only) → pick 3 → auto-resolved turn battles you tactically order (skills via alt-action buttons, C0NVICT customButtons pattern) → endless waves + weekly world boss.
- **Engagement:** collection completion + daily boss = activeDays driver, exactly what the ranking formula rewards. **Publish:** published schematic (one battle arena bounds box), Persist Data = Global. Paid summons only as cosmetics — paid *power* RNG risks monetisation approval.

### C6. Duel Strike 🔫 — *PvP*
- **Steal from Roblox:** RIVALS — short round-based duels (1v1→5v5), first to 5 rounds, loadouts, weapon-skin cases opened with earned keys.
- **Bloxd gap:** 1v1 SIMULATOR already pulls 205 on the Top chart with (presumably) barebones structure; Modern PvP V2 is 101. A *structured ladder* is the upgrade.
- **Fork from:** Arena PVP template verbatim (zones/dummies/kill-tracking/floating items/instant respawn) + `@plugins/sessionBasedGame` for teams/map-vote/spectators + Peekaboo vendor gun pricing as the economy anchor (M1911+ammo was 1,600 scare tokens) + Block Pirate fighting styles reskinned as original elemental ability kits + Huss cosmetic shop for case skins (keys earned from wins, skins tradeable-looking via nametag/trails).
- **Loop:** queue → map vote → first-to-5 rounds, loadout locked per round set → win keys → open case → rematch instantly.
- **Thumbnail:** two duelists face-to-face over a gun. **Publish:** published schematic, sessionBasedGame (this is exactly what it's for), category PvP.

### C7. Random Tower 🗼 — *Parkour Obby*
- **Steal from Roblox:** Tower of Hell — a fresh random tower assembled from section chunks every attempt, strict timer.
- **Bloxd gap:** Evil Tower (149) is a fixed tower; Difficulty Tower (43, New) ditto. *Generated* towers are the unclaimed differentiator — and generation = infinite replay without building content.
- **Fork from:** NO EXIT `copyChunk` templates / `api.setChunkAsSchematic` section vault + Golf Rush seed discipline (seed per attempt, daily seed leaderboard) + Silkbound's 32-alignment lesson (pitch sections in multiples of 32 so chunk pastes never eat neighbours).
- **Loop:** lobby → 10-minute timer → tower stacks 8–12 random sections → fall = restart section (or run) → finish boards by seed.
- **Publish gotcha:** section templates must live **inside** the published schematic region and **outside** the spawn-reset cuboid — design a tall "vault column" layout at publish time; prototype chunk-swapping in a draft world first (`copyChunk` on cold chunks is the known flaky bit — warm chunks via `getBlock` probes like NO EXIT does).

### C8. Catch a Mythic 🎣 — *Simulator*
- **Steal from Roblox:** Fisch — cast timing games, rod/bait progression, bestiary completion, mutations, rare-xp fish economy.
- **Bloxd gap:** Fishing sits at 43 — last place in its own top-8. The incumbent is a minigame wearing a simulator's clothes.
- **Fork from:** Aura RNG *as the fish table* (rarity tiers, bestiary %, market sell prices, permanent rod upgrades in Eldoria's single-table shop pattern) + C0NVICT weather (storm = mutation odds up) + Snow Race kart physics reskinned as a boat hull between spots + QTE API for catch timing.
- **Loop:** buy rod → cast (timing bar) → fish rolls rarity/mutation → bestiary fills, doubles sell for big coins → boat to next biome-lake, rarer table.
- **Engagement:** bestiary % is a completion hook that pulls daily returns; doubles economy funds rods. **Publish:** published schematic lake map, Persist Data = Global.

### C9. Last Train 🚂 — *PvE* (tag PvE, plays like horror)
- **Steal from Roblox:** Dead Rails — vehicle expedition: ride, scavenge stops, night monsters swarm, money/class perks, decide bank-or-push-deeper.
- **Bloxd gap:** no extraction-loop game charts; PvE leaders are housing and a wave-defense mode.
- **Fork from:** Tsunami carriers as the night swarm (their target **is** the train — hitbox follows carrier, no pathfinding cleverness needed) + Verdant POI generation for stops + Snow Race vehicle physics for the cart on a fixed track + Manhunt's quota maths for fuel (coal 80–100-style runs) + Eldoria classes as train roles.
- **Loop:** depart → stops spawn loot/bosses → nights get faster → final station banks run money, looping deeper pays multipliers, wiping loses the unbanked haul.
- **Publish:** published schematic track + stop templates; Persist Data = Global for banked money/classes only (run loot resets — that's the genre).

### C10. Who's the Mimic? 🪞 — *Horror*
- **Steal from Roblox:** social-deduction tasks (the Among Us loop that Murder Mystery/Roblox derivatives run on), with Peekaboo's twist instead of a knife.
- **Bloxd gap:** Killer Mystery (512) owns detective-vote murder; Mimic Stalker (57) is AI. A *clone* mimic — exact cosmetics copy that chats scripted lines in your name — is Peekaboo-native and unclaimed as a multiplayer deduction mode.
- **Fork from:** Peekaboo `spawnClone` (exact cosmetics + nametag), `MIMIC_CHAT` scripted lines, Mirror damage-share as the tell/mechanic, Granny task stations, NO EXIT party flow. Players finish contract tasks (Eldoria pattern); the mimic's kill is a "mirror exchange" that also hurts the mimic — deduction from who was where, via corpse meshes (`buildCorpse` keeps the victim's skin).
- **Safety design:** mimic chat = **scripted lines only**, never free-text impersonation. Vote meetings via dialogue UI. **Publish:** published schematic facility, variations = mimic count.

### C11. Runway 🎨👗 — *Roleplay*
- **Steal from Roblox:** Dress To Impress — theme + timer, build an outfit, runway vote, winners drive the economy.
- **Bloxd gap:** official Dress Up sits at 27 in Roleplay. UGC-winner-becomes-shop-item is the missing engine.
- **Fork from:** Paint a Canvas (outfit = painted canvas applied to a `Person` mannequin mesh; Peekaboo gallery shows exactly how to dress Person meshes) + texture-pack generator for pattern skins + Huss Valley vote/shop (winner's design listed as a cosmetic skin next round).
- **Publish:** one schematic studio; Persist Data = Global for wardrobe. Thumbnail writes itself (mannequin lineup) and is fully in-game-asset compliant.

### C12. Hatch, Jump, Fly 🥚🪽 — *Simulator*
- **Steal from Roblox:** Bubble Gum Simulator Infinity + Throw An Egg Into Space + Grow Wings (all surfaced on Roblox's most-played Dec 12): train a stat on pads, hatch eggs whose pets multiply gains, launch/climb height zones, unlock wings to glide the next zone, rebirth.
- **Bloxd gap:** JUMP TO GET FASTER (57) proves speed-training works here — but it's one stat, no pets, no flight, no rebirth. The full loop is open.
- **Fork from:** Mine for Upgrades numbers curve (fix its syntax error first) + Aura RNG eggs/pets (C0NVICT pet system) + Spider City web-wings glider as the flight unlock + Golf Rush terrain pads as training zones.
- **Publish:** published schematic vertical zone tower; Persist Data = Global (rebirth multipliers must survive lobby hops).

---

## 6. Build order (custom-game-specific)

1. **Fork one template, don't start blank:** Arena PVP → C2/C6 · Granny → C3/C10 · sessionBasedGame (Tower Defense repo) → C6/C9 · Christmas Party hub → anything multi-mode · Aura RNG/Eldoria bundles → C1/C4/C5/C8/C12 persistent sims.
2. **Draft in a player world, test variations there** (editor reload-as-variation) before any publish attempt. Validate the risky primitive first: `copyChunk` (C3/C7), NPC-ball retargeting (C2), carrier-guardian chase (C1).
3. **Publish checklist:** exactly one Spawn Block inside the region → category tag → Persist Player Data = Global for persistent games → **Persist World OFF** for code-block loaders → code blocks/templates outside the spawn-reset cuboid → NPC spawns clear of spawn-protection radius → no stray beds/checkpoints (or respawn override in code) → `setMaxPlayers` → thumbnail uploaded (in-game assets, one big subject, minimal text) → Hide Code decision made deliberately.
4. **Tune for ranking:** hook in the first 60 s, rematch without leaving, a daily rotation (seed/weather/killer/restock) so activeDays convert into plays, and progress that survives lobby hops.

**Fastest first ship:** C2 Deflect or C6 Duel Strike (Arena PVP fork, one small schematic, no persistence to get wrong). **Best chart odds:** C1 Steal an Aura or C4 Grow a Garden (Simulator leader is only 60 players). **Biggest swing:** C3 (player-killer horror) — highest ceiling, most tuning risk.

## Sources

- Bloxd front page + custom-game category charts, fetched 2026-12-22: <https://bloxd.io/> · Custom Games categories/history: <https://bloxd-io.fandom.com/wiki/Custom_Games>
- Official templates: <https://github.com/Bloxdy/developedCustomGames> (Arena PVP, Doors, Granny, Manhunt, Tower Defense READMEs/source)
- Publishing/variations/plugins: <https://bloxd.io/docs/changelog> · <https://bloxd.io/docs/how-to-plugins> · <https://bloxd.io/docs/how-to-project-schematics> · engine-tested community field guide (Sep 2026 probes): <https://gist.github.com/Oreo-belt25/234ae26b9990eb594b996002f02059f9>
- Ranking model: `github-repositories/GlitchHunterCoder/Bloxd-Essay/Games/README.md` in this repo
- Roblox loops: Steal An Egg game page + biome/speed guides (Dec 2026) <https://www.roblox.com/games/107778070777162/Steal-An-Egg> · <https://www.eldorado.gg/blog/steal-an-egg/steal-an-egg-biomes-and-speed-requirements/> · top-played charts Dec 11–12 2026: <https://mobilegaminghub.com/best-roblox-games/> · <https://trendoday.com/roblox/playing-now/2026/12/12>
- All Bloxd mechanic claims trace to READMEs/source in this repo (cited per-idea); repo games are mock-tested upstream, not live-verified.
