import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DB_KEYS} from '../improvements/aura-rng/src/config.js';
import {AURAS} from '../improvements/aura-rng/src/data/auras.js';
import {initPlayerCurrency,markAuraDiscovered,forgetPlayer,flushPlayer,addPlayerMoney} from '../improvements/aura-rng/src/game/store.js';
function apiFor(id,failKey){
 const db=new Map([[`${id}|${DB_KEYS.money}`,500],[`${id}|${DB_KEYS.discovered}`,'0,1,2']]);
 let failed=true, native=0;const messages=[];
 globalThis.api={
  getPlayerDbValue:(p,k)=>{if(failed&&k===failKey)throw Error('unavailable');return db.get(`${p}|${k}`)??null;},
  setPlayerDbValue:(p,k,v)=>db.set(`${p}|${k}`,v),
  deletePlayerDbValue:(p,k)=>db.delete(`${p}|${k}`),
  getCurrencyAmount:()=>500,setCurrency:()=>native++,giveCurrencyAmount:()=>native++,setCurrencyAmount:()=>native++,
  sendMessage:(p,msg)=>messages.push(msg),log(){}
 };
 return {db,messages,good:()=>failed=false,native:()=>native};
}
test('failed balance read does not initialize or update persistent currency or money',()=>{
 const w=apiFor('a',DB_KEYS.money);
 assert.equal(initPlayerCurrency('a'),0);addPlayerMoney('a',25);flushPlayer('a');
 assert.equal(w.db.get(`a|${DB_KEYS.money}`),500);assert.equal(w.native(),0);assert.equal(w.messages.length,1);
 w.good();addPlayerMoney('a',1);forgetPlayer('a');assert.equal(w.db.get(`a|${DB_KEYS.money}`),500);
 assert.equal(initPlayerCurrency('a'),500);assert.ok(w.native()>0);forgetPlayer('a');delete globalThis.api;
});
test('failed migration-marker read does not initialize persistent currency',()=>{
 const w=apiFor('b',DB_KEYS.currencyMigrated);
 initPlayerCurrency('b');addPlayerMoney('b',25);flushPlayer('b');
 assert.equal(w.db.get(`b|${DB_KEYS.money}`),500);assert.equal(w.native(),0);
 forgetPlayer('b');delete globalThis.api;
});
test('failed discovery read cannot replace existing data even after API recovery mid-session',()=>{
 const w=apiFor('c',DB_KEYS.discovered);
 markAuraDiscovered('c',AURAS[3]);w.good();markAuraDiscovered('c',AURAS[4]);flushPlayer('c');
 assert.equal(w.db.get(`c|${DB_KEYS.discovered}`),'0,1,2');forgetPlayer('c');
 markAuraDiscovered('c',AURAS[3]);assert.equal(w.db.get(`c|${DB_KEYS.discovered}`),'0,1,2,3');
 forgetPlayer('c');delete globalThis.api;
});
