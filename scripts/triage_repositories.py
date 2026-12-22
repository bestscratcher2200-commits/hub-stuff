#!/usr/bin/env python3
"""Non-executing heuristics; syntax checks parse JavaScript without running it."""
import datetime
import json
import pathlib
import re
import subprocess

root = pathlib.Path(__file__).resolve().parents[1]
imports = json.loads((root / 'github-repositories/imports.json').read_text())['imports']
patterns = {
    'dynamic_code': re.compile(r'\beval\s*\(|\bnew\s+Function\s*\(|\(0\s*,\s*eval\)'),
    'global_tick': re.compile(r'\b(?:globalThis\.)?tick\s*=|\bfunction\s+tick\s*\('),
    'world_writes': re.compile(r'\bapi\.(?:setBlock|setBlockRect|setBlockWalls|attemptWorldChangeBlock)\b'),
    'mesh_lifecycle': re.compile(r'\bapi\.(?:attemptCreateMeshEntity|deleteMeshEntity)\b'),
    'browser_network': re.compile(r'\bfetch\s*\(|\bXMLHttpRequest\b|\bWebSocket\b'),
    'external_asset': re.compile(r'(?:src|href)\s*=\s*["\']https?://', re.I),
}
records = []
for entry in imports:
    repo = root / entry['path']
    paths = sorted(p for p in repo.rglob('*') if p.is_file() and not p.is_symlink())
    markers = {k: [] for k in patterns}
    checked, failures, skipped = [], [], []
    for path in paths:
        rel = str(path.relative_to(repo))
        if path.suffix.lower() not in ('.js', '.ts', '.html', '.md', '.txt'):
            continue
        if path.stat().st_size > 1_000_000:
            skipped.append({'path': rel, 'reason': 'over 1 MB'})
            continue
        try:
            text = path.read_text(encoding='utf-8')
        except UnicodeDecodeError:
            skipped.append({'path': rel, 'reason': 'not UTF-8'})
            continue
        for kind, pattern in patterns.items():
            if pattern.search(text):
                markers[kind].append(rel)
        if path.suffix.lower() == '.js':
            try:
                proc = subprocess.run(['node', '--check', str(path)], capture_output=True, text=True, timeout=10)
                checked.append(rel)
                if proc.returncode:
                    line = next((line.strip() for line in proc.stderr.splitlines() if 'SyntaxError:' in line), 'Node parser failed')
                    failures.append({'path': rel, 'result': line})
            except subprocess.TimeoutExpired:
                skipped.append({'path': rel, 'reason': 'Node parser timed out'})
    records.append({'repository': entry['repository'], 'commit': entry['commit'], 'import_scope': entry['scope'], 'file_count': len(paths), 'bytes': sum(p.stat().st_size for p in paths), 'markers': {k:v for k,v in markers.items() if v}, 'node_checked_js': checked, 'node_parse_failures': failures, 'skipped': skipped})
report = {'generated_at_utc': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'method': 'Heuristic text scan and node --check on .js files; no code was executed. Markers are leads, not findings; Node may reject valid context-dependent snippets or modules. Only imported files are examined.', 'repositories': records}
(root / 'github-repositories/static-triage.json').write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n')
print('Repositories:', len(records), 'JS files parsed:', sum(len(r['node_checked_js']) for r in records), 'parser failures:', sum(len(r['node_parse_failures']) for r in records), 'skipped:', sum(len(r['skipped']) for r in records))
for r in records:
    if r['node_parse_failures']:
        print(r['repository'], ':', '; '.join(f"{x['path']}: {x['result']}" for x in r['node_parse_failures'][:3]))
