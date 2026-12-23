// Deterministic differential test: Arachnid Kit voxel DDA vs ray/AABB intersections.
// Usage: node scripts/fuzz-spider-ray.cjs <seconds> <report.json>
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const seconds = Number(process.argv[2] || 60), report = process.argv[3];
if (!Number.isFinite(seconds) || seconds <= 0 || !report) throw Error('provide positive seconds and a report path');
const blocks = new Set();
const api = new Proxy({ getPlayerIds: () => [], getBlock: (x,y,z) => blocks.has(`${x},${y},${z}`) ? 'Stone' : 'Air' },
  { get: (obj,key) => key in obj ? obj[key] : () => undefined });
const c = vm.createContext({ api });
new vm.Script(fs.readFileSync(path.join(__dirname, '../improvements/spider-city/world-code.js'), 'utf8')).runInContext(c, { timeout:5000 });
let rng = 0xc0ffee71;
function rnd() { rng ^= rng << 13; rng ^= rng >>> 17; rng ^= rng << 5; return (rng >>> 0)/4294967296; }
function oracle(origin,dir,max,solid) {
  const start=origin.map(Math.floor); let best=null;
  for(const cell of solid) {
    if(cell.every((v,i)=>v===start[i])) continue; // DDA begins with the next voxel.
    let near=-Infinity, far=Infinity, axis=-1;
    for(let i=0;i<3;i++) {
      let a=(cell[i]-origin[i])/dir[i], b=(cell[i]+1-origin[i])/dir[i];
      if(a>b) [a,b]=[b,a];
      if(a>near) { near=a; axis=i; }
      far=Math.min(far,b);
    }
    if(near<0 || far<near || near>max+1e-7) continue;
    if(!best || near<best.dist) best={cell,dist:near,axis};
  }
  return best;
}
const started=Date.now(); let nextLog=started+60000, cases=0, hits=0, misses=0, checks=0, failure=null;
try {
  while(Date.now()-started < seconds*1000) {
    blocks.clear(); const solid=[];
    for(let i=0;i<60;i++) {
      const p=[Math.floor(rnd()*25)-12,Math.floor(rnd()*25)-12,Math.floor(rnd()*25)-12], key=p.join(',');
      if(!blocks.has(key)) { blocks.add(key); solid.push(p); }
    }
    const from=[rnd()*4-2,rnd()*4-2,rnd()*4-2];
    let dir=[rnd()*2-1,rnd()*2-1,rnd()*2-1];
    const magnitude=Math.hypot(...dir); dir=dir.map(n=>n/magnitude);
    const max=1+rnd()*20;
    // Also put a block along some rays to produce a meaningful number of hits.
    if(cases%2===0) {
      const distance=1+rnd()*(max-1), cell=from.map((v,i)=>Math.floor(v+dir[i]*distance)), key=cell.join(',');
      if(!blocks.has(key)) { blocks.add(key); solid.push(cell); }
    }
    const expected=oracle(from,dir,max,solid), actual=c.ray(from,dir,max,{});
    assert.equal(!!actual,!!expected,`hit/miss mismatch case ${cases}`);
    if(expected) {
      assert.deepEqual(Array.from(actual.pos),expected.cell,`cell mismatch case ${cases}`);
      assert.ok(Math.abs(actual.dist-expected.dist)<1e-7,`distance mismatch case ${cases}`);
      const normal=[0,0,0];normal[expected.axis]=dir[expected.axis]>0?-1:1;
      assert.deepEqual(Array.from(actual.normal),normal,`face mismatch case ${cases}`);
      hits++;
    } else misses++;
    checks++; cases++;
    if(Date.now()>=nextLog) { console.log(JSON.stringify({seconds:(Date.now()-started)/1000,cases,hits,misses})); nextLog+=60000; }
  }
} catch(e) { failure=e.stack || String(e); }
const result={test:'Spider City Arachnid Kit DDA vs independent ray-box intersection',source:'improvements/spider-city/world-code.js',seed:'0xc0ffee71',requestedSeconds:seconds,elapsedSeconds:(Date.now()-started)/1000,cases,hits,misses,checks,failure,limitations:'Mocked static full-block Air/Stone grid; no Bloxd runtime, partial blocks, moving entities, live chunk loading, networking, or gameplay tested. The ray starts outside the candidate blocks and intentionally ignores the starting voxel.'};
fs.writeFileSync(report,JSON.stringify(result,null,2)+'\n'); console.log(JSON.stringify(result));
if(failure) process.exitCode=1;
