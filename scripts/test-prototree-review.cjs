const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
// Each experiment uses a fresh disposable VM global. This is characterization, not a security sandbox.
const source=fs.readFileSync('github-repositories/GlitchHunterCoder/Bloxd-ProtoTree/src.js','utf8');
function run(code){return JSON.parse(vm.runInNewContext(source+'\nJSON.stringify('+code+')',{}, {timeout:1000}))}
test('a nonconfigurable own global bypasses the prototype handler',()=>{assert.deepEqual(run(`(()=>{Date.now=()=>0;let R=Reflect;let events=[];Object.defineProperty(globalThis,'fixed',{value:7,configurable:false});new Realm({get(t,k,r){events.push(String(k));return R.get(t,k,r)}});let n=fixed;return [n,events]})()`),[7,[]])});
test('lexical names also bypass the global prototype handler',()=>{assert.deepEqual(run(`(()=>{Date.now=()=>0;let R=Reflect;let events=[];let lexical=7;new Realm({get(t,k,r){events.push(String(k));return R.get(t,k,r)}});let n=lexical;return [n,events]})()`),[7,[]])});
test('empty travel hides ordinary global functions in this VM',()=>{assert.deepEqual(run(`(()=>{Date.now=()=>0;new Realm({});return [typeof Math,typeof Date]})()`),['undefined','undefined'])});
test('boot branch hides initial lookup until a Date lookup clears it',()=>{assert.deepEqual(run(`(()=>{Date.now=()=>100;let R=Reflect;new Realm({get(t,k,r){return R.get(t,k,r)}});let a=typeof Math,b=typeof Date,c=typeof Math;return [a,b,c]})()`),['undefined','undefined','object'])});
test('wrapping a primitive result throws from Proxy construction',()=>{assert.equal(run(`(()=>{Date.now=()=>0;new Realm({get(t,k,r){Realm.wrap=true;return 5}});try{globalThis.Math}catch(e){return e.name}})()`),'TypeError')});
