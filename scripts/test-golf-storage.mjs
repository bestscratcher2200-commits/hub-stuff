import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as orig from '../github-repositories/Souls-equal/Golf-Rush/src/game/store.js';
import * as fixed from '../improvements/golf-rush/src/game/store.js';
const MAPS='golfrush.maps.v1',PB='golfrush.pb.v1.course';
function setup(data,failKey=null){
 const db=new Map(Object.entries(data)),writes=[];let fail=true;
 globalThis.api={getPlayerDbId:()=> 'db-p',getPlayerDbValue:(id,k)=>{if(fail&&k===failKey)throw Error('unavailable');return db.get(k)??null;},
 setPlayerDbValue:(id,k,v)=>{writes.push([k,v]);db.set(k,v);},log(){}};
 return {db,writes,good:()=>fail=false};
}
test('original can overwrite an unreadable personal archive; variant blocks it',()=>{
 let w=setup({[MAPS]:'[{"id":"x","holes":[]}]'},MAPS);
 assert.equal(orig.saveOwnMaps('p'),true);assert.equal(w.db.get(MAPS),'[]');
 w=setup({[MAPS]:'[{"id":"x","holes":[]}]'},MAPS);
 assert.equal(fixed.saveOwnMaps('p'),false);assert.equal(w.writes.length,0);
 w.good();assert.equal(fixed.saveOwnMaps('p'),true);assert.match(w.db.get(MAPS),/"x"/);
 delete globalThis.api;
});
test('variant refuses malformed, missing-chunk and invalid archive formats',()=>{
 for(const bad of ['not json','', '[]oops','{}','[{}]','chunks:2','chunks:1000','chunks2:q:2','chunks2:a:1000','chunks2:b:2']){
  const w=setup({[MAPS]:bad,[MAPS+'#1']:'['});assert.equal(fixed.saveOwnMaps('p'),false,bad);assert.equal(w.writes.length,0,bad);
 }
 const good=setup({});assert.equal(fixed.saveOwnMaps('p'),true);assert.equal(good.db.get(MAPS),'[]');
 delete globalThis.api;
});
test('original replaces a personal best after an unreadable read; variant refuses',()=>{
 let w=setup({[PB]:'100|3|Old'},PB);assert.equal(orig.recordPersonalBest('p','course','New',200,4).improved,true);
 assert.equal(w.db.get(PB),'200|4|New');
 w=setup({[PB]:'100|3|Old'},PB);assert.equal(fixed.recordPersonalBest('p','course','New',200,4).improved,false);assert.equal(w.writes.length,0);
 w.good();assert.equal(fixed.recordPersonalBest('p','course','New',200,4).improved,false);assert.equal(fixed.recordPersonalBest('p','course','New',90,4).improved,true);
 delete globalThis.api;
});
test('variant keeps malformed personal bests and rejects invalid new results',()=>{
 for(const bad of ['', 'x|1|N','-1|3|N','1||N','1|2.5|N']){
  const w=setup({[PB]:bad});assert.equal(fixed.recordPersonalBest('p','course','New',200,4).improved,false);assert.equal(w.writes.length,0,bad);
 }
 const w=setup({});assert.equal(fixed.recordPersonalBest('p','course','New',NaN,1).improved,false);assert.equal(w.writes.length,0);
 assert.equal(fixed.recordPersonalBest('p','course','New',100,3).improved,true);
 delete globalThis.api;
});

test('interrupted double-buffer writes preserve the old archive',()=>{
 const previous=JSON.stringify([{id:'long',name:'x'.repeat(1900),holes:[]}],null,2);
 const chunks=previous.match(/[\s\S]{1,800}/g),initial={[MAPS]:'chunks:'+chunks.length};
 chunks.forEach((part,i)=>initial[`${MAPS}#${i+1}`]=part);
 for(const failedIndex of [1,2,3]){
  const w=setup(initial),setter=globalThis.api.setPlayerDbValue;
  globalThis.api.setPlayerDbValue=(id,key,value)=>{if(key===MAPS+'@a#'+failedIndex)throw Error('write failed');setter(id,key,value);};
  assert.equal(fixed.saveOwnMaps('p'),false);
  assert.equal(chunks.map((_,i)=>w.db.get(`${MAPS}#${i+1}`)).join(''),previous);
  assert.equal(w.db.get(MAPS),'chunks:'+chunks.length);
  assert.equal(fixed.readOwnMaps('p')[0].name,'x'.repeat(1900));
 }
 delete globalThis.api;
});
test('double-buffer records alternate banks, survive readback errors and remain readable',()=>{
 const previous=JSON.stringify([{id:'long',name:'y'.repeat(1900),holes:[]}]);
 const w=setup({[MAPS]:previous});
 assert.equal(fixed.saveOwnMaps('p'),true);assert.match(w.db.get(MAPS),/^chunks2:a:/);
 const first=w.db.get(MAPS), reader=globalThis.api.getPlayerDbValue;
 globalThis.api.getPlayerDbValue=(id,key)=>{if(key===MAPS+'@b#2')throw Error('readback failed');return reader(id,key);};
 assert.equal(fixed.saveOwnMaps('p'),false);assert.equal(w.db.get(MAPS),first);
 assert.equal(fixed.readOwnMaps('p')[0].name,'y'.repeat(1900));
 globalThis.api.getPlayerDbValue=reader;
 assert.equal(fixed.saveOwnMaps('p'),true);assert.match(w.db.get(MAPS),/^chunks2:b:/);
 assert.equal(fixed.readOwnMaps('p')[0].name,'y'.repeat(1900));
 delete globalThis.api;
});

test('a failed header commit leaves the previous active bank readable',()=>{
 const archive=JSON.stringify([{id:'long',name:'z'.repeat(1900),holes:[]}]);
 const w=setup({[MAPS]:archive});assert.equal(fixed.saveOwnMaps('p'),true);
 const header=w.db.get(MAPS),before=fixed.readOwnMaps('p')[0].name,set=globalThis.api.setPlayerDbValue;
 globalThis.api.setPlayerDbValue=(id,key,value)=>{if(key===MAPS)throw Error('commit failed');set(id,key,value);};
 assert.equal(fixed.saveOwnMaps('p'),false);assert.equal(w.db.get(MAPS),header);
 assert.equal(fixed.readOwnMaps('p')[0].name,before);delete globalThis.api;
});

test('interrupted updates never expose a mixture of distinct old and new archive data',()=>{
 const courses=fixed.allCourses(),saved=courses.splice(0);const oldName='old:'.repeat(600),newName='new:'.repeat(750);
 const old=JSON.stringify([{id:'switch',owner:'db-p',name:oldName,holes:[]}]);
 const parts=old.match(/[\s\S]{1,800}/g);const data={[MAPS]:`chunks2:a:${parts.length}`};
 parts.forEach((part,i)=>data[`${MAPS}@a#${i+1}`]=part);
 try {
  courses.push({id:'switch',owner:'db-p',name:newName,holes:[]});
  for(let fail=1;fail<=35;fail++){
   const w=setup(data);let op=0;const get=globalThis.api.getPlayerDbValue,set=globalThis.api.setPlayerDbValue;
   globalThis.api.getPlayerDbValue=(...args)=>{if(++op===fail)throw Error('injected');return get(...args)};
   globalThis.api.setPlayerDbValue=(...args)=>{if(++op===fail)throw Error('injected');return set(...args)};
   const ok=fixed.saveOwnMaps('p');globalThis.api.getPlayerDbValue=get;globalThis.api.setPlayerDbValue=set;
   const after=fixed.readOwnMaps('p');assert.equal(after.length,1);assert.equal(after[0].name,ok?newName:oldName,`failed operation ${fail}`);
   if(!ok)assert.equal(w.db.get(MAPS),data[MAPS]);
  }
 } finally {courses.splice(0,courses.length,...saved);delete globalThis.api;}
});
