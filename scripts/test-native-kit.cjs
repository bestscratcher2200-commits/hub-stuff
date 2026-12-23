const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function world(variant){
 const filename=variant?'improvements/native-kit/src.js':'github-repositories/GlitchHunterCoder/Bloxd-NativeKit/src.js';
 const logs=[];const c=vm.createContext({api:{broadcastMessage:(...a)=>logs.push(a)}});vm.runInContext(fs.readFileSync(filename,'utf8'),c);return {c,logs};
}
test('converted number methods and statics are functions rather than descriptor objects',()=>{
 const a=world(false),b=world(true);
 assert.equal(vm.runInContext('typeof createNative(convertNative(Number)).isFinite',a.c),'object');
 assert.equal(vm.runInContext('let N=createNative(convertNative(Number)); N.isFinite(3) && N(4).toFixed(2)==="4.00" && N.MAX_VALUE===Number.MAX_VALUE',b.c),true);
});
test('default conversions and prototype overrides work',()=>{
 const {c}=world(true);
 assert.equal(vm.runInContext(`let N=createNative(convertNative(Number)); let n=N(10); n+5`,c),15);
 assert.equal(vm.runInContext(`N.prototype.valueOf=function(){return this[N.DATA]*2}; n+5`,c),25);
 assert.equal(vm.runInContext(`N.prototype.toString=function(){return 'N='+this[N.DATA]}; String(n)`,c),'N=10');
});
test('custom string methods forward to unboxed data and user methods remain editable',()=>{
 const {c}=world(true);
 assert.equal(vm.runInContext(`let b=convertNative(String);b.proto.shout=function(){return this[S.DATA]+'!'};let S=createNative(b), x=S('hello');x.slice(1,4)+' '+x.shout()`,c),'ell hello!');
});
test('wrappers validate receivers and native errors do not broadcast stack traces',()=>{
 const {c,logs}=world(true);
 assert.equal(vm.runInContext(`let N=createNative(convertNative(Number));try{N.prototype.toFixed.call({},2);false}catch(e){e instanceof TypeError}`,c),true);
 assert.equal(vm.runInContext(`try{createNative({proto:Object.defineProperty({},'constructor',{value:1,configurable:false})});false}catch(e){e instanceof TypeError}`,c),true);
 assert.equal(logs.length,0);
});
test('constructors preserve explicit prototype and static descriptors',()=>{
 const {c}=world(true);
 assert.equal(vm.runInContext(`let p={get twice(){return this[T.DATA]*2}},s={};Object.defineProperty(s,'fixed',{value:7,enumerable:false});let T=createNative({coerce:Number,proto:p,static:s});T(3).twice===6 && T.fixed===7 && !Object.keys(T).includes('fixed')`,c),true);
});
