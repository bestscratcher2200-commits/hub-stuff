// Requires TypeScript in NODE_PATH. A mock characterization, not a game test.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '..', 'github-repositories/KingCobraTheGreat/cutscenes/cutscenes.ts'), 'utf8');
const js = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS}}).outputText;
function setup() {
  const calls = [], timers = [];
  const context = vm.createContext({exports:{}, api:{setClientOption: (...args) => calls.push(args)}, require:(name) => {
    if (name === '@plugins/helpers') return {setTimeout: (fn, delay) => timers.push({fn, delay})};
    throw Error('Unexpected import: ' + name);
  }});
  vm.runInContext(js, context, {timeout: 1000});
  return {create: context.exports.createCutscene, calls, timers};
}
const frame = ms => ({moveTime: ms, camPos: [0, 1, 2]});
const transition = {in:200, out:200, hold:0};
test('zero transition hold is replaced by 200 in generated camera options', () => {
  const {create,calls} = setup();
  create('p', [frame(100)], transition);
  assert.equal(calls[0][2].transition.holdMs, 200);
});
test('an older cutscene timer resets the camera during a newer cutscene', () => {
  const {create,calls,timers} = setup();
  create('p', [frame(100)], transition);
  create('p', [frame(10000)], transition);
  timers[0].fn();
  assert.deepEqual(calls.map(call => call[2].mode), ['path','path','default']);
});
