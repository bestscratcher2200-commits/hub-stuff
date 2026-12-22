// Time-bounded, deterministic differential fuzzing of the imported bta utility.
// Runs only against an in-memory mock: no game or network access. The report is
// overwritten atomically so a partial run remains inspectable. Known findings
// are retained; a successful fuzz run is not a proof of correctness.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const project = path.resolve(__dirname, '..');
const sourcePath = path.join(project,'github-repositories/owcer/simple-utils/utils/bta.md');
const reportPath = path.join(project,'github-repositories/bta-fuzz-report.json');
const minutes=Number(process.env.REVIEW_MINUTES || 40);
if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 60) throw Error('REVIEW_MINUTES must be in (0,60]');
const source=fs.readFileSync(sourcePath,'utf8');
const blocks=[...source.matchAll(/```js\n([\s\S]*?)```/g)];
if (blocks.length!==2) throw Error('Expected example and world code blocks');
let seed=0x3f12ac75, world=new Map(), result;
const rnd=n=>{seed ^= seed<<13;seed ^= seed>>>17;seed ^= seed<<5;return (seed>>>0)%n};
const key=(x,y,z)=>`${x},${y},${z}`;
const api={isBlockInLoadedChunk:()=>true,getBlock:()=>0,getBlockId:(x,y,z)=>world.get(key(x,y,z)) ?? 0,isNearInterrupt:()=>false,blockIdToBlockName:id=>`block-${id}`};
const sandbox=vm.createContext({api,console:{log:()=>{}}, Math, Date});
vm.runInContext(blocks[1][1],sandbox,{timeout:1000});
const started=Date.now();const deadline=started+minutes*60000;
let iterations=0, checked=0, errors=0, failures=[], nextWrite=started;
function report(state){
 const data={source:'owcer/simple-utils/utils/bta.md',mode:'deterministic randomized differential comparison with in-memory mock; no live game',started_at:new Date(started).toISOString(),deadline:new Date(deadline).toISOString(),updated_at:new Date().toISOString(),state,iterations,voxels_checked:checked,error_count:errors,first_failures:failures,seed:seed>>>0};
 const tmp=reportPath+'.tmp';fs.writeFileSync(tmp,JSON.stringify(data,null,2)+'\n');fs.renameSync(tmp,reportPath);
 console.log(JSON.stringify({state,iterations,voxels_checked:checked,failures:errors,at:data.updated_at}));
}
function one(){
 const dims=[1+rnd(6),1+rnd(6),1+rnd(6)],origin=[rnd(81)-40,rnd(81)-40,rnd(81)-40];
 const ends=origin.map((x,i)=>x+dims[i]-1); const start=origin.slice(), finish=ends.slice();
 for(let i=0;i<3;i++) if(rnd(2)) [start[i],finish[i]]=[finish[i],start[i]];
 const skipAir=!!rnd(2),names=!!rnd(2),mode=rnd(5);world=new Map();
 for(let y=0;y<dims[1];y++) for(let x=0;x<dims[0];x++) for(let z=0;z<dims[2];z++){
   let val=mode===0?1:mode===1?(x+y+z)%2:mode===2?Math.floor(x/2)%3:mode===3?Number(x===0||y===0||z===0):rnd(4);
   world.set(key(x+origin[0],y+origin[1],z+origin[2]),val);
 }
 result=undefined;
 sandbox.bta(start,finish,skipAir,names,value=>{result=value});
 for(let i=0;i<2000 && result===undefined;i++) sandbox.bta.tick();
 if(result===undefined) return {reason:'callback_not_called',dims,origin,skipAir,names};
 const actual=new Map();
 for(const entry of result){
   if(!Array.isArray(entry)||entry.length!==3) return {reason:'malformed_result',entry};
   const [a,b,id]=entry;
   if(!a||!b||a.length!==3||b.length!==3||a.some((v,i)=>!Number.isInteger(v)||v>b[i]||v<0||b[i]>=dims[i]))return {reason:'invalid_cuboid',dims,entry};
   for(let x=a[0];x<=b[0];x++)for(let y=a[1];y<=b[1];y++)for(let z=a[2];z<=b[2];z++){
     const k=key(x,y,z);if(actual.has(k))return {reason:'overlap',dims,origin,entry,coordinate:[x,y,z]};actual.set(k,id);
   }
 }
 for(let x=0;x<dims[0];x++)for(let y=0;y<dims[1];y++)for(let z=0;z<dims[2];z++){
   const val=world.get(key(x+origin[0],y+origin[1],z+origin[2]));const exp=skipAir&&val===0?undefined:names?`block-${val}`:val;
   const got=actual.get(key(x,y,z));checked++;
   if(got!==exp)return {reason:'mismatch',dims,origin,start,finish,skipAir,names,coordinate:[x,y,z],expected:exp??null,actual:got??null,mode};
 }
}
report('running');
while(Date.now()<deadline){
 try{const failure=one();iterations++;if(failure){errors++;if(failures.length<20)failures.push({iteration:iterations,...failure});}}
 catch(err){iterations++;errors++;if(failures.length<20)failures.push({iteration:iterations,reason:'exception',message:String(err.stack||err)});}
 if(Date.now()>=nextWrite){report('running');nextWrite=Date.now()+30000;}
}
report('completed');
