// Generate a browsable index from the manifest and the maintained review table.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
function generate() {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'github-repositories/imports.json'), 'utf8'));
  const progress = fs.readFileSync(path.join(root, 'improvements/progress.md'), 'utf8');
  const reviews = new Map();
  for (const line of progress.split('\n')) {
    const match = line.match(/^\| `([^`]+)` \| (.*?) \| (.*?) \|$/);
    if (!match) continue;
    if (reviews.has(match[1])) throw new Error(`Duplicate progress entry: ${match[1]}`);
    // Progress links are relative to improvements/, while this index is in github-repositories/.
    const localize = text => text.replace(/\]\(([^)]+)\)/g, (all, target) => {
      if (/^(?:[a-z]+:|#)/i.test(target)) return all;
      return `](${path.posix.relative('github-repositories', path.posix.join('improvements', target)) || '.'})`;
    });
    reviews.set(match[1], [localize(match[2]), localize(match[3])]);
  }
  const seen = new Set(), owners = new Map();
  for (const item of manifest.imports) {
    if (seen.has(item.repository)) throw new Error(`Duplicate import: ${item.repository}`);
    seen.add(item.repository);
    const [owner, repo, ...rest] = item.repository.split('/');
    if (!owner || !repo || rest.length || item.path !== `github-repositories/${item.repository}` || !/^[0-9a-f]{40}$/.test(item.commit)) throw new Error(`Invalid manifest entry: ${item.repository}`);
    if (!fs.statSync(path.join(root, item.path)).isDirectory()) throw new Error(`Missing import: ${item.path}`);
    if (!reviews.has(item.repository)) throw new Error(`Missing progress: ${item.repository}`);
    if (!owners.has(owner)) owners.set(owner, []);
    owners.get(owner).push(item);
  }
  for (const name of reviews.keys()) if (!seen.has(name)) throw new Error(`Progress entry has no import: ${name}`);
  let out = '# Imported projects — browsing index\n\n';
  out += `Generated from [imports.json](imports.json) and the [review table](../improvements/progress.md). ${manifest.imports.length} retained snapshots; not a complete list of Bloxd projects. Original imports and local variants are separate. License labels and scope are recorded metadata, not a substitute for checking file-level rights.\n\n`;
  out += 'Regenerate: `node scripts/generate-import-index.cjs`. Pinned snapshots do not update automatically.\n\n';
  for (const [owner, items] of [...owners].sort(([a],[b]) => a.localeCompare(b, 'en'))) {
    out += `## ${owner}\n\n`;
    for (const item of items.sort((a,b)=>a.repository.localeCompare(b.repository, 'en'))) {
      const [triage, improvement] = reviews.get(item.repository);
      const local = item.repository.split('/').map(encodeURIComponent).join('/');
      out += `### [${item.repository}](${local}/)\n\n`;
      out += `- [Upstream](${item.url}) · [pinned commit](${item.url}/tree/${item.commit}) · License: ${item.license}\n`;
      out += `- Import scope: ${item.scope}\n- Review: ${triage}. ${improvement}\n\n`;
    }
  }
  return out.trimEnd() + '\n';
}
if (require.main === module) {
  const result = generate(), dest = path.join(root, 'github-repositories/PROJECTS.md');
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(dest) || fs.readFileSync(dest, 'utf8') !== result) { console.error('Import index is out of date.'); process.exitCode = 1; }
    else console.log('Import index is current.');
  } else { fs.writeFileSync(dest, result); console.log(`Wrote ${dest}`); }
}
module.exports = {generate};
