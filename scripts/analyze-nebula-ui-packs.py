#!/usr/bin/env python3
"""Bounded static ZIP and CSS inventory. Never fetches URLs or applies CSS."""
from pathlib import Path, PurePosixPath
from zipfile import ZipFile
from urllib.parse import urlsplit
import json, re, stat
ROOT=Path(__file__).resolve().parents[1]
PACKS=ROOT/'ui-packs/Souls-equal/Nebula';SOURCE=ROOT/'github-repositories/Souls-equal/Shaders/t-packs';OUTPUT=PACKS/'analysis.json'
def analyze():
 result=[]
 for p in sorted(PACKS.glob('*.zip')):
  if p.read_bytes()!=(SOURCE/p.name).read_bytes(): raise ValueError(f'Copy mismatch: {p.name}')
  with ZipFile(p) as z:
   entries=z.infolist()
   if len(entries)>30 or sum(e.file_size for e in entries)>1_000_000: raise ValueError('Inspection limit exceeded')
   warnings=[];names=[e.filename for e in entries];hosts=set();css_files=0;faces=0;imports=0
   if len(names)!=len(set(names)): warnings.append('duplicate entry names')
   for e in entries:
    if '\\' in e.filename or PurePosixPath(e.filename).is_absolute() or '..' in PurePosixPath(e.filename).parts: warnings.append('unsafe path: '+e.filename)
    if stat.S_ISLNK(e.external_attr>>16): warnings.append('symlink: '+e.filename)
    if e.flag_bits&1: warnings.append('encrypted: '+e.filename);continue
    if e.is_dir():continue
    data=z.read(e)
    if e.filename.endswith('.css'):
     css_files+=1;text=data.decode('utf-8');faces+=len(re.findall(r'@font-face\b',text,flags=re.I));imports+=len(re.findall(r'@import\b',text,flags=re.I))
     for url in re.findall(r'https?://[^\s\"\')]+',text,flags=re.I):
      host=urlsplit(url).hostname
      if host:hosts.add(host.lower())
   result.append({'archive':p.name,'entries':names,'cssFiles':css_files,'fontFaceTokens':faces,'importTokens':imports,'externalHostsTextuallyReferenced':sorted(hosts),'warnings':warnings})
 return {'scope':'Bounded static ZIP and textual CSS inventory. Not a complete CSS parser or security audit; no network requests, stylesheet application, or game testing.', 'archives':result}
if __name__=='__main__':
 data=analyze();OUTPUT.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');print(f"{len(data['archives'])} UI archives; {sum(bool(x['externalHostsTextuallyReferenced']) for x in data['archives'])} reference external hosts")
