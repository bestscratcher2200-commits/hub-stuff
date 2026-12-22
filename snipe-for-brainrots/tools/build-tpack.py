#!/usr/bin/env python3
"""Build the Snipe for Brainrots texture pack from Bloxd's official
default-pack textures (github.com/Bloxdy/texture-packs — clone it next to
this repo or set TPACK_SRC). Every override is a hue/saturation/value
remap of the stock pixels: layouts, UVs and silhouettes are untouched,
only the palette is pushed hotter/richer so the lane reads candy-bright.

Output: snipe-for-brainrots/tpack/ (textures/ + css/) and
snipe-for-brainrots/snipe-tpack.zip (attach in custom-game settings).

Usage: python3 tools/build-tpack.py [path-to-default-textures]
"""
import colorsys
import os
import sys
import zipfile

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = sys.argv[1] if len(sys.argv) > 1 else os.environ.get(
    "TPACK_SRC", "/tmp/tpack-default/default/textures")
OUT = os.path.join(ROOT, "tpack")
TEX_OUT = os.path.join(OUT, "textures")


def remap(name, fn):
    src = os.path.join(SRC, name)
    if not os.path.exists(src):
        print(f"  SKIP {name} (not in stock pack)")
        return
    im = Image.open(src).convert("RGBA")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            hue, sat, val = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            hue, sat, val = fn(hue * 360, sat, val)
            sat = max(0.0, min(1.0, sat))
            val = max(0.0, min(1.0, val))
            nr, ng, nb = colorsys.hsv_to_rgb((hue % 360) / 360, sat, val)
            px[x, y] = (round(nr * 255), round(ng * 255), round(nb * 255), a)
    dst = os.path.join(TEX_OUT, name)
    im.save(dst)
    print(f"  {name}")


def richen(hue, sat, val, sat_mult=1.3, val_mult=1.05, hue_shift=0):
    return hue + hue_shift, sat * sat_mult, val * val_mult


def only_green(sat_mult):
    def fn(hue, sat, val):
        if 60 <= hue <= 170 and sat > 0.15:
            return hue, sat * sat_mult, val * 1.04
        return hue, sat, val
    return fn


def cool_white(hue, sat, val):
    # push toward icy blue-white: cool the hue, keep near-white values
    return 210, sat * 0.55, min(1.0, val * 1.07 + 0.03)


def magma_hot(hue, sat, val):
    if val > 0.45:
        return hue * 0.55 + 25 * 0.45, sat * 1.35, val * 1.05
    return hue, sat * 1.1, val * 0.82


def obsidian_deep(hue, sat, val):
    if sat > 0.08:
        return hue * 0.6 + 272 * 0.4, sat * 1.35, val * 0.85
    return hue, sat, val * 0.8


def mob_recolor(target_hue, sat_mult=1.05, val_mult=1.0):
    """Browns/oranges (low warm hues with decent saturation) swing to the
    target hue. Creams, whites, greys and blacks (low saturation) stay put,
    so faces, bellies, eyes and spots keep their stock look."""
    def fn(hue, sat, val):
        if 8 <= hue <= 55 and sat > 0.16:
            return target_hue, sat * sat_mult, val * val_mult
        return hue, sat, val
    return fn


def main():
    os.makedirs(TEX_OUT, exist_ok=True)
    print(f"remastering from {SRC} -> {TEX_OUT}")
    remap("grass_top.png", lambda h, s, v: richen(h, s, v, 1.45, 1.06))
    remap("grass_block_side.png", only_green(1.45))
    remap("dirt.png", lambda h, s, v: richen(h, s, v, 1.2, 0.97))
    remap("sand.png", lambda h, s, v: richen(h, s, v, 1.3, 1.06, -4))
    remap("sandstone_normal.png", lambda h, s, v: richen(h, s, v, 1.25, 1.04, -3))
    remap("snow.png", cool_white)
    remap("packed_snow.png", cool_white)
    remap("ice.png", lambda h, s, v: (h * 0.5 + 195 * 0.5, s * 1.3, v * 1.06))
    remap("ice_brick.png", lambda h, s, v: (h * 0.5 + 195 * 0.5, s * 1.25, v * 1.05))
    remap("obsidian.png", obsidian_deep)
    remap("magma.png", magma_hot)
    remap("stonebrick.png", lambda h, s, v: richen(h, s, v, 1.15, 1.04))
    # Brainrot cow: warm browns -> hot pink/magenta (cotton-candy cow).
    remap("Cow_Atlas.png", mob_recolor(325, 1.1))
    # Storm bear: warm browns -> bright icy blue.
    remap("Bear_Atlas.png", mob_recolor(200, 1.3, 1.15))

    css_src = os.path.join(OUT, "css", "snipe.css")
    if not os.path.exists(css_src):
        print("  WARN css/snipe.css missing — pack will have no font/UI layer")

    zip_path = os.path.join(ROOT, "snipe-tpack.zip")
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
        for base, _dirs, files in os.walk(OUT):
            for f in files:
                full = os.path.join(base, f)
                z.write(full, os.path.relpath(full, OUT))
    print(f"wrote {zip_path}")


if __name__ == "__main__":
    main()
