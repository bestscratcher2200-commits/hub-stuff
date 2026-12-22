# Bloxdhub mod reviews

Reviewed 2026-12-22 by reading each mod's full published code. **Nothing here has been run in Bloxd.** No mod code is copied into this repository, because it is public and creators keep ownership of their work ([Bloxdhub terms](https://bloxdhub.com/terms), section 5.2).

To see a mod's code, add `/code` to its workshop address.

## Worth collecting

| Mod | Creator | Why | Watch out for | Permission stated in code |
| --- | --- | --- | --- | --- |
| [Realistic Tree Physics! V2](https://bloxdhub.com/workshop/realistic-tree-physics-v2-m6797) | FyreGoose | Settings at the top. Keeps existing `tick` and `onPlayerChangeBlock` code working. | Paste it after other mods. Falling trees deal 40 damage to any player they hit. | Yes, with credit |
| [Item Frames [UPD]](https://bloxdhub.com/workshop/item-frames-upd-m7640) | zachy | Craftable, saves frames, handles many edge cases. | Minified, so hard to edit. Takes over two paintball items and many callbacks. | None found |
| [Durability code with mending](https://bloxdhub.com/workshop/durability-code-with-mending-m6398) | EliteEstarProYT | Covers many tools, weapons and armour, with a durability bar. | Pickaxe bug, see below. | None found |
| [Crystal PvP Kit](https://bloxdhub.com/workshop/crystal-pvp-kit-m2820) | friedeggies | Crystals, anchors and totems in readable code. | Anchors destroy nearby blocks. A respawn point stays after its anchor is destroyed. | None found |
| [Armor HUD](https://bloxdhub.com/workshop/armor-hud-m542) | Pillagerplayz | Very small, does one job. | The sword icon may not update when only the selected slot changes. | None found |
| [Long Range Teleporter](https://bloxdhub.com/workshop/long-range-teleporter-m31) | Crownix | Readable, checks for a safe landing spot. | Says 600 blocks, but the code stops at 480. Every player gets one, with no cooldown. It can miss thin walls. | None found |

## Maybe

| Mod | Creator | Notes | Permission stated in code |
| --- | --- | --- | --- |
| [Free.Skins!!!](https://bloxdhub.com/workshop/freeskins-m8141) | sir_groxYT | Skin menu with 12 presets. The page says code block, but it is World Code. Players already online when the code is loaded are not set up, so choosing a skin will fail until they rejoin. | None found |
| [Ore Alert (Staff Only)](https://bloxdhub.com/workshop/ore-alert-staff-only-m8140) | FraseTheDoctor | Reports ores mined; it does not detect x-ray. You must edit the staff names first. | None found |
| [Free Hyper Rank](https://bloxdhub.com/workshop/free-hyper-rank-check-description-for-this-codes-perks-m7484) | Cannoli | Changes name and chat tags only. | Creator's own terms apply; read them first |

## Skip

| Mod | Creator | Why |
| --- | --- | --- |
| [Grappling Hook](https://bloxdhub.com/workshop/grappling-hook-m8142) | FraseTheDoctor | Launches the player where they look. No hook, block check or cooldown. |
| [Secret Armors!](https://bloxdhub.com/workshop/secret-armors-m7794) | _MRAYYAN__ | Ten `api.giveItem` lines. Useful only as a list of item names. |

## Durability pickaxe bug

The pickaxe material list has Moonstone before Gold, but the numbers are in a different order:

| Material | Pickaxe | Axe |
| --- | --- | --- |
| Gold | 1561 | 32 |
| Diamond | 2031 | 1561 |
| Moonstone | 32 | 2031 |

The axe values look like the intended ones. Moving `"Moonstone"` to just after `"Diamond"` in the pickaxe `materials` list makes the two match.

## Combining mods

Most of these define the same callbacks, such as `onPlayerJoin` or `tick`. If two are pasted together, the later one usually replaces the earlier one, so they need merging. Realistic Tree Physics is the exception for the two callbacks it uses.
