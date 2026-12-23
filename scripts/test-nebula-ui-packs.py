import importlib.util,json,unittest
from pathlib import Path
root=Path(__file__).resolve().parents[1];spec=importlib.util.spec_from_file_location('ui',root/'scripts/analyze-nebula-ui-packs.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
class UiTests(unittest.TestCase):
 def test_report_and_copies(self):
  result=mod.analyze();self.assertEqual(result,json.loads(mod.OUTPUT.read_text(encoding='utf-8')));self.assertEqual(len(result['archives']),16)
  for p in result['archives']:
   self.assertEqual(p['entries'],['css/nebula.css']);self.assertEqual(p['cssFiles'],1);self.assertEqual(p['warnings'],[])
 def test_font_variants_have_different_observed_dependencies(self):
  packs=mod.analyze()['archives'];pixel=[p for p in packs if 'font-pixel' in p['archive']];normal=[p for p in packs if 'font-normal' in p['archive']]
  self.assertEqual((len(pixel),len(normal)),(8,8));self.assertTrue(all(p['externalHostsTextuallyReferenced']==['fonts.gstatic.com'] for p in pixel));self.assertTrue(all(not p['externalHostsTextuallyReferenced'] for p in normal))
if __name__=='__main__':unittest.main()
