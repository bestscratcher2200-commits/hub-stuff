// Uses the upstream simulated Bloxd harness. Not an in-game test.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lobby} from '../github-repositories/Souls-equal/Tsunami-Game/tests/map-harness.js';
const load = file => readFileSync(new URL('../tsunami-test-course/'+file,import.meta.url),'utf8');

test('floor block refuses to write while a sampled chunk is unloaded',()=>{
 const h=lobby(),rects=[],probes=[];
 h.api.isBlockInLoadedChunk=(x,y,z)=>{probes.push([x,y,z]);return x!==0||z!==32};
 h.api.setBlockRect=(...args)=>rects.push(args);
 h.block(load('02-build-floor-code-block.js'));
 assert.equal(rects.length,0); assert.equal(probes.length,6);
 assert.ok(h.args('broadcastMessage')[0][0].includes('not loaded'));
});
test('floor builder writes only specified area, in bounded rectangles',()=>{
 const h=lobby(),rects=[];h.api.isBlockInLoadedChunk=()=>true;h.api.setBlockRect=(...args)=>rects.push(args);
 h.block(load('02-build-floor-code-block.js'));assert.equal(rects.length,9);
 let count=0;for(const [a,b,type] of rects){const n=(b[0]-a[0]+1)*(b[1]-a[1]+1)*(b[2]-a[2]+1);assert.ok(n<=360);count+=n;assert.deepEqual(Array.from(a).slice(0,2),[-10,-5]);assert.equal(b[0],30);assert.equal(b[1],-5);assert.equal(type,'Stone');}assert.equal(count,2665);
});
test('wave and cleanup blocks operate with the actual imported F8 bundle',()=>{
 const h=lobby();h.add('p',[0,-4,5]);h.block(load('03-wave-code-block.js'));h.ticks(2);
 assert.deepEqual(h.args('attemptSpawnMob').map(a=>a.slice(1,4)),[[0,-4,60],[20,-4,60]]);
 assert.equal(h.status().waveCarriers,2);h.block(load('04-clear-waves-code-block.js'));assert.equal(h.status().waveCarriers,0);
});
test('wave helper reports missing World Code',()=>{
 const h=lobby();h.block('generateWave=undefined');h.block(load('03-wave-code-block.js'));assert.ok(h.args('broadcastMessage')[0][0].includes('Install'));
});
