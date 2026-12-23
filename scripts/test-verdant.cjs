const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../user-projects/verdant-discovery/world-code.js'), 'utf8');
function world(db, opts = {}) {
  const api = { getPlayerIds: () => [], getLobbyDbValue: k => db.get(k) ?? null,
    setLobbyDbValue: (k,v) => { if (opts.fail && k.startsWith('vdf52_edit_edit_')) throw Error('full'); db.set(k,v); } };
  const c = vm.createContext({ api });
  new vm.Script(src).runInContext(c, { timeout: 5000 });
  return c;
}

test('protected edit ownership survives a fresh context across tile edges', () => {
  const db = new Map(), a = world(db);
  a.vRecordEdit(-1, 50, 8);
  const b = world(db);
  for (const [x,y,z] of [[-1,50,8],[0,50,8],[-2,50,8],[-1,51,8],[-1,49,8],[-1,50,9],[-1,50,7]])
    assert.equal(b.vEdited(x,y,z), true, `${x},${y},${z}`);
  assert.equal(b.vEdited(2,50,8),false);
});

test('edit ownership skips out-of-bounds neighbors and preserves in-bounds ones', () => {
  const db = new Map(), c = world(db);
  c.vRecordEdit(-1536,0,-1536);
  assert.equal(c.vEdited(-1536,0,-1536),true);
  assert.equal(c.vEdited(-1535,0,-1536),true);
  assert.equal(c.vEdited(-1536,1,-1536),true);
  assert.equal(c.vEdited(-1537,0,-1536),false);
  c.vRecordEdit(1535,150,1535);
  assert.equal(c.vEdited(1535,150,1535),true);
  assert.equal(c.vEdited(1536,150,1535),false);
  assert.equal(c.vEdited(1535,151,1535),false);
});

test('a failed ownership write prevents an edit rather than accepting it', () => {
  const c = world(new Map(), { fail: true });
  assert.equal(c.onPlayerAttemptChangeBlock('p',52001,30,-51999),'preventChange');
});

test('bitmap parser rejects representative damaged records', () => {
  const c = world(new Map());
  for (const bad of ['e3:B', 'e3:!', 'e4:AAAA', 'invalid']) assert.throws(() => c.vUnpackBits(bad));
});
