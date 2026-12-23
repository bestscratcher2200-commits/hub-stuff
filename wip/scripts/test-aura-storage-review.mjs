// Reproduces two failure modes of the pinned ORIGINAL with in-memory API mocks.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DB_KEYS} from '../github-repositories/Souls-equal/aura-RNG/src/config.js';
import {AURAS} from '../github-repositories/Souls-equal/aura-RNG/src/data/auras.js';
import {initPlayerCurrency,markAuraDiscovered} from '../github-repositories/Souls-equal/aura-RNG/src/game/store.js';

test('a thrown money read can overwrite the stored balance with zero in fallback mode',()=>{
 const db=new Map([[`p|${DB_KEYS.money}`,500]]);
 globalThis.api={getPlayerDbValue:(p,k)=>{if(k===DB_KEYS.money)throw Error('unavailable');return db.get(`${p}|${k}`)??null;},setPlayerDbValue:(p,k,v)=>db.set(`${p}|${k}`,v),log(){}};
 assert.equal(initPlayerCurrency('p'),0);assert.equal(db.get(`p|${DB_KEYS.money}`),0);
 delete globalThis.api;
});
test('a thrown discovery read can replace an existing collection with one new aura',()=>{
 const db=new Map([[`q|${DB_KEYS.discovered}`,'0,1,2']]);
 globalThis.api={getPlayerDbValue:(p,k)=>{if(k===DB_KEYS.discovered)throw Error('unavailable');return db.get(`${p}|${k}`)??null;},setPlayerDbValue:(p,k,v)=>db.set(`${p}|${k}`,v),log(){}};
 assert.equal(markAuraDiscovered('q',AURAS[3]),true);assert.equal(db.get(`q|${DB_KEYS.discovered}`),'3');
 delete globalThis.api;
});
