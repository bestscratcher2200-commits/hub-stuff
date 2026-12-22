// Characterization of selected WorldGenerator utilities, not a full build/game test.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root=path.join(__dirname,'..','github-repositories/kentaki65/WorldGenerator/procgen/src');
function load(file, replacements={}) {
  const text=fs.readFileSync(path.join(root,file),'utf8');
  const js=ts.transpileModule(text,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const context=vm.createContext({exports:{},require:name=>{if(name in replacements)return replacements[name];throw Error('Unexpected import '+name)}});
  vm.runInContext(js,context,{timeout:1000});return context.exports;
}
test('RLE coordinate generator yields the same mutable array for every entry',()=>{
  class FakeSparseMap {}
  const {RLEChunkContainer}=load('schematics/RLEChunkContainer.ts',{'@/data/array/Sparse3DMap.js':{Sparse3DMap:FakeSparseMap}});
  const storage=[{x:1,y:2,z:3},{x:4,y:5,z:6}];
  const value=new RLEChunkContainer('test',{x:0,y:0,z:0},{x:1,y:1,z:1},storage,{});
  const all=Array.from(value.getRLECoords());
  assert.equal(all[0],all[1]);assert.deepEqual(Array.from(all[0]),[4,5,6]);
  const copied=Array.from(value.getRLECoords(), x=>Array.from(x));
  assert.deepEqual(copied,[[1,2,3],[4,5,6]]);
});
test('WeightedDistribution accepts NaN weights and always falls back in this example',()=>{
  const {WeightedDistribution}=load('random/WeightedDistribution.ts');
  const value=new WeightedDistribution([{value:'first',weight:NaN},{value:'second',weight:1}]);
  assert.ok(Number.isNaN(value.distribution[0].cumulativeProbability));
  assert.equal(value.sample({next:()=>0.2}),'second');
  assert.equal(value.sample({next:()=>0.8}),'second');
});
