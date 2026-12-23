import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const [source, target, before, after] = process.argv.slice(2);
assert(source && target && before && after, 'Pass paths to both build outputs and their release numbers');
let deployed = source;
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.mp3':'audio/mpeg','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const server = createServer(async (request, response) => {
  const url = new URL(request.url,'http://localhost');
  const path = url.pathname === '/' ? '/index.html' : url.pathname;
  try {
    const data = await readFile(resolve(deployed, '.' + path));
    response.writeHead(200, {'content-type':mime[extname(path)] || 'application/octet-stream','cache-control':'no-cache'}).end(data);
  } catch { response.writeHead(404).end('Not found'); }
});
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
await new Promise(resolve => server.listen(0, '127.0.0.1',resolve));
const url = 'http://127.0.0.1:'+server.address().port;
const context = await browser.newContext({viewport:{width:390,height:740},hasTouch:true,isMobile:true});
const clip = '/lesson-audio/overview.mp3';
const errors = [];
const capture = page => (page.on('pageerror',err=>errors.push(err.message)),page);
const tap = (scope,name)=>scope.getByRole('button',{name,exact:true}).tap();
const dialog=(page,name)=>page.getByRole('dialog',{name,exact:true});
async function footer(page, release) {
  await tap(page,'Study menu');
  await dialog(page,'Study menu').getByLabel('About Kelvin',{exact:true})
    .getByText('Version '+release,{exact:true}).waitFor();
  await dialog(page,'Study menu').getByRole('button',{name:/^Close/}).tap();
  await dialog(page,'Study menu').waitFor({state:'detached'});
}
try {
  let page = capture(await context.newPage());
  await page.goto(url);
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:20000});
  const seed = {ch2:{ts:1797100000000,mastery:1}};
  await page.evaluate(seed=>localStorage.setItem('kelvin_mastery_v41',JSON.stringify(seed)),seed);
  await page.reload();
  await footer(page,before);
  let gameBefore;
  if(Number(before)>=644){
    await tap(page,'Study menu');await tap(page,'Service Call');
    const game=dialog(page,'Kelvin Service Call');await tap(game,'Start service call');await tap(game,'Connect virtual gauges');await tap(game,'Condenser');
    gameBefore=await page.evaluate(()=>JSON.parse(localStorage.getItem('kelvin_service_call_v1')));
    assert(gameBefore.gauges&&gameBefore.inspected.includes('condenser'));
    await tap(game,'Back to Kelvin');await game.waitFor({state:'hidden'});
    const menu=dialog(page,'Study menu');if(await menu.isVisible())await menu.getByRole('button',{name:/^Close/}).tap();
  }
  const audioBefore = await page.evaluate(async path=>{
    const result = await (await caches.open('kelvin-narration-edition-1')).match(path);
    return Array.from(new Uint8Array(await result.arrayBuffer()).slice(0,128));
  },clip);
  await tap(page,'Lab');
  await tap(page,'Drills & Proctor');
  const drills = dialog(page,'Practice drills');
  await tap(drills,'Practice topic');
  await tap(dialog(page,'Practice topic'),'Cycle & Gauges');
  await tap(drills,'Guessing');
  const question = await drills.getByRole('heading',{level:3}).allTextContents();
  assert(question.length>0);
  const marker = await page.evaluate(()=>window.upgradeTest = self.crypto.randomUUID());
  const coldPage = capture(await context.newPage());
  await coldPage.goto(url);
  await footer(coldPage,before);
  deployed = target;
  await page.evaluate(async()=>{
    navigator.serviceWorker.addEventListener('controllerchange',()=>{ window.upgradeNewController=true; },{once:true});
    await (await navigator.serviceWorker.getRegistration()).update();
  });
  // Await each cache read explicitly; an unresolved page Promise isn't a readiness signal.
  let activated = false;
  for (let i = 0; i < 80 && !activated; i++) {
    activated = await page.evaluate(async ({ old, current }) => window.upgradeNewController === true &&
      Boolean(await (await caches.open('kelvin-v41-cache-v'+current)).match('/index.html')) &&
      (await caches.has('kelvin-v41-cache-v'+old)) === (Number(old)>=644), {old:before,current:after});
    if (!activated) await new Promise(resolve=>setTimeout(resolve,250));
  }
  assert(activated, 'New worker must control the drill before testing offline reopen');
  assert.equal(await page.evaluate(()=>window.upgradeTest),marker, 'worker activation must not reload the open drill');
  assert.deepEqual(await drills.getByRole('heading',{level:3}).allTextContents(),question);
  assert.equal(await drills.getByRole('button',{name:'Guessing',exact:true}).getAttribute('aria-pressed'),'true');
  if(Number(before)>=644){
    // A different, still-open tab has never imported the game. It must be
    // able to launch its exact old lazy assets after a new worker takes over.
    await context.setOffline(true);
    await tap(coldPage,'Study menu');await tap(coldPage,'Service Call');
    const oldGame=dialog(coldPage,'Kelvin Service Call');
    await oldGame.waitFor();
    await tap(oldGame,'Back to Kelvin');
    await oldGame.waitFor({state:'hidden'});
    console.log('PASS cold old tab opens its own lazy Service Call after activation, offline');
  }
  await coldPage.close();
  await page.close();
  await context.setOffline(true);
  page = capture(await context.newPage());
  await page.goto(url);
  await footer(page,after);
  const saved = await page.evaluate(async path=>{
    const main = await fetch(path), range = await fetch(path,{headers:{Range:'bytes=0-127'}});
    return {progress:JSON.parse(localStorage.getItem('kelvin_mastery_v41')),audioType:main.headers.get('content-type'),
      audio:range.status,sample:Array.from(new Uint8Array(await range.arrayBuffer()))};
  },clip);
  assert.deepEqual(saved.progress,seed);
  assert.match(saved.audioType,/audio/);
  assert.equal(saved.audio,206);
  assert.deepEqual(saved.sample,audioBefore);
  if(gameBefore){
    const restored=await page.evaluate(()=>JSON.parse(localStorage.getItem('kelvin_service_call_v1')));
    assert.equal(restored.id,gameBefore.id);assert.deepEqual(restored.inspected,gameBefore.inspected);assert.equal(restored.gauges,true);
    await tap(page,'Study menu');await tap(page,'Service Call');
    const game=dialog(page,'Kelvin Service Call');
    await game.getByRole('heading',{name:'Find the fault.'}).waitFor();
    const resumed=await page.evaluate(()=>JSON.parse(localStorage.getItem('kelvin_service_call_v1')));
    assert.equal(resumed.id,gameBefore.id);assert.deepEqual(resumed.inspected,gameBefore.inspected);assert.equal(resumed.gauges,true);
    await tap(game,'Back to Kelvin');await game.waitFor({state:'hidden'});
    console.log('PASS in-progress Service Call evidence and connected gauges retained after offline upgrade');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS '+before+' → '+after+': no reload or lost drill context on activation; new footer, saved mastery, and identical audio remain available offline after reopening.');
} finally {await browser.close();server.close();}
