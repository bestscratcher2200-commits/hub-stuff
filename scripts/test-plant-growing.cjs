const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function world(variant=true){
 const blocks=new Map(),data=new Map(),drops=[],writes=[],clears=[];let time=0;
 const key=(x,y,z)=>Array.isArray(x)?x.join(','):[x,y,z].join(',');
 const api={
  now:()=>time,
  getBlock:(...p)=>blocks.get(key(...p))||'Air',
  getBlockData:(...p)=>data.get(key(...p)),
  setBlock:(...args)=>{
    const arr=Array.isArray(args[0]), k=arr?key(args[0]):key(...args.slice(0,3)),b=arr?args[1]:args[3];
    if(typeof b!=='string') throw Error('invalid block');
    writes.push([k,b]);blocks.set(k,b);data.delete(k);
  },
  setBlockData:(x,y,z,d)=>data.set(key(x,y,z),d),
  clearInventory:p=>clears.push(p),setClientOption:()=>{},
  createItemDrop:(...a)=>drops.push(a)
 };
 const c=vm.createContext({api});
 const file=variant?'improvements/plant-growing/world-code.js':'github-repositories/Tridentify/plant-growing-system/src/unminified.js';
 new vm.Script(fs.readFileSync(file,'utf8')).runInContext(c);return {c,blocks,data,drops,writes,clears,setTime:t=>time=t};
}
test('original join clears inventory; variant does not',()=>{
 const a=world(false),b=world();a.c.onPlayerJoin('p');assert.equal(typeof b.c.onPlayerJoin,'undefined');
 assert.deepEqual(a.clears,['p']);assert.deepEqual(b.clears,[]);
});
test('variant leaves unrelated player changes to the engine',()=>{
 const w=world();w.c.onPlayerChangeBlock('p',1,2,3,'Air','Stone');
 assert.equal(w.writes.length,0);
});
test('original growth repeats a stage and later clears mature crop metadata',()=>{
 const w=world(false);w.c.onPlayerJoin('p');w.c.onPlayerChangeBlock('p',0,0,0,'Air','Pine Sapling');
 w.setTime(2000);w.c.tick();assert.equal(w.blocks.get('0,0,0'),'Pine Leaves');
 w.setTime(4000);w.c.tick();assert.equal(w.blocks.get('0,0,0'),'Pine Leaves');
 w.setTime(6000);w.c.tick();assert.equal(w.blocks.get('0,0,0'),'Pine Cone Leaves');
 w.setTime(8000);w.c.tick();assert.equal(w.data.get('0,0,0').cropData,undefined);
});
test('variant matures at intended times, survives player leave and can be harvested',()=>{
 const w=world();w.c.onPlayerChangeBlock('p',0,0,0,'Air','Pine Sapling');
 assert.equal(typeof w.c.onPlayerLeave,'undefined');w.setTime(2000);w.c.tick();assert.equal(w.blocks.get('0,0,0'),'Pine Leaves');
 w.setTime(4000);w.c.tick();assert.equal(w.blocks.get('0,0,0'),'Pine Cone Leaves');
 w.setTime(20000);w.c.tick();assert.equal(w.blocks.get('0,0,0'),'Pine Cone Leaves');
 assert.equal(w.c.onPlayerAttemptAltAction('p',0,0,0,'Pine Cone Leaves'),'preventAction');
 assert.equal(w.blocks.get('0,0,0'),'Pine Leaves');assert.equal(w.drops.length,1);
 w.setTime(22999);w.c.tick();assert.equal(w.blocks.get('0,0,0'),'Pine Leaves');
 w.setTime(23000);w.c.tick();assert.equal(w.blocks.get('0,0,0'),'Pine Cone Leaves');
});
test('variant never grows over a replaced block or harvests unrelated data',()=>{
 const w=world();w.c.onPlayerChangeBlock('p',1,2,3,'Air','Pine Sapling');
 w.c.api.setBlock(1,2,3,'Diamond Block');w.setTime(5000);w.c.tick();
 assert.equal(w.blocks.get('1,2,3'),'Diamond Block');
 w.c.api.setBlock(4,5,6,'Pine Cone Leaves');w.c.api.setBlockData(4,5,6,{unrelated:1});
 w.c.onPlayerAttemptAltAction('p',4,5,6,'Pine Cone Leaves');assert.equal(w.drops.length,0);
});
test('variant processes bounded jobs fairly and does not duplicate coordinates',()=>{
 const w=world();for(let x=0;x<130;x++)w.c.onPlayerChangeBlock('p',x,1,1,'Air','Pine Sapling');
 w.c.onPlayerChangeBlock('p',129,1,1,'Pine Sapling','Pine Sapling');
 assert.equal(w.c.plantQueue.length,130);
 w.setTime(2000);w.c.tick();
 assert.equal(Array.from(w.blocks.values()).filter(b=>b==='Pine Leaves').length,64);
 w.c.tick();w.c.tick();assert.equal(Array.from(w.blocks.values()).filter(b=>b==='Pine Leaves').length,130);
});
