const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function load(variant){
 const f=variant?'improvements/data-structure/src.js':'github-repositories/GlitchHunterCoder/Bloxd-DataStructure/src.js';
 const c=vm.createContext({});new vm.Script(fs.readFileSync(f,'utf8')+'\nglobalThis.ds=DS;').runInContext(c);return c.ds;
}
test('original nested runs lose outer counts; variant isolates and restores them',()=>{
 for(const variant of [false,true]){
  const ds=load(variant),{ctx,benchmark}=ds.createStructure();
  let inner;
  const outer=benchmark.run(c=>{c.get(c.root,'a');inner=benchmark.run(d=>d.set(d.root,'b',1));c.get(c.root,'b');});
  assert.equal(inner.sets,1);
  assert.equal(outer.gets,variant?2:0);
  assert.equal(outer.sets,variant?0:1);
 }
});
test('outer recording resumes even if an inner run throws',()=>{
 const ds=load(true),{benchmark}=ds.createStructure();
 const result=benchmark.run(c=>{
  c.get(c.root,'a');try{benchmark.run(d=>{d.set(d.root,'x',1);throw Error('bad');});}catch{}
  c.get(c.root,'b');
 },ds.runOptions({debug:true}));
 assert.equal(result.gets,2);assert.equal(result.sets,0);assert.equal(result.log.length,2);
});
test('debug logging, return values and custom costs remain independent per run',()=>{
 const ds=load(true),{benchmark}=ds.createStructure((type,node,key,value,counters)=>{if(type==='get')counters.gets+=4;});
 const result=benchmark.run((c,x)=>{c.get(c.root,'missing');return x;},42,ds.runOptions({debug:true,returnValue:true}));
 assert.equal(result.gets,5);assert.equal(result.returnValue,42);assert.equal(result.log.length,1);
 const next=benchmark.run(c=>c.node('x'));assert.equal(next.nodes,1);assert.equal(next.gets,0);assert.equal('log' in next,false);
});
test('upstream LRU example retains evicted map entries',()=>{
 const source=fs.readFileSync('github-repositories/GlitchHunterCoder/Bloxd-DataStructure/src.js','utf8');
 const readme=fs.readFileSync('github-repositories/GlitchHunterCoder/Bloxd-DataStructure/README.md','utf8');
 const start=readme.indexOf('### 9. LRU cache'),open=readme.indexOf('```js',readme.indexOf('#### put x4',start)),close=readme.indexOf('```',open+5);
 const code=readme.slice(open+5,close), c=vm.createContext({console:{log(){}}});
 new vm.Script(source+'\n'+code+'\nglobalThis.result=benchmark.run(get,1,DS.runOptions({returnValue:true})).returnValue;').runInContext(c,{timeout:2000});
 assert.notEqual(c.result,-1);
});
