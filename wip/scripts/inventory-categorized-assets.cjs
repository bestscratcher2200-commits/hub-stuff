// Regenerate the catalog from checked-in copies; no archives are unpacked or executed.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const groups=[
 {kind:'meshforge-json',source:'github-repositories/Souls-equal/Silkbound/assets/meshes',copy:'meshes/Souls-equal/Silkbound',extension:'.meshforge.json',repository:'Souls-equal/Silkbound',commit:'eee04c9a60b45488d4c4eaa3599428cfcc8b1184',license:'Apache-2.0'},
 {kind:'bloxdschem',source:'github-repositories/sulfrox/bloxd.io_schematics',copy:'workshop/schematics/github/sulfrox',extension:'.bloxdschem',repository:'sulfrox/bloxd.io_schematics',commit:'32ca134c989400a72a86cf1b9e3d647f9eb26a69',license:'MIT'},
 {kind:'ui-pack-zip',source:'github-repositories/Souls-equal/Shaders/t-packs',copy:'ui-packs/Souls-equal/Nebula',extension:'.zip',repository:'Souls-equal/Shaders',commit:'d617b822a09fc1af562698d915ed4d34e7f12c7f',license:'Apache-2.0'}
];
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function inventory(){let assets=[];for(const g of groups){let names=fs.readdirSync(path.join(root,g.source)).filter(x=>x.endsWith(g.extension)).sort(),copies=fs.readdirSync(path.join(root,g.copy)).filter(x=>x.endsWith(g.extension)).sort();if(JSON.stringify(names)!==JSON.stringify(copies))throw Error(`Source/copy filename mismatch for ${g.repository}`);for(const name of names){let source=`${g.source}/${name}`,copy=`${g.copy}/${name}`,a=fs.readFileSync(path.join(root,source)),b=fs.readFileSync(path.join(root,copy));if(!a.equals(b))throw Error(`Source/copy content mismatch: ${copy}`);if(g.kind==='meshforge-json')JSON.parse(a.toString('utf8'));assets.push({kind:g.kind,repository:g.repository,commit:g.commit,license:g.license,source,copy,bytes:b.length,sha256:hash(b)})}}return {description:'GitHub imports copied unchanged into category folders; not Bloxdhub Workshop downloads or proof of native compatibility.',assets}}
if(require.main===module){const output=path.join(root,'references/categorized-assets.json');fs.writeFileSync(output,JSON.stringify(inventory(),null,2)+'\n');console.log(`Wrote ${output}`)}
module.exports={inventory};
