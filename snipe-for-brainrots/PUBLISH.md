# Publish kit — Snipe for Brainrots

Everything needed to ship from the draft world. Numbers/mechanics are the
literal SFA model (see README mapping table); this file is only about the
store page and the final publish settings.

## Listing copy

**Title options** (pick one; keep the 🎯 + caps pattern of the genre):
- 🎯Snipe For Brainrots! BRAINROT SNIPER SIMULATOR
- 🎯Snipe The Brainrots! Roll Dice, Get HUGE Frost Titans
- 🔫Brainrot Sniper Lane — 168 Brainrots, Golden Sun Events

**Description** (paste-ready):

> 🎯 SNIPE THE BRAINROTS down the lane!
> Every beast you drop rolls your gun's DICE — big rolls mean HUGE sizes and
> shiny GOLD, RUBY, RAINBOW mutations that print serious cash in your pen.
>
> 🔫 21 guns · 32 training dummies · 18 biomes from Farm to Alien Planet
> 🎲 Dice Luck builds bigger brainrots — chase the 1-in-15,000 TITANIC
> ☀️ GOLDEN SUN every 30 min: half of all catches turn Gold or better
> ❄️ BLIZZARD events freeze 3 zones — snipe Frost Moths, spend Frost Shards
> at the Frost Machine for x15 FROST mutations
> 🥚 Mystery conversions + Scaled Eggs (up to 600% income!)
> 📖 168-brainrot Index — complete biomes for stacking Cash/Range trails
> 💤 Your pen earns while you're away (offline income)
>
> Train Range on your dummy circle, push deeper down the lane, and fill
> your pen with the most unhinged brainrots money can buy. EQUIP BEST
> runs your lineup — E/right-click to PICK UP and swap on the fly.

**Tags**: simulator, sniper, brainrot, rng, dice, tycoon, idle, collecting,
animals, events

**Category**: Simulator

## Thumbnail direction

- In-game screenshot composition (per Bloxd guidance): lane receding
  east with a huge/glowing beast mid-frame, a pen animal beside the
  player plot, bold minimal text only (e.g. "1 IN 15,000").
- The AI-draft in `thumbnail.png` (if present) is a composition reference —
  replace with a real in-game shot before publishing.
- Keep text ≤3 words at large size; rarity glow sells it.

## Texture pack — FORCED on publish

`snipe-tpack.zip` (built by `tools/build-tpack.py` from Bloxd's official
default-pack textures) is attached to the custom game during publish.
Published games prompt every joiner to apply the pack; World Code checks
`api.isUsingCustomGameTexturePack(pid)` on join and kicks anyone who
skipped it (rejoining re-prompts — that's the force). In draft worlds the
API returns true, so local testing is never blocked; force can only be
verified after publishing.

Pack contents:
- **Remastered lane textures**: richer grass, warmer sand/sandstone,
  icy snow/ice, deeper obsidian, hotter magma, cleaner stonebrick.
- **Brainrot mobs**: hot-pink cow (Cow_Atlas hue remap), icy storm bear.
- **CSS** (`css/snipe.css`): Pixelify Sans pixel font across the whole
  client UI (HUD/shop/chat/menus) + dark slim scrollbars — packs ship
  CSS into the Bloxd web client (see Bloxdy/texture-packs example pack).

Attach steps: in the custom-game publish/editor flow, upload
`snipe-tpack.zip` as the game's texture pack. To preview in a draft
world: Settings → Texture Pack → Custom → drop the zip → Apply → reload.

**Minimap**: there is no minimap in the official client options (checked
the live docs). The game uses `compassTarget` (compass always points at
your plot) + `rightInfoText` (next-zone progress) instead. A DOM-element
minimap via pack CSS may exist in the web client, but undocumented —
would need a DevTools class inspection in Phase 0 to build safely.

## Final publish checklist

- [ ] Phase 0 live test passed in draft (see README checklist): projectile
      reach, moth spawn type, PICK UP feel, shop rendering, zone NPCs.
- [ ] `debugCommands: false` in `src/config.js`, then rebuild
      (`node tools/build.mjs`) and re-paste World Code.
- [ ] Exactly **one** Spawn Block in the world.
- [ ] Persist Player Data = **Global**; Persist World = **OFF**.
- [ ] No beds/checkpoint blocks (respawn is code-controlled to plots).
- [ ] `setMaxPlayers(6, 6)` is in the bundle (SFA lobby size; 8 plots).
- [ ] Thumbnail uploaded (in-game shot), title + description + tags set.
- [ ] Category = **Simulator**.
- [ ] Playtest one full loop in the published world: join → shoot →
      capture → Equip Best → train → buy dummy → zone unlock.
