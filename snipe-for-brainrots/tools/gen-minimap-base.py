#!/usr/bin/env python3
"""Generate minimap-base.png: a top-down base map for sm1's Bloxd Minimap
Maker (minimap-maker.vercel.app), drawn from the exact lane/plot geometry
in src/config.js. Maker step 1 bounds are X -28..262, Z -70..70 (must
match this image: top edge = max Z, right edge = max X). Zone bands are
tinted with each zone's in-game tint; plots are gold-outlined west.

Usage: python3 tools/gen-minimap-base.py
"""
import os

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), "minimap-base.png")

XMIN, XMAX, ZMIN, ZMAX = -28, 262, -70, 70
S = 4  # px per block
W, H = (XMAX - XMIN) * S, (ZMAX - ZMIN) * S

# (name, x0, x1, tint) — mirrors src/config.js zones (x0 = 6 + idx*14).
ZONES = [
    ("Farm", 6, 20, "#A2DB76"), ("Forest", 20, 34, "#5FA85F"),
    ("Savanna", 34, 48, "#E9C46A"), ("Jungle", 48, 62, "#2E7D4F"),
    ("Desert", 62, 76, "#E9B985"), ("Snow", 76, 90, "#BFEFFF"),
    ("Swamp", 90, 104, "#7A9B5A"), ("Ocean", 104, 118, "#4FA8D8"),
    ("Deep Sea", 118, 132, "#2B5EA7"), ("Dino", 132, 146, "#B08968"),
    ("Circus", 146, 160, "#F28BB4"), ("Spooky", 160, 174, "#7A6AA0"),
    ("Volcano", 174, 188, "#F1747D"), ("Sakura", 188, 202, "#F7B7C8"),
    ("Robot City", 202, 216, "#8ECAE6"), ("Kingdom", 216, 230, "#FFD34D"),
    ("Myth", 230, 244, "#C09BF1"), ("Alien Planet", 244, 258, "#9B5DE5"),
]
LANE_Z0, LANE_Z1 = -13, 13


def px(x):
    return (x - XMIN) * S


def pz(z):
    return (ZMAX - z) * S  # max Z at top (maker requirement)


def blend(hexcol, bg, alpha):
    fg = tuple(int(hexcol[i:i + 2], 16) for i in (1, 3, 5))
    return tuple(round(fg[i] * alpha + bg[i] * (1 - alpha)) for i in range(3))


def main():
    im = Image.new("RGB", (W, H), (11, 15, 22))
    d = ImageDraw.Draw(im)
    ground = (20, 27, 37)
    d.rectangle([px(-34), pz(70), px(268), pz(-70)], fill=ground)

    # Zone bands along the lane.
    lane_bg = (27, 36, 48)
    for name, x0, x1, tint in ZONES:
        d.rectangle([px(x0), pz(LANE_Z1), px(x1), pz(LANE_Z0)],
                    fill=blend(tint, lane_bg, 0.5))
    # Zone dividers + rails.
    for _name, x0, _x1, _t in ZONES:
        d.line([px(x0), pz(LANE_Z1), px(x0), pz(LANE_Z0)], fill=(235, 240, 248), width=2)
    for z in (LANE_Z0, LANE_Z1):
        d.line([px(-24), pz(z), px(258), pz(z)], fill=(240, 245, 252), width=3)
    # Hunting lanes (dashed centrelines at z = -8, 0, +8).
    for zc in (-8, 0, 8):
        x = px(-24)
        while x < px(258):
            d.line([x, pz(zc), min(x + 14, px(258)), pz(zc)], fill=(200, 215, 230), width=2)
            x += 28
    # Zone numbers just north of the lane.
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
    except Exception:
        font = ImageFont.load_default()
    for i, (_name, x0, x1, _t) in enumerate(ZONES, 1):
        cx = px((x0 + x1) / 2)
        d.text((cx, pz(17)), str(i), font=font, fill=(215, 225, 238), anchor="mm")

    # Spawn plaza.
    d.rectangle([px(-34), pz(14), px(-24), pz(-14)], fill=(44, 60, 88),
                outline=(255, 211, 77), width=3)
    d.ellipse([px(-30.6), pz(0.6), px(-29.4), pz(-0.6)], fill=(255, 255, 255))

    # Player plots (8): gold outline, dummy dot.
    for i in range(8):
        zc = -56 + i * 16
        d.rectangle([px(-24), pz(zc + 7), px(-8), pz(zc - 7)], outline=(255, 211, 77), width=3)
        d.ellipse([px(-17), pz(zc + 1), px(-16), pz(zc)], fill=(74, 222, 128))

    im.save(OUT)
    print(f"wrote {OUT} ({W}x{H}) bounds X {XMIN}..{XMAX} Z {ZMIN}..{ZMAX}")


if __name__ == "__main__":
    main()
