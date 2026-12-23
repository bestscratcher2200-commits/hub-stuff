// Compute simple, reproducible grid facts; no HTML or user code is executed.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const base=path.resolve(__dirname,'../workshop/schematics/build-explorer');
const manifest=JSON.parse(fs.readFileSync(path.join(base,'data/manifest.json'))), registry=JSON.parse(fs.readFileSync(path.join(base,'data/registry.json'))).entries;
const results=[];
for(const item of manifest){
 if(!/^\d{2}$/.test(item.id))throw Error('invalid build id');
 const bytes=zlib.gunzipSync(fs.readFileSync(path.join(base,`data/${item.id}.bin.gz`)));
 const [sx,sy,sz]=item.shape,[ox,oy,oz]=item.position,[dx,dy,dz]=item.selectionSize;
 if(bytes.length!==sx*sy*sz*2)throw Error(`unexpected grid size ${item.id}`);
 let min=[sx,sy,sz],max=[-1,-1,-1],outside=0,nonzero=0;const counts=new Map();
 for(let x=0;x<sx;x++)for(let y=0;y<sy;y++)for(let z=0;z<sz;z++){
  const id=bytes.readUInt16LE(((x*sy+y)*sz+z)*2);if(!id)continue;
  nonzero++;counts.set(id,(counts.get(id)||0)+1);
  if(x<min[0])min[0]=x;if(y<min[1])min[1]=y;if(z<min[2])min[2]=z;
  if(x>max[0])max[0]=x;if(y>max[1])max[1]=y;if(z>max[2])max[2]=z;
  if(x<ox||x>=ox+dx||y<oy||y>=oy+dy||z<oz||z>=oz+dz)outside++;
 }
 if(nonzero!==item.voxels)throw Error(`nonzero mismatch ${item.id}`);
 const palette=[...counts].map(([id,count])=>({id,name:registry[id]?.name??null,count})).sort((a,b)=>b.count-a.count||a.id-b.id);
 results.push({id:item.id,name:item.name,declaredSize:item.selectionSize,selectionPosition:item.position,paddedShape:item.shape,nonzeroCells:nonzero,nonzeroOutsideDeclaredSelection:outside,boundsNonzeroInclusive:nonzero?{min,max}:null,topMaterials:palette.slice(0,8),unmappedIds:palette.filter(x=>x.name===null).map(x=>x.id)});
}
const report={scope:'Counts include all saved nonzero cells including terrain, invisible, and interior blocks. Bounds use the viewer padded-grid coordinates, not world coordinates. Registry names are supplied and unverified in game.',builds:results};
fs.writeFileSync(path.join(base,'grid-analysis.json'),JSON.stringify(report,null,2)+'\n');
let lines=['# Measured build-grid characteristics','','Computed directly from the 32 supplied padded grids; see [grid-analysis.json](grid-analysis.json) for coordinates, top eight materials and unmapped IDs. Counts include terrain, hidden and interior blocks; dominant blocks do not establish visible detail, beauty, or author intent. The declared selection uses the manifest position and size as a half-open padded-grid box. Bounds below are inclusive. Registry names are supplied, not verified in Bloxd.','','| ID | Name | Non-air cells | Non-air bounding box (padded coordinates) | Top 3 saved IDs | Outside declared box |','|---|---|---:|---|---|---:|'];
const esc=s=>String(s).replaceAll('|','\\|');
for(const b of results){const bounds=b.boundsNonzeroInclusive,box=bounds?`${bounds.min.join(',')} → ${bounds.max.join(',')}`:'empty';const top=b.topMaterials.slice(0,3).map(x=>`${esc(x.name||'ID '+x.id)} (${x.count.toLocaleString('en-US')})`).join('; ');lines.push(`| ${b.id} | ${esc(b.name)} | ${b.nonzeroCells.toLocaleString('en-US')} | ${box} | ${top} | ${b.nonzeroOutsideDeclaredSelection.toLocaleString('en-US')} |`)}
lines.push('','Reproduce with `node scripts/analyze-build-explorer.cjs`. Outside-box counts are diagnostic only; they do not prove corruption or determine which cells a native import would include. Review [analysis](ANALYSIS.md) and [README](README.md) for metadata and rendering limitations.','');
fs.writeFileSync(path.join(base,'GRID-ANALYSIS.md'),lines.join('\n'));
console.log(`${results.length} grids; ${results.reduce((n,b)=>n+b.nonzeroCells,0)} nonzero cells; ${results.filter(b=>b.nonzeroOutsideDeclaredSelection>0).length} grids with cells outside declared box; ${results.filter(b=>b.unmappedIds.length).length} grids with unmapped IDs`);
