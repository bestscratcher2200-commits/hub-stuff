# 🎯 SNIPE AN AURA — design spec v1 (2026-12-22)

**Bloxd Custom Game · Category: Simulator · Format: published schematic**

> Roblox loop stolen: **Snipe For Animals** (Marde Studios) — train Range on dummies, gates open down a shooting lane, hit a beast, gun **dice multiply your Luck**, catch rolled at `[1 in X]` odds with size + mutation, pen prints cash/sec, Equip Best, Animal Index trails.
> **Not** a reskin of Bloxd's existing *Shoot For Animals* (50 online, bare sniper lobby) and not Steal An Egg (already taken, 104 and climbing). Targets here are **Aura Beasts** — wild creatures wearing visible rarity auras — and the capture roll is Aura RNG's own tested engine.

Forked from: `aura-RNG` (roll/luck/pity/pricing/shop/podium), `Tsunami-Game` (lane carriers), `C0NVICT-game` (mob damage hooks), `huss-valley` (cosmetic trails, no-PvP-damage), `Eldoria` (shop table, contracts), Peekaboo (vendor pricing, taunts), Silkbound meshes (boss beasts, phase 2).

---

## 0. Why this fits Bloxd's homepage math

- Publish under **Simulator**: current #1 there (Tsunami Steal Brainrots) ~60 concurrent; Bloxd's *Shoot For Animals* sits at 50 with none of the tycoon systems — the *lane + dice + pen* machine is unbuilt on Bloxd despite the name being taken by a lobby.
- Name: **`🎯SNIPE AN AURA`** — parallel to the titles Bloxd players already click (*Steal An Egg*, *Shoot For Animals*), emoji prefix like *Killer Mystery*. You get the keyword traffic without cloning the taken game.
- The ranking essay in this repo (GlitchHunter): long single sessions + returning players who play again beat viral one-time joins. Sniping has a natural 10-second feedback loop (dummy shot → +Range number) and a natural tomorrow-hook (next gate visible: "NEXT: DESERT 62/80").

## 1. Core loops

**10 seconds:** Aim at a walking Aura Beast in the lane → shoot → **dice tumble** ("Luck x60") → capture card flips: `[1 in 420] · HUGE · GOLD` → aura banks to your pen.
**3 minutes:** Shoot your pen dummy between beasts to push Range → cross a gate → Desert beasts (better pool) walk into reach → duplicates sell at the booth → buy the next gun (more dice).
**15 minutes:** Hunt the Golden Beast event → Equip Best refreshes your pen income → finish a zone Index page → equip its trail → next gate taunts you from spawn.
**Daily:** offline pen income (capped) → daily quests → reroll the one you hate → Golden Beast hour.

## 2. Systems (Roblox loop → Bloxd implementation)

### Range training (dummy at your pen)
- Shoot your dummy: server grants **+Range per hit** by dummy tier (floating `+5` text, pitch-rising sound). Tiers bought in shop: Wood +1 (free) → Stone +3 → Iron +6 → Gold +12 → Crystal +25 (costs tuned to Aura RNG's existing exponential upgrade curves in `core/upgrades.js`).
- Range is in **blocks** (Bloxd-scaled, not Roblox's billions): start 35. Zone gates: Meadow 40 · Desert 80 · Snow 130 · Volcano 190 · Cosmic 260. The lane is ~280 long, fenced — you cannot walk it (region push-back, Huss Valley line-check pattern). Standing on your pen platform is the only firing position, Roblox-style.

### Beasts (lane targets)
- Each zone band spawns 2–3 beasts walking waypoint loops (Tsunami carrier pattern: mob/NPC walks to next `targetPos`, hitbox follows carrier; despawn after N loops or 90 s).
- A beast's **visible aura** is its wild tier: particle ring + tint + scale (`setLifeformScale`) + nametag (`Ember Fox · LEGENDARY`). You *choose* your shots — a glowing Legendary crossing the lane matters more than the common at your feet. (Roblox hides odds until the dice; Bloxd's visible-aura is the differentiator and the thumbnail.)
- **Capture:** on the capturing hit (`onPlayerDamagingMob(playerId, mobId, damageDealt, withItem, damagerDbId)` — the exact callback C0NVICT uses, and it can return modified damage), server checks `distance(shooter, beast) ≤ player.Range`. Too far → **no capture**, "TOO FAR — Range 62/80" (`return 0` damage; validate semantics in Phase 0). Within range → beast despawns in tier particles, dice roll, capture card.
- **Perfect Shot:** capture at ≥80% of your Range → dice product ×2 and a Longshot board entry (distance). Skill is rewarded in the currency the ranking formula loves: *staying*.
- PvP damage between snipers is blocked (`onPlayerDamagingOtherPlayer → "preventDamage"`, Huss Valley verbatim) — nobody gets spawn-camped off their platform.

### Gun dice (the gambling heartbeat)
Roblox guns carry Normal/Golden/Rainbow dice; on hit they multiply (3×4×5 = Luck ×60). Bloxd mapping is 1:1 onto Aura RNG's tested math:

```
diceProduct = clamp(product of gun dice, 1, 1000)
  die:      1d6
  golden:   1d6, reroll 1s once
  rainbow:  1d6 × 2
aura = rollAura(luckStacks, eventLuck, rng, ZONE_CATALOG, diceProduct)
       // Aura RNG rng.js: upgradeLuckMultiplier slot = diceProduct.
       // effectiveLuck = pity × event × dice. Full luck applies to
       // chance ≥ 50 auras; commons get quarter-luck. Pity stacks
       // grow on low captures (nextLuckStacks), reset on 50+.
```

- Starter Bow 1 die → Crossbow 1 golden → M1911 2 → MP40 3 → M16 4 → endgame original-named rifles 5–8 dice incl. rainbow. Gun stats live server-side (PlayerDb equipped gun id); the physical item is just the visual (`giveItem`, Peekaboo vendor precedent: M1911 + 25 Ammo was their priced sink — here guns are ammo-free, dice-gated instead).
- **Size roll** from effectiveLuck: ≥10 Big ×1.5, ≥50 Huge ×2, ≥200 Massive ×3, ≥1000 Colossal ×5 income (and `setLifeformScale` on placement). **Mutation roll:** 2% Gold ×3, 0.5% Rainbow ×10 income + overlay, Roblox-style.
- Capture card shows `[1 in X]` from `aura.chance` + size + mutation — the exact dopamine format Roblox players screenshot.

### Pen, income, Equip Best
- Banked auras are Aura RNG collection (counts) + **placed instances** `{auraId, size, mutation}` in pen slots (start 3 → buy to 8).
- Placed auras print `sellValue/100 × sizeMult × mutationMult` coins/sec, where `sellValue = max(2, round(4 × chance^0.85))` (Aura RNG `pricing.js`, unchanged). Offline at 25%, capped 2 h, timestamped in PlayerDb — the return hook.
- **Equip Best** one-click button (Roblox's best QoL): auto-fills slots with highest $/s instances. Non-negotiable feature.
- Sell booth NPC (Aura Broker pattern) sells duplicates; Auto-Sell upgrade filters by tier like Aura RNG's dropdown.

### Index, trails, quests
- **Index:** each zone's pool (author ~25 beasts/zone × 6 zones = the 150-aura catalogue, subsetted per zone with chance bands — Meadow low tiers … Cosmic 10k+). Banking every aura in a zone unlocks its **Trail** (Huss cosmetic particle trails): permanent bonus alternating +Income/+Range (+5% steps), one equipped at a time.
- **Quests:** 3 daily (Eldoria contract pattern): captures in zone X, a Perfect Shot, a Longshot ≥150 blocks… with one free reroll/day. Quest completion is the plays-per-day engine the ranking essay rewards.

### Events (concurrency spikes)
- **Golden Beast:** scheduled daily + random: one giant Silkbound-mesh boss beast (multi-hit HP by gun damage) walks the Cosmic band; `groundArrowPath` points everyone at it (straight-line chevron, field-guide tested); capturing hit rolls the Cosmic catalog with dice; lobby middle-text + tier sounds. This is your clip moment and your homepage-chart spike.
- **Bot rival hunters:** empty pens get Peekaboo-clone bots that periodically "capture" lane beasts (simulated shots, taunt chat lines, despawn the beast) — contested targets make solo sessions feel alive and teach stealing shots.

### Boards (Aura RNG `podiumBoard.js` reused)
Worth (collection sell total) · Longshot (best capture distance) · Index (zones completed) · Captures. Spawn-side boards like Aura RNG's podium.

## 3. Map & publish format

**Published schematic**, Simulator, **Persist Player Data = Global**, **Persist World = OFF**, exactly one Spawn Block, Hide Code per taste. `setMaxPlayers(12, 16)` starting point.

```
WEST (pens row, facing east)                 EAST (280-block lane)
PEN1..PEN8 platforms + dummies + booths  →   | Meadow | Desert | Snow | Volcano | Cosmic |
spawn + boards + gun shop at centre            zone banners + MAX RANGE boards
                                               beasts walk fenced waypoint loops
```

- 32-align the layout; keep loader/code state out of the spawn-reset cuboid; no beds/checkpoints (engine respawn trap).
- PlayerDb (Global): coins, range, dummyLvl, gunId, upgrades (Aura store), collection counts, placed instances, luckStacks, indexDone{}, trailEquipped, quests state, stats (captures, perfects, bestLongshot, stealsPrevented…), lastSeenMs for offline income.
- Tick discipline: beast waypoint stepping striping by beast index; income one player/tick; dice/capture are event-driven.

## 4. Build phases

- **Phase 0 — validate primitives (days):** `onPlayerDamagingMob` return-0 Too-Far semantics; mob spawn + waypoint walk + `setLifeformScale` + nametag updates; gun item damage reaching a 200-block lane target (bow/gun projectile range in practice — if guns fall short, beasts walk closer loops on raised platforms; adapt numbers, keep gates server-side). Aura RNG bundle already test-covered (51 mock tests) — still needs a live draft world.
- **Phase 1 — MVP:** schematic lane + 5 zones (skip Cosmic), dummies + Range, 3 guns (1/2/3 dice), ~60-beast pool, dice captures with size/mutation, pen slots + Equip Best + sell booth, boards. Solo-playable end to end.
- **Phase 2 — addiction:** Index trails, daily quests + reroll, Golden Beast + bot hunters, offline income, Longshot board, shop polish (trails/skins cosmetics only — earn-only dice/guns, no paid RNG).
- **Phase 3 — homepage:** thumbnail (giant aura beast mid-lane, crosshair subject, minimal text — in-game assets only), launch on a weekend evening with a Golden Beast at T+30 min, `#custom-games` Discord + Bloxdhub posts, first-week update (new zone pool) to ride the New/Updated shelves.

## 5. Risks & counters

| Risk | Counter |
|---|---|
| Target too close to Bloxd's Shoot For Animals | That lobby has no dummy/Range/dice/pen/index systems (bare page, 50 online). This ships the *full machine* with aura targets — mechanics stolen from Roblox, implementation Bloxd-native |
| Range-gate bypass by walking the lane | Fenced lane + region push-back; capture distance checked server-side regardless |
| Dice RNG feels pay-to-win if monetised | Earn-only guns/dice; SuperGems (if ever) cosmetic trails only |
| Long-range projectiles unreliable at 260 blocks | Phase 0 test decides zone distances; gates are server numbers, bands can compress to whatever guns reliably reach |
| Beast spawn camping the close band | Despawn timers, waypoint loops pull beasts across bands, Perfect/Longshot bonuses reward far shots |
| Economy inflation | Aura sell curve is already anti-hyperinflation (`^0.85`); sinks: dummies/guns/slots/trails scale exponentially like Aura RNG upgrades |

## 6. Runner-up twists (if beasts don't grab you)

- **Shoot for Brainrots** — meme characters parade down a conveyor lane (Tsunami carriers in Person meshes); sniping one knocks it into your pen. Hottest thumbnail on Bloxd (Steal Brainrots audience), but original creature names/designs only — no copied meme characters.
- **Snipe the Sky** — falling star-orbs descend over zones; shoot to shatter them into aura shards before rivals grab them. Pure skill, no creatures; weaker pen fantasy.
- **Ghost Hunt** — same skeleton, night zones, beasts become spirits (Peekaboo gallery meshes). Better horror flavour, seasonal.

*Cross-ref: `game-ideas/steal-an-aura-spec.md` (the orb-theft variant — its Golden Beast last-hit race and bot pens graft directly onto this design if you want stealing back in). Roblox mechanics sourced Dec 2026: Snipe For Animals guides (dummy Range tiers, zone gates 25→2T, dice Luck system, pen slots, Index trails).*
