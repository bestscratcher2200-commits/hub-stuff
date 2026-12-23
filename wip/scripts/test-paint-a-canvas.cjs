const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function makeWorld(file) {
  let failSave = false, failRead = false, rawSave = null;
  const writes = [];
  const api = new Proxy({
    getPlayerIds: () => [], getEntityName: p => String(p), getPlayerDbId: p => 'db-' + p,
    getPlayerDbValue: () => { if (failRead) throw Error('read unavailable'); return rawSave; },
    setPlayerDbValue: (...a) => { if (failSave) throw Error('DB unavailable'); writes.push(a); },
  }, { get: (t, k) => k in t ? t[k] : () => undefined });
  const c = vm.createContext({ api });
  new vm.Script(fs.readFileSync(path.join(__dirname, '..', file), 'utf8')).runInContext(c, { timeout: 2000 });
  for (const f of ['fly','say','snd','tell','syncAll','lbRow']) c[f] = () => {};
  return { c, S: vm.runInContext('S', c), C: vm.runInContext('C', c), F: vm.runInContext('F', c), writes, setFail: v => { failSave = v; }, setFailRead: v => { failRead = v; }, setRaw: v => { rawSave = v; } };
}
const orig = 'user-projects/paint-a-canvas/world-code.js';
const fixed = 'improvements/paint-a-canvas/world-code.js';
function voting(w) {
  const { S } = w;
  S.phase = 'VOTE'; S.order = ['a']; S.players = { a: { plot: 0 } };
  S.voteList = ['a']; S.voteIdx = 0; S.curVotes = {}; S.sc = {}; S.best = {};
}

test('solo vote is counted, and SOLO_VOTE=false disables self-votes', () => {
  const o = makeWorld(orig); voting(o);
  assert.equal(o.c.vote('a', 5), true);
  o.c.finalizeVote(); assert.equal(o.S.sc.a, 0);
  const w = makeWorld(fixed); voting(w);
  assert.equal(w.c.vote('a', 5), true);
  w.c.finalizeVote(); assert.equal(w.S.sc.a, 5);
  voting(w); w.C.SOLO_VOTE = false;
  assert.equal(w.c.vote('a', 5), false);
  w.c.finalizeVote(); assert.equal(w.S.sc.a, 0);
  w.C.SOLO_VOTE = true;
  assert.equal(w.c.vote('a', 2.5), false);
});

test('queued repaint is clipped around fresh paint without dropping the rest', () => {
  const o = makeWorld(orig);
  o.S.rq = [[0,o.F,0,9,o.F,9,'White']]; o.S.rqi = 0;
  o.c.dropQueued(0,3,4,5,6);
  assert.equal(o.S.rq.length, 0); // Original drops the entire 100-cell repaint.
  const w = makeWorld(fixed), f = w.F;
  w.S.rq = [[0,f,0,9,f,9,'White'], [0,f+1,0,9,f+1,9,'Wall'], [20,f,20,21,f,21,'Other']]; w.S.rqi = 0;
  assert.equal(w.c.dropQueued(0, 3, 4, 5, 6), 1);
  const covered = new Set();
  for (const op of w.S.rq) {
    if (op[6] !== 'White') continue;
    for (let x=op[0]; x<=op[3]; x++) for (let z=op[2]; z<=op[5]; z++) {
      const k = x+','+z; assert.equal(covered.has(k), false); covered.add(k);
    }
  }
  assert.equal(covered.size, 91);
  for (let x=0; x<10; x++) for (let z=0; z<10; z++)
    assert.equal(covered.has(x+','+z), !(x>=3 && x<=5 && z>=4 && z<=6));
  assert.equal(w.S.rq.filter(op => op[6] === 'Wall').length, 1);
  assert.equal(w.S.rq.filter(op => op[6] === 'Other').length, 1);
  // A full overlap must remove the rectangle, not leave an empty queue operation.
  w.S.rq = [[0,f,0,1,f,1,'White']]; w.S.rqi = 0;
  w.c.dropQueued(0, 0, 0, 1, 1); assert.equal(w.S.rq.length, 0);
});

test('failed profile save remains marked for a throttled retry', () => {
  const w = makeWorld(fixed); w.S.players.p = { plot: 0 }; w.S.coins.p = 10; w.S.t = 10;
  w.c.profileOf('p'); w.setFail(true);
  assert.equal(w.c.saveProfile('p'), false);
  assert.equal(w.c.profileOf('p').want, 1);
  w.setFail(false); w.S.t = 12;
  assert.equal(w.c.saveProfile('p'), false);
  w.S.t = 15;
  assert.equal(w.c.saveProfile('p'), true);
  assert.equal(w.c.profileOf('p').want, 0);
  assert.equal(w.writes.length, 1);
});

test('clipping covers exactly the rectangle difference over varied overlaps', () => {
  const w = makeWorld(fixed), f = w.F;
  let seed = 0x13579bdf;
  function rnd(n) { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) % n; }
  for (let i = 0; i < 1500; i++) {
    const a=rnd(12)-6, b=a+rnd(8), c=rnd(12)-6, d=c+rnd(8);
    const x=rnd(16)-8, xx=x+rnd(8), z=rnd(16)-8, zz=z+rnd(8);
    w.S.rq = [[a,f,c,b,f,d,'White']]; w.S.rqi = 0;
    w.c.dropQueued(0,x,z,xx,zz);
    const got=new Set();
    for (const op of w.S.rq) for (let k=op[0]; k<=op[3]; k++) for (let j=op[2]; j<=op[5]; j++) {
      const key=k+','+j; assert.equal(got.has(key),false); got.add(key);
    }
    const expected=new Set();
    for (let k=a; k<=b; k++) for (let j=c; j<=d; j++)
      if (!(k>=x && k<=xx && j>=z && j<=zz)) expected.add(k+','+j);
    assert.deepEqual([...got].sort(),[...expected].sort(), `case ${i}`);
  }
});

test('unreadable or invalid profile is not replaced with a default save', () => {
  for (const bad of ['read-error', '{bad', 'null', '[]', '']) {
    const w = makeWorld(fixed), msgs=[];
    w.c.say = (p, text) => msgs.push(text);
    if (bad === 'read-error') w.setFailRead(true); else w.setRaw(bad);
    w.c.onPlayerJoin('p');
    assert.ok(msgs.some(x=>x.includes('could not be read')),bad);
    assert.equal(w.c.saveProfile('p',true),false,bad);
    assert.equal(w.writes.length,0,bad);
  }
});

test('rejoin retries a profile read after a transient error', () => {
  const w = makeWorld(fixed);
  w.setFailRead(true); w.c.onPlayerJoin('p');
  assert.equal(w.c.profileOf('p'),null);
  w.c.onPlayerLeave('p');
  w.setFailRead(false); w.setRaw(JSON.stringify({coins:42}));
  assert.equal(w.c.profileOf('p').coins,42);
});
