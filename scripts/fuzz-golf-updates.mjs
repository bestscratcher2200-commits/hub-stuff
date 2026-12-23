// Deterministic fault injection against the experimental Golf Rush archive.
// node scripts/fuzz-golf-updates.mjs <seconds> <report.json>
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as store from '../improvements/golf-rush/src/game/store.js';
const seconds=Number(process.argv[2]),out=process.argv[3];
if(!Number.isFinite(seconds)||seconds<=0||!out)throw Error('provide positive seconds and report');
const KEY='golfrush.maps.v1';let state=0x1431acdf;
function rnd(n){state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%n;}
const start=process.hrtime.bigint();const elapsed=()=>Number(process.hrtime.bigint()-start)/1e9;let cases=0,failed=0,succeeded=0,reads=0,writes=0,next=60,error=null;
const courses=store.allCourses();
try {
 while(elapsed()<seconds){
  const name='old '+cases+' '+String.fromCharCode(65+rnd(26)).repeat(1000+rnd(2400));
  const updated='new '+cases+' '+String.fromCharCode(65+rnd(26)).repeat(1000+rnd(2400));
  courses.splice(0,courses.length,{id:'prior',owner:'owner',name:updated,holes:[]});
  const old=JSON.stringify([{id:'prior',name,holes:[]}],null,2),parts=old.match(/[\s\S]{1,800}/g),db=new Map();
  const kind=rnd(3),bank=rnd(2)?'a':'b';
  if(kind===0)db.set(KEY,old);
  else {db.set(KEY,kind===1?'chunks:'+parts.length:'chunks2:'+bank+':'+parts.length);
    for(let i=0;i<parts.length;i++)db.set(kind===1?`${KEY}#${i+1}`:`${KEY}@${bank}#${i+1}`,parts[i]);}
  const originalHeader=db.get(KEY), snapshot=new Map(db),failAt=1+rnd(32),mode=rnd(3);let operations=0,inject=true;
  globalThis.api={getPlayerDbId:()=> 'owner',log(){},getPlayerDbValue:(id,k)=>{
    reads++;operations++;if(inject&&mode===0&&operations===failAt)throw Error('injected read');return db.get(k)??null;
  },setPlayerDbValue:(id,k,v)=>{
    writes++;operations++;if(inject&&mode===1&&operations===failAt)throw Error('injected write');
    if(inject&&mode===2&&operations===failAt&&k!==KEY)return;db.set(k,v);
  }};
  const ok=store.saveOwnMaps('p');inject=false;
  if(!ok){
   failed++;assert.equal(db.get(KEY),originalHeader,`header modified on failed write at ${cases}`);
   for(const [key,value] of snapshot)assert.equal(db.get(key),value,`active data modified case ${cases}: ${key}`);
  }else succeeded++;
  const after=store.readOwnMaps('p');assert.equal(after.length,1);assert.equal(after[0].id,'prior');assert.equal(after[0].name,ok?updated:name);
  cases++;
  if(elapsed()>=next){console.log(JSON.stringify({elapsedSeconds:elapsed(),cases,succeeded,failed,reads,writes}));next=elapsed()+60;}
 }
}catch(e){error=e.stack||String(e);}
const report={test:'Golf Rush double-buffer distinct-update fault injection',source:'improvements/golf-rush/src/game/store.js',seed:'0x1431acdf',requestedSeconds:seconds,elapsedSeconds:elapsed(),cases,succeeded,failed,reads,writes,failure:error,limitations:'Deterministic single-writer in-memory API mock with different old/new content; initial inline, legacy chunks and valid double-buffer records; injected thrown reads/writes and omitted chunk writes. Assumes atomic per-key changes, immediate consistent readback, and errors before mutation. Does not model live Bloxd, real storage quotas, concurrency, rollback, post-mutation exceptions, arbitrary semantic corruption, or game physics.'};
fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));if(error)process.exitCode=1;
