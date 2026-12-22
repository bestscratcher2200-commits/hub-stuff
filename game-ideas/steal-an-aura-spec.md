# 💎 STEAL AN AURA — design spec v1 (2026-12-22)

**Bloxd Custom Game · Category: Simulator · Format: published schematic**

One-line pitch: **Aura RNG where every rare roll physically drops into the world as a glowing orb for a few seconds — and anyone can grab it.**

Steal the moment, not the collection. Your banked auras can never be taken. The *roll* can. That one rule is the whole game.

Forked from Aura RNG (`github-repositories/Souls-equal/aura-RNG/`), Huss Valley, Tsunami-Game, Peekaboo — all in this repo.

---

## 0. Why this can reach the homepage

- The front page shows the **top 8 custom games per category by active players right now**. Simulator's #1 (Tsunami Steal Brainrots) was at **60 concurrent** when fetched 2026-12-22. You don't need Killer Mystery's 512 to shelf-space — you need to beat ~60 concurrent at the moment someone looks. Category choice *is* the homepage strategy.
- Launch also gets the **New Games** shelf (Steal An Egg sits there at 104). First-week concurrency decides both shelves.
- Ranking underneath (GlitchHunter's essay, this repo) punishes viral fleets that don't return and punishes many tiny sessions. So the design targets the proxies: long sessions in one lobby (no forced leave/rejoin), a reason to come back tomorrow, and a first-minute conversion (free rare roll within 10 seconds of spawning).

## 1. Core loop

### 10-second loop
Stand at **your pedestal** → press roll (click / `F`, 1.5 s like Aura RNG) → aura pops out as a **physical orb** above the pedestal → if it's Rare+, the whole lobby hears it → rivals sprint → touch the orb before it banks, or defend it until it does.

### 3-minute loop
Bank auras → duplicates auto-sell for coins (existing Aura RNG `autosell` + `getAuraSellValue = max(2, round(4 × chance^0.85))`) → coins buy treadmill/lock/pen upgrades → jump on the centre treadmill to raise **Speed** → Speed opens the outer **Hot Zones** → Hot Zone pedestals multiply your luck but their orbs are vulnerable longer and patrolled by guardians.

### 15-minute session
Chase the next Speed gate → roll at hotter pedestals → get robbed, rob back → place your best 3 banked auras on display slots (they print coins/sec) → equip your rarest aura (massive flex, existing 36 animated 3D forms up to 6.2× scale) → check the Worth board → "one more roll" until the pity bar fills.

### Daily loop
Offline earnings (capped) waiting on rejoin → daily **Golden Pedestal** zone rotates → daily quests (roll 100 / steal 3 / bank an Epic / train 500 Speed) → world event chance (Aura RNG already ships 12 events: Time Freeze = 3.2× luck, Solar Flare = 1.45× speed…).

## 2. The orb window — the steal mechanic (numbers)

When an aura rolls, it does **not** enter inventory instantly:

| Rolled tier (chance) | Bank time | Lobby alert |
|---|---|---|
| Common → Uncommon (<200) | **Instant** (0 s) | none |
| Epic (200+) | 6 s | chat alert + tier sound/firecracker (existing tier presets) |
| Legendary (1,000+) | ~10 s | middle-text announcement |
| Mythic+ (100k+) scaling | 12–20 s (`clamp(4 + 2·log10(chance), 6, 20)`) | middle-text + screen shake (existing `shake` field) |

- **Anyone** (not the roller) touching the orb steals it: it attaches to the thief, who is slowed by `15% + 10%·log10(chance)` (max 60%), cannot roll, and their dash cooldown doubles. The orb is now *theirs to bank* by reaching their own pedestal.
- **Defence:** Huss Valley rules — touch (2.2 blocks) or click steals/drops it back, no damage, no death. Owner gets a free dash charge on their own roll (defend your own orb = the skill moment). Orb carriers cannot use the 0.5 s dash i-frames while carrying Epic+ (risk must be real).
- **Drop rule (Steal An Egg's best idea):** if a carrier is touched, the orb drops where they stand and stays grabbable for 10 s. Chases have comebacks.
- **Guardian pressure at Hot Zones:** each Hot Zone is patrolled by a `Person`-mesh guardian (Peekaboo gallery meshes) whose target is the nearest glowing roller (Tsunami carrier pattern — hitbox follows the carrier, targetPos updated every ~10 ticks). Guardian touch = orb drops + 1 s stun. Guardians are dumb on purpose; opening paths matter more than AI.
- **Consolation (anti-rage):** losing an orb grants **+5 Luck (pity) stacks** (Aura RNG `nextLuckStacks` already exists: stacks reset on a 50+ roll, multiplier `1 + stacks × luckPerStackBonus`). Getting robbed literally makes your next roll luckier. Robbery becomes a story, not a quit reason.
- **Collection is sacred:** once banked, an aura can never be stolen, only sold/duplicated by its owner. Display slots show *clones*. This is the line that keeps whales and kids playing after a robbery.

**Variation safety valve:** ship two variations (`default` = real orb theft, `friendly` = thief gets a copy, owner banks delayed 5 s). Variations are read once at load — perfect fit. One codebase, two audiences.

## 3. Progression systems (all reskins of shipped Aura RNG code)

| System | Aura RNG origin | Change |
|---|---|---|
| Roll every 1.5 s, auto-roll (`F`), Fast Click, Double Roll | `src/core/upgrades.js` costs already tuned (500 → 30M curve) | Rolls happen at pedestals; pedestal multiplier by zone |
| Luck Boost + Lucky Streak pity (threshold 1/50, stacks reset on 50+) | `src/core/rng.js` | Unchanged math; +5 stacks on being robbed |
| 150 auras / 11 tiers (1/2 → 1/100M), sell `4·chance^0.85`, buy `sell×3.2` | `src/data/auras.js`, `tiers.js`, `core/pricing.js` | Unchanged. Sell value = aura's **Worth** everywhere (boards, pen signs) |
| Auto-Sell filter dropdown, Quiet Chat, 3D size unlock | `upgrades.js` / shop Options | Unchanged |
| Rotating Market (6-stock, `/aura restock`) | `src/game/market.js` | Market sells **pedestal lock extensions** and treadmill tiers too |
| 12 world events, luck 1.25–3.2×, 900–1800 s | `src/data/events.js` | Unchanged — these *are* your concurrency spikes |
| Podium boards | `src/core/podiumBoard.js`, `game/podium.js` | Worth / Speed / Steals boards at spawn |

**New systems (small):**

- **Speed (Steal An Egg treadmill):** stand on centre-yard treadmill pads → +Speed/sec × treadmill tier (upgrade with coins, tiers multiply gain like Roblox treadmill upgrades). Never via held items (lobby item-stripping, see Paint a Canvas lesson) — server-side stat on `onBlockStandStart` pads (the low-frequency callback, not `onBlockStand`).
- **Hot Zones (biome gates):** ring pedestals at Speed gates — Yard ×1 (0), Meadow ×1.5 (25), Desert ×2.5 (150), Snow ×4 (800), Volcano ×7 (4,000), Cosmic ×12 (20,000). Gate = region check in tick (Huss Valley line checks), push-back + "Need 800 Speed" message. Numbers are *starting points to tune after first playtests*, scaled to Bloxd session lengths, not Roblox's 700M grind.
- **Pen income:** your top-3 banked auras by Worth, placed on display slots, print `sellValue/100` coins/sec × any mutation. 1/1,000 aura (sell ≈ 1,420) → ~14/s. 1/1M (≈503k) → ~5k/s. **Offline:** 25% rate, capped at 2 hours, computed from stored timestamps on join — the daily-return hook. (Economy sinks: treadmill tiers, Pen Lock duration, pen guardian purchase, extra display slots 3→8.)
- **Mutations (on bank, per placed instance):** Gold 1% ×3 income, Rainbow 0.2% ×10, Giant 1% ×1.5 (visual size). Only placed/displayed auras are instanced records `{auraId, mutation}` — collection stays count-based like Aura RNG today.
- **Pen Lock + Guardian (defence upgrades):** Lock shortens your orb window 1 s/level (max −50%); Guardian buys a Peekaboo watcher `Person` that patrols your pen and drops carriers (same touch rule, no damage). Insurance is a coin sink *and* an arms race — that's the point.
- **Rebirth:** at 20k Speed + a coin fee scaled per rebirth: reset Speed/coins/treadmill/auto-sell levels, **keep collection/bestiary**, gain permanent +25% income & +10% luck (stacking), rebirth badge. First rebirth should take a casual player 2–3 days, a grinder an evening.
- **Bot pens (solo-proofing):** 2 pens are always NPC-run (Peekaboo clone meshes with name tags). Bots roll on a timer using `core/rng.js`, their orbs are stealable, and a bot "defends" by dashing at touchers. At 3 AM with one human in the lobby, the steal loop still exists. Bots yield pens when real players exceed bot count.

## 4. Map & publish format

**Published schematic** (round/persistent hybrid — world code travels with it), category **Simulator**, **Persist Player Data = Global**, **Persist World = OFF** (engine-tested code-block breakage), exactly **one Spawn Block**.

Layout (32-aligned chunk grid, pens on a ring so steals are short chases):

```
        [Cosmic pedestal · guardian]        ← Speed 20k gate
   [Volcano]                    [Snow]
        [Desert · Meadow ring pedestals]
  PEN1 PEN2 … PEN8  (ring, pedestals facing centre)
        TRAINING YARD: treadmill pads + spawn + boards
```

- 8 pens; first 8 humans per lobby-instance own slots, overflow trains/steals until a pen frees (sequential lobby numbers `/1 /2` absorb overflow).
- `api.setMaxPlayers(12, 16)` starting point (soft/hard) — tune after load tests.
- Keep every pen/pedestal inside the published region and outside the spawn-reset cuboid fallout zone; no beds/checkpoint blocks anywhere (engine respawn trap); guardian spawns ≥12 blocks from (0,0,0) if Spawn Protection is on.
- Economy state is **server-side only** (PlayerDb), never held items — custom-lobby item stripping killed that approach in Paint a Canvas.

**PlayerDb schema (per player, Global):** `coins`, `speed`, `treadmillLvl`, `upgrades{}` (Aura RNG store, mostly unchanged), `collection{}` counts, `bestAuraId`, `luckStacks`, `placed[3×{auraId,mutation}]`, `rebirths`, `steals`, `timesStolen`, `lastSeenMs`, `firstSeenMs`, `sessionSeconds` (self-instrumentation), `pendingOfflineCoins`.

**Tick budget discipline:** income accrual striping (one player per tick), guardian retarget every 10 ticks, orb timers as timestamps checked in one loop. The 50 ms tick is law; budget by work-count, and note the Aug 2026 change removed soft runtime limits (10 s backstop only) — a stall still freezes the lobby, so don't get clever.

## 5. Homepage playbook

1. **Name:** `💎Steal An Aura!` — emoji-prefix + the two search words Bloxd players actually type ("Steal", the collectible). Front-page rivals are literally named *Steal An Egg*, *Tsunami Steal Brainrots*, *Steal A Lucky Block*.
2. **Thumbnail (policy-safe):** one `Person` mesh wearing the biggest Omniverse aura form (6.2× exists in Aura RNG), clutching a glowing orb, second player reaching for it, coins spilling. In-game assets only, minimal/no text, must show real gameplay — exactly the policy. (For composition: Bloxdhub Thumbnail Maker exists in `tools/README.md`.)
3. **Category: Simulator.** Its current #1 is 60 concurrent. Beating 60 concurrent in EU/NA evening + IN evening overlap windows is the whole battle.
4. **Concurrency spikes, not just totals:** the chart counts *now*. Schedule the **Golden Hour** (×5 luck pedestal) at a fixed daily time and announce it; Aura RNG world events (already coded, 900–1800 s) randomly create stay-longer spikes. Launch on a weekend evening; seed the first lobby with real friends playing legitimately (never bots/fake accounts — churn + sample-drain would tank ranking anyway per GlitchHunter's model).
5. **Distribution:** Bloxd Discord `#custom-games` channel (exists since the Custom Games launch), Bloxdhub social, 15-second clips of Omniverse orbs getting robbed — the theft moment *is* the ad. Cross-link board in your other worlds only if you own published lobbies there legitimately.
6. **First 60 seconds:** spawn facing your pedestal → first roll is free and fast → within 2 minutes the pity slope guarantees a Rare+ orb moment with a bot pen orb visible across the yard begging to be stolen. No tutorial walls (NO EXIT's delayed-tutorial pattern if needed).
7. **Update cadence:** weekly aura pack (Aura RNG preserves old saves by design), new Hot Zone monthly → keeps hitting the Updated shelf.

## 6. Build phases (fork-first)

- **Phase 0 — validate (days):** run Aura RNG's bundle in a draft world (their 51 tests are mock-only). Publish a throwaway schematic snapshot to learn the update path early — published-game updates are not painless (§2 of the field guide in the v2 ideas doc).
- **Phase 1 — MVP core:** schematic map (pens/yard/boards), pedestal rolls with orb windows, touch-steal/drop rules, dash defence, bank→collection/display income (online only), treadmill Speed + 3 Hot Zones with 1 guardian type, `default` variation only. Solo bot pen ×1. **Cut:** offline income, mutations, rebirth, locks.
- **Phase 2 — addiction layer:** mutations, offline earnings, Pen Lock/Guardian, rebirth, daily quests + Golden Pedestal, bot pens ×2, `friendly` copy-steal variation.
- **Phase 3 — homepage polish:** thumbnail, launch event timing, clip-worthy moments pass (sounds/shake per tier already exist), analytics check via debug overlay + your own session counters.

## 7. Risks & counters

| Risk | Counter |
|---|---|
| Robbery frustration churn | Collection untouchable; commons instant-bank; +5 pity stacks on loss; Lock/Guardian upgrades; `friendly` variation |
| Pedestal camping by rivals | Orb windows are short; defender free dash on own roll; thief slow; guardian pens |
| Speed-gate bypass (teleport items/tools) | Gate by server-side region checks each tick, no item reliance; don't hand out Spider Kit in this lobby |
| Pay-to-win RNG monetisation rejection | Earn-only rolls; SuperGems only for cosmetics (trails/skins) if ever |
| Income inflation killing rarity value | Sinks scale with Worth (rebirth fees, lock/guardian, slots); sell formula already anti-hyperinflation (`chance^0.85`) |
| Lobby-load tick stalls (12 players, guardians, income) | Striping + retarget intervals (§4); load-test in draft world before publish |
| Filename/IP collisions | Original name; "aura" is already your genre word; no Brainrot/One-Piece naming in-game |

## 8. Instrumentation (know if it's working)

Track per player in PlayerDb + debug overlay: joins, session-seconds bucket, D1/D7 return flags (first/last seen), first-Epic-bank latency, orbs stolen/lost, rebirths. **Targets for v1:** median session ≥ 10 min; ≥40% of joins bank a Rare+ orb in session one; D1 return ≥ 25%. If session length is fine but returns are flat, the fix is daily hooks, not more content — per the ranking essay, returns-that-play beat raw joins every time.

*Related: `game-ideas/2026-12-22-bloxd-roblox-ideas.md` §C1 (short version). Roblox references: Steal An Egg (treadmill/biome/guardian loop), Steal a Brainrot (pen income/mutations/rebirth). All Bloxd systems above trace to source in this repo.*
