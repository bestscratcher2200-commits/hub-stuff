const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '../improvements/mine-for-upgrades/world-code.js'), 'utf8');
function makeWorld() {
  let held = null;
  let failRead = false;
  const saved = new Map();
  const messages = [];
  const options = new Map();
  const effects = [];
  const shopItems = [];
  const api = new Proxy({
    createShopItemForPlayer: (...args) => shopItems.push(args),
    getPlayerIds: () => [],
    getHeldItem: () => held,
    getPlayerDbValue: (p, key) => { if (failRead) throw Error('database unavailable'); return saved.get(`${p}:${key}`) ?? null; },
    sendMessage: (...args) => messages.push(args),
    setPlayerDbValue: (p, key, value) => saved.set(`${p}:${key}`, value),
    setClientOption: (p, key, value) => options.set(`${p}:${key}`, value),
    applyEffect: (...args) => effects.push(['apply', ...args]),
    removeEffect: (...args) => effects.push(['remove', ...args]),
  }, { get: (target, key) => key in target ? target[key] : () => undefined });
  const ctx = vm.createContext({ api });
  new vm.Script(source).runInContext(ctx, { timeout: 2000 });
  return { ctx, saved, options, effects, shopItems, messages, setHeld: v => { held = v; }, setFailRead: v => { failRead = v; } };
}

test('bootstrap exposes callbacks and progress functions', () => {
  const { ctx } = makeWorld();
  assert.equal(typeof ctx.tick, 'function');
  assert.equal(typeof ctx.onPlayerJoin, 'function');
  assert.equal(ctx.blocksForNextPoint('p'), 20);
  assert.equal(ctx.makeBlockBar(5, 10, 4), '██░░');
});

test('save and load migrate legacy Dig only when Haste is absent', () => {
  const { ctx, saved } = makeWorld();
  saved.set('p:mineForUpgrades', JSON.stringify({ level: 5, lv: { Dig: 7 } }));
  ctx.load('p');
  assert.equal(ctx.st('p').lv.Haste, 7);
  assert.equal(ctx.blocksForNextPoint('p'), 28);
  ctx.save('p');
  assert.equal(JSON.parse(saved.get('p:mineForUpgrades')).lv.Haste, 7);
  saved.set('q:mineForUpgrades', JSON.stringify({ lv: { Dig: 7, Haste: 2 } }));
  ctx.load('q');
  assert.equal(ctx.st('q').lv.Haste, 2);
});

test('stats apply haste and regen without undefined variable stopping effect processing', () => {
  const { ctx, options, effects } = makeWorld();
  const state = ctx.st('p');
  state.lv.Haste = 6;
  state.lv.Regen = 1;
  ctx.applyStats('p');
  assert.equal(options.get('p:ttbMultiplier'), 0.91);
  assert.ok(effects.some(e => e[0] === 'apply' && e[2] === 'Health Regen'));
  assert.ok(effects.some(e => e[0] === 'apply' && e[2] === 'Haste'));
});

test('only the spectral staff gets the spectral mining speed', () => {
  const { ctx, setHeld, options } = makeWorld();
  setHeld('Astral Staff');
  assert.equal(ctx.heldToolInfo('p').mult, 6);
  ctx.applyStats('p');
  assert.equal(options.get('p:ttbMultiplier'), 1);
  setHeld('Spectral Staff');
  ctx.applyStats('p');
  assert.equal(options.get('p:ttbMultiplier'), 0.04);
});

test('refund dropdown matches the actual bulk refund calculation', () => {
  const { ctx, shopItems } = makeWorld();
  ctx.st('p').lv.Health = 8;
  ctx.refreshShop('p');
  const row = shopItems.find(v => v[0] === 'p' && v[1] === 'remove' && v[2] === 'Health');
  assert.ok(row);
  const costs = Object.fromEntries(row[3].userInput.dropdownOptions.map(o => [o.option, o.cost]));
  assert.equal(costs['-1'], -1);
  assert.equal(costs['-5'], -7);
  assert.equal(costs['-10'], -11);
  assert.equal(costs['-all'], -11);
});

test('read errors and malformed saves never get overwritten by defaults', () => {
  const w = makeWorld(), key = 'p:mineForUpgrades';
  const original = JSON.stringify({level:40, pts:12, lv:{Haste:3}});
  w.saved.set(key, original);
  w.setFailRead(true);
  assert.equal(w.ctx.load('p'), false);
  w.ctx.st('p').pts = 99;
  assert.equal(w.ctx.save('p'), false);
  assert.equal(w.saved.get(key), original);
  w.setFailRead(false);
  w.saved.set(key,'not-json');
  assert.equal(w.ctx.load('p'), false);
  assert.equal(w.ctx.save('p'), false);
  assert.equal(w.saved.get(key), 'not-json');
  w.saved.set(key, original);
  assert.equal(w.ctx.load('p'), true);
  assert.equal(w.ctx.st('p').level, 40);
  assert.equal(w.ctx.save('p'), true);
});

test('saved aura and curse preferences remain disabled on join', () => {
  const w = makeWorld();
  w.saved.set('p:mineForUpgrades',JSON.stringify({auraActive:false,curseEnabled:false,lv:{Curse:1}}));
  w.ctx.onPlayerJoin('p');
  assert.equal(w.ctx.st('p').auraActive,false);
  assert.equal(w.ctx.st('p').curseEnabled,false);
  w.ctx.save('p');
  assert.equal(JSON.parse(w.saved.get('p:mineForUpgrades')).curseEnabled,false);
});

test('join warns and blocks saves when progress cannot be read', () => {
  const w = makeWorld(); w.setFailRead(true);
  w.ctx.onPlayerJoin('p');
  assert.ok(w.messages.some(m => String(m[1]).includes('could not be read')));
  w.ctx.st('p');
  assert.equal(w.ctx.save('p'),false);
});
