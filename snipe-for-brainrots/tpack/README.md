# Snipe for Brainrots — texture pack

Forced on publish (see `../PUBLISH.md`). Ships as `../snipe-tpack.zip`.

## Contents

- `textures/` — palette remasters of stock Bloxd textures (hue/sat/value
  remaps only; layouts and UVs untouched):
  - Blocks: grass_top, grass_block_side, dirt, sand, sandstone_normal,
    snow, packed_snow, ice, ice_brick, obsidian, magma, stonebrick
  - Mobs: Cow_Atlas (hot-pink brainrot cow), Bear_Atlas (icy storm bear)
- `css/snipe.css` — Pixelify Sans pixel font for the whole client UI +
  slim dark scrollbars (packs load `css/*.css` into the Bloxd web client;
  pattern from Bloxdy/texture-packs' example pack).

## Rebuild

```
git clone --depth 1 https://github.com/Bloxdy/texture-packs /tmp/tpack-default
python3 ../tools/build-tpack.py /tmp/tpack-default/default/textures
```

Base textures © Bloxd (Bloxdy/texture-packs repo); remaps by
`tools/build-tpack.py`. Missing textures fall back to stock, so this
pack only overrides what it lists.

## Preview in a draft world

Settings → Texture Pack → Custom → drop `snipe-tpack.zip` → Apply →
reload page. The pack-force kick only activates in published games.
