import importlib.util,json,unittest
from pathlib import Path
root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('extract',root/'scripts/extract-sulfrox-schematic-text.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
class SchematicTextTests(unittest.TestCase):
 def test_extraction_matches_persisted_report(self):
  data=mod.extract();self.assertEqual(data,json.loads(mod.OUTPUT.read_text(encoding='utf-8')))
  self.assertEqual([(f['matchedPrefixCount'],f['recoveredTextCount'],len(f['chests'])) for f in data['files']],[(4,4,0),(11,10,1),(41,41,0),(49,49,0)])
  self.assertTrue(all(not f['errors'] for f in data['files']))
 def test_offsets_and_embedded_book_are_consistent(self):
  data=mod.extract()
  for f in data['files']:
   raw=(mod.DIRECTORY/f['file']).read_bytes()
   for item in f['items']:
    offset=item['offset'];end=offset+item['jsonBytes'];source=json.loads(raw[offset:end].decode('utf-8'))['persisted']['shared']
    self.assertEqual(item['text'],source.get('text'));self.assertEqual(item['uncensoredText'],source.get('uncensoredText'))
  admin=data['files'][1];self.assertEqual(admin['chests'][0]['decoded'][0]['attributes']['customAttributes']['pages'][0],'api.log(myId)')
if __name__=='__main__':unittest.main()
