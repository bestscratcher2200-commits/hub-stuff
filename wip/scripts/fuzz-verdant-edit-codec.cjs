// Deterministic in-memory characterization of the supplied Verdant edit bitmap.
// Usage: node scripts/fuzz-verdant-edit-codec.cjs <seconds> <report.json>
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const seconds = Number(process.argv[2] || 60);
const out = process.argv[3];
if (!Number.isFinite(seconds) || seconds <= 0 || !out) throw Error('provide positive seconds and a report path');
const db = new Map();
const api = {
  getPlayerIds: () => [],
  getLobbyDbValue: key => db.get(key) ?? null,
  setLobbyDbValue: (key, value) => db.set(key, value),
};
const code = fs.readFileSync(path.join(__dirname, '../user-projects/verdant-discovery/world-code.js'), 'utf8');
const ctx = vm.createContext({ api });
new vm.Script(code).runInContext(ctx, { timeout: 5000 });
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
let seed = 0x5a17c0de;
function rand() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed >>> 0; }
const size = 64 * 151, len = Math.ceil(size / 6);
const started = Date.now();
let count = 0, sparse = 0, dense = 0, editChecks = 0, nextLog = started + 60000;
let failure = null;
try {
  while (Date.now() - started < seconds * 1000) {
    const vals = new Uint8Array(len);
    const mode = count % 6;
    if (mode === 0) { /* empty */ }
    else if (mode === 1) { vals.fill(63); }
    else if (mode === 2) { for (let i = 0; i < 1 + rand() % 30; i++) { const bit = rand() % size; vals[Math.floor(bit / 6)] |= 1 << (bit % 6); } }
    else if (mode === 3) { for (let i = 0; i < len; i++) vals[i] = rand() & 63; }
    else if (mode === 4) { const start = rand() % size, end = Math.min(size, start + rand() % 2000); for (let b = start; b < end; b++) vals[Math.floor(b / 6)] |= 1 << (b % 6); }
    else { for (let b = rand() % 4; b < size; b += 3 + rand() % 50) vals[Math.floor(b / 6)] |= 1 << (b % 6); }
    vals[len - 1] &= (1 << (size % 6)) - 1;
    let raw = ''; for (const v of vals) raw += chars[v];
    const packed = ctx.vPackBits(raw);
    const unpacked = ctx.vUnpackBits(packed);
    assert.equal(unpacked, raw, `bitmap mismatch at case ${count}`);
    if (packed.startsWith('e3:')) sparse++; else if (packed.startsWith('e4:')) dense++; else throw Error('unexpected prefix');
    if (count % 100 === 0) {
      const x = (rand() % 3020) - 1510, z = (rand() % 3020) - 1510, y = 1 + rand() % 149;
      ctx.vRecordEdit(x, y, z);
      for (const [dx,dy,dz] of [[0,0,0],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])
        assert.equal(ctx.vEdited(x+dx,y+dy,z+dz), true, `missing edit at case ${count}`);
      editChecks++;
    }
    count++;
    if (Date.now() >= nextLog) { console.log(JSON.stringify({ seconds: (Date.now()-started)/1000, count, sparse, dense, editChecks })); nextLog += 60000; }
  }
} catch (e) { failure = e.stack || String(e); }
const result = { test: 'Verdant edit bitmap roundtrip and neighbor ownership under an in-memory database mock', source: 'user-projects/verdant-discovery/world-code.js', seed: '0x5a17c0de', requestedSeconds: seconds, elapsedSeconds: (Date.now() - started) / 1000, cases: count, sparse, dense, editChecks, failure, limitations: 'No Bloxd runtime, real database size limits, interruption timing, concurrency, terrain writes, or live-game behavior were tested.' };
fs.writeFileSync(out, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result));
if (failure) process.exitCode = 1;
