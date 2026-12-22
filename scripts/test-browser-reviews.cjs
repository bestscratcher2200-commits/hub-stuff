// Browser characterization tests for two pinned imports. Requires playwright-core
// and CHROMIUM_PATH. All network requests except the two local servers are blocked.
const {test, after} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {chromium} = require('playwright-core');
const executablePath = process.env.CHROMIUM_PATH;
if (!executablePath) throw Error('Set CHROMIUM_PATH to a working Chromium executable');
let browserPromise;
async function pageFor(url) {
  if (!browserPromise) browserPromise = chromium.launch({executablePath, headless:true, args:['--no-sandbox','--disable-dev-shm-usage']});
  const browser = await browserPromise;
  const context = await browser.newContext({viewport:{width:1280,height:900}});
  await context.route('**/*', route => {
    const parsed = new URL(route.request().url());
    return parsed.hostname === '127.0.0.1' && ['8001','8002'].includes(parsed.port) ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  await page.goto(url, {waitUntil:'load', timeout:15000});
  return {context, page};
}
after(async () => { if (browserPromise) await (await browserPromise).close(); });

test('Blockwave exports events after its fixed 16-step bar that never play in a mock', async () => {
  const {page,context} = await pageFor('http://127.0.0.1:8001/');
  try {
    await page.locator('#clearBtn').click();
    await page.locator('#moreSteps').click();
    // The extra step is overlapped at this viewport; use a synthetic click to
    // characterize export independently of the separate layout issue.
    await page.locator('.step[data-row="0"][data-step="19"]').evaluate(el => el.click());
    await page.locator('#exportBtn').click();
    const code = await page.locator('#codeOut').textContent();
    const notes=[]; let now=0;
    const c=vm.createContext({api:{now:()=>now,broadcastSound:(...args)=>notes.push(args)}});
    vm.runInContext(code,c,{timeout:1000});
    vm.runInContext('onPlayerJoin("p")',c,{timeout:1000});
    for(now=0;now<10000;now+=50) vm.runInContext('tick()',c,{timeout:1000});
    assert.match(code,/t: 2591/); assert.equal(notes.length,0);
  } finally { await context.close(); }
});

test('Blockwave 20-step grid overlaps the next track at 1280px viewport', async () => {
  const {page,context} = await pageFor('http://127.0.0.1:8001/');
  try {
    await page.locator('#moreSteps').click();
    const result = await page.locator('.step[data-row="0"][data-step="19"]').evaluate(el => {
      const r = el.getBoundingClientRect(); const hit = document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      return {row: hit?.dataset?.row, step: hit?.dataset?.step, target: hit === el};
    });
    assert.equal(result.target,false);
    assert.equal(result.row,'1');
  } finally {await context.close();}
});

test('Blockwave duration and swing controls do not change generated code', async () => {
  const {page,context} = await pageFor('http://127.0.0.1:8001/');
  try {
    await page.locator('#exportBtn').click(); const before=await page.locator('#codeOut').textContent();
    await page.locator('#closeModal').click();
    await page.locator('#duration').selectOption('3');
    await page.locator('#swing').fill('60');
    await page.locator('#exportBtn').click(); const after=await page.locator('#codeOut').textContent();
    assert.equal(after,before);
  } finally {await context.close();}
});

test('Blockwave displays saved locally but a changed pattern resets after reload', async () => {
  const {page,context} = await pageFor('http://127.0.0.1:8001/');
  try {
    assert.match(await page.locator('.saved').textContent(),/Saved locally/);
    const before=await page.locator('.step.on').count(); assert.ok(before>0);
    await page.locator('#clearBtn').click(); assert.equal(await page.locator('.step.on').count(),0);
    await page.reload({waitUntil:'load'}); assert.equal(await page.locator('.step.on').count(),before);
  } finally {await context.close();}
});

async function projects(page) {
  return page.evaluate(() => new Promise((resolve,reject) => {
    const request=indexedDB.open('ai-bloxd-texturepack',1);
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{const req=request.result.transaction('p').objectStore('p').getAll();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);};
  }));
}
test('Texture editor autosave setting does not disable saving edits', async () => {
  const {page,context} = await pageFor('http://127.0.0.1:8002/');
  try {
    await page.locator('#newPack').click(); await page.locator('#packName').fill('Review pack'); await page.locator('#createPack').click();
    await page.waitForFunction(() => document.querySelector('#packCount').textContent === '1');
    const png64=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=8;c.height=8;const x=c.getContext('2d');x.fillStyle='#ffffff';x.fillRect(0,0,8,8);return c.toDataURL('image/png').split(',')[1];});
    await page.locator('#imageInput').setInputFiles({name:'review.png',mimeType:'image/png',buffer:Buffer.from(png64,'base64')});
    await page.waitForFunction(()=>document.querySelector('#editTitle').textContent==='review');
    await page.waitForFunction(()=>document.querySelector('#canvas').width===8);
    await page.locator('nav button[data-view="settings"]').click(); await page.locator('#autosave').uncheck();
    await page.locator('nav button[data-view="editor"]').click(); await page.locator('#canvas').click();
    await page.waitForTimeout(600);
    const data=await projects(page); assert.equal(data.length,1); assert.ok(data[0].textures[0].edited);
    await page.reload({waitUntil:'load'}); assert.equal(await page.locator('#autosave').isChecked(),true);
  } finally {await context.close();}
});

test('Texture editor can lose a pending edit when switching packs before autosave fires', async () => {
  const {page,context} = await pageFor('http://127.0.0.1:8002/');
  try {
    await page.locator('#newPack').click(); await page.locator('#packName').fill('Pack A'); await page.locator('#createPack').click();
    await page.waitForFunction(() => document.querySelector('#packCount').textContent === '1');
    const png64=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=8;c.height=8;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,8,8);return c.toDataURL().split(',')[1];});
    await page.locator('#imageInput').setInputFiles({name:'review.png',mimeType:'image/png',buffer:Buffer.from(png64,'base64')});
    await page.waitForFunction(()=>document.querySelector('#editTitle').textContent==='review');
    await page.locator('#newSide').click(); await page.locator('#packName').fill('Pack B'); await page.locator('#createPack').click();
    await page.waitForFunction(() => document.querySelector('#packCount').textContent === '2');
    await page.locator('#packs button').filter({hasText:'Pack A'}).click();
    await page.locator('nav button[data-view="library"]').click();
    await page.locator('.texture-card').filter({hasText:'review'}).click();
    await page.waitForFunction(()=>document.querySelector('#canvas').width===8);
    await page.locator('#canvas').click();
    // Click the other pack before the 250 ms debounce runs.
    await page.evaluate(() => [...document.querySelectorAll('#packs button')].find(x=>x.textContent.includes('Pack B')).click());
    await page.waitForTimeout(500);
    const data=await projects(page); const a=data.find(x=>x.name==='Pack A');
    assert.equal(a.textures[0].edited,null);
  } finally {await context.close();}
});
