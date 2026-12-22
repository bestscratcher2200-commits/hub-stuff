// Characterization tests for pinned, imported code. These demonstrate observed
// behavior in Node mocks; they are not Bloxd integration or security tests.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..', 'github-repositories');
function load(relative, globals = {}) {
  const context = vm.createContext({api: {log() {}, now: () => 0}, ...globals});
  vm.runInContext(fs.readFileSync(path.join(root, relative), 'utf8'), context, {timeout: 1000});
  return context;
}
function run(context, text, timeout = 1000) { return vm.runInContext(text, context, {timeout}); }

test('task scheduler one-shot callback currently runs twice', () => {
  const c = load('timofeycacti/Bloxd-Task-Scheduler/World_Code.js');
  run(c, 'Schedules.length = 0; globalThis.runs = 0; csch.schedule(() => runs++); for (let i=0;i<30;i++) tick();');
  assert.equal(c.runs, 2);
});

test('event listener priority and once work in basic mock', () => {
  const c = load('kentaki65/bloxd-eventListener/code.js');
  run(c, `globalThis.seen=[]; globalThis.listener=new PlayerListener('p');
    listener.addEventListener('jump', () => seen.push('low'), {priority: 0});
    listener.addEventListener('jump', () => seen.push('high'), {priority: 3, once:true});
    onPlayerJump('p'); onPlayerJump('p');`);
  assert.deepEqual(Array.from(c.seen), ['high','low','low']);
});

test('event listener overwrites existing global callbacks and propagates listener exceptions', () => {
  const original = () => 'old';
  const c = load('kentaki65/bloxd-eventListener/code.js', {onPlayerJump: original});
  assert.notEqual(c.onPlayerJump, original);
  run(c, `globalThis.seen=[]; globalThis.listener=new PlayerListener('p');
    listener.addEventListener('jump', () => { throw Error('failed'); }, {priority:1});
    listener.addEventListener('jump', () => seen.push('later'));`);
  assert.throws(() => run(c, "onPlayerJump('p')"), /failed/);
  assert.equal(c.seen.length, 0);
});

test('throwing once listener is not removed and throws again', () => {
  const c = load('kentaki65/bloxd-eventListener/code.js');
  run(c, `globalThis.runs=0; globalThis.listener=new PlayerListener('p');
    listener.addEventListener('jump', () => { runs++; throw Error('failed'); }, {once:true});`);
  assert.throws(() => run(c, "onPlayerJump('p')"), /failed/);
  assert.throws(() => run(c, "onPlayerJump('p')"), /failed/);
  assert.equal(c.runs, 2);
});

test('event listener does not forward a listener return for potion prevention', () => {
  const c = load('kentaki65/bloxd-eventListener/code.js');
  run(c, `globalThis.listener=new PlayerListener('p');
    listener.addEventListener('effect', () => 'preventEffect');`);
  assert.equal(run(c, "onPlayerPotionEffect('p','q','Speed')"), undefined);
});

test('asyncChain zero-delay interval causes a non-terminating mocked tick', () => {
  const c = load('bulebrainbrand/bloxdio-asyncChain/code.js');
  run(c, 'globalThis.runs=0; setInterval(() => runs++, 0);');
  assert.throws(() => run(c, 'tick()', 50), /timed out/);
  assert.ok(c.runs > 1);
});

test('GlitchHunter scheduler can execute newly-added tasks in the same tick', () => {
  const c = load('GlitchHunterCoder/Bloxd-Async/src.js');
  run(c, `globalThis.runs=0;
    function* child() { runs++; if (runs < 100) TS.add(child); }
    TS.add(child); TS.tick();`);
  assert.equal(c.runs, 100);
});

test('PathSnap packed keys collide when a coordinate changes by 1024', () => {
  // Isolated expression mirrors src/maincode_ENG.js, not a game simulation.
  const key = (x,y,z) => (x & 1023) | ((y & 1023) << 10) | ((z & 1023) << 20);
  assert.equal(key(0,0,0), key(1024,0,0));
});

test('Bloxd-Async custom promise does not assimilate ordinary thenables', () => {
  const jobs = [];
  const sandbox = vm.createContext({ TS: { add: job => jobs.push(job) } });
  const src = fs.readFileSync(path.join(root, 'GlitchHunterCoder/Bloxd-Async/modules/CustomPromise.js'), 'utf8');
  vm.runInContext(src, sandbox);
  vm.runInContext(`
    globalThis.observed = null;
    Promise.resolve({then: resolve => resolve(42)}).then(v => { globalThis.observed = v; });
  `, sandbox);
  // The first job is the queueMicrotask generator; execute scheduled Promise handlers.
  while (jobs.some(job => typeof job === 'function')) {
    const index = jobs.findIndex(job => typeof job === 'function'); jobs.splice(index,1)[0]();
  }
  assert.equal(typeof sandbox.observed, 'object');
  assert.equal(typeof sandbox.observed.then, 'function');
});

test('Bloxd-Async queueMicrotask drops callbacks queued while flushing', () => {
  const jobs = [];
  const sandbox = vm.createContext({ TS: { add: job => jobs.push(job) } });
  const src = fs.readFileSync(path.join(root, 'GlitchHunterCoder/Bloxd-Async/modules/CustomPromise.js'), 'utf8');
  vm.runInContext(src, sandbox);
  vm.runInContext(`
    globalThis.events = [];
    queueMicrotask(() => { events.push('outer'); queueMicrotask(() => events.push('inner')); });
  `, sandbox);
  const runner=jobs[0]; runner.next(); runner.next();
  assert.deepEqual(Array.from(sandbox.events),['outer']);
});
