const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {generate}=require('./generate-import-index.cjs');
const root=path.resolve(__dirname,'..');
test('project index matches manifest and review table',()=>{assert.equal(fs.readFileSync(path.join(root,'github-repositories/PROJECTS.md'),'utf8'),generate());});
test('each imported snapshot is listed exactly once with its pinned commit',()=>{const manifest=JSON.parse(fs.readFileSync(path.join(root,'github-repositories/imports.json'),'utf8'));const index=generate();for(const item of manifest.imports){assert.equal(index.split(`### [${item.repository}]`).length-1,1,item.repository);assert.ok(index.includes(`${item.url}/tree/${item.commit}`),item.repository)}});
test('generated local markdown links resolve',()=>{const index=generate(),base=path.join(root,'github-repositories');for(const m of index.matchAll(/\]\(([^)]+)\)/g)){const target=m[1];if(/^(?:[a-z]+:|#)/i.test(target))continue;const file=path.resolve(base,decodeURIComponent(target.split('#')[0]));assert.ok(file.startsWith(root+path.sep),target);assert.ok(fs.existsSync(file),target)}});
