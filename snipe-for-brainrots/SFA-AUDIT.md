# SFA 1:1 Audit — everything vs real Snipe For Animals

Date: 2026-12-22. Sources: `snipeforanimalsindex.wiki` (homepage, zone pages,
range-training guide, mystery guide, mutations guide, codes page — all
in-game data, verified 2026-12-22), `cavecasualties.org` gun shop list,
Sportskeeda/bo3.gg cross-checks. Every number below was re-derived from
those sources this pass; disagreements between sources are flagged.

Verdicts: **1:1** = matches real SFA. **Adapted** = unavoidable Bloxd port
difference (documented, not hidden). **Gap** = still missing.

## Roster (was: parody names — now real)

- **1:1** 144 zone animals, real names/rarity ladders, index order
  (Farm Chick…Bull → Alien Antenna Elk). Incomes = stageCash × slotMult
  [1, 1.5, 2.5, 4, 6, 10, 15, 25] (slot 1 = stage cash, planner-exact).
- **1:1** **Subzero** (zone 19, added to SFA 2026-12-19): gate 5T,
  stage $330T/s, **12 animals** with explicit wiki incomes/odds
  (Frost Bat $330T 1/3 … Frost Hydra $99Qa 1/100000), Glacier Trail.
  Our zone list now runs to x=272 (bounds note in MAP-BUILD/TOOLING).
- **1:1** Mystery 19: exact names, odds 1/33 (Farm) → 1/373 (Alien/Subzero),
  incomes 5× slot-8 (Zombie Cow $125 … Comet Dragon $6.375Qa).
  Subzero mystery is **×2** (Frost Giant King $16.5Qa) — special-cased;
  the old blanket formula would have overpaid it 2.5×.
- **1:1** Scaled 6: real names (Gecko…Jade Dragon), hatch odds
  40/27/18/10/4/1%, income % of best pen animal 75/100/125/200/350/600.
- **Adapted** Animal *meshes*: SFA's bespoke models don't exist in Bloxd.
  Each animal uses the closest verified Bloxd mob type (MOB_SETTINGS
  variations list) + species tint + scale (e.g. Desert Fennec is a real
  Bloxd mob; Frost Hydra = Draugr Reaver scaled 1.7 with ice tint).
  Lane beasts stay real mobs — mesh entities can't carry capture hooks
  (tint/scale/nametag/AI walk). Custom glTF pack models remain a future
  MeshForge option for pen display only.
- **1:1** Blizzard Yeti event species (Frost Rewards milestone 30).
  Base now $10B so Huge+Frost pays **$750B** under the corrected
  multiplicative formula (below) — the SFA figure.

## Income formula — was WRONG, now fixed

- **1:1** `round(base × size × mutation) × boosts` — MULTIPLICATIVE.
  Decisive evidence: wiki worked examples on Bull ($25 base): Silver →
  $38 (25×1.5=37.5→38), Gold → $75, Huge → $125. Our old additive
  formula passed single-axis cases but diverged when size AND mutation
  combined (Huge+Gold: real ×15, old ×8). Tests now assert the wiki
  examples verbatim.

## Sizes / mutations / dice / luck

- **1:1** Sizes: Big ×2 1/4, Large ×3 1/10, Huge ×5 1/35, Massive ×10
  1/180, Gigantic ×20 1/950, Colossal ×30 1/2900, Titanic ×40 1/15000;
  chance = luck^0.3 ÷ baseOdds (cap 1).
- **1:1** Mutations: Silver ×1.5 1/10, Gold ×3 1/20, Ruby ×5 1/30,
  Rainbow ×10 1/40; chance = luck^0.07 ÷ baseOdds. Frost ×15 and
  **Peppermint ×15** (newly registered) are event-only, never rolled.
- **1:1** Dice faces: Normal 1–6, Golden 2–6, Rainbow 3–6, Void 4–6,
  Glitch 5–6; luck = product of faces, 8-dice cap.
- **1:1 (adapted currency)** Store dice: Void/Glitch dice now purchasable
  (coins instead of Robux), join every roll, subject to the 8-dice cap.
  Catch cards show the roll ("🎲 3 × 2 → Luck ×6") like SFA.
- **1:1** Lucky Snipe: toggle effect — next catch ≥Gold + ≥Huge from the
  fixed tables (mutation Gold 30/Ruby 30/Rainbow 40; size Huge 10/
  Massive 45/Gigantic 30/Colossal 12/Titanic 3), charge spent only on kill.
- **1:1 (adapted currency)** Mystery ×5 chance pass (399 Robux in SFA)
  purchasable for coins; divides mystery odds by 5.

## Guns (21)

- **1:1** Prices + dice compositions Sidekick (free, 1N) → Abductor
  ($300Qi, 3G+5R), verified against the in-game shop list. Wiki homepage
  says "20 guns"; the shop list itself has 21 rows incl. Sidekick —
  we ship 21.
- **Adapted** Held items/ammo are Bloxd equivalents (Wood Bow, M1911,
  300-round ammo…) — Bloxd has no SFA gun models/items.
- **Gap (documented)** Scoped view (Bushwhacker first scoped, W/S zoom):
  Bloxd exposes a global player zoom (`canUseZoomKey`, `maxPlayerZoom`
  15) but no per-gun scope control from world code, and zoom never
  extends Range in SFA either ("Too Far!" in scope) — our capture Range
  check already enforces the same rule. Not faked.

## Training dummies (34) + Range

- **1:1** Full 34-tier ladder, prices AND gains exact from the wiki
  range guide (in-game data): Wood $1/+1 … Void $400Qi/+100M,
  **Goblin King $1.5Sx/+150M, Aurora King $5Sx/+250M added**.
  Stone fixed +2 → **+5** (Straw is the +2 tier).
- **1:1** Stand in circle = auto-fire every 0.5s on its own station
  timer (separate from 0.3s hunting shots); **tap** (AltAction / `!tap`)
  = 2× fire rate 1.5s, 2.5s cooldown. Avatar lock-on faces the dummy.
  Hits-to-gate = ceil(remaining ÷ perHit), halved under ×2 boost.
- **1:1** Range hard cap **13.3T** enforced in effectiveRange;
  `!cap` slider incl. MAX position ("MAX RANGE (13.3T)").

## Codes

- **1:1** Current pair (verified in-game 2026-12-22): `GUNDRIP` 2× Money
  5 min, `KING` 2× Training 5 min. One-time redeem per player.
- **Fixed** Old `R4NG3` is EXPIRED in real SFA — now refused with an
  "expired" reply (as are NEWZONE, LUCKYY111, etc.). Money boost applies
  to pen income accrual.

## Zones / trails / world

- **1:1** Gates 0 → 5T, alternating +2% income / +2% Range completion
  trails (Hay … Plasma, Glacier), Mystic Trail +20% income (full Mystery
  set), Scaled Trail +18% Range (full Scaled set).
- **Adapted** Lane bands compressed (14 blocks/zone from x=6); map
  self-builds as a sealed mesa over superflat (see MAP-BUILD.md).
  Subzero band at x=258–272 with aurora-spire landmark.

## Events / Frost / Blizzard

- **1:1** Blizzard every 30 min × 5 min, 3 frozen zones, Frost Moths
  (shard tiers/weights verified), Frost Machine tiers (1K×1/2K×2/5K×5,
  slot 33%→4%, ×2/×4/×6/×8 cap 33%), milestone rewards incl. 3 Lucky
  Snipes at 10 and Blizzard Yeti at 30.
- **1:1** Golden Sun every 30 min × 5 min ×50 luck.
- **Gap (documented)** Seasonal event animals (13–19 by source) and the
  Christmas Pass (ends 2026-12-27) are not shipped; Peppermint mutation
  is registered for when an event uses it.

## Not yet done (honest list)

- Minimap merge still awaiting sm1 maker output; bounds now X −28..278
  (Subzero added) — base art + TOOLING settings updated, art regen owed.
- Live Phase 0 checks (anim clips on players, moth mob fallback chain)
  still pending a real draft-world session.
- MeshForge custom creatures (pack glTF) — pen-display only, deferred.
- Scoped-gun zoom (see Guns) — Bloxd limitation, documented above.
