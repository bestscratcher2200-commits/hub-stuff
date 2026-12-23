import {test} from 'node:test';import assert from 'node:assert/strict';
import * as original from '../github-repositories/Souls-equal/christmas-party/src/game/virus.js';
import * as fixed1 from '../improvements/christmas-party/src/game/virus.js';
import * as fixed2 from '../improvements/christmas-party/src-v2/game/virus.js';
import * as rounds1 from '../improvements/christmas-party/src/game/roundResults.js';
import * as rounds2 from '../improvements/christmas-party/src-v2/game/roundResults.js';
const SCORE='cp.score',TOP='cp.top',LOBBY='cp.top20',PENDING='cp.pendingScores';
function setup(){const p=new Map([[SCORE,10],[TOP,'[["x","Champion",400]]']]),l=new Map([[LOBBY,'[["y","Other",100]]']]),writes=[];let failP=null,failL=null;
 globalThis.api={getPlayerDbId:()=> 'p',getEntityName:()=> 'Player',getPlayerIds:()=>['p'],getVariation:()=> 'snow_race',log(){},sendMessage(){},
 getPlayerDbValue:(id,k)=>{if(k===failP)throw Error('player read failed');return p.get(k)??null},
 setPlayerDbValue:(id,k,v)=>{writes.push(['p',k,v]);p.set(k,v)},getLobbyDbValue:k=>{if(k===failL)throw Error('lobby read failed');return l.get(k)??null},setLobbyDbValue:(k,v)=>{writes.push(['l',k,v]);l.set(k,v)}};
 return {p,l,writes,failPlayer:k=>failP=k,failLobby:k=>failL=k};}
test('upstream replaces carried leaders on a failed read',()=>{const w=setup();w.failPlayer(TOP);original.syncPlayer('p');assert.doesNotMatch(w.p.get(TOP),/Champion/);});
for(const [label,v,r] of [['original world variant',fixed1,rounds1],['v2 variant',fixed2,rounds2]]){
 test(`${label}: no leaderboard writes after missing or corrupt source reads`,()=>{for(const [which,key,bad] of [['p',TOP,null],['l',LOBBY,null],['p',TOP,'broken'],['l',LOBBY,'{}'],['p',TOP,'[["x","Champion","bad"]]']]){const w=setup();if(bad===null){which==='p'?w.failPlayer(key):w.failLobby(key)}else{(which==='p'?w.p:w.l).set(key,bad)}v.syncPlayer('p');assert.equal(w.writes.filter(x=>x[1]===TOP||x[1]===LOBBY).length,0,which+key+bad)}});
 test(`${label}: failed or invalid score reads cannot replace scores or erase known leaders`,()=>{for(const bad of ['invalid','',-1,NaN]){const w=setup();w.p.set(SCORE,bad);assert.equal(v.addScore('p',10),null);assert.equal(v.setScore('p',0),null);v.syncPlayer('p');assert.equal(w.p.get(SCORE),bad);assert.match(w.p.get(TOP),/Champion/);}const w=setup();w.failPlayer(SCORE);assert.equal(v.addScore('p',10),null);assert.equal(w.p.get(SCORE),10);});
 test(`${label}: valid reads merge and scores update`,()=>{const w=setup();assert.equal(v.addScore('p',5),15);assert.equal(w.p.get(SCORE),15);assert.match(w.p.get(TOP),/Champion/);assert.match(w.l.get(LOBBY),/Other/);});
 test(`${label}: invalid score is not overwritten by round credit, malformed pending queue is not replaced`,()=>{const w=setup();w.p.set(SCORE,'corrupt');let round=r.createRound(['p']);round.finish([]);assert.equal(w.p.get(SCORE),'corrupt');assert.equal(JSON.parse(w.l.get(PENDING)).p,10);
 const w2=setup();w2.l.set(PENDING,'[]');round=r.createRound(['p']);round.detach('p');round.finish([]);assert.equal(w2.l.get(PENDING),'[]');});
}
