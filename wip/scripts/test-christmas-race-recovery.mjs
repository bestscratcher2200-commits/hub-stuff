import {test} from 'node:test';import assert from 'node:assert/strict';
const paths=[['upstream','../github-repositories/Souls-equal/christmas-party/src/game/snowRaceTrack.js'],['variant original','../improvements/christmas-party/src/game/snowRaceTrack.js'],['variant v2','../improvements/christmas-party/src-v2/game/snowRaceTrack.js']];
let seq=0;
async function world(path,raw){let writes=[];globalThis.api={getLobbyDbValue:()=>raw,setLobbyDbValue:(k,v)=>writes.push([k,v]),log(){},isBlockInLoadedChunk:()=>false,getBlock:()=> 'Unloaded',setBlock:()=>writes.push(['terrain'])};return {mod:await import(new URL(path,import.meta.url).href+'?case='+seq++),writes};}
test('upstream overwrites an empty but present recovery manifest',async()=>{const w=await world(paths[0][1],'');assert.equal(w.mod.waiting(),true);assert.equal(w.mod.prepare(),true);assert.ok(w.writes.some(([key])=>key==='cp.snowRaceTracks'));});
for(const [name,path] of paths.slice(1)){
 test(`${name} refuses to alter terrain or manifest for damaged and unreadable recovery data`,async()=>{
  for(const raw of ['', 'null','{}','{"version":1,"seeds":[-1],"last":null}', '{broken']){const w=await world(path,raw);assert.equal(w.mod.waiting(),false,raw);assert.equal(w.mod.prepare(),false,raw);w.mod.tick();assert.equal(w.writes.length,0,raw);}
  const w=await world(path,null);globalThis.api.getLobbyDbValue=()=>{throw Error('unavailable')};assert.equal(w.mod.waiting(),false);w.mod.tick();assert.equal(w.writes.length,0);
 });
 test(`${name} accepts a missing record as a new manifest`,async()=>{const w=await world(path,null);assert.equal(w.mod.waiting(),true);assert.equal(w.mod.prepare(),true);assert.ok(w.writes.some(([key])=>key==='cp.snowRaceTracks'));});
}
