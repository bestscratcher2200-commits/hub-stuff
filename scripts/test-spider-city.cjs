const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function makeWorld(file, item) {
  const given = [];
  const api = new Proxy({
    getPlayerIds: () => [],
    getInventoryItemAmount: () => 1,
    getItemSlot: (p, i) => i === 0 ? item : null,
    getSelectedInventorySlotI: () => 0,
    giveItem: (p, name, amount, attributes) => { given.push({ name, attributes }); return amount; }
  }, { get: (target, key) => key in target ? target[key] : () => undefined });
  const c = vm.createContext({ api });
  new vm.Script(fs.readFileSync(path.join(__dirname, '..', file), 'utf8')).runInContext(c, { timeout: 2000 });
  return { c, given };
}

test('tagged renamed tool is recognized consistently and not given twice', () => {
  const item = { name: 'Stick', attributes: { customDisplayName: 'My Slinger', customAttributes: { webTool: 'slinger' } } };
  const original = makeWorld('user-projects/spider-city/world-code.js', item);
  assert.equal(original.c.held('p'), 'slinger');
  assert.equal(original.c.ownsTool('p', 'slinger'), false);
  const { c, given } = makeWorld('improvements/spider-city/world-code.js', item);
  assert.equal(c.held('p'), 'slinger');
  assert.equal(c.ownsTool('p', 'slinger'), true);
  c.ensureTools('p');
  assert.equal(given.some(g => g.attributes.customAttributes.webTool === 'slinger'), false);
  assert.equal(given.length, 7);
});

test('a tag on the wrong base item is not accepted', () => {
  const item = { name: 'Diamond', attributes: { customAttributes: { webTool: 'slinger' } } };
  const { c } = makeWorld('improvements/spider-city/world-code.js', item);
  assert.equal(c.held('p'), null);
  assert.equal(c.ownsTool('p', 'slinger'), false);
});

test('lasso refuses a target when line of sight crosses unloaded terrain', () => {
  const o = makeWorld('user-projects/spider-city/world-code.js', null).c;
  const c = makeWorld('improvements/spider-city/world-code.js', null).c;
  for (const w of [o,c]) {
    w.api.getPlayerIds = () => ['a','b'];
    w.alive = () => true;
    w.playerPos = p => p === 'b' ? [10,0,0] : [0,0,0];
    w.ray = (from,dir,dist,diag) => { if (diag) diag.unloaded = true; return null; };
  }
  const f={from:[0,1,0],dir:[1,0,0]};
  assert.equal(o.lassoTarget('a', f).id, 'b');
  assert.equal(c.lassoTarget('a', f), null);
  c.ray = () => null;
  assert.equal(c.lassoTarget('a', f).id, 'b');
});

test('attached lasso detaches when line of sight becomes unloaded', () => {
  const c = makeWorld('improvements/spider-city/world-code.js', null).c;
  let detached = false;
  c.alive = () => true;
  c.playerPos = p => p === 'b' ? [10,0,0] : [0,0,0];
  c.moveMesh = () => {};
  c.detach = () => { detached = true; };
  c.ray = (from,dir,dist,diag) => { diag.unloaded = true; return null; };
  c.lassoTick('a', { victim: 'b', age: 2, mesh: null });
  assert.equal(detached, true);
});

test('projectile does not travel past a reported unloaded chunk', () => {
  const o = makeWorld('user-projects/spider-city/world-code.js', null).c;
  const c = makeWorld('improvements/spider-city/world-code.js', null).c;
  for (const w of [o,c]) {
    w.ray = (from,dir,dist,diag) => { diag.unloaded = true; return null; };
    w.moveMesh = () => {};
  }
  const a={age:0,tip:[0,0,0],dir:[1,0,0],speed:9}, b={age:0,tip:[0,0,0],dir:[1,0,0],speed:9};
  o.stepProjectile(a); c.stepProjectile(b);
  assert.deepEqual(Array.from(a.tip),[9,0,0]);
  assert.deepEqual(Array.from(b.tip),[0,0,0]);
  assert.equal(b.unloaded,true);
});

test('spawn armor keeps occupied and unreadable slots untouched', () => {
  const {c,given} = makeWorld('improvements/spider-city/world-code.js', null);
  const writes=[];
  c.api.getItemSlot = (p,i) => {
    if (i === 46) return {name:'Diamond Helmet',amount:null,attributes:{}};
    if (i === 47) throw Error('read failed');
    return null;
  };
  c.api.setItemSlot = (...a) => writes.push(a);
  c.equipSpawnArmor('p');
  assert.equal(writes.some(v => v[1] === 46 || v[1] === 47),false);
  assert.equal(writes.length,3);
  assert.equal(given.length,0);
});

test('failed healing does not consume the Webheart cooldown', () => {
  const {c} = makeWorld('improvements/spider-city/world-code.js', null);
  c.alive=()=>true; c.api.getHealth=()=>50; c.getOpt=()=>100;
  c.api.applyHealthChange=()=>{throw Error('unavailable');};
  c.useHealing('p');
  assert.equal(c.lastHeal.p,undefined);
  assert.equal(c.healing.p,undefined);
  c.api.applyHealthChange=()=>false;
  c.useHealing('p'); assert.equal(c.lastHeal.p,undefined);
  c.api.applyHealthChange=()=>true;
  c.useHealing('p'); assert.equal(c.lastHeal.p,0);
});

test('Webheart uses integer, non-overhealing native changes', () => {
  const {c} = makeWorld('improvements/spider-city/world-code.js', null);
  c.getOpt=()=>100; c.api.getHealth=()=>95.2;
  let added=0; c.api.applyHealthChange=(p,n)=>{added=n;return true;};
  assert.equal(c.healAmount('p',20),4);
  assert.equal(added,4);
  c.api.getHealth=()=>99.5;
  assert.equal(c.healAmount('p',20),0);
});

test('notified block changes remove web ownership before later expiry', () => {
  const {c} = makeWorld('improvements/spider-city/world-code.js', null);
  c.cobwebs.push({pos:[1,2,3],at:0},{pos:[4,5,6],at:0});
  c.onPlayerChangeBlock('p',1,2,3,'Cobweb','Air');
  assert.equal(c.cobwebs.length,1);
  assert.deepEqual(Array.from(c.cobwebs[0].pos),[4,5,6]);
  c.onWorldChangeBlock(4,5,6,'Cobweb','Air',null);
  assert.equal(c.cobwebs.length,0);
});

test('DDA handles axis-aligned, boundary, range and tie cases deterministically', () => {
  const {c}=makeWorld('improvements/spider-city/world-code.js',null);
  const cells=new Set(); c.api.getBlock=(x,y,z)=>cells.has(`${x},${y},${z}`)?'Stone':'Air';
  cells.add('2,0,0');
  assert.equal(c.ray([0.5,0.5,0.5],[1,0,0],1.4,{}),null);
  const x=c.ray([0.5,0.5,0.5],[1,0,0],1.5,{});
  assert.deepEqual(Array.from(x.pos),[2,0,0]); assert.equal(x.dist,1.5);
  assert.deepEqual(Array.from(x.normal),[-1,0,0]);
  assert.equal(c.ray([0,0,0],[0,0,0],5,{}),null);
  cells.clear(); cells.add('-1,0,0');
  const boundary=c.ray([0,0.5,0.5],[-1,0,0],1,{});
  assert.equal(boundary.dist,0); assert.deepEqual(Array.from(boundary.pos),[-1,0,0]);
  cells.clear(); cells.add('1,0,0'); cells.add('1,1,0');
  const diagonal=c.ray([0.5,0.5,0.5],[Math.SQRT1_2,Math.SQRT1_2,0],3,{});
  assert.deepEqual(Array.from(diagonal.pos),[1,0,0]); // X wins exact ties
});
