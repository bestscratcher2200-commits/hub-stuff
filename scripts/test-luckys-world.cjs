const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
function world(file = 'user-projects/luckys-world/world-code.js') {
  const db = new Map();
  const api = new Proxy({ getPlayerIds: () => [], getLobbyDbValue: k => db.get(k) ?? null,
    setLobbyDbValue: (k,v) => db.set(k,v) }, { get: (t,k) => k in t ? t[k] : () => undefined });
  const c = vm.createContext({ api });
  new vm.Script(fs.readFileSync(path.join(__dirname, '..', file), 'utf8')).runInContext(c, { timeout: 5000 });
  return c;
}

test('spawn-planning coordinates form a unique and complete 109 by 109 square', () => {
  const c = world(), coords = new Set();
  for (let n = 0; n < 11881; n++) {
    const [x,z] = c.lwMakeCoord4(n);
    assert.ok(Number.isInteger(x) && Number.isInteger(z));
    assert.ok(Math.abs(x) <= 54 && Math.abs(z) <= 54);
    const key=x+','+z; assert.equal(coords.has(key), false); coords.add(key);
  }
  assert.equal(coords.size, 109*109);
});

test('encoded terrain columns cover their Y range and match direct voxels', () => {
  const c = world();
  for (const r of [1,2,3,4,5,6]) for (const [x,z] of [[0,0],[33,44],[-57,61],[100,-200]]) {
    const col=c.lwColumn(x,z,r), features=c.lwFeatures(x,z,col.r), runs=c.lwRuns(x,z,r);
    let next=-32;
    for (const run of runs) {
      assert.equal(run.y,next, `gap at ${x},${z}, revision ${r}`);
      assert.ok(run.end>=run.y && run.end<=143);
      for (let y=run.y; y<=run.end; y++)
        assert.equal(run.b,c.lwVoxel(x,y,z,col,features),`voxel ${x},${y},${z}, revision ${r}`);
      next=run.end+1;
    }
    assert.equal(next,144);
  }
});

test('sparse journal rejects partially parsed or noncanonical indexes', () => {
  const o = world(), p = world('improvements/luckys-world/world-code.js');
  assert.equal(o.lwUnpackBits('s1!.f')[1], 'f'); // parseInt silently accepts the invalid suffix
  for (const text of ['s1!.f','s+1.f','s01.f','s1.f,1.2','szzzzzzzzzz.f','s1.g','s1.f,'])
    assert.throws(() => p.lwUnpackBits(text), undefined, text);
  assert.equal(p.lwUnpackBits('s1.f')[1], 'f');
});

test('mined bitmap codec preserves diverse valid data', () => {
  const c = world('improvements/luckys-world/world-code.js'), len = 64*176/4;
  let state = 0x3ea98421;
  function rnd() { state ^= state << 13; state ^= state >>> 17; state ^= state << 5; return state >>> 0; }
  for (let n=0; n<600; n++) {
    const a=Array(len).fill('0');
    if (n%3===0) for (let j=0; j<1+(rnd()%30); j++) a[rnd()%len]=(1+rnd()%15).toString(16);
    else if(n%3===1) for(let j=0;j<len;j++) a[j]=(rnd()%16).toString(16);
    const bits=a.join('');
    assert.equal(c.lwUnpackBits(c.lwPackBits(bits)),bits,`case ${n}`);
  }
});

test('packed strip boxes reproduce input voxels within 360-cell write limit', () => {
  const c = world();
  let seed=0x7854bca3;
  function rnd(n) { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed>>>0)%n; }
  for (let t=0; t<160; t++) {
    const count=1+rnd(8), input=[], want=new Map();
    for(let i=0;i<count;i++) {
      const runs=[]; let y=-32;
      while(y<=143) {
        const end=Math.min(143,y+rnd(35)), b=rnd(9)-1;
        runs.push({y,end,b});
        for(let yy=y;yy<=end;yy++) want.set(i+','+yy,b);
        y=end+1;
      }
      input.push(runs);
    }
    const boxes=c.lwPackStrip(5,10,count,input), got=new Map();
    for(const box of boxes) {
      assert.equal(box.x,5); assert.equal(box.x2,5);
      assert.ok((box.z2-box.z+1)*(box.end-box.y+1)<=360);
      for(let z=box.z;z<=box.z2;z++) for(let y=box.y;y<=box.end;y++) {
        const key=(z-10)+','+y; assert.equal(got.has(key),false); got.set(key,box.b);
      }
    }
    assert.equal(got.size,want.size);
    for(const [key,val] of want) assert.equal(got.get(key),val,`case ${t} cell ${key}`);
  }
});
