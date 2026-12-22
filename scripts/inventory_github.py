#!/usr/bin/env python3
"""Snapshot public repository search metadata; requires authenticated gh CLI."""
import datetime
import json
import pathlib
import subprocess
import sys

root = pathlib.Path(__file__).resolve().parents[1]
output = root / 'github-repositories' / 'inventory.json'
now = datetime.datetime.now(datetime.timezone.utc)
queries = [('before-2020', 'created:<2020-01-01')]
queries += [(str(y), f'created:{y}-01-01..{y}-12-31') for y in range(2020, now.year + 1)]
repositories = {}
imports_path = output.parent / 'imports.json'
imports = {item['repository'].lower(): item for item in json.loads(imports_path.read_text(encoding='utf-8'))['imports']} if imports_path.exists() else {}
partitions = []
for name, date in queries:
    query = f'bloxd in:name fork:true {date}'
    page = 1
    received = 0
    entry = {'partition': name, 'query': query, 'status': 'in-progress'}
    partitions.append(entry)
    try:
        while True:
            args = ['gh', 'api', '--method', 'GET', 'search/repositories', '-f', f'q={query}', '-f', 'per_page=100', '-f', f'page={page}']
            result = subprocess.run(args, text=True, capture_output=True, timeout=45)
            if result.returncode:
                raise RuntimeError(result.stderr.strip() or result.stdout.strip() or 'gh failed')
            data = json.loads(result.stdout)
            entry['total_count'] = data['total_count']
            entry['github_incomplete_results'] = data['incomplete_results']
            for item in data['items']:
                imported = imports.get(item['full_name'].lower())
                repositories[item['full_name'].lower()] = {
                    'full_name': item['full_name'], 'url': item['html_url'],
                    'description': item['description'], 'default_branch': item['default_branch'],
                    'license_spdx': (item.get('license') or {}).get('spdx_id'),
                    'size_kib_reported_by_github': item['size'], 'fork': item['fork'],
                    'archived': item['archived'], 'updated_at': item['updated_at'],
                    'source_import_status': ('imported' if imported['scope'] == 'full tracked tree' else 'partially imported') if imported else 'not imported',
                    'quality_review': imported['quality_review'] if imported else 'not reviewed',
                }
            received += len(data['items'])
            if len(data['items']) < 100 or received >= data['total_count']:
                entry['status'] = 'complete' if not data['incomplete_results'] else 'github-incomplete'
                break
            if page == 10:
                entry['status'] = 'truncated-at-github-1000-result-limit'
                break
            page += 1
    except (RuntimeError, subprocess.TimeoutExpired, ValueError, KeyError) as exc:
        entry['status'] = 'failed'
        entry['error'] = str(exc)
    entry['received'] = received
    print(f"{name}: {entry['status']} ({received}/{entry.get('total_count', '?')})", flush=True)
    snapshot = {'generated_at_utc': now.isoformat(), 'scope': 'Public GitHub repository names containing bloxd, including forks; not all Bloxd-related repositories.', 'partitions': partitions, 'repositories': sorted(repositories.values(), key=lambda x: x['full_name'].lower())}
    output.write_text(json.dumps(snapshot, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
if any(p['status'] != 'complete' for p in partitions):
    sys.exit(1)
