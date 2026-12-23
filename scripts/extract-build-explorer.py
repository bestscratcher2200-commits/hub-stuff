#!/usr/bin/env python3
"""Extract the known JSON/base64 payload as data; do not execute the HTML."""
import array
import base64
import collections
import gzip
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'references/user-supplied/Bloxd-Build-Explorer-single.html'
DEST = ROOT / 'workshop/schematics/build-explorer'
text = SOURCE.read_text(encoding='utf-8')
start = 'window.__BLOXD_FILES = '
end = ';\n(function()'
if text.count(start) != 1:
    raise ValueError('Expected one embedded file map')
raw = text.split(start, 1)[1].split(end, 1)[0]
files = json.loads(raw)
if not isinstance(files, dict) or len(files) > 200:
    raise ValueError('Unexpected file map')
allowed = re.compile(r'data/(?:\d{2}\.(?:bin\.gz|meta\.json)|(?:registry|lessons|fidelity|manifest)\.json|models/[a-z0-9_]+\.glb)\Z')
for name, content in files.items():
    if not allowed.fullmatch(name):
        raise ValueError(f'Unexpected path: {name!r}')
    data = base64.b64decode(content, validate=True)
    path = DEST / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
manifest = json.loads(base64.b64decode(files['data/manifest.json']))
rows, hashes = [], collections.defaultdict(list)
for item in manifest:
    ident = item['id']
    if not re.fullmatch(r'\d{2}', ident): raise ValueError('Invalid id')
    compressed = base64.b64decode(files[f'data/{ident}.bin.gz'])
    # This is a trusted, user-supplied fixed-size payload, not a general decompression endpoint.
    raw = gzip.decompress(compressed)
    shape = item['shape']
    cells = shape[0] * shape[1] * shape[2]
    if len(raw) != cells * 2: raise ValueError(f'Unexpected grid size: {ident}')
    values = array.array('H'); values.frombytes(raw)
    if sys.byteorder != 'little': values.byteswap()
    counts = collections.Counter(values)
    palette = {x['id']: x['count'] for x in item['palette']}
    digest = hashlib.sha256(raw).hexdigest()
    hashes[digest].append(ident)
    rows.append({'id': ident, 'name': item['name'], 'declared_size_xyz': item['selectionSize'],
                 'padded_shape_xyz': shape, 'selection_position_xyz': item['position'],
                 'nonzero_cells': cells - counts.get(0, 0), 'manifest_non_air': item['voxels'],
                 'palette_matches': dict(counts) == palette, 'grid_sha256': digest,
                 'metadata_record_count_claimed': item['metadataCount'],
                 'extracted_metadata': json.loads(base64.b64decode(files[f'data/{ident}.meta.json']))})
report = {'source_sha256': hashlib.sha256(SOURCE.read_bytes()).hexdigest(), 'build_count': len(rows),
          'embedded_file_count': len(files), 'grids': rows,
          'identical_grid_groups': [ids for ids in hashes.values() if len(ids)>1]}
(DEST/'inventory.json').write_text(json.dumps(report, indent=2, ensure_ascii=False)+'\n', encoding='utf8')
# The original includes a Cloudflare challenge and external analytics script. Keep the
# original unchanged, but create a local-study copy with those scripts removed.
marker = '<script>(function(){function c(){var b=a.contentDocument'
if text.count(marker) != 1: raise ValueError('Unexpected viewer tail')
head, tail = text.split(marker, 1)
if tail.count('</body></html>') != 1 or 'static.cloudflareinsights.com' not in tail:
    raise ValueError('Unexpected external scripts')
viewer = head + '\n</body></html>\n'
needle = '    return real(input, init);'
if viewer.count(needle) != 1: raise ValueError('Unexpected fetch wrapper')
viewer = viewer.replace(needle, '    if (/^(blob:|data:)/i.test(url)) return real(input, init);\n    return Promise.reject(new Error("External and unknown fetches disabled in this local copy"));')
policy = "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; img-src data: blob:; worker-src blob:; connect-src blob: data:; font-src data:; base-uri 'none'; form-action 'none'\">"
viewer = viewer.replace('<head>', '<head>'+policy, 1)
(DEST/'viewer-local.html').write_text(viewer, encoding='utf8')
print(f"{len(rows)} grids, {len(files)} embedded files, {sum(r['nonzero_cells'] for r in rows)} nonzero cells")
print('count mismatches:', [r['id'] for r in rows if r['nonzero_cells'] != r['manifest_non_air'] or not r['palette_matches']])
print('identical decompressed grids:', report['identical_grid_groups'])
print('metadata claimed:', sum(r['metadata_record_count_claimed'] for r in rows), 'nonempty metadata:', [r['id'] for r in rows if r['extracted_metadata']])
