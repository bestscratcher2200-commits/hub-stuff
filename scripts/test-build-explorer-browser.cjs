// Optional browser smoke test: NODE_PATH=<playwright-core node_modules> CHROMIUM_EXECUTABLE=<path> node scripts/test-build-explorer-browser.cjs
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const executablePath=process.env.CHROMIUM_EXECUTABLE;
 if(!executablePath) throw Error('Set CHROMIUM_EXECUTABLE to a Chromium binary');
 const browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try {
  const page=await browser.newPage({viewport:{width:1000,height:800}}),errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('request',r=>{if(/^https?:/i.test(r.url()))external.push(r.url());});
  await page.goto(pathToFileURL(path.resolve(__dirname,'../workshop/schematics/build-explorer/viewer-local.html')).href,{waitUntil:'load',timeout:60000});
  await page.locator('.item').last().click({timeout:30000});
  await page.waitForFunction(()=>document.querySelector('#title').textContent.includes('twee') && getComputedStyle(document.querySelector('#loading')).display==='none',null,{timeout:60000});
  assert.equal(await page.locator('.item').count(),32);
  assert.equal((await page.locator('#voxels').innerText()).trim(),'408');
  for (const [index,name,count] of [[9,'cage','350'],[2,'CHRISTMASBASE_LIBRARY_DESIGNED_BY_ZAZ','37,784']]) {
    await page.locator('.item').nth(index).click();
    await page.waitForFunction(expected => document.querySelector('#title').textContent.toLowerCase().includes(expected.toLowerCase()) && getComputedStyle(document.querySelector('#loading')).display==='none',name,{timeout:90000});
    assert.equal((await page.locator('#voxels').innerText()).trim(),count);
  }
  await page.locator('.item').last().click();
  await page.waitForFunction(()=>document.querySelector('#title').textContent.includes('twee') && getComputedStyle(document.querySelector('#loading')).display==='none',null,{timeout:60000});
  await page.locator('#dockTabBlock').click();
  await page.locator('#dockX').fill('12');await page.locator('#dockY').fill('13');await page.locator('#dockZ').fill('22');
  await page.locator('#dockCoordForm button').click();
  assert.match(await page.locator('#dockPicked').innerText(),/Rocket/);
  await page.locator('#dockTabPalette').click();
  assert.ok(await page.locator('#dockPaletteList .palette-item').count()>0);
  await page.locator('#search').fill('tavern');
  assert.equal(await page.locator('.item').count(),1);
  assert.equal(external.length,0,`external requests: ${external.join(', ')}`);
  assert.deepEqual(errors,[]);
  console.log('PASS: 32 builds, WebGL load of twee, cage and library, block inspector, palette, search, no external requests or console errors');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
