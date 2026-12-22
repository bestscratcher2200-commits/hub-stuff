# Bloxd.io + Roblox game ideas — 2026-12-22

Built from what's actually in this repo, not generic brainstorming.

**Your unfair advantage (the inventory this list reuses):**

| Asset in repo | What it really is |
|---|---|
| `github-repositories/Souls-equal/Eldoria/` | Action RPG: Lv1–500, 3 classes / 9 evolutions, 7 level-gated regions, contracts, 5 farm plots/player, crafting, single-item-table shop, `PlayerDb` persistence, mock-world tests |
| `github-repositories/Souls-equal/aura-RNG/` (+ root `Aura-RNG.js`) | 150 auras, 11 rarities `1/2 → 1/100M`, 36 animated 3D aura forms, auto-roll, rotating market, permanent upgrades, native Currency API shop |
| `github-repositories/Souls-equal/Golf-Rush/` | Real-time golf. Ball = physics NPC (the only thing in Bloxd that rolls/bounces). Fully procedural 256×256 seed courses. Sand slows, ice slides, slime bounces, water = +1 stroke |
| `github-repositories/Souls-equal/no-exit/` | Anomaly spot-the-difference hotel. `copyChunk`-swaps 1 of 29 room templates per floor, 42% normal / 58% anomaly, party create/join, synthetic narrator voice |
| `github-repositories/Souls-equal/Tsunami-Game/` (+ `tsunami-test-course/`) | Wave-carrier NPCs walking a target path (10/15/20 dmg), coin pickups along course, equipment shop (buoy/anchor/plank) |
| `github-repositories/Souls-equal/huss-valley/` | Roblox tag/infection chase between two walls. Hero-vs-Chicken vote, dash with 0.5s capture i-frames, cosmetic shop, persistent score |
| `github-repositories/Souls-equal/block-pirate_v3/` | 41 devil-fruit-style powers (181 abilities), 4 fighting styles, boats/quests/items doc'd |
| `github-repositories/Souls-equal/C0NVICT-game/` | Spellcaster boss arena: 7+ spells, fire/frost dragons, pets, weather, quests, leveling, trades |
| `github-repositories/Souls-equal/Silkbound/` | 3-chapter boss campaign (31 rooms, bosses: Brass Seamer → Tether Widow → Glasswright → Veilmother → Veyra), forge + crate gacha design, 37 MeshForge models |
| `github-repositories/Souls-equal/christmas-party/` | Minigame *hub* architecture: NPC game select, 6 minigames (Hide&Seek, Snowball Fight, Ice Floor spleef, Gift Rain, Gift Factory, Snow Race karts), leaderboards that **travel between lobbies** |
| `user-projects/peekaboo/` | Asymmetric horror entity: flashlight battery % literally = light range, presence events (leaves vanish, torches snuff, phantom footsteps), 3-hit kill |
| `user-projects/paint-a-canvas/` | 50×50 per-player floor-pixel painting, flood bucket, 5 brush sizes, undo/redo |
| `user-projects/spider-city/` ("Arachnid Kit") | 8 web tools built, **no game around them yet**: slinger-reel swing, tri-shot, lasso, venom fang, impact web, web wings, wall climber |
| `user-projects/luckys-world/` | 25 lucky blocks, 13 loot families, 8 biomes, 2 leaderboards |
| `user-projects/mine-for-upgrades/` | Incremental mining-stat game (also: its syntax error is documented — fix before reuse) |
| `user-projects/verdant-discovery/` | Staged procedural terrain writer with strict per-tick write budgets |
| Tools | Better World Edit (17 tools + palette editor), `KingCobraTheGreat/cutscenes`, `EPICOO00000/Bmusic-V2` music sequencer, Tridentify plant-growing framework, day-night-cycle-v3 |

**Market signals used (checked 2026-12-22):** Bloxd front page (Dec 17 snapshot) is led by Bedwars, OneBlock (1.5k), Lucky Bedwars (938), Skyblock, Build a Factory 2 — but the largest single lobby in that snapshot is **Containment Breach (8.3k)**, and official modes now include Tsunami Steal Brainrots, Natural Disaster, Horror Hotel, Simon Says, Dress Up, Core Defenders, Evil Tower, and player-crafted winners like Mines Simulator / Lava Shootout. Roblox top-played (Dec 11–12) is dominated by **Steal An Egg, turn-based anime RPG (Anime Pixel Legends ~1.4M playing), Adopt Me, Brookhaven RP, Blox Fruits, Snipe For Animals, RIVALS, Fisch, Steal a Brainrot, Dress To Impress, Forsaken**, and **Grow a Garden** still sits top-5 all-time by visits.

**Honest caveat from this repo's own README:** none of the imported games has been live-tested in Bloxd in this workspace. Every idea below assumes you validate the reused bundle in a disposable test world first (especially `copyChunk` limits, NPC counts, and 512k World Code budget).

Effort key: **S** = prototype in days by reusing a bundle · **M** = 2–4 weeks · **L** = a season. Pop key is a guess at viral ceiling, not a promise.

---

## TL;DR — build these first

**Bloxd (in order):**
1. **B1 Grow & Guard** — Grow-a-Garden loop + steal loop + night-defense horror. Reuses 5 existing systems. *Effort M, Pop ★★★★★*
2. **B3 Containment Shift** — NO EXIT's chunk-swap engine turned into a Containment-Breach-style facility game (the 8.3k-player signal). *Effort M, Pop ★★★★★*
3. **B2 Aura Heist** — add the missing PvP steal loop to Aura RNG, the #1 Roblox loop right now. *Effort S–M, Pop ★★★★☆*
4. **B4 Web Swing Showdown** — finally put a game around the finished Arachnid Kit. *Effort S–M, Pop ★★★★☆*
5. **B10 Meta Hub** — one character/XP/coins across all your minigames. Turns 6 games into 1 retention system. *Effort M, Pop ★★★★☆ (strategic)*

**Roblox:**
1. **R1 Turn-based Pixel Legends** (Eldoria → turn-based + Aura RNG gacha) — Roblox's #1 played genre, and turn-based is *easier* in Bloxd/Roblox UI than real-time combat. *Pop ★★★★★*
2. **R3 Anomaly Hotel** (NO EXIT port) — spot-the-difference horror is novel next to chase horror (DOORS/Forsaken), and floor-packs are a cheap content pipeline. *Pop ★★★★☆*
3. **R2 Grow & Guard, Roblox edition** — offline growth is a Roblox-native advantage Bloxd can't easily match. *Pop ★★★★★*

---

## 🚫 Don't build these (already saturated on Bloxd front page)

Plain clones of: Bedwars, OneBlock, Skyblock, Lucky Blocks Battlegrounds, 99 Nights / Escape the Forest, a generic Grow-a-Garden, a generic Blox-Fruits/One-Piece fruit game, Tsunami Steal Brainrots, Natural Disaster. Incumbents have the player counts and the maps. Every idea below instead takes a *proven loop* and adds the one twist the incumbent doesn't have.

---

# BLOXD.IO IDEAS

## Group 1 — Mashups of your own games (highest reuse, lowest risk)

### B1. Grow & Guard 🌿🛡️
**Hook:** Plant rare crops that grow while you play. At night something comes to steal them — and so do other players.
**Loop:** Plant (rarity roll seeded like Aura RNG) → tend/water + weather events mutate crops (C0NVICT `weather.js`) → harvest for coins *or* let it keep growing toward a 1-in-a-million mutant → night phase: Peekaboo presence events (torches snuffing is your intrusion alarm) + guardian pets (C0NVICT `pet.js`) defend your plot while you raid ripe neighbours'.
**Steal from repo:** Eldoria farm plots (`/eld farm`, 5 plots/player) · Tridentify plant-growing stages (`stage_0..N`, `timeTakenPerStage`) · Aura RNG rarity table + shop/market · Peekaboo presence layer · Huss Valley persistent score.
**MVP cut:** 1 plot, 8 crops, day/night timer, steal = take one ripe crop, owner gets bounty notification. No weather, no pets yet.
**Why now:** Grow a Garden = top-5 all-time Roblox visits; Steal An Egg = #1 playing Dec 12; 99 Nights is a Bloxd front-page mode. This is the first Bloxd pitch that merges garden + steal + night defense in one loop. The incumbents each only do one leg.
**Risk:** Offline growth. Bloxd tick-based growth only advances when someone's in the world — sell it as *session* growth (crops grow fast, 3–10 min), don't fake Grow-a-Garden's hours-long offline timers.

### B2. Aura Heist 💎🥷
**Hook:** Aura RNG, but your rarest auras hang over your base like loot — and anyone can try to grab them.
**Loop:** Roll auras as today → display your top aura above your plot (drop-chat alerts already exist — make them a *threat*) → thief touches your display during "spotlight" windows to earn a **copy** (you keep yours, you get a bounty + insurance payout) → defend with dash (Huss Valley's 0.5s i-frame dash) and traps.
**Steal from repo:** Aura RNG market/upgrade systems (insurance upgrades slot straight into permanent upgrades) · shop Currency API · Christmas Party travelling leaderboard for "Richest Heist" board.
**MVP cut:** Spotlight timer + steal-a-copy button + bounty. Deliberately *not* true theft — copy-theft removes the #1 reason players quit steal games (losing a 1-in-10M pull), while keeping the chase.
**Why now:** Steal An Egg / Steal a Brainrot dominate Roblox Dec 2026; Bloxd front page has Steal A Lucky Block (421) proving Bloxd players want the loop, but nobody owns "steal auras".
**Risk:** Griefing/dupe anxiety. Copy-only + spotlight windows (never while offline) + owner bounty ≈ solved by design.

### B3. Containment Shift 🏭👁️
**Hook:** You work at a facility that rearranges itself. Your job: finish the tasks, don't let the thing out.
**Loop:** Roles each round (Researcher / Guard / D-Class) → researchers complete task stations (Eldoria contracts reskinned) → the facility *reconfigures between zones* (NO EXIT `copyChunk` swapping room templates mid-run) → one player is the escaped entity (Peekaboo AI/presence: lights die, torches snuff, footsteps) → guards escort survivors to extraction.
**Steal from repo:** NO EXIT chunk-swap + party system + narrator tutorial · Peekaboo entity + battery-flashlight mechanic (guards' flashlights = shared battery economy) · Silkbound room-library idea (chunks as swappable "wings").
**MVP cut:** 4 players, 1 facility = 6 room templates, entity = buffed player + Peekaboo taunts/presence via chat+particles. No custom meshes in v1.
**Why now:** Containment Breach was the biggest lobby in the Dec 17 Bloxd snapshot (8.3k). Official Horror Hotel/Backrooms prove the audience; nobody on the front page does *role + tasks + reconfiguring facility*.
**Risk:** `copyChunk` overwrites 3 full chunks per swap (NO EXIT README warns about this) — budget swaps per round and only in a disposable zone far from lobby.

### B4. Web Swing Showdown 🕸️🏙️
**Hook:** The Arachnid Kit is finished. It needs a game, not more tools.
**Loop:** Checkpoint races through a city canyon (slinger-reel swing physics *is* the movement skill) → package-delivery rounds where couriers race and a "villain" player lassos packages (Huss Valley chase conversion, reskinned) → wall-climb capture-the-flag as the party mode.
**Steal from repo:** `user-projects/spider-city/` 8 tools 1:1 · Lucky's World city-ish islands as the canyon set (or Better World Edit to raise a canyon in an empty world) · Huss Valley score/shop cosmetics (web-trail particles instead of Huss trails).
**MVP cut:** One 60-second checkpoint course, 2–8 racers, best-time board. Delivery/villain layer is v2.
**Why now:** "Steal with Spider Arms" was on Roblox's most-played list Dec 12 — swinging movement is having a moment, and Bloxd has no swing game at all. Movement novelty is the cheapest viral hook there is.
**Risk:** Swing physics on mobile (Bloxd's audience) — add auto-reel assist and web-wings/glide as the accessible path.

### B5. Canvas Clash 🎨⚔️
**Hook:** Drawful, but your drawing becomes the arena everyone fights on next round.
**Loop:** Timed prompt → everyone paints on their 50×50 floor (Paint a Canvas) → camouflage-guess phase (find the player painted into a teammate's canvas — Huss Valley hide logic) *or* vote → winning canvas is converted into the Spleef/Ice-Floor arena tiles for the next minigame (Christmas Party Ice Floor).
**Steal from repo:** `user-projects/paint-a-canvas/` brush/bucket/undo code wholesale · Christmas Party hub + spectator + vote flow · Huss map-vote UI pattern.
**MVP cut:** Prompt + paint (3 min) + vote. The "canvas becomes arena" conversion is the v2 hook — ship votes first.
**Why now:** Roblox "Draw Me!" also surfaced Dec 12; Bloxd has Doodle Cube but no prompt/vote party painter. User-generated arenas = infinite content with zero map-building.
**Risk:** Griefing drawings — vote-skip + owner-moderated gallery, and canvases are per-player instanced anyway.

### B6. Battle Golf ⛳💥
**Hook:** Golf Rush, but your ball can be *attacked* — and hitting someone's ball steals their progress.
**Loop:** Real-time simultaneous holes as today → powerup blocks on course (crater-maker, magnet, wind gust from C0NVICT weather) → "body-block" rule: striking an opponent's ball converts your bad lie into their problem → daily seeded course (seed = date) with a travelling-seed leaderboard.
**Steal from repo:** Golf Rush NPC-ball physics + procedural course gen + terrain effects · Aura RNG 3D forms as *ball trail skins* (cosmetic shop) · Huss Valley Hero/Chicken round vote for hole rules.
**MVP cut:** Powerups only. Daily seed is a config change, not code.
**Why now:** Blade Ball-style "your projectile, my problem" tension is Roblox-proven; Golf Rush's ball is the only physics ball in Bloxd, so Battle Golf is a genre Bloxd is uniquely able to have.
**Risk:** Ball-on-ball collision reliability — it's still the same NPC physics, test in a disposable world before designing rules around it.

### B7. Hollowreach Runs ⚔️🕰️
**Hook:** Silkbound's campaign, compressed into 10-minute roguelite runs.
**Loop:** Pick chapter/boss ladder (Seamer → Widow → Glasswright…) → 5 rooms, room-clear drops are *run-only* materials → between rooms: forge one upgrade or risk a crate (Silkbound forge/crate design) → death = keep meta-currency, lose run gear → boss intro cutscene (KingCobra cutscenes library) every boss.
**Steal from repo:** Silkbound 31-room/boss metadata + forge/crate specs · NO EXIT `copyChunk` lane-instancing for rooms · Eldoria classes as run loadouts · cutscenes repo for boss intros.
**MVP cut:** Chapter I only (7 rooms, 1 boss), forge = 3 fixed upgrades, no crates. This is also the *test* of whether Silkbound's experimental room system actually integrates — the repo itself flags it as unproven.
**Why now:** Bloxd's recognised player-crafted list includes Dungeons, but no boss-ladder roguelite. Short-run structure fits Bloxd's hop-in/hop-out player counts.
**Risk:** Highest integration risk on this list. Scope it as a spike: if the room library doesn't integrate in week 1, fall back to hand-built rooms via copyChunk templates (NO EXIT pattern).

### B8. C0NVICT Raids 🐉
**Hook:** 4-player instanced dragon/boss raids using C0NVICT's spell kit.
**Loop:** Eldoria-style class pick → queue for a boss (fire/frost dragon variants from `Ice_Fire.js`, named bosses from `bosses.js`) → spell combos matter (Earthquake interrupts, Shadow Sneak revives) → loot = spell unlocks + pet eggs (C0NVICT pet system) → world-boss Saturdays with Christmas-style travelling damage leaderboard.
**Steal from repo:** C0NVICT spells/bosses/pets/weather wholesale · Eldoria party/persistence patterns · Silkbound boss-ladder UI ideas.
**MVP cut:** 1 boss, 4 spells, revive mechanic. Dragons are v2.
**Why now:** Blox Fruits' boss-loop is Roblox's #3 all-time game; Bloxd has no co-op boss-raid mode on the front page (Last Stand is the nearest).
**Risk:** Boss AI in Bloxd is NPC-pathfinding-limited — design bosses around *targetPos* pressure (Tsunami carrier pattern) instead of clever AI.

### B9. Wavebreak TD 🌊🏰
**Hook:** Tower defense where you don't place towers on a path — you *reshape the valley* to redirect the wave.
**Loop:** Build phase (limited block budget, Better-World-Edit-style palette) → waves walk carrier paths toward your core (Tsunami small/medium/large) → spend course coins (Tsunami.coin hooks) on C0NVICT spells as towers → flood/dry terrain mid-round with chunk edits to reroute later waves.
**Steal from repo:** Tsunami-Game carrier/coin/equipment hooks (`tsunami-test-course/` is a ready test harness) · C0NVICT spell list as tower catalogue · Huss Valley's round structure.
**MVP cut:** Fixed valley, 5 waves, 3 towers. Player terrain-editing is the v2 differentiator — budget the writes like Verdant does (staged, per-tick caps).
**Why now:** Core Defenders exists on Bloxd, but water-diversion TD is unclaimed; Tsunami Steal Brainrots players have already proven Bloxd wants wave content.
**Risk:** Block-edit budget/lag. Verdant Discovery's staged-writer pattern is the template — copy its caps, don't improvise.

### B10. Meta Hub ⭐ (platform play)
**Hook:** One character. Every minigame levels it.
**Loop:** A Christmas-Party-style hub where XP from Snow Race, Golf Rush, Huss Valley, Grow & Guard… all feed one Eldoria-style character sheet (level, coins, aura collection) spendable everywhere. Daily quests = "finish a hole", "steal 3 crops", "spot 5 anomalies".
**Steal from repo:** Christmas Party travelling-leaderboard sync (the hard part — already solved in that codebase) · Eldoria `PlayerDb` + progression · shop Currency API. Note: PlayerDb values are shared across all variations of a custom game, which is exactly the plumbing this needs.
**MVP cut:** Hub + 2 existing games sharing one coin only. Add games one at a time.
**Why now:** Every individual game on this list gets smarter inside a hub; retention compounds. This is the only idea that makes *all the others* worth more.
**Risk:** It's glue work, not content. Ship it after B1 or B2 proves a loop, not before.

## Group 2 — Roblox-trend loops Bloxd hasn't nailed

### B11. Pixel Legends (turn-based party RPG) 🎴
**Hook:** Summon heroes/pets, build a 3-figure party, auto-battler turns.
**Loop:** Gacha-lite summon (Aura RNG roll engine reskinned, rates shown) → party of 3 (C0NVICT pets + Eldoria evolutions as figures) → turn-based waves/raids resolved through shop/dialogue UI (mobile-perfect, no aim needed) → guild world-boss with travelling HP/leaderboard (Christmas Party sync).
**Why now:** Anime Pixel Legends was Roblox's most-played game Dec 11 (~1.4M). Turn-based is the rare genre that's *easier* to build well in Bloxd World Code than in Roblox.
**Risk:** Gacha monetisation rules differ per platform — keep Bloxd version earn-only (rolls from playtime), no paid random items.

### B12. Catch a Mythic 🎣
**Hook:** Fisch's loop, Bloxd-native: cast, timing bar, rarity explosion.
**Loop:** Fish spots around Verdant/Lucky islands → timing minigame (QTE API exists in Bloxd docs) → rarity table = Aura RNG tiers (1-in-X fish, bestiary % complete) → sell/board boats (Block Pirate boat items, Snow Race kart→boat physics) → rare-fish *steal/auction* events tie back to B2.
**MVP cut:** 1 dock, timing bar, 20 fish, bestiary shop page. Boats v2.
**Why now:** Fisch ~106k playing Dec 11; Bloxd has a Fishing mode but no rarity-collecting simulator. Aura RNG's rarity/market machinery is 90% of this game already built.

### B13. Pocket Jobs 🏙️
**Hook:** Brookhaven-lite where every job is a real Eldoria contract.
**Loop:** Small Verdant-generated town with plots → pick a job board: delivery driver (contracts), shopkeeper (Eldoria shop table, NPC customers), farmer (B1 plots), builder (Better World Edit palettes for clients) → earn, buy house plots, decorate, roleplay.
**Why now:** Brookhaven RP is Roblox's #1 all-time visits; Bloxd's Greenville proves city RP works here, but job-sim depth is the unclaimed niche.
**Risk:** Map/content-heavy. This is an L that only makes sense *after* B1/B10 exist to plug into.

### B14. Runway / Build-Off 👗
**Hook:** Dress To Impress meets Paint a Canvas: design it, walk it, vote it.
**Loop:** Theme + timer → paint a canvas *or* apply texture-pack generator skins to a mannequin → runway vote (Huss Valley vote flow) → winner's design becomes a purchasable cosmetic in the hub (B10).
**Why now:** Dress To Impress ~57k Dec 11; Bloxd official Dress Up exists, but UGC-winner-becomes-shop-item is the Roblox DTI engine Bloxd hasn't copied.
**Risk:** Moderation. Prompt-filter voting (star-only, no free text) from day one.

### B15. Beat Blocks 🎵
**Hook:** A rhythm game where the chart is a Bmusic sequencer pattern.
**Loop:** Bmusic-V2 exports a pattern → blocks ride a 4-lane course (survive by breaking/stepping them on-beat; Paint-style click/break mechanics) → co-op: one player plays melody lanes, partner holds bass lanes.
**Why now:** Nobody in this repo's world has a rhythm game, and you own the sequencer. Even if it's only ever a Christmas-Party-style minigame, it's the most defensible "only we could build this" entry on the list.
**Risk:** Audio/network sync in Bloxd. Prototype the timing feel before building lanes.

### B16. Lucky Expedition 🎁🗺️
**Hook:** Dead-Rails structure, Lucky's World loot: go out, break lucky blocks, get back before the run ends.
**Loop:** Party expedition vehicle (Snow Race kart physics) stops at Verdant POIs → break lucky blocks (13 families/tiers already defined) → hazards/bosses escalate (C0NVICT mobs) → bank loot at base or push deeper → lose unbanked loot on wipe (B2's copy-economy lesson inverted: here stakes are real because loot is *new*).
**Why now:** Lucky Bedwars (938) proves Bloxd's lucky appetite; extraction structure is proven on Roblox (Dead Rails) and unclaimed on Bloxd's front page.
**MVP cut:** One route, 10 blocks, 1 boss guardian. Vehicle is cosmetic until the loop proves out.

---

# ROBLOX IDEAS

Two flavours: **(R-A)** your Bloxd games rebuilt where Roblox tech wins, and **(R-B)** Roblox-native attempts at the trends above. Roblox advantages to exploit: DataStores (true offline progress), TeleportService hub-and-place architecture, Trading (real item economy), and UGC/avatar cosmetics. Roblox disadvantages vs Bloxd: build cost is higher, discovery is brutal — every pitch below needs a *short-form-videoable* 10-second hook.

### R1. Pixel Legends ⚔️🎴 *(R-A: Eldoria + Aura RNG, rebuilt turn-based)*
Party-of-3 turn-based RPG: gacha summons with shown rates, pets/figures, endless waves, guild world boss. **Why Roblox wins here:** accounts, trading of figures, and Roblox's avatar/cosmetic economy. **Hook for TikTok:** "I pulled 1-in-100M and my whole server fought it." **Effort L, Pop ★★★★★** — this is the #1-played genre on the platform right now; even a small competent entry rides the trend.

### R2. Grow & Guard 🌿🛡️ *(R-A: B1 port)*
Same loop as B1, plus the killer feature Bloxd can't do: **crops grow offline** (DataStore timestamps), steal-protection windows while offline, and a live "your garden was raided 4m ago" feed. If B1 validates the loop in Bloxd cheaply, this is the monetisable version. **Effort M, Pop ★★★★★**

### R3. Anomaly Hotel 🏨 *(R-A: NO EXIT port)*
Spot-the-difference floors for 1–4 players, DOORS-style floor progression, new floor packs monthly. **Why it works on Roblox:** chase-horror is saturated (DOORS, Forsaken ~76k Dec 11 and rising +118% day-over-day in one snapshot), but *observation* horror is nearly empty — and it's cheap: one room, 30 anomaly swaps, endless content. **Effort M, Pop ★★★★☆**

### R4. Huss Valley: original 🏃💨 *(R-A: the original Roblox game already exists — do the sequel angle)*
Huss Valley is itself a Roblox game (your repo ports it *to* Bloxd). A Roblox-native entry needs a twist the original lacks: Hero/Chicken draft *plus* class abilities (dash charges, decoy chickens), seasonal maps, and a proper ranked ladder. **Effort M, Pop ★★★☆☆** — crowded tag genre; only build if B10-style meta-progression is the twist.

### R5. Web Heist 🕸️💰 *(R-A/B: Arachnid Kit + Steal loop)*
Swing through a city stealing packages (Spider-Arms games trended Dec 12). Roblox swinging is easier than Bloxd's reel physics; add hero/villain roles across rounds. **Effort M, Pop ★★★★☆** — pairs naturally with B4: prototype movement in Bloxd, monetise in Roblox.

### R6. Battle Golf ⛳ *(R-A: Golf Rush port)*
Roblox physics makes the ball trivial; the game is in powerups, ball-versus-ball rules, and daily-seed leaderboards. Blade Ball's audience proves projectile-anxiety is a retention engine. **Effort M, Pop ★★★☆☆**

### R7. Canvas Clash 🎨 *(R-A: Paint a Canvas port)*
Roblox has proper drawing surfaces and the "Draw Me!" trend — but the *canvas-becomes-arena* twist is still yours. **Effort S–M, Pop ★★★☆☆** — cheapest Roblox entry on this list; good first Roblox experiment.

### R8. Elemental Seas 🌊 *(R-B: Blox Fruits loop, IP-safe)*
Blox Fruits is #3 all-time Roblox visits — but Block Pirate's fruit system is One-Piece-flavoured. Build the *loop* (sea voyage → island bosses → elemental powers → bounty PvP zones) with original elements/powers, never naming fruits after the anime. **Effort L, Pop ★★★★☆ if executed, ★☆☆☆☆ legally if you copy the IP.** Treat as a long-term flagship, not a first Roblox project.

---

## Recommended build order (portfolio logic)

1. **Validate the platform first (1 week):** run Eldoria + NO EXIT + Golf Rush bundles in disposable Bloxd worlds. Half this list assumes `copyChunk`/NPC-ball/`PlayerDb` behaviour the repo flags as mock-tested only. Kill or keep ideas based on what survives contact with the real game.
2. **Ship B2 (Aura Heist) or B1 (Grow & Guard) as the first new game:** both are S–M effort, ride Dec 2026's two biggest loops (steal + garden), and reuse your best-tested code (Aura RNG, Christmas Party sync).
3. **B4 Web Swing Showdown next** — smallest scope, screenshots/movement clips market themselves.
4. **B10 Meta Hub once two games are live** — glue after content, never before.
5. **B3 Containment Shift as the flagship swing** — biggest signal (8.3k lobby), biggest chunk-swap risk; attempt only after step 1 validates copyChunk.
6. **Roblox in parallel as R7 (cheap experiment) → R2/R3 (validated loops)** — don't start Roblox with the L-effort flagships (R1/R8) until a loop is proven in Bloxd, where testing is free.

## Sources / signals

- Bloxd front page & mode list, Dec 17–19 2026 snapshots: <https://bloxd.io/> — Bedwars/OneBlock/Lucky Bedwars player counts, Containment Breach 8.3k, official modes incl. Tsunami Steal Brainrots, Natural Disaster, Core Defenders.
- Bloxd custom-games taxonomy (Minigames/PvP/Simulator/Parkour/Survival tags, recognised winners Mines Simulator etc.): Bloxd.io Wiki, *Custom Games*.
- Roblox top-played Dec 11–12 2026 (Anime Pixel Legends ~1.4M, Steal An Egg #1 averaged, Forsaken surge, Spider Arms / Draw Me! surfacing): MobileGamingHub best-of-December roundup; Trendoday playing-now history 2026-12-12; Bloxism most-visited chart 2026-12-12.
- All Bloxd mechanic claims (copyChunk hazards, NPC-ball physics, travelling leaderboards, 512k budget, plant stages, dash i-frames, battery=range) trace to the READMEs/source in this repo, cited per-idea above.
