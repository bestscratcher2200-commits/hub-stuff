# bta - blocks to array

Scan a cuboid of blocks and get back cuboids of blocks in the format:
```
[[[x1,y1,z1],[x2,y2,z2],block],[[x1,y1,z1],[x2,y2,z2],block],...]
```

Usage:
`bta([x1,y1,z1],[x2,y2,z2],skipAir,useBlockNames,endCb)`
where the first two arguments are pos1 and pos2 of the cuboid you want to scan,  
the third argument (`skipAir`) is whether you want `Air` blocks to be included in the blocks to set (`false`), or skipped (`true`)
the fourth argument (`useBlockNames`) is whether you want `block` (in format above) to be raw block names like `"Grass Block"` (`true`), or ids like `4` (`false`). Using ids is recommended.  
and the fifth argument (`endCb`) is what should happen with the array at the end.  
It is supposed to be a callback (aka a function) that should accept an array of these cuboids (see format above), and do whatever with it.  
If you don't know what to do, try using `console.log` as the function, which takes in anything and logs it

also fun fact, this output compatible with [sbr](https://github.com/owcer/simple-utils/blob/main/utils/sbr.md), so you could also use that as the callback,  
but you would probably want to do other stuff unless you're just testing.

If you ARE testing, pls test in a test world so you know how it works.

example (code block):
```js
let [x,y,z] = thisPos
bta([x+1,y+1,z+1],[x+8,y+16,x+8],true,false,console.log)
```

world code:
```js
{
    bta = function([x1,y1,z1],[x2,y2,z2],skipAir=false,useBlockNames=false,endCb=()=>{}) {
        ega(function*(){
            [x1,x2] = [Math.floor(Math.min(x1,x2)),Math.floor(Math.max(x1,x2))];
            [y1,y2] = [Math.floor(Math.min(y1,y2)),Math.floor(Math.max(y1,y2))];
            [z1,z2] = [Math.floor(Math.min(z1,z2)),Math.floor(Math.max(z1,z2))];
            yield
            let meshes = {}
            let diffX = x2+1-x1
            let diffY = y2+1-y1
            let diffZ = z2+1-z1
            for(let y=0;y<diffY;y++)for(let x=0;x<diffX;x++)for(let z=0;z<diffZ;z++){
                let rx=x+x1
                let ry=y+y1
                let rz=z+z1
                while(!api.isBlockInLoadedChunk(rx,ry,rz)){
                    api.getBlock(rx,ry,rz)
                    yield
                }
                let block = api.getBlockId(rx,ry,rz)
                if(block===0&&skipAir)continue
                let curr = meshes[[x,y,z]] = [x,y,z,block]
                let prevX = meshes[[x-1,y,z]]
                let prevY = meshes[[x,y-1,z]]
                let prevZ = meshes[[x,y,z-1]]
                if(prevZ&&curr[0]===prevZ[0]&&curr[1]===prevZ[1]&&curr[3]===prevZ[3])curr=meshes[[x,y,z]]=prevZ,delete meshes[[x,y,z-1]]
                if(prevX&&curr[1]===prevX[1]&&curr[2]===prevX[2]&&curr[3]===prevX[3])curr=meshes[[x,y,z]]=prevX,delete meshes[[x-1,y,z]]
                if(prevY&&curr[0]===prevY[0]&&curr[2]===prevY[2]&&curr[3]===prevY[3])curr=meshes[[x,y,z]]=prevY,delete meshes[[x,y-1,z]]
                yield
            }
            let meshArr = Object.entries(meshes).map(([k,[sx,sy,sz,block]])=>[[sx,sy,sz],k.split(",").map(Number),block])
            if(useBlockNames) meshArr=meshArr.map(([a,b,id])=>[a,b,api.blockIdToBlockName(id)])
            try{
                endCb(meshArr)
            }catch(e){
                console.log("bta error: "+e.name+": "+e.message)
            }
        })
    }
    let ega
    ega=e=>{let g=[["function"==typeof e?e():e],!1,ega.l,void 0];return ega.p[ega.p.length]=g,ega.d[ega.l]=g,ega.l++},ega.del=e=>{ega.d[e]&&(ega.d[e][1]=!0),delete ega.d[e]},ega.free=e=>!ega.p.length,ega.kill=e=>{ega.p=[],ega.q=[],ega.l=0,ega.i=0,ega.d={}},ega.b=20,ega.p=[],ega.q=[],ega.l=0,ega.i=0,ega.d={},ega.tick=()=>{if(!ega.p.length)return ega.i=0,void(ega.l=0);if(ega.i>=ega.p.length&&(ega.p=ega.q,ega.q=[],ega.i=0,!ega.p.length))return;let e=ega.b;try{for(;e--;){if((0,eval)(),api.isNearInterrupt())return;let e=ega.p[ega.i];if(!e||e[1]){if(ega.i++,ega.i>=ega.p.length&&(ega.p=ega.q,ega.q=[],ega.i=0,!ega.p.length))return;continue}let g=e[0],a=g[g.length-1],t=e[2],l=a?.next?.(e[3])||{value:void 0,done:!0};if(!l.done||g.length>0){let a=l.value;l.done&&void 0===a?g.length--:g[g.length]="function"==typeof a?a():a,e[3]=a,ega.q[ega.q.length]=e}else delete ega.d[t];ega.i++}}catch(e){console.log("ega error: "+e.name+": "+e.message)}};
    bta.tick=ega.tick//polished ega lol
}

//use like this:
tick=()=>{
    bta.tick()
    //other tick code
}
```
