import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const harness=fs.readFileSync('github-repositories/Souls-equal/Eldoria/tests/support/harness.js','utf8')
 .replace(/const ROOT = .*;/,`const ROOT = ${JSON.stringify(process.cwd())};`)
 .replace(/export const BUNDLE_PATH = .*;/,`export const BUNDLE_PATH = ${JSON.stringify(path.resolve('improvements/eldoria/world-code/worldCode.js'))};`);
const {createServer}=await import('data:text/javascript;base64,'+Buffer.from(harness).toString('base64'));

test('invalid records are preserved across forced saves and warn the player',()=>{
 for(const bad of ['{not json','', '[]','null']) {
  const s=createServer();s.db.set('1|EldoriaData',bad);s.join(1);s.tick();s.command(1,'eld class knight');s.sandbox.doPeriodicSave();s.leave(1);
  assert.equal(s.db.get('1|EldoriaData'),bad);assert.match(s.allText(1),/saving is disabled/i);
 }
});
test('thrown reads block saving until a clean rejoin',()=>{
 const s=createServer(), existing=JSON.stringify({name:'Known',level:13});s.db.set('1|EldoriaData',existing);
 const api=s.sandbox.api,read=api.getPlayerDbValue;api.getPlayerDbValue=()=>{throw Error('unavailable');};
 s.join(1);s.tick();s.command(1,'eld class knight');s.sandbox.doPeriodicSave();s.leave(1);
 assert.equal(s.db.get('1|EldoriaData'),existing);assert.match(s.allText(1),/saving is disabled/i);
 api.getPlayerDbValue=read;s.join(1);s.sandbox.doPeriodicSave();assert.equal(s.savedCharacter(1).level,13);
});
test('a failed periodic write is retried on the next periodic save',()=>{
 const s=createServer();s.join(1);s.tick();
 const api=s.sandbox.api,write=api.setPlayerDbValue;let failures=0;
 api.setPlayerDbValue=(...args)=>{if(args[1]==='EldoriaData' && failures++===0)throw Error('unavailable');return write(...args);};
 s.command(1,'eld class archer');
 s.sandbox.doPeriodicSave();assert.equal(s.savedCharacter(1).class,null);
 s.sandbox.doPeriodicSave();assert.equal(s.savedCharacter(1).class,'archer');
});

test('a failed timed save keeps dirty state for the next nonforced retry',()=>{
 const s=createServer();s.join(1);s.tick();
 const api=s.sandbox.api,write=api.setPlayerDbValue;let calls=0;
 api.setPlayerDbValue=(...args)=>{if(args[1]==='EldoriaData' && calls++===0)throw Error('unavailable');return write(...args);};
 s.command(1,'eld class archer');s.tick(305);
 assert.equal(calls,1);assert.equal(s.savedCharacter(1).class,null);
 s.tick(305);assert.equal(s.savedCharacter(1).class,'archer');
});
