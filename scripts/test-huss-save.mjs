import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as oldScore from '../github-repositories/Souls-equal/huss-valley/src/game/score.js';
import * as oldSkins from '../github-repositories/Souls-equal/huss-valley/src/game/skins.js';
import * as score from '../improvements/huss-valley/src/game/score.js';
import * as skins from '../improvements/huss-valley/src/game/skins.js';
import {CURRENCY,SKINS_DB_KEY} from '../improvements/huss-valley/src/config.js';
function setup(id,failedKey){
 const db=new Map([[`${id}|${CURRENCY.dbKey}`,500],[`${id}|${SKINS_DB_KEY}`,JSON.stringify({owned:['nt.red'],nt:'nt.red'})]]),messages=[];
 let failed=true,nativeCalls=0,nativeValue=500;
 globalThis.api={getPlayerDbValue:(p,k)=>{if(failed&&k===failedKey)throw Error('unavailable');return db.get(`${p}|${k}`)??null;},
 setPlayerDbValue:(p,k,v)=>db.set(`${p}|${k}`,v),setCurrency:(p,k,info)=>{nativeCalls++;nativeValue=info.amount;},getCurrencyAmount:()=>nativeValue,setCurrencyAmount:(p,k,value)=>{nativeCalls++;nativeValue=value;},sendMessage:(p,v)=>messages.push(v),log(){}};
 return {db,messages,good:()=>failed=false,native:()=>nativeCalls};
}
test('original initializes persistent score from zero after a failed read',()=>{
 const w=setup('old',CURRENCY.dbKey);assert.equal(oldScore.initPlayer('old'),0);assert.equal(w.native(),1);oldScore.addScore('old',2);assert.equal(w.db.get(`old|${CURRENCY.dbKey}`),2);oldScore.forget('old');delete globalThis.api;
});
test('variant disables score writes and purchases after a failed or invalid read',()=>{
 for(const raw of [undefined,'garbage',-5]){
  const id='p'+String(raw),w=setup(id,CURRENCY.dbKey);
  if(raw!==undefined){w.good();w.db.set(`${id}|${CURRENCY.dbKey}`,raw);}
  score.initPlayer(id);score.addScore(id,50);assert.equal(score.spend(id,0),false);
  assert.equal(w.db.get(`${id}|${CURRENCY.dbKey}`),raw===undefined?500:raw);assert.equal(w.native(),0);assert.equal(w.messages.length,1);
  score.forget(id);
 }
 delete globalThis.api;
});
test('original can replace owned skins after read failure',()=>{
 const w=setup('oldskin',SKINS_DB_KEY),result=oldSkins.activate('oldskin','nt.blue',()=>true);
 assert.equal(result.ok,true);assert.deepEqual(JSON.parse(w.db.get(`oldskin|${SKINS_DB_KEY}`)).owned,['nt.blue']);oldSkins.forget('oldskin');delete globalThis.api;
});
test('variant blocks purchases and does not spend or overwrite unreadable skins',()=>{
 for(const raw of [undefined,'bad','[]']){
  const id='s'+String(raw),w=setup(id,SKINS_DB_KEY);
  if(raw!==undefined){w.good();w.db.set(`${id}|${SKINS_DB_KEY}`,raw);}
  const before=w.db.get(`${id}|${SKINS_DB_KEY}`);let charges=0;
  assert.equal(skins.activate(id,'nt.blue',()=>{charges++;return true;}).reason,'storage');
  assert.equal(charges,0);assert.equal(w.db.get(`${id}|${SKINS_DB_KEY}`),before);
  w.good();assert.equal(skins.activate(id,'nt.blue',()=>{charges++;return true;}).reason,'storage');
  skins.forget(id);
 }
 delete globalThis.api;
});
