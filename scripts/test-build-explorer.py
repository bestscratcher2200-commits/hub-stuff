#!/usr/bin/env python3
"""Static integrity checks; does not execute the supplied HTML."""
import base64
import json
import re
import gzip
import struct
import unittest
from pathlib import Path

root = Path(__file__).resolve().parent.parent
source = root / 'references/user-supplied/Bloxd-Build-Explorer-single.html'
base = root / 'workshop/schematics/build-explorer'

class BuildExplorerTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        text = source.read_text(encoding='utf8')
        cls.files = json.loads(text.split('window.__BLOXD_FILES = ',1)[1].split(';\n(function()',1)[0])
        cls.inventory = json.loads((base/'inventory.json').read_text())

    def test_all_embedded_files_are_exact(self):
        self.assertEqual(len(self.files),84)
        for name,b64 in self.files.items():
            with self.subTest(name=name):
                self.assertRegex(name,r'^data/(?:\d{2}\.(?:bin\.gz|meta\.json)|(?:registry|lessons|fidelity|manifest)\.json|models/[a-z0-9_]+\.glb)$')
                self.assertEqual((base/name).read_bytes(),base64.b64decode(b64,validate=True))

    def test_inventory_reports_valid_grid_counts_and_duplicates(self):
        rows=self.inventory['grids']
        self.assertEqual(len(rows),32)
        self.assertTrue(all(x['palette_matches'] and x['nonzero_cells']==x['manifest_non_air'] for x in rows))
        self.assertEqual(sum(x['nonzero_cells'] for x in rows),2810706)
        self.assertEqual(self.inventory['identical_grid_groups'],[['12','19']])
        self.assertTrue(all(x['extracted_metadata']=={} for x in rows))

    def test_measured_grid_analysis_and_independent_tree_bounds(self):
        report=json.loads((base/'grid-analysis.json').read_text())
        rows=report['builds']
        self.assertEqual(len(rows),32)
        self.assertEqual(sum(r['nonzeroCells'] for r in rows),2810706)
        self.assertTrue(all(r['nonzeroOutsideDeclaredSelection']==0 and not r['unmappedIds'] for r in rows))
        tree=next(r for r in rows if r['id']=='31')
        data=gzip.decompress((base/'data/31.bin.gz').read_bytes())
        sx,sy,sz=tree['paddedShape']
        points=[]
        for i,(block,) in enumerate(struct.iter_unpack('<H',data)):
            if block:
                points.append((i//(sy*sz),(i//sz)%sy,i%sz))
        self.assertEqual(len(points),tree['nonzeroCells'])
        self.assertEqual([min(p[axis] for p in points) for axis in range(3)],tree['boundsNonzeroInclusive']['min'])
        self.assertEqual([max(p[axis] for p in points) for axis in range(3)],tree['boundsNonzeroInclusive']['max'])

    def test_local_viewer_drops_external_scripts_and_keeps_known_assets(self):
        viewer=(base/'viewer-local.html').read_text(encoding='utf8')
        self.assertNotIn('static.cloudflareinsights.com',viewer)
        self.assertNotIn('/cdn-cgi/challenge-platform/',viewer)
        self.assertNotRegex(viewer,r'<script\b[^>]*\bsrc=')
        self.assertIn('Content-Security-Policy',viewer)
        self.assertIn('External and unknown fetches disabled',viewer)
        self.assertIn('window.__BLOXD_FILES',viewer)
        self.assertIn('blob:|data:',viewer)

if __name__ == '__main__': unittest.main()
