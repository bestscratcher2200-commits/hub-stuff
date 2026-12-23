// Differential test: expand Lucky's World strip rectangles against source run grids.
// node scripts/fuzz-lucky-strip.cjs <seconds> <report.json>
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const seconds=Number(process.argv[2]), output=process.argv[3];
if(!Number.isFinite(seconds)||seconds<=0||!output) throw Error('provide seconds and report');
const api=new Proxy({getPlayerIds:()=>[]},{get:(o,k)=>k in o?o[k]:()=>undefined});
const c=vm.createContext({api});
new vm.Script(fs.readFileSync('improvements/luckys-world/world-code.js','utf8')).runInContext(c,{timeout:5000});
let seed=0x6395a71b; function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
let cases=0, cells=0, boxes=0, failure=null, start=Date.now(), log=start+60000;
try {
  while(Date.now()-start<seconds*1000){
    const count=1+rnd(8), z0=rnd(201)-100, x=rnd(201)-100, plans=[], expected=[];
    for(let z=0;z<count;z++){
      let y=-32;const runs=[],row=new Int16Array(176);
      while(y<=143){const end=Math.min(143,y+rnd(80)),b=rnd(15)-1;
        runs.push({y,end,b});row.fill(b,y+32,end+33);y=end+1;}
      plans.push(runs);expected.push(row);
    }
    const out=c.lwPackStrip(x,z0,count,plans), seen=new Uint8Array(count*176);
    for(const b of out){
      assert.equal(b.x,x);assert.equal(b.x2,x);
      assert.ok(b.z>=z0 && b.z2<z0+count && b.z2>=b.z && b.y>=-32 && b.end<=143 && b.end>=b.y);
      assert.ok((b.z2-b.z+1)*(b.end-b.y+1)<=360);
      for(let z=b.z;z<=b.z2;z++) for(let y=b.y;y<=b.end;y++){
        const i=(z-z0)*176+y+32;assert.equal(seen[i],0,`overlap ${cases}:${i}`);seen[i]=1;
        assert.equal(b.b,expected[z-z0][y+32],`wrong block ${cases}:${i}`);cells++;
      }
    }
    assert.ok(seen.every(n=>n===1),`missing cells ${cases}`);boxes+=out.length;cases++;
    if(Date.now()>=log){console.log(JSON.stringify({elapsedSeconds:(Date.now()-start)/1000,cases,cells,boxes}));log+=60000;}
  }
}catch(e){failure=e.stack||String(e);}
const report={test:'Lucky\'s World strip packing vs expanded run grid',source:'improvements/luckys-world/world-code.js',seed:'0x6395a71b',requestedSeconds:seconds,elapsedSeconds:(Date.now()-start)/1000,cases,cells,boxes,failure,limitations:'Deterministic generated valid contiguous runs covering Y -32..143, 1..8 columns and integer block identifiers; no actual terrain, engine writes, chunk loading, storage, concurrency, or Bloxd runtime. The generated input uses the same format expected by the packer.'};
fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));if(failure)process.exitCode=1;
