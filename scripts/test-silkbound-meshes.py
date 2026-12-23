import importlib.util, json, unittest
from pathlib import Path
root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('analysis', root/'scripts/analyze-silkbound-meshes.py')
module=importlib.util.module_from_spec(spec); spec.loader.exec_module(module)
class MeshInventoryTests(unittest.TestCase):
    def test_report_is_reproducible(self):
        current=module.analyze()
        self.assertEqual(current,json.loads(module.OUTPUT.read_text(encoding='utf-8')))
        self.assertEqual((current['modelCount'],current['totalParts']),(37,1888))
    def test_unmatched_groups_are_reported_not_silently_repaired(self):
        result=module.analyze()
        self.assertEqual(result['modelsWithUnmatchedGroups'],16)
        self.assertEqual(result['unmatchedGroupReferences'],402)
        self.assertEqual(result['modelsWithMalformedVectors'],0)
if __name__ == '__main__': unittest.main()
