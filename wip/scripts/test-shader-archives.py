import importlib.util,json,unittest
from pathlib import Path
root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('shaders',root/'scripts/analyze-shader-archives.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
class ShaderArchiveTests(unittest.TestCase):
 def test_inventory_matches_pinned_and_catalog(self):
  current=mod.analyze();self.assertEqual(current,json.loads(mod.OUTPUT.read_text(encoding='utf-8')));self.assertEqual(len(current['archives']),6)
 def test_current_archives_have_expected_bounded_structure(self):
  result=mod.analyze()['archives'];self.assertTrue(all(not a['warnings'] for a in result));self.assertEqual(sum(a['wgslUtf8Files'] for a in result),32)
if __name__=='__main__':unittest.main()
