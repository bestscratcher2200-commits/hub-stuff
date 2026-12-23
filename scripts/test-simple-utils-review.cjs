const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..','github-repositories/owcer/simple-utils/utils');
function fencedAfter(file,marker){const text=fs.readFileSync(path.join(root,file),'utf8');const part=text.split(marker)[1];if(!part)throw Error('Missing marker');const hit=part.match(/```(?:js|javascript)\n([\s\S]*?)```/);if(!hit)throw Error('Missing code');return hit[1]}
function timerContext(){let now=0;class FakeDate extends Date{static now(){return now}};
 const context=vm.createContext({Date:FakeDate,api:{broadcastMessage:()=>{}}});
 vm.runInContext(fencedAfter('stp.md','Unminified:'),context,{timeout:1000});
 return {context,advance(){now+=50;context.tick()}};
}
test('stp loses a zero-delay timeout scheduled from another timeout',()=>{
 const {context,advance}=timerContext();vm.runInContext(`events=[];setTimeout(()=>{events.push('outer');setTimeout(()=>events.push('inner'),0)},0)`,context);
 for(let i=0;i<10;i++)advance();assert.deepEqual(Array.from(context.events),['outer']);
});
test('stp queueMicroTask accepts but never calls its callback',()=>{
 const {context,advance}=timerContext();vm.runInContext(`events=[];queueMicroTask(()=>events.push('called'))`,context);
 for(let i=0;i<10;i++)advance();assert.deepEqual(Array.from(context.events),[]);
});
test('sbr chunk precheck can miss an adjacent chunk when a region crosses a 32-block boundary',()=>{
 const probes=[];
 const context=vm.createContext({api:{isBlockInLoadedChunk:(x,y,z)=>{probes.push([x,y,z]);return x<32},getBlockId:()=>0},console});
 vm.runInContext(fencedAfter('sbr.md','sbr v1.5 (latest, recommended)'),context,{timeout:1000});
 const result=context.sbr.checkAndLoadChunks([31,0,0],[32,0,0]);
 assert.equal(result,true);assert.deepEqual(probes,[[31,0,0]]);
});
test('bta returns offsets from the scan origin, not absolute world coordinates',()=>{
 const source=fencedAfter('bta.md','world code:').split('//use like this:')[0];
 const c=vm.createContext({console,api:{isNearInterrupt:()=>false,isBlockInLoadedChunk:()=>true,getBlockId:()=>7}});vm.runInContext(source,c,{timeout:1000});
 vm.runInContext("result=null;bta([100,10,200],[100,10,200],false,false,value=>result=value)",c);
 for(let i=0;i<20 && !c.result;i++)c.bta.tick();
 assert.deepEqual(JSON.parse(JSON.stringify(c.result)),[[[0,0,0],[0,0,0],7]]);
});
