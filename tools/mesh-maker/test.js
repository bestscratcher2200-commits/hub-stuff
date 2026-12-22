const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {defaults,validateProject,generate} = require('./mesh.js');
test('project validation accepts a valid project and rejects malformed inputs',()=>{
 assert.deepEqual(validateProject({version:1,parts:[defaults()]}),[defaults()]);
 for(const bad of [{version:2,parts:[defaults()]},{version:1,parts:[]},{version:1,parts:[{...defaults(),width:0}]},{version:1,parts:[{...defaults(),color:'red'}]},{version:1,parts:[{...defaults(),x:'1'}]}]) assert.throws(()=>validateProject(bad));
});
test('generated script creates meshes at offsets and rolls back on failure',()=>{
 const positions=[],deleted=[],messages=[],options=[]; let n=0;
 const api={attemptCreateMeshEntity:(_type, opts)=>{options.push(opts);return ++n;},setPosition:(...args)=>positions.push(args),deleteMeshEntity:id=>deleted.push(id),sendMessage:(_id,msg)=>messages.push(msg)};
 const source=generate([defaults(),{...defaults(),x:2}]);
 vm.runInNewContext(source,{api,thisPos:[10,20,30],myId:1});
 assert.deepEqual(Array.from(options[0].diffuseColor),[124,140,255]); assert.equal('color' in options[0],false);
 assert.deepEqual(positions[0],[1,10.5,21.5,30.5]); assert.deepEqual(positions[1],[2,12.5,21.5,30.5]);assert.equal(deleted.length,0);
 n=0;api.attemptCreateMeshEntity=()=>++n===1?1:null;
 vm.runInNewContext(source,{api,thisPos:[0,0,0],myId:1});assert.deepEqual(deleted,[1]);assert.match(messages.at(-1),/Mesh failed/);
});
