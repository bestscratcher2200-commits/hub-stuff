# Snipe for Brainrots

A playable Bloxd.io Custom Game recreating **Snipe For Animals** (Marde
Studios, Roblox) system-for-system, reskinned with **original brainrot
creatures** (169 invented species incl. the Blizzard Yeti; no canonical animals, names, or art).
All SFA numbers are literal: 19 zones (Farm 0 → Subzero 5T Range),
144+12 zone animals + 19 Mystery + 6 Scaled (real SFA roster, see SFA-AUDIT.md),
stage-cash incomes, 21 guns, dice-luck size/mutation rolls, pen/farm
economy, Index trails, Mystery + Scaled collections, Golden Sun and
Blizzard events, Frost Shard machine. Servers hold 6 players, like SFA.

## Play it

1. Sandbox: `node tools/build.mjs` → paste `world-code.js` into **World Code**
   (F8) in your draft world → run. **The map builds itself** on first tick
   (zone floors, lane rails/arches, 8 plots, plaza — spec in MAP-BUILD.md);
   give it ~10 ticks, then take a walk down the lane. Joining teleports you
   to your plot. (~138k chars — well under the 512k budget.)
3. Verify (mock tests): `node tools/build.mjs && node tools/test.mjs`.
4. Live-check the Phase 0 items below, then publish (listing copy + final
   checklist in **PUBLISH.md**, build recipes in **MAP-BUILD.md**).

**Draft-world debug commands** (disable with `debugCommands:false` in
`src/config.js` before publishing): `!debugcoins <n>`, `!debugrange <n>`,
`!debugbeast`, `!debugbeastfar`, `!debugindex <zone>`, `!goldensun`, `!err`.

Player commands: `!help !stats !board !equipbest !selldup !sellall !farm
!frost 1k|2k|5k !chest !egg !buy <gun> !dummy !code <code>`. Shop UI mirrors them
(Gun Shop / Training Dummies / Plot / Sell / Animal Index).

## The loop (1:1 with Snipe For Animals)

| SFA system | SFA spec | Here |
|---|---|---|
| Training dummy | Stand on circle: auto-fire every 0.5s, +Range/hit; 32 tiers Wood ($1/+1) → Void ($400Qi MAX) | Auto-train in circle + manual hits; all 32 tiers, documented anchors exact, gaps interpolated (flagged `(i)` in config) |
| Zones | 19 biomes, Range gates 0 → 5T, 8 animals each (Subzero 12) | Same gates/incomes; bands compressed to 14 blocks each |
| Catch | Hit within Range; beasts walk 3 lanes | Hit must pass Range-gate check; 3 lanes z=−8/0/+8 |
| Dice → Luck | Normal 1–6, Golden 2–6, Rainbow 3–6 (+Void/Glitch); product = Luck | Same, uniform faces |
| Species | Per-animal "1 in X" odds; beast you aim at is the catch | Wild spawns odds-weighted; hit = that species |
| Size | Normal…Titanic ×1–×40; base odds 1/4…1/15,000 ÷ luck^0.3 | Same (`rng.js`) |
| Mutation | Silver ×1.5, Gold ×3, Ruby ×5, Rainbow ×10; odds ÷ luck^0.07 | Same (+Frost ×15 machine-only); income stacks **additively**: base × (size + mutation), NONE = +0 — verified against catch-card math (Rainbow Titanic Antenna Elk $63.7Qa = 50× base) |
| Mystery | 18 Mystery animals, 1/50→1/560 per zone, Luck helps; all 18 → Mystic Trail +20% | Conversion roll: effective odds = base/sizeLuck + base/mutationLuck |
| Pen/plot | 8 slots +2/farm level ($20K→$40M→$50B→$30T→$10Qa); backpack 1,000; catches go to backpack, EQUIP BEST fills pen, PICK UP removes one | Same (shop button + E/right-click a pen clone); animals visibly stand in the plot |
| Offline | 3.34% after 60s away, 24h cap | Same |
| Index trails | Complete a biome's 8 → trail (+2%…+18% Cash/Range alternating) | Same names/bonuses, stacking |
| Scaled eggs | 6 animals, % of best pen income, unsellable; all 6 → +18% Range | Coin-priced egg in Plot shop |
| Golden Sun | Every 30 min × 5 min: ≥half of catches Gold+ | Same cycle; mutation luck ×50 AND sub-Gold results bumped so ≥half land Gold+ |
| Blizzard | Every 30 min × 5 min; 3 zones freeze, Frost Moths drop Frost Shards | Exact economy: drop tiers 24/40/64/110/240/400/700 (weights 45.4/28/15/8/3/0.5/0.1), variant spawns 70/18/8/4, pay ×1/×1/×1.5/×2; moths respawn ~2s |
| Lucky Snipe | Fixed tables, no gun dice: ≥Gold mutation (Gold 30% / Ruby 30% / Rainbow 40%), ≥Huge size (Huge 10% / Massive 45% / Gigantic 30% / Colossal 12% / Titanic 3%) | Same tables (`rng.js`); banked from Frost milestone 10 |
| Frost Machine | Snow (50K) unlock; spend 1K/2K/5K shards (×1/×2/×5 chance); per-slot base 33%…4% (Mystery 1%), existing mutation ×2/×4/×6/×8 (33% cap @1K); 30-try reward track | Same model; auto-targets best backpack animal, 2× Chance tokens auto-apply |
| Free chest | Gun Shop: 2× Training 10 min, every 10 min | Same (shop tile / `!chest`) |
| Daily quests | Bounty Hunter, unlock at Desert (15K); rewards = minutes of income, 2× Training boost | Same reward kinds/counters |

## Bloxd adaptations (the only intended differences)

- **Geometry**: Bloxd lanes can't be 2T blocks. Zone bands compress to 14
  blocks each (258 total); Range stays the literal SFA stat and reach is
  checked against zone gates. Projectile travel still applies — if Bloxd
  guns can't reach 250 blocks, walk the lane (gaps in the rails).
- **Robux → coins**: Scaled Eggs ($10M) and no paid 2× offline claim.
- **Forced texture pack** (`snipe-tpack.zip`, built from Bloxd's official
  default textures): remastered lane blocks, pink cow + storm bear mob
  remaps, pixel-font CSS UI. Published joiners who skip the pack prompt
  are kicked and re-prompted on rejoin (`isUsingCustomGameTexturePack`).
- **Physical shops → shop UI**: Gun Shop counter/dummy signs become shop
  categories (same actions/prices).
- **Gun items**: 21 SFA guns map onto Bloxd's firearm/crossbow items
  (display names carry the SFA name); no scope mechanic (Bushwhacker+ in SFA).
- **Sell price** = 60s of pen income (SFA-verified from live catch screens).
- **Reconstructed data** (guides silent/conflicting, flagged in code):
  mid-zone catch odds log-interpolated Farm→Alien; dummy tiers beyond the
  documented anchors (Wood…Coral, Fire +10K, Samurai/Robot/Dragon/Galaxy/
  Eclipse/Void costs) are geometric interpolations, flagged `(i)` in
  `config.js` — the full gain table is JS-rendered on guide sites.
  Blizzard clock times conflict between guides (:00/:30 vs :15/:45);
  Bloxd uses a 30-min tick cycle offset from Golden Sun.
- **Numbers** use JS floats — beyond ~$9 quadrillion precision is approximate.
- Event animals (13 in SFA) not implemented — they are limited-time by design.

## Phase 0 validation (do these in your draft world first)

Docs-audited 2026-12-22 against Bloxdy/code-api (see TOOLING.md): callback
signatures, `"preventDamage"`, mob types/variations, item names + ammo,
shop spec — all verified. Still live-only:

1. **Projectile reach**: can guns/bows hit beasts 200–258 blocks away?
   If not, players walk the lane (rail gaps) — gate check still applies.
2. **Mob load**: 36 lane beasts + up to ~96 pen clones + dummies. Watch for
   `attemptSpawnMob` nulls (`!err`); lower `beastsPerZone` if the lobby lags.
3. **Waypoint walking** feel on the 3 lanes; **nametag** rendering on mobs.
4. **Shop rendering** for 60+ tiles; **spawn protection** vs dummy spawns
   (move Spawn Block to x=−34 if dummies fail).
5. **Golden Sun / Blizzard** tick timing assumes 20 ticks/s; use
   `!goldensun` to eyeball the mutation bump.
6. **Frost Moth** mob type (`Bat` → `Bee` → `Chicken` fallbacks) and
   **PICK UP** (E/right-click a pen clone; AltAction debounce ~0.5s).
   Also eyeball: particle presets (catch/firecracker/frost bursts),
   glow-border nametags with income subtitles, zone-greeter NPCs (z=−16),
   and dialogue-panel event announcements.
7. **Texture pack**: load `snipe-tpack.zip` via Settings → Texture Pack →
   Custom in the draft (remastered lane blocks, pink cow, storm bear,
   pixel-font UI). The force-kick (`isUsingCustomGameTexturePack`) only
   triggers in published games — verify after publishing. Compass should
   point at your plot; right-side box shows next-zone progress. Probe the
   player-animation surface with `!animtestme <clip>` and `!pose <name>`
   (poses: standing/sitting/zombie/gliding/driving/sleeping/riding).
8. **1:1-everything batch**: plaza NPC stations (Gun Shop / Bounty Hunter /
   Frost Machine at x −14…−20, z=0 — walk up, E/right-click), Range cap
   slider (`!cap 50K` / `!cap max`, HUD shows `CAP`), NEW GUN/DUMMY unlock
   popups, catch cards on mutations/big sizes, Blizzard whiteout fog +
   Golden Sun sky tint, per-tier dummy tints. Verify NPC placement doesn't
   collide with plots and fog reads well in a live Blizzard.

## Publish checklist

- [ ] Exactly one Spawn Block.
- [ ] Persist Player Data = **Global** (collection/coins survive lobbies).
- [ ] Persist World = **OFF** (breaks code-block/sign loaders if on).
- [ ] No beds/checkpoint blocks; respawn is code-controlled (`onRespawnRequest`).
- [ ] Set `debugCommands: false` in `src/config.js` and rebuild.
- [ ] Category: **Simulator**. Name e.g. `🎯Snipe For Brainrots!`
- [ ] Thumbnail from in-game assets (lane + a huge beast), minimal text.
- [ ] `setMaxPlayers(6, 6)` already in `worldCode.js` (SFA lobby size).

## Bloxd resources

- [Official World Code docs](https://bloxd.io/docs) — the API authority. Key pages: [Callbacks](https://bloxd.io/docs/callbacks) · [Client options](https://bloxd.io/docs/client-options) · [Mesh entities](https://bloxd.io/docs/mesh-entities) · [Particles](https://bloxd.io/docs/particles) · [Item names](https://bloxd.io/docs/item-names) · [Block names](https://bloxd.io/docs/block-names) · [Project schematics](https://bloxd.io/docs/how-to-project-schematics) · [Changelog](https://bloxd.io/docs/changelog). Source: [Bloxdy/code-api](https://github.com/Bloxdy/code-api).
- [MeshForge](https://mesh-forge.web.app/) — community model/NPC tool (phase-2 custom meshes).
- [Bloxd Tools](https://bloxdtools.pages.dev/) — items/mobs databases, sounds, particles helper.
- [TOOLING.md](TOOLING.md) — how each tool applies here + the API audit log.
- Full link index: [references/user-supplied/Tool Websites and Game JS Links.md](../references/user-supplied/Tool%20Websites%20and%20Game%20JS%20Links.md).

## Structure

```
src/config.js            namespace, zones/guns/dummies/sizes/mutations, helpers
src/data/brainrots.js    real SFA roster: 144 zone + 12 Subzero + 19 Mystery + 6 Scaled + Blizzard Yeti
src/core/rng.js          dice (5 types), size/mutation rolls, income math
src/core/state.js        PlayerDb v2, pen/farm, trails, scaled income, quests
src/game/beasts.js       3-lane beasts, dummies, pen display clones
src/game/capture.js      training (manual + AFK circle), catches, Too-Far gate
src/game/shop.js         Gun Shop/Dummies/Plot/Sell/Index + purchases, Frost, Scaled eggs
src/game/hud.js          tutorial, help/stats/board, HUD line
src/worldCode.js         entry callbacks: join/offline, tick loops, Golden Sun, codes
tools/build.mjs          bundle src/ -> world-code.js
tools/test.mjs           mock-Bloxd logic tests (121 checks)
MAP-BUILD.md             exact block layout the code expects
TOOLING.md               tool/link triage for this project + API audit
```

Research sources (Dec 2026): snipeforanimalsindex.wiki zone-progression +
beginners guides, progameguides complete guide, allthings.how animal/gun
guides, bo3.gg guns list, games.gg animals list, cavecasualties guns page.
Mechanics/facts only; all creature names/art original to this repo.
