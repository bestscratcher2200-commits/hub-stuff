#!/usr/bin/env python3
"""Regenerate .bloxdschem files for the 32 Build Explorer builds.

Replicates, byte for byte, the client-side encoder in the owner's
Bloxd-Build-Explorer viewer (function Jx + helpers sn/nf/Kx):

  header  : raw [5,0,0,0], zigzag-varint nameLen, name bytes,
            zigzag-varint offset (0,0,0), dims (x,y,z), chunk count
  chunks  : 32x32x32, x-chunk outer, then y, then z; each chunk is
            sn(cx), sn(cy), sn(cz), sn(rleLen), RLE-s bytes where RLE
            is unsigned-varint (runLength, uint16 blockId) pairs over
            the fixed 32768-cell chunk in x,y,z local order
  trailer : sn(0) sentinel + 6 x sn(0)

Grid values are Bloxd internal block IDs (meta variants are distinct
IDs in the registry, e.g. Pine Fence Gate rot variants 7671/7673/
7675/7677), indexed ((x*shapeY)+y)*shapeZ+z, 0 = air.

Output: ../workshop/schematics/build-explorer/schems/<id>_<name>.bloxdschem
Every file is decoded back and compared cell-for-cell with the source grid.
"""
import gzip
import json
import re
import sys
from array import array
from itertools import groupby
from pathlib import Path

HERE = Path(__file__).resolve().parent
PKG = HERE.parent / "workshop" / "schematics" / "build-explorer"
DATA = PKG / "data"
OUT = PKG / "schems"


def sn(v: int) -> bytes:
    """JS: e=(i<<1 ^ i>>31)>>>0 then unsigned LEB128."""
    e = ((v << 1) ^ (v >> 31)) & 0xFFFFFFFF
    out = bytearray()
    while e >= 128:
        out.append(e & 127 | 128)
        e >>= 7
    out.append(e & 127)
    return bytes(out)


def nf(v: int) -> bytes:
    """Plain unsigned LEB128."""
    out = bytearray()
    while True:
        t = v % 128
        v //= 128
        out.append(t | (128 if v else 0))
        if not v:
            return bytes(out)


def rle(chunk) -> bytes:
    out = bytearray()
    for val, grp in groupby(chunk):
        out += nf(len(list(grp)))
        out += nf(val)
    return bytes(out)


def encode(name: str, grid: array, shape) -> bytes:
    n, s, r = shape
    o = bytearray([5, 0, 0, 0])
    a = name.encode("utf-8")
    o += sn(len(a)) + a
    o += sn(0) + sn(0) + sn(0)
    o += sn(n) + sn(s) + sn(r)
    l, c, h = (n + 31) // 32, (s + 31) // 32, (r + 31) // 32
    o += sn(l * c * h)
    # nonzero cells -> chunk buffers (avoids scanning air)
    chunks = {}
    sy, sz = s, r
    for idx, val in enumerate(grid):
        if not val:
            continue
        x, rem = divmod(idx, sy * sz)
        y, z = divmod(rem, sz)
        key = (x // 32, y // 32, z // 32)
        buf = chunks.get(key)
        if buf is None:
            buf = chunks[key] = array("H", bytes(65536))
        buf[(x % 32) * 1024 + (y % 32) * 32 + (z % 32)] = val
    empty = array("H", bytes(65536))
    for d in range(l):
        for u in range(c):
            for f in range(h):
                y = rle(chunks.get((d, u, f), empty))
                o += sn(d) + sn(u) + sn(f) + sn(len(y)) + y
    o += sn(0)
    o += sn(0) * 6
    return bytes(o)


def _uleb(data: bytes, i: int):
    v = shift = 0
    while True:
        b = data[i]
        i += 1
        v |= (b & 127) << shift
        if not b & 128:
            return v, i
        shift += 7


def _zig(data: bytes, i: int):
    u, i = _uleb(data, i)
    return ((u >> 1) ^ -(u & 1)), i


def decode(data: bytes):
    assert data[:4] == bytes([5, 0, 0, 0]), "bad version header"
    i = 4
    nl, i = _zig(data, i)
    name = data[i:i + nl].decode("utf-8")
    i += nl
    off = []
    for _ in range(3):
        v, i = _zig(data, i)
        off.append(v)
    dims = []
    for _ in range(3):
        v, i = _zig(data, i)
        dims.append(v)
    n, s, r = dims
    total, i = _zig(data, i)
    grid = array("H", bytes(2 * n * s * r))
    for _ in range(total):
        d, i = _zig(data, i)
        u, i = _zig(data, i)
        f, i = _zig(data, i)
        ln, i = _zig(data, i)
        end = i + ln
        vals = []
        while i < end:
            cnt, i = _uleb(data, i)
            val, i = _uleb(data, i)
            vals.append((cnt, val))
        assert i == end
        pos = 0
        for cnt, val in vals:
            for _ in range(cnt):
                p, rem = divmod(pos, 1024)
                S, M = divmod(rem, 32)
                x, y, z = d * 32 + p, u * 32 + S, f * 32 + M
                if x < n and y < s and z < r and val:
                    grid[(x * s + y) * r + z] = val
                pos += 1
        assert pos == 32768, pos
    tail = []
    for _ in range(7):
        v, i = _zig(data, i)
        tail.append(v)
    assert i == len(data), (i, len(data))
    assert all(v == 0 for v in tail)
    return name, off, dims, grid


def main():
    OUT.mkdir(exist_ok=True)
    manifest = json.loads((DATA / "manifest.json").read_text())
    total_bytes = 0
    for e in manifest:
        bid, name, shape = e["id"], e["name"], e["shape"]
        raw = gzip.decompress((DATA / f"{bid}.bin.gz").read_bytes())
        grid = array("H")
        grid.frombytes(raw)
        assert len(grid) == shape[0] * shape[1] * shape[2], (bid, len(grid), shape)
        blob = encode(name, grid, shape)
        # round-trip verify
        dname, doff, ddims, dgrid = decode(blob)
        assert dname == name and doff == [0, 0, 0] and ddims == list(shape), bid
        assert dgrid == grid, f"round-trip mismatch on {bid}"
        fname = f"{bid}_{re.sub(r'[^A-Za-z0-9_-]+', '_', name)}.bloxdschem"
        (OUT / fname).write_bytes(blob)
        total_bytes += len(blob)
        print(f"{bid} {name[:44]:44s} shape={shape} -> {len(blob):>8,} B  OK")
    print(f"\n{len(manifest)} schems written to {OUT} ({total_bytes:,} B total)")


if __name__ == "__main__":
    sys.exit(main())
