// Characterization of the original pinned BloxdStorage import, not an engine test.
const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('github-repositories/sulfrox/BloxdStorage/main.js','utf8');
function world(items, variant=false){
  const db=new Map();
  const api={
    getStandardChestItems(pos){
      if(items)return items(pos);
      const key=pos.join(','); if(!db.has(key))db.set(key,Array(36).fill(null));return db.get(key).slice();
    },
    getBlock(){return 'Air';},setBlock(){},
    setStandardChestItemSlot(pos,i,name,amount,player,attributes){
      const key=pos.join(',');if(!db.has(key))db.set(key,Array(36).fill(null));
      db.get(key)[i]={name,attributes};
    }
  };
  const c=vm.createContext({api});const code=variant?fs.readFileSync('improvements/bloxd-storage/main.js','utf8'):source;new vm.Script(code).runInContext(c);return {c,db,api};
}
test('original executes queued writes in reverse insertion order',()=>{
  const {c}=world(), order=[];
  c.BloxdStorage.Set('k','first',()=>order.push('first'));
  c.BloxdStorage.Set('k','second',()=>order.push('second'));
  c.tick();assert.deepEqual(order,['second','first']);
  let value;c.BloxdStorage.Get('k',v=>value=v);c.tick();assert.equal(value,'first');
});
test('original can report collision exhaustion when only per-tick budget is exhausted',()=>{
  const {c}=world(pos=>{
    const y=pos[1]-(-300000), marker=y<19?'other':y===19?'A':'B';
    const arr=Array(36).fill(null);arr[0]={attributes:{customDescription:marker}};
    arr[1]={attributes:{customDescription:'stored'}};return arr;
  });
  const results={};
  c.BloxdStorage.Get('B',(v,e)=>results.B={v,e});
  c.BloxdStorage.Get('A',(v,e)=>results.A={v,e});
  c.tick();assert.equal(results.A.v,'stored');assert.match(String(results.B.e),/out of space/);
  // A fresh tick finds the very same B marker at position 20.
  c.BloxdStorage.Get('B',(v,e)=>results.retry={v,e});c.tick();
  assert.equal(results.retry.v,'stored');assert.equal(results.retry.e,null);
});
test('a missing read in a fully occupied bucket is reported as capacity error',()=>{
  const {c}=world(()=>{
    const arr=Array(36).fill(null);arr[0]={attributes:{customDescription:'other'}};return arr;
  });
  let err;c.BloxdStorage.Get('missing',(v,e)=>err=e);c.tick();
  assert.match(String(err),/out of space/);
});

test('variant completes same-key writes in FIFO order',()=>{
  const {c}=world(null,true),results=[];
  c.BloxdStorage.Set('k','first',(v,e)=>results.push([v,e]));
  c.BloxdStorage.Set('k','second',(v,e)=>results.push([v,e]));
  c.tick();assert.deepEqual(results,[[undefined,null],['first',null]]);
  let value;c.BloxdStorage.Get('k',v=>value=v);c.tick();assert.equal(value,'second');
});
test('variant resumes budget-limited scans and distinguishes missing reads',()=>{
  const {c}=world(pos=>{
    const y=pos[1]+300000, marker=y<19?'other':y===19?'A':y===20?'B':'other';
    const arr=Array(36).fill(null);arr[0]={attributes:{customDescription:marker}};
    arr[1]={attributes:{customDescription:'stored'}};return arr;
  },true);
  const r={};
  c.BloxdStorage.Get('A',(v,e)=>r.A={v,e});c.BloxdStorage.Get('B',(v,e)=>r.B={v,e});
  c.tick();assert.equal(r.A.v,'stored');assert.equal(r.B,undefined);
  c.tick();assert.equal(r.B.v,'stored');assert.equal(r.B.e,null);
  c.BloxdStorage.Get('missing',(v,e)=>r.missing={v,e});
  c.tick();c.tick();assert.equal(r.missing.v,undefined);assert.equal(r.missing.e,null);
});
test('variant reports full buckets for writes and removes failed requests',()=>{
  const {c}=world(()=>{
    const arr=Array(36).fill(null);arr[0]={attributes:{customDescription:'other'}};return arr;
  },true);
  let calls=0,err;c.BloxdStorage.Set('missing','x',(v,e)=>{calls++;err=e;});
  c.tick();c.tick();c.tick();assert.equal(calls,1);assert.match(String(err),/out of space/);
});
test('variant callbacks can enqueue further work without corrupting the queue',()=>{
  const {c}=world(null,true), result=[];
  c.BloxdStorage.Set('k','a',()=>{result.push('a');c.BloxdStorage.Set('k','c',()=>result.push('c'));});
  c.BloxdStorage.Set('k','b',()=>result.push('b'));
  c.tick();assert.deepEqual(result,['a','b','c']);
  let value;c.BloxdStorage.Get('k',v=>value=v);c.tick();assert.equal(value,'c');
});
test('variant defers writes near budget end and retries on a fresh tick',()=>{
  const {c,db}=world(pos=>{
    const y=pos[1]+300000,arr=Array(36).fill(null);
    if(y<30)arr[0]={attributes:{customDescription:'other'}};
    else if(y===30)arr[0]={attributes:{customDescription:'A'}};
    return arr;
  },true);
  let count=0;c.BloxdStorage.Get('A',()=>count++);c.BloxdStorage.Set('B','v',()=>count++);
  c.tick();assert.equal(count,1);assert.equal(db.size,0);
  // Write continues scanning on subsequent ticks and eventually completes.
  c.tick();c.tick();assert.equal(count,2);
});
