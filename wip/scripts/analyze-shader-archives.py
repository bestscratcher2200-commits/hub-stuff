#!/usr/bin/env python3
"""Read bounded ZIP entries without extraction; inventory, not WGSL validation."""
from pathlib import Path, PurePosixPath
from collections import Counter
from zipfile import ZipFile
import hashlib, json, stat
ROOT=Path(__file__).resolve().parents[1]
PACKS=ROOT/'shader-packs/Souls-equal'
ORIGINAL=ROOT/'github-repositories/Souls-equal/Shaders/shaders'
OUTPUT=PACKS/'analysis.json'

def sha(data): return hashlib.sha256(data).hexdigest()
def analyze():
    results=[]
    for path in sorted(PACKS.glob('*.zip')):
        original=ORIGINAL/path.name
        a,b=path.read_bytes(),original.read_bytes()
        if a != b: raise ValueError(f'Archive differs from pinned source: {path.name}')
        with ZipFile(path) as z:
            entries=z.infolist()
            if len(entries)>100 or sum(e.file_size for e in entries)>10_000_000 or any(e.file_size>1_000_000 for e in entries):
                raise ValueError('Archive exceeds inspection limits')
            names=[e.filename for e in entries]
            warnings=[]
            if len(names)!=len(set(names)): warnings.append('duplicate entry names')
            manifest=None; manifest_count=0; decoded=0; extensions=Counter(); unpacked=0; hashes={}
            for e in entries:
                name=e.filename
                if '\\' in name or PurePosixPath(name).is_absolute() or '..' in PurePosixPath(name).parts: warnings.append(f'unsafe path: {name}')
                if stat.S_ISLNK(e.external_attr >> 16): warnings.append(f'symlink: {name}')
                if e.flag_bits & 1: warnings.append(f'encrypted: {name}'); continue
                if e.is_dir(): continue
                data=z.read(e)  # zipfile verifies CRC, and no files are written.
                unpacked+=len(data);hashes[name]=sha(data);extensions[Path(name).suffix.lower() or '<none>']+=1
                if name.endswith('.wgsl'):
                    data.decode('utf-8');decoded+=1
                if PurePosixPath(name).name == 'pack.json':
                    manifest_count+=1;manifest=json.loads(data.decode('utf-8'))
            if manifest_count!=1: warnings.append(f'found {manifest_count} manifests')
            results.append({'archive':path.name,'archiveBytes':len(a),'archiveSha256':sha(a),
                            'entryCount':len(entries),'uncompressedBytesRead':unpacked,'extensions':dict(sorted(extensions.items())),
                            'wgslUtf8Files':decoded,'manifest':manifest,'warnings':warnings,'entrySha256':hashes})
    return {'scope':'Bounded static ZIP/JSON/UTF-8 inventory; no extraction, WGSL compilation, execution, security audit, licensing verification or live Bloxd test.', 'archives':results}
if __name__=='__main__':
    data=analyze();OUTPUT.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');print(f"{len(data['archives'])} archives inventoried")
