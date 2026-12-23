const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function load(variant){const c=vm.createContext({});let f=variant?'improvements/infinite-memory/src.js':'github-repositories/GlitchHunterCoder/Bloxd-InfiniteMemory/src.js';new vm.Script(fs.readFileSync(f,'utf8')).runInContext(c);return c.IM;}
test('original cell addresses alias at large integers; variant distinguishes them',()=>{
 for(const variant of [false,true]){
  const m=load(variant),one='0'.repeat(63)+'1',two='0'.repeat(62)+'10';
  m.write(1000000,one);m.write(1000001,two);
  assert.equal(m.read(1000000),variant?one:two);assert.equal(m.read(1000001),two);
 }
});
test('original normalizes NaN bit patterns; variant stores raw 64 bits',()=>{
 const bits='0111111111110000000000000000000000000000000000000000000000000001';
 for(const variant of [false,true]){const m=load(variant);m.write(0,bits);assert.equal(m.read(0)===bits,variant);}
});
test('high bit indexes do not wrap to zero',()=>{
 const m=load(true);m.bitWrite(0,8,'10101010');m.bitWrite(2**32,8,'11110000');
 assert.equal(m.bitRead(0,8),'10101010');assert.equal(m.bitRead(2**32,8),'11110000');
});
test('cross-cell writes match independent string model in 5000 cases',()=>{
 const m=load(true),model=Array(1024).fill('0');let seed=0x12f42abc;
 function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
 for(let i=0;i<5000;i++){
  const start=rnd(900),n=1+rnd(124),value=Array.from({length:n},()=>String(rnd(2))).join('');
  m.bitWrite(start,n,value);for(let k=0;k<n;k++)model[start+k]=value[k];
  const a=rnd(900),len=1+rnd(124);assert.equal(m.bitRead(a,len),model.slice(a,a+len).join(''));
 }
 assert.equal(m.bitRead(0,1024),model.join(''));
});
test('range and allocation errors occur before a multi-cell write mutates memory',()=>{
 const m=load(true);m.MAX_LIVE_CELLS=1;m.write(0,'1');
 assert.throws(()=>m.bitWrite(63,2,'11'),/limit/);assert.equal(m.read(0),'0'.repeat(63)+'1');
 assert.throws(()=>m.bitRead(-1,1),/range/);assert.throws(()=>m.bitRead(0,1048577),/range/);
 assert.throws(()=>m.write(2**28,'1'),/address/);assert.throws(()=>m.write(1,'abc'),/binary/);
 m.write(0,'0');assert.equal(m.mem.size,0);
});
test('numeric conversion preserves standard float bit patterns',()=>{
 const m=load(true);for(const x of [0,-0,1,-1,Math.PI,Infinity,-Infinity])assert.ok(Object.is(m.binToNum(m.numToBin(x)),x));
});
