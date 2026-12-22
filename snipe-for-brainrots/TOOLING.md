# Snipe for Brainrots — tooling

How the Bloxd tool/link index
([references/user-supplied/Tool Websites and Game JS Links.md](../references/user-supplied/Tool%20Websites%20and%20Game%20JS%20Links.md))
applies to **this** project. Interactive web editors can't be driven from
this sandbox, so they're documented as browser steps; everything verifiable
offline (signatures, names) was verified against the official source below.

## Used now — docs/Code API audit (2026-12-22)

Source of truth: [Bloxdy/code-api](https://github.com/Bloxdy/code-api)
(cloned locally; mirrors [bloxd.io/docs](https://bloxd.io/docs)). Every
`api.*` call, callback signature, sound name, mob type/variation, and
item/block name in the game was checked. Fixes applied from the audit:

| Finding | Fix |
|---|---|
| `onPlayerDamagingMob` return `0` deals 0 damage but may still knock/aggro | Too-Far now returns `"preventDamage"` (CALLBACKS.md) |
| `"Bow"`/`"Crossbow"` items don't exist; tiers are material-prefixed | `Wood Bow`, `Iron Crossbow`, `Astral Crossbow` (ITEM_NAMES) |
| Firearms are tagged `\|RequiresAmmo` — they consume `Ammo` | Per-gun `ammoItem` (Ammo ×300 / Arrow ×999), auto-topped-up on equip/join |
| `"Stone"`, `"Block of Diamond"`, `"Block of Emerald"`, `"Block of Gold"`, `"Chest"` are not items | Shop/dummy icons swapped to verified items (`Stone Pickaxe`, `Diamond Sword`, `Diamond`, `Gold Coin`) |
| Mob variations exist (Wolf white/brown/spectral, Stalker frost/crimson/void…) | Zone-flavored variations via `attemptSpawnMob` opts (`src/data/brainrots.js`) |
| No Netherrack/Basalt/Glowstone in Bloxd | MAP-BUILD volcano = Magma/Obsidian/Stone Bricks; snow = Snow/Packed Snow |
| Verified OK, no change | `setMaxPlayers(soft, max)`, PlayerDb get/set, `broadcastSound` opts, `middleTextLower`, `nameTagInfo` `{str, style}` shape, sound names (`exp_levelup`, `exp_collect`, `magicAccent1`), ShopItem fields (`customTitle`, `buyButtonText`, `canBuy`), `onRespawnRequest`/`onPlayerChat` returns |

Also used: [Bloxd Tools](https://bloxdtools.pages.dev/) — Items database and
Mobs browser (variants/properties) as the friendly cross-check for the
names above; Sounds page to preview capture sounds; **Code changes** page
to watch API diffs after Bloxd updates. [hackrband/Bloxd-Source-Code](../github-repositories) (local import) as the custom-item/gun reference.

## Publish-time

- **Bloxdhub Thumbnail Maker** — capsule thumbnail. Thumbnail policy:
  in-game assets only, minimal text (see publish checklist in README).
- **Bloxdhub Builder Studio / Landscape Studio (Build Generator)** —
  iterate the lane terrain against MAP-BUILD.md coordinates in the browser.
- **Docs: project schematics how-to** — publish path; budget is 512k chars
  (this game uses ~51k).

## Phase 2 — custom meshes, FX, animation

- **[MeshForge](https://mesh-forge.web.app/)** — build blocky custom NPCs in
  the browser (all 916 blocks, exact previews). Export = a Code Block
  snippet to paste into an in-world code block. Plan: design the 40
  brainrots there, then either port the carrier-part definitions into
  `worldCode.js` mesh spawns or keep MeshForge code blocks as loaders.
  Its "Big Build" carrier-NPC approach lifts the 400-mesh lobby cap to 2,400.
- **Docs: mesh entities** + **Bloxdhub Mesh Studio** — the official
  code-side mesh spawn path MeshForge designs feed into.
- **Blockbench / Blender** — only if MeshForge's block style isn't enough;
  export must match the docs mesh path.
- **Bloxd Tools Particles Helper** — design capture-burst particles with
  live preview; exports ready-to-use game code (API: docs particles page).
  First use: Perfect Shot / rarity-burst effects in `capture.js`.
- **Animation studios** (Bloxd Animation Studio, Anim Studio beta,
  Bloxdimator, BloxdAnimationMaker repo) — beast idle/walk animation once
  custom meshes exist.
- **Image to Schematic / Bloxd Tools image converter** — block-art signs
  and pen decorations from images (thumbnail itself must stay in-game assets).
- **Schematic Converter / hansdiewurst converter / BlockAtlas** — only if
  importing Minecraft schematics for the lane; expect block/state loss,
  test on a backup world first.
- **Bloxd Tools extras** — Mobs Poses / Skin Poses for staging thumbnail
  screenshots; Song Converter if lobby music comes later; Nametags designer
  is cosmetic-only (runtime nametags are code-driven and already verified).

## Not used for this project (and why)

- **Bloxd World** (mod hub) — untrusted uploads; nothing needed from it.
- **Bloxd FC** — community reference lead; official ITEM/BLOCK_NAMES win.
- **bloxdcode.com / BlxCode API mirror** — unofficial; docs + code-api are the authority.
- **Visual block-code editors** (Bloxd-Code-Tool, BloxdBlox) — this is a
  hand-written JS project (512k budget); generated code would need the same
  review. **BloxdBuilder** could help lane layout as a browser step.
- **Bloxd MCP hosted page** — advertises a workflow but is not itself an
  MCP server; nothing to connect from here.
- **owcer/awesome-bloxd + GitHub `bloxd` topic** — discovery lists
  (awesome-bloxd already imported under `github-repositories/`).
- **Lospec / Piskel** — palette/pixel-art aids; optional for sign art.
- **Seed Atlas, Code Formatter (board edition)** — terrain hunting and
  press-to-code boards; not applicable to a World Code project.
