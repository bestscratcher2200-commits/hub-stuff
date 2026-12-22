# Snipe for Brainrots

A playable Bloxd.io Custom Game: **Snipe For Animals' exact loop with
brainrots instead of animals.** Shoot your training dummy to raise **Range**,
Range gates zones down a firing lane, hit a wandering brainrot and your gun's
**dice multiply into Luck** (1d6 × 1d6 × …), which rolls the capture rarity
`[1 in X]` with size + mutation, places it in your pen printing coins/sec,
and Equip Best / Sell Duplicates feed the next gun/dummy/slot upgrade.

All 40 brainrot creatures are **original creations** written for this repo
(no canonical brainrot characters, names, or artwork). Mechanics are adapted
from Aura RNG's tested dice/luck math (`github-repositories/Souls-equal/aura-RNG`),
the C0NVICT `onPlayerDamagingMob` hook, and Tsunami's carrier-NPC movement.

## Play it

1. Build the lane from **MAP-BUILD.md** (coordinates in `src/config.js`).
2. Sandbox: `node tools/build.mjs` → paste `world-code.js` into **World Code**
   (F8) in your draft world → run. (~51k chars — well under the 512k budget.)
3. Verify (mock tests): `node tools/build.mjs && node tools/test.mjs`.
4. Live-check the Phase 0 items below in your draft world, then publish.

**Draft-world debug commands** (disable with `debugCommands:false` in
`src/config.js` before publishing): `!debugcoins <n>`, `!debugrange <n>`,
`!debugbeast`, `!debugbeastfar`, `!err`.

Player commands: `!help !stats !board !equipbest !selldup !sellall
!buy <gun> !dummy !buyslot`. Shop UI (Guns / Training Dummies / Pen & Stats /
Sell Brainrots) mirrors the same actions.

## The loop (1:1 with Snipe For Animals)

| Roblox system | Here | Where |
|---|---|---|
| Dummy tiers (+Range/shot) | Wood→Void, +1…+50 | `config.js` dummies |
| Range-gated zones | Meadow 0 → Desert 85 → Snow 140 → Volcano 200 → Cosmic 255 | `config.js` zones |
| Gun dice multiply Luck | d6 / golden reroll-1s / rainbow ×2, product ≤1000 | `core/rng.js` |
| [1 in X] rarity roll | Aura RNG `rollAura` model (rarest-first) | `core/rng.js` |
| Sizes + mutations | Big…Colossal ×1.5–×5; Gold/Rainbow ×3/×10 | `config.js` |
| Pen income, Equip Best, Sell | sellValue/100 /s; backpack sell w/ keep-best | `core/state.js`, `game/shop.js` |
| Index trails | 40 original species, 8/zone (trail visuals phase 2) | `data/brainrots.js` |

## Phase 0 validation (do these in your draft world first)

1. **Too-Far return-0**: shoot a beast beyond your Range with `!debugbeastfar`.
   Expect the TOO FAR message and no capture. If Bloxd still applies damage
   weirdly, apply the beast's `invulnerableTo` — see failed attempts log.
2. **Mob type strings**: `attemptSpawnMob` types come from Eldoria's roster
   (`Slime`, `Cow`, `Wolf`, `Zombie`, `Skeleton`, `Stalker`, `Lil Knight`,
   `Scorpion`, `Cave Golem`, `Bear`). If a type is rejected, swap it in
   `src/data/brainrots.js` for a valid one — spawn failure logs to `SFB.lastError`.
3. **Waypoint walking**: beasts should patrol their zone rectangle
   (`walkingToPosition` + sampling). If AI state differs, that's the first bug to fix.
4. **Gun projectile range**: bow/arrows and the M1911/MP40/M16/AK-47 items
   (Peekaboo/Lucky's World sets) — confirm shots resolve at 80–200 blocks.
5. **Shop tiles**: open the shop; categories Guns/Dummies/Pen/Sell should list
   with buy buttons. Purchases route through `onPlayerBoughtShopItem`.

## Publish checklist

- [ ] Exactly one Spawn Block.
- [ ] Persist Player Data = **Global** (collection/coins survive lobbies).
- [ ] Persist World = **OFF** (breaks code-block/sign loaders if on).
- [ ] No beds/checkpoint blocks; respawn is code-controlled (`onRespawnRequest`).
- [ ] Set `debugCommands: false` in `src/config.js` and rebuild.
- [ ] Category: **Simulator**. Name e.g. `🎯Snipe For Brainrots!`
- [ ] Thumbnail from in-game assets (lane + a golden beast), minimal text.
- [ ] `setMaxPlayers(12, 16)` already in `worldCode.js`.

## Bloxd resources

- [Official World Code docs](https://bloxd.io/docs) — the API authority. Key pages for this game: [Callbacks](https://bloxd.io/docs/callbacks) · [Client options](https://bloxd.io/docs/client-options) · [Mesh entities](https://bloxd.io/docs/mesh-entities) · [Particles](https://bloxd.io/docs/particles) · [Item names](https://bloxd.io/docs/item-names) · [Block names](https://bloxd.io/docs/block-names) · [Project schematics](https://bloxd.io/docs/how-to-project-schematics) · [Changelog](https://bloxd.io/docs/changelog). Source reference: [Bloxdy/code-api](https://github.com/Bloxdy/code-api).
- [MeshForge](https://mesh-forge.web.app/) — community model/NPC tool (phase-2 custom brainrot meshes).
- [Bloxd Tools](https://bloxdtools.pages.dev/) — community tools site.
- Full link index (docs family, Bloxdhub Studio tools, schematic/image converters, animation tools): [references/user-supplied/Tool Websites and Game JS Links.md](../references/user-supplied/Tool%20Websites%20and%20Game%20JS%20Links.md).

## Structure

```
src/config.js            namespace, knobs, lane/zone/gun/dummy tables, helpers
src/data/brainrots.js    40 original species (8 per zone)
src/core/rng.js          dice x pity x event luck, sizes, mutations, pricing
src/core/state.js        PlayerDb blob, pens, income, equip/sell, quests
src/game/beasts.js       lane beast lifecycle (spawn/walk/despawn), dummies
src/game/capture.js      onPlayerDamagingMob flow, captures, Too-Far gate
src/game/shop.js         shop tiles + buy/equip/sell actions
src/game/hud.js          help/stats/board text, HUD line
src/worldCode.js         entry callbacks only
tools/build.mjs          bundle src/ -> world-code.js
tools/test.mjs           mock-Bloxd logic tests (join, train, capture, economy)
MAP-BUILD.md             exact block layout the code expects
```

Dependencies/reuse: Aura RNG pricing+RNG (`aura-RNG/src/core`), C0NVICT
damage hook, Tsunami `attemptSpawnMob`/`setMobAiState` carrier pattern,
Eldoria mob roster, Peekaboo/Lucky's-World gun item names.
