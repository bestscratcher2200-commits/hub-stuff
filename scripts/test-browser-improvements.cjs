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

async function projects(page) {
  return page.evaluate(() => new Promise((resolve,reject) => {
    const request=indexedDB.open('ai-bloxd-texturepack',1);
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{const req=request.result.transaction('p').objectStore('p').getAll();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);};
  }));
}
test('music: 20th step is clickable and exported with the correct loop length',async()=>{
 const {page,context}=await pageFor('http://127.0.0.1:8001/');try{
 await page.locator('#clearBtn').click();await page.locator('#moreSteps').click();await page.locator('.step[data-row="0"][data-step="19"]').click({timeout:5000});await page.locator('#exportBtn').click();const code=await page.locator('#codeOut').textContent();assert.match(code,/BW_BAR_MS = 60000 \/ BW_BPM \/ 4 \* 20/);const notes=[];let now=0;const c=vm.createContext({api:{now:()=>now,broadcastSound:(...args)=>notes.push(args)}});vm.runInContext(code,c);vm.runInContext('onPlayerJoin("p")',c);for(now=0;now<4000;now+=25)vm.runInContext('tick()',c);assert.ok(notes.length>0);assert.match(await page.locator('.saved').textContent(),/Not saved/);assert.equal(await page.locator('#duration').isDisabled(),true);assert.equal(await page.locator('#swing').isDisabled(),true);
 }finally{await context.close()}
});
async function createPack(page,name){await page.locator('#newSide').click();await page.locator('#packName').fill(name);await page.locator('#createPack').click()}
async function importPng(page){const b64=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=8;c.height=8;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,8,8);return c.toDataURL().split(',')[1]});await page.locator('#imageInput').setInputFiles({name:'review.png',mimeType:'image/png',buffer:Buffer.from(b64,'base64')});await page.waitForFunction(()=>document.querySelector('#editTitle').textContent==='review'&&document.querySelector('#canvas').width===8)}
test('texture: switching packs does not discard a pending edit',async()=>{const {page,context}=await pageFor('http://127.0.0.1:8002/');try{await createPack(page,'Pack A');await page.waitForFunction(()=>document.querySelector('#packCount').textContent==='1');await importPng(page);await createPack(page,'Pack B');await page.waitForFunction(()=>document.querySelector('#packCount').textContent==='2');await page.locator('#packs button').filter({hasText:'Pack A'}).click();await page.locator('nav button[data-view="library"]').click();await page.locator('.texture-card').filter({hasText:'review'}).click();await page.locator('#canvas').click();await page.evaluate(()=>[...document.querySelectorAll('#packs button')].find(x=>x.textContent.includes('Pack B')).click());await page.waitForTimeout(700);const data=await projects(page);assert.ok(data.find(x=>x.name==='Pack A').textures[0].edited)}finally{await context.close()}});
test('texture: disabled autosave preserves unsaved edit until manual save',async()=>{const {page,context}=await pageFor('http://127.0.0.1:8002/');try{await createPack(page,'Pack');await page.waitForFunction(()=>document.querySelector('#packCount').textContent==='1');await importPng(page);await page.locator('nav button[data-view="settings"]').click();await page.locator('#autosave').uncheck();await page.locator('nav button[data-view="editor"]').click();await page.locator('#canvas').click();await page.waitForTimeout(700);assert.equal((await projects(page))[0].textures[0].edited,null);await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#toast').textContent==='Saved locally');assert.ok((await projects(page))[0].textures[0].edited);await page.reload();await page.locator('nav button[data-view="settings"]').click();assert.equal(await page.locator('#autosave').isChecked(),false)}finally{await context.close()}});
