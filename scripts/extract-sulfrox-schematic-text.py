#!/usr/bin/env python3
"""Heuristic extraction of embedded persisted JSON. No binary format decoding or code execution."""
from pathlib import Path
import json, re
ROOT=Path(__file__).resolve().parents[1]
DIRECTORY=ROOT/'workshop/schematics/github/sulfrox'
OUTPUT=DIRECTORY/'recovered-text.json'
NEEDLE=b'{"persisted":'

def balanced_json_end(data,start):
    depth=0; quoted=False; escaped=False
    for i in range(start,len(data)):
        ch=data[i]
        if quoted:
            if escaped: escaped=False
            elif ch==92: escaped=True
            elif ch==34: quoted=False
        elif ch==34: quoted=True
        elif ch==123: depth+=1
        elif ch==125:
            depth-=1
            if depth==0: return i+1
    return None

def extract():
    files=[]
    for path in sorted(DIRECTORY.glob('*.bloxdschem')):
        data=path.read_bytes();items=[];chests=[];other=[];errors=[];pos=0;found=0
        while True:
            start=data.find(NEEDLE,pos)
            if start<0: break
            found+=1;end=balanced_json_end(data,start)
            if end is None: errors.append({'offset':start,'error':'unclosed object'});pos=start+len(NEEDLE);continue
            try:
                value=json.loads(data[start:end].decode('utf-8'))
                persisted=value['persisted']
                if not isinstance(persisted,dict): raise ValueError('persisted is not an object')
                shared=persisted.get('shared',{})
                if not isinstance(shared,dict): raise ValueError('shared is not an object')
                if 'chestStr' in persisted:
                    chest=persisted['chestStr']
                    if not isinstance(chest,str): raise ValueError('chestStr is not a string')
                    try: decoded=json.loads(chest); chest_error=None
                    except ValueError: decoded=None;chest_error='invalid embedded chest JSON'
                    chests.append({'offset':start,'chestStr':chest,'decoded':decoded,'error':chest_error})
                if not shared and 'chestStr' not in persisted: other.append({'offset':start,'persistedKeys':sorted(persisted)})
                text=shared.get('text');uncensored=shared.get('uncensoredText')
                if text is not None and not isinstance(text,str): raise ValueError('text is not a string')
                if uncensored is not None and not isinstance(uncensored,str): raise ValueError('uncensoredText is not a string')
                if text is not None or uncensored is not None:
                    content=uncensored if uncensored is not None else text
                    items.append({'offset':start,'jsonBytes':end-start,'text':text,'uncensoredText':uncensored,
                                  'indicators':{'eval':bool(re.search(r'\beval\s*\(',content)),
                                                'FunctionConstructor':bool(re.search(r'\b(?:new\s+)?Function\s*\(',content)),
                                                'blockWrite':bool(re.search(r'\bapi\.setBlock(?:Rect|Data)?\s*\(',content))}})
            except (ValueError,KeyError,TypeError,UnicodeError) as exc:
                errors.append({'offset':start,'error':type(exc).__name__})
            pos=end
        files.append({'file':path.name,'bytes':len(data),'matchedPrefixCount':found,'recoveredTextCount':len(items),'errors':errors,'items':items,'chests':chests,'otherPersistedObjects':other})
    return {'scope':'Heuristic scan for exact ASCII persisted-JSON prefix only. Offsets are byte offsets, not world coordinates. May miss or misinterpret data. Recovered text is untrusted and must not be executed.', 'files':files}
if __name__=='__main__':
    result=extract();OUTPUT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');
    for f in result['files']:
        print(f["file"],f["matchedPrefixCount"],f["recoveredTextCount"],len(f['errors']),'chests',len(f['chests']),{key:sum(i['indicators'][key] for i in f['items']) for key in ['eval','FunctionConstructor','blockWrite']})
