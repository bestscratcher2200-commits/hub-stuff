const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function world(variant){
 const file=variant?'improvements/event-listener/code.js':'github-repositories/kentaki65/bloxd-eventListener/code.js';
 const c=vm.createContext({api:{log(){}}});
 new vm.Script(fs.readFileSync(file,'utf8')+'\nglobalThis.makePlayer=id=>new PlayerListener(id);').runInContext(c);
 return c;
}
test('original blocks unhandled commands; variant returns undefined',()=>{
 const a=world(false),b=world(true);assert.equal(a.playerCommand('p','spawn'),false);
 assert.equal(b.playerCommand('p','spawn'),undefined);
 const p=b.makePlayer('p');p.addEventListener('command',e=>{if(e.cmd==='demo') e.trueCommand=true;});
 assert.equal(b.playerCommand('p','demo'),true);assert.equal(b.playerCommand('p','spawn'),undefined);
});
test('original skips attempted-death listeners for unknown attackers',()=>{
 for(const v of [false,true]) {
  const c=world(v),p=c.makePlayer('p');let calls=0;p.addEventListener('attemptDeath',e=>{calls++;e.preventDeath=true;});
  const result=c.onAttemptKillPlayer('p',undefined);
  assert.equal(calls,v?1:0);assert.equal(result,v?'preventDeath':undefined);
 }
});
test('once listeners are removed before recursive dispatch',()=>{
 const c=world(true),p=c.makePlayer('p');let n=0;
 p.addEventListener('jump',()=>{n++;if(n<3)c.onPlayerJump('p');},{once:true});
 c.onPlayerJump('p');assert.equal(n,1);
});
test('listener mutations do not skip remaining listeners or execute additions early',()=>{
 const c=world(true),p=c.makePlayer('p'),calls=[];
 function first(){calls.push('first');p.removeEventListener('jump',first);p.addEventListener('jump',late);}
 function second(){calls.push('second');}function late(){calls.push('late');}
 p.addEventListener('jump',first);p.addEventListener('jump',second);c.onPlayerJump('p');
 assert.deepEqual(calls,['first','second']);c.onPlayerJump('p');
 assert.deepEqual(calls,['first','second','second','late']);
});
test('destroying an old listener does not delete a replacement for the same player',()=>{
 const c=world(true),old=c.makePlayer('p'),current=c.makePlayer('p');let n=0;
 current.addEventListener('jump',()=>n++);old.destroy();c.onPlayerJump('p');assert.equal(n,1);
});
test('allow-by-default handlers return undefined and explicit prevention survives',()=>{
 const c=world(true),p=c.makePlayer('p');
 assert.equal(c.onPlayerAttemptCraft('p','Stone',0,1),undefined);
 assert.equal(c.onPlayerAttemptOpenChest('p',0,0,0,false,false),undefined);
 assert.equal(c.onPlayerAttemptSpawnMob('p','Cow',0,0,0),undefined);
 assert.equal(c.onPlayerDropItem('p',0,0,0,'Stone',1,0),undefined);
 p.addEventListener('craft',e=>e.preventCraft=true);
 assert.equal(c.onPlayerAttemptCraft('p','Stone',0,1),'preventCraft');
});

test('default chat is not suppressed; listeners can still suppress or prefix',()=>{
 const a=world(false),b=world(true);
 assert.equal(a.onPlayerChat('p','hi','global'),null);
 assert.equal(b.onPlayerChat('p','hi','global'),undefined);
 const p=b.makePlayer('p');p.addEventListener('chat',e=>{if(e.message==='private')e.isBroadcast=false;else if(e.message==='hello')e.prefix='[Hi]';});
 assert.equal(b.onPlayerChat('p','private','global'),false);
 assert.equal(b.onPlayerChat('p','hello','global'),'[Hi]');
});
