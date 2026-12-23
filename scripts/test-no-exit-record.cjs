const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function run(file,raw,reached=10){
 let writes=[],published=[],bad=false;
 const api=new Proxy({getPlayerDbValue:()=>{if(bad)throw Error('failed');return raw;},
   setPlayerDbValue:(...args)=>writes.push(args),setTargetedPlayerSettingForEveryone:(...args)=>published.push(args)},
   {get:(o,k)=>k in o?o[k]:()=>{}});
 const c=vm.createContext({api});new vm.Script(fs.readFileSync(file,'utf8')).runInContext(c);
 c.testReached=reached;vm.runInContext('records.set("p",{best:null,reached:testReached,published:null});syncRecord("p")',c);
 return {c,writes,published,setRaw:v=>raw=v,setBad:v=>bad=v,again:()=>vm.runInContext('syncRecord("p")',c)};
}
test('original overwrites an unreadable existing value; variant retains it',()=>{
 const original=run('github-repositories/Souls-equal/no-exit/src/worldCode.js','unreadable');
 assert.equal(original.writes.length,1);
 for(const file of ['improvements/no-exit/src/worldCode.js','improvements/no-exit/world-code/worldCode.js']){
  for(const value of ['unreadable','-5','2.3','',NaN,Infinity,Number.MAX_SAFE_INTEGER+1]){
   const w=run(file,value);assert.equal(w.writes.length,0,`${file} ${value}`);assert.equal(w.published.length,0);
   w.setRaw('20');w.again();assert.equal(w.writes.length,0);assert.equal(w.published[0][2].bestFloor,20);
  }
 }
});
test('missing values and valid numeric records still update and publish',()=>{
 for(const file of ['improvements/no-exit/src/worldCode.js','improvements/no-exit/world-code/worldCode.js']){
  for(const raw of [null,undefined,3,'3']){
   const w=run(file,raw);assert.equal(w.writes.length,1);assert.equal(w.writes[0][2],10);assert.equal(w.published[0][2].bestFloor,10);
  }
 }
});
