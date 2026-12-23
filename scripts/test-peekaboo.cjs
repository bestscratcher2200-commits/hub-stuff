const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function load(relative) {
  const api = new Proxy({ getPlayerIds: () => [] }, {
    get: (target, key) => key in target ? target[key] : () => undefined
  });
  const ctx = vm.createContext({ api });
  new vm.Script(fs.readFileSync(path.join(__dirname, '..', relative), 'utf8')).runInContext(ctx, { timeout: 2000 });
  return ctx;
}
function setupCharm(c) {
  let clock = 10000;
  const items = { a: 1, b: 1 };
  c.now = () => clock;
  c.hasCustomItem = (p, name) => name === 'Bone Charm' && items[p] > 0;
  c.takeCustomItem = p => { items[p]--; return true; };
  c.fxTint = c.soundTry = c.dlg = c.tauntSend = c.deathCorpse = () => {};
  return { items, setTime: value => { clock = value; } };
}

test('original shared charm timer blocks another player', () => {
  const c = load('user-projects/peekaboo/world-code.js');
  const { items } = setupCharm(c);
  assert.equal(c.onAttemptKillPlayer('a', 'other'), 'preventDeath');
  assert.equal(c.onAttemptKillPlayer('b', 'other'), undefined);
  assert.equal(items.b, 1);
});

test('variant isolates charm cooldowns and cleans up on leave', () => {
  const c = load('improvements/peekaboo/world-code.js');
  const { items, setTime } = setupCharm(c);
  setTime(1000); // first save should work even during the first four seconds
  assert.equal(c.onAttemptKillPlayer('a', 'other'), 'preventDeath');
  assert.equal(c.onAttemptKillPlayer('b', 'other'), 'preventDeath');
  assert.equal(items.a, 0);
  assert.equal(items.b, 0);
  items.a = 1;
  assert.equal(c.onAttemptKillPlayer('a', 'other'), undefined);
  assert.equal(items.a, 1);
  setTime(5000);
  assert.equal(c.onAttemptKillPlayer('a', 'other'), 'preventDeath');
  c.onPlayerLeave('a');
  assert.equal(c.charmAt.a, undefined);
});

test('failed Grin spawn does not consume the kit cooldown in supplied code', () => {
  const c = load('user-projects/peekaboo/world-code.js');
  c.now = () => 10000;
  c.grinMesh = null;
  c.grinSpawn = () => false;
  c.tauntSend = () => {};
  c.onPlayerBoughtShopItem('a', c.KIT_CAT, 'k_spawn');
  assert.equal(c.kitCd.a, undefined);
  c.grinSpawn = () => true;
  c.kitRegister = () => {};
  c.onPlayerBoughtShopItem('a', c.KIT_CAT, 'k_spawn');
  assert.equal(c.kitCd.a.k_spawn, 910000);
});

test('variant does not attribute one player’s recent hit to another player’s death', () => {
  const original = load('user-projects/peekaboo/world-code.js');
  const patched = load('improvements/peekaboo/world-code.js');
  for (const c of [original, patched]) {
    c.now = () => 10000;
    c.hasCustomItem = () => false;
    c.deathCorpse = c.runDeathScreen = c.fxTestAt = () => {};
  }
  original.grinDamageAt = 9500;
  patched.grinDamageAt.a = 9500;
  assert.equal(original.onAttemptKillPlayer('b'), 'preventDeath');
  assert.equal(patched.onAttemptKillPlayer('b'), undefined);
  assert.equal(patched.onAttemptKillPlayer('a'), 'preventDeath');
});

test('failed charm inventory write does not grant a save or consume cooldown', () => {
  const c = load('improvements/peekaboo/world-code.js');
  let item = { name:'Bone', amount:2, attributes:{customDisplayName:'Bone Charm'} }, fail = true;
  c.api.getItemSlot = (p,i) => i === 0 ? item : null;
  c.api.setItemSlot = (p,i,name,amount,attrs) => {
    if (fail) throw Error('inventory unavailable');
    item = name === 'Air' ? null : { name, amount, attributes:attrs };
  };
  c.now = () => 10000;
  c.fxTint = c.soundTry = c.dlg = c.tauntSend = c.deathCorpse = () => {};
  assert.equal(c.onAttemptKillPlayer('a','other'),undefined);
  assert.equal(c.charmAt.a,undefined);
  assert.equal(item.amount,2);
  fail = false;
  assert.equal(c.onAttemptKillPlayer('a','other'),'preventDeath');
  assert.equal(c.charmAt.a,10000);
  assert.equal(item.amount,1);
});

test('vendor stops and reports partial charge if a currency slot write throws', () => {
  const c = load('improvements/peekaboo/world-code.js');
  const slots = [ {name:'Gold Coin',amount:8}, {name:'Gold Coin',amount:7} ];
  const messages=[], refunds=[], goods=[];
  c.api.getItemSlot = (p,i) => slots[i] || null;
  c.api.setItemSlot = (p,i) => { if (i===1) throw Error('write failed'); slots[i]=null; };
  c.tauntSend = (p,msg) => messages.push(msg);
  c.tokenCount = () => 15;
  c.scareTokens = (p,n) => { refunds.push(n); return n; };
  c.giveItemSafe = (p,name,n) => { goods.push(name); return n; };
  c.vendorBought('a','v_arrows');
  assert.deepEqual(refunds,[8]);
  assert.deepEqual(goods,[]);
  assert.ok(messages.some(x=>x.includes('payment failed')));
});

test('failed partial-charge refund is reported instead of claimed as returned', () => {
  const c = load('improvements/peekaboo/world-code.js');
  const messages=[];
  c.tokenCount = () => 100;
  c.takeTokens = () => 8;
  c.scareTokens = () => 3;
  c.tauntSend = (p,msg) => messages.push(msg);
  c.vendorBought('a','v_arrows');
  assert.ok(messages.some(x=>x.includes('5 tokens could not be returned')));
});

test('partial item bundles are not reported as complete purchases', () => {
  for (const [key,failName,count] of [['v_arrows','Arrow',4],['v_iarmor','Iron Chestplate',0],['v_diamond','Diamond Helmet',0],['v_m1911','Ammo',5]]) {
    const c=load('improvements/peekaboo/world-code.js'), refunds=[], messages=[];
    c.tokenCount=()=>100000; c.takeTokens=(p,n)=>n; c.freeSlots=()=>20;
    c.giveItemSafe=(p,n,amt)=>n===failName ? count : amt;
    c.scareTokens=(p,n)=>{ refunds.push(n); return n; };
    c.tauntSend=(p,msg)=>messages.push(msg);
    c.vendorBought('a',key);
    assert.equal(refunds.length,1,key);
    assert.ok(messages.some(m=>m.includes('incomplete')),key);
    assert.equal(messages.some(m=>m.includes('bought ')),false,key);
  }
});

test('permanent upgrades reject duplicate purchases and storage failures', () => {
  for (const key of ['v_pspeed','v_pregen']) {
    const c=load('improvements/peekaboo/world-code.js'), refunds=[], messages=[];
    let charged=0;
    c.tokenCount=()=>100000; c.takeTokens=(p,n)=>{charged++;return n;};
    c.scareTokens=(p,n)=>{refunds.push(n);return n;};
    c.tauntSend=(p,msg)=>messages.push(msg);
    c.api.getPlayerDbValue=()=>1;
    c.vendorBought('a',key);
    assert.equal(charged,0,key);
    c.api.getPlayerDbValue=()=>null;
    c.api.setPlayerDbValue=()=>{throw Error('db unavailable');};
    c.vendorBought('a',key);
    assert.equal(charged,1,key);
    assert.equal(refunds.length,1,key);
    assert.ok(messages.some(m=>m.includes('could not be confirmed')),key);
  }
});

test('regen scheduling is idempotent and stale callbacks cannot revive a departed loop', () => {
  const c=load('improvements/peekaboo/world-code.js'), ends=[], jobs=[];
  c.api.applyEffect=(p,name,duration,opts)=>ends.push(opts.onEndCb);
  c.fxTestAt=(ms,fn)=>jobs.push(fn);
  c.halfRegenApply('a'); c.halfRegenApply('a');
  assert.equal(ends.length,1);
  ends[0](); ends[0]();
  assert.equal(jobs.length,1);
  c.onPlayerLeave('a');
  c.halfRegenApply('a');
  assert.equal(ends.length,2);
  jobs.shift()();
  assert.equal(ends.length,2);
  ends[1](); jobs.shift()();
  assert.equal(ends.length,3);
  c.onClose();
  ends[2]();
  assert.equal(jobs.length,0);
});

test('regen can be retried if applying the effect throws', () => {
  const c=load('improvements/peekaboo/world-code.js');
  c.api.applyEffect=()=>{throw Error('unavailable');};
  c.halfRegenApply('a');
  assert.equal(c.regenLoop.a,undefined);
  let calls=0; c.api.applyEffect=()=>{calls++;};
  c.halfRegenApply('a');
  assert.equal(calls,1);
});

test('admin panel cannot be claimed by the first caller or a matching display name', () => {
  const c=load('improvements/peekaboo/world-code.js');
  c.api.getEntityName=()=> 'L0nera'; c.api.getPlayerId=()=> 'attacker';
  c.api.getPlayerDbId=p=>p==='owner'?'owner-db':'attacker-db';
  assert.equal(c.adminOpen('attacker'),false);
  assert.equal(c.isAdmin('attacker'),false);
  c.ADMIN_DB_IDS.push('owner-db');
  assert.equal(c.isAdmin('owner'),true);
  assert.equal(c.isAdmin('attacker'),false);
  c.api.getPlayerDbId=()=>{throw Error('unavailable');};
  assert.equal(c.isAdmin('owner'),false);
});
