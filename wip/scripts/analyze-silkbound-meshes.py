#!/usr/bin/env python3
"""Static JSON inventory only. This does not implement or validate MeshForge semantics."""
from pathlib import Path
from collections import Counter
import json, math

ROOT = Path(__file__).resolve().parents[1]
MESHES = ROOT / 'meshes/Souls-equal/Silkbound'
OUTPUT = MESHES / 'analysis.json'

def analyze():
    models = []
    for path in sorted(MESHES.glob('*.meshforge.json')):
        data = json.loads(path.read_text(encoding='utf-8'))
        groups, parts = data.get('groups', []), data.get('parts', [])
        group_ids = {g.get('id') for g in groups}
        unmatched = Counter(str(p.get('group')) for p in parts if p.get('group') not in group_ids)
        labels = Counter(str(p.get('label')) for p in parts)
        duplicate_labels = {k: v for k, v in sorted(labels.items()) if v > 1}
        kinds = Counter(str(p.get('kind')) for p in parts)
        malformed = []
        sizes, colors = [], []
        for index, part in enumerate(parts):
            for field in ('size', 'offset', 'rotation', 'color'):
                v = part.get(field)
                if not isinstance(v, list) or len(v) != 3 or any(isinstance(n, bool) or not isinstance(n, (int, float)) or not math.isfinite(n) for n in v):
                    malformed.append({'partIndex':index, 'field':field})
                elif field == 'size': sizes.extend(v)
                elif field == 'color': colors.extend(v)
        models.append({'file':path.name, 'title':data.get('title'), 'kind':data.get('kind'), 'packed':data.get('packed'),
                       'groupCount':len(groups), 'blockCount':len(data.get('blocks', [])), 'partCount':len(parts),
                       'partKinds':dict(sorted(kinds.items())), 'unmatchedGroupReferences':dict(sorted(unmatched.items())),
                       'duplicateLabels':duplicate_labels, 'malformedVectors':malformed,
                       'sizeComponentRange':[min(sizes),max(sizes)] if sizes else None,
                       'colorComponentRange':[min(colors),max(colors)] if colors else None})
    return {'scope':'Static structure inventory only; unknown implicit groups, coordinate units, transforms, renderer behavior and native compatibility are not validated.',
            'modelCount':len(models),'totalParts':sum(m['partCount'] for m in models),
            'modelsWithUnmatchedGroups':sum(bool(m['unmatchedGroupReferences']) for m in models),
            'unmatchedGroupReferences':sum(sum(m['unmatchedGroupReferences'].values()) for m in models),
            'modelsWithDuplicateLabels':sum(bool(m['duplicateLabels']) for m in models),
            'modelsWithMalformedVectors':sum(bool(m['malformedVectors']) for m in models), 'models':models}

if __name__ == '__main__':
    result=analyze()
    OUTPUT.write_text(json.dumps(result, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(f"{result['modelCount']} models; {result['totalParts']} parts; {result['modelsWithUnmatchedGroups']} models with unmatched group references")
