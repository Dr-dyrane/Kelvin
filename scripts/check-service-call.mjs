import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {CASES,CALL_CONTEXT,fresh,dayKey,GAME_KEY,COMPONENTS} from '../src/serviceCall/model.js';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE??'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath?{executablePath,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader',...(process.env.KELVIN_GAME_FALLBACK?['--disable-webgl']:[])]}:{});
const url=process.env.KELVIN_TEST_URL??'http://127.0.0.1:4173';
const button=(scope,name)=>scope.getByRole('button',{name,exact:true});
const errors=[];
const widths=(process.env.KELVIN_GAME_WIDTHS??'390,320,1280,844').split(',').map(Number);
async function open(page,w){
 if(w<768){await button(page,'Study menu').tap();await button(page,'Service Call').tap();}
 else await button(page,'Service Call').click();
 const game=page.getByRole('dialog',{name:'Kelvin Service Call',exact:true});await game.waitFor();return game;
}
async function check(game){
 assert.ok(await game.evaluate(el=>{const p=el.querySelector('.sc-shell');return p.clientWidth>=p.scrollWidth-1;}),'horizontal overflow');
 for(const b of await game.getByRole('button').all())if(await b.isVisible()){const rect=await b.boundingBox();assert.ok(rect.width>=43&&rect.height>=43,JSON.stringify(rect));}
}
try{
 for(const [w,h,reduced,offline] of [[390,830,false,false],[320,640,true,true],[1280,800,false,false],[844,390,true,false]]){
  if(!widths.includes(w))continue;
  const touch=w<768||h<500;const act=loc=>touch?loc.tap():loc.click();
  const context=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,reducedMotion:reduced?'reduce':'no-preference'});
  const page=await context.newPage();page.setDefaultTimeout(14000);page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  if(offline){await context.setOffline(true);await page.reload();await page.addStyleTag({content:'html{font-size:200%!important}'});}
  const initial=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.includes('mastery')||k.includes('exam')||k.includes('practice_v41'))));
  let game=await open(page,w);
  await page.screenshot({path:'/tmp/service-intro-'+w+'.png'});
  await act(button(game,'Start service call'));await check(game);
  await game.locator('.sc-scene').scrollIntoViewIfNeeded();
  if(w===390){
   await page.screenshot({path:'/tmp/service-first-'+w+'.png'});
   const canvas=game.locator('canvas');
   if(await canvas.count()){const r=await canvas.boundingBox();await canvas.tap({position:{x:r.width*.50,y:r.height*.57}});await game.locator('.sc-observation').waitFor();console.log('Direct 3D component selection exercised');await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();await page.mouse.move(r.x+r.width/2+50,r.y+r.height/2,{steps:7});await page.mouse.up();await page.waitForTimeout(2200);console.log('3D canvas drag exercised');
    // Restore the camera and tap the physical manifold, not the DOM alternative.
    await act(button(game,'Return to room view'));await canvas.scrollIntoViewIfNeeded();await page.waitForTimeout(1200);
    const rect=await canvas.boundingBox();const camera=new PerspectiveCamera(61,rect.width/rect.height,.05,45);camera.position.set(0,1.95,4.8);camera.lookAt(0,.85,.45);camera.updateMatrixWorld();
    const hit=new Vector3(.79,.64,1.69).project(camera);
    await canvas.tap({position:{x:(hit.x+1)*rect.width/2,y:(1-hit.y)*rect.height/2}});
    await game.getByLabel('Connected manifold readings',{exact:true}).waitFor();console.log('Physical manifold connected in the room');
   }
   else {await game.locator('.sc-fallback').waitFor();console.log('WebGL unavailable; fallback schematic exercised');}
   const frames=await page.evaluate(()=>new Promise(resolve=>{let xs=[],prev=performance.now();const f=t=>{xs.push(t-prev);prev=t;if(xs.length<60)requestAnimationFrame(f);else resolve(xs.slice(1).sort((a,b)=>a-b));};requestAnimationFrame(f);}));
   console.log('Emulated frame interval median/p95 ms',frames[29].toFixed(1),frames[55].toFixed(1));
  }
  let current=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),GAME_KEY);
  const rounds=Number(process.env.KELVIN_GAME_ROUNDS??(w===390?CASES.length:1));
  // A full daily call, then every alternate case on the normal phone.
  for(let round=0;round<rounds;round++){
   const c=CASES.find(x=>x.id===current.id);
   await game.getByText('WORK ORDER · '+CALL_CONTEXT[c.id].ticket,{exact:true}).waitFor();
   await game.locator('.sc-dispatch summary').click();await game.getByText(CALL_CONTEXT[c.id].contact+': “'+CALL_CONTEXT[c.id].report+'”',{exact:true}).waitFor();await game.locator('.sc-dispatch summary').click();
   if(!current.gauges)await act(button(game,'Connect virtual gauges'));await game.getByLabel('Connected manifold readings',{exact:true}).waitFor();await act(button(game,COMPONENTS.find(x=>x.id===c.component).name));
   assert.equal(await game.locator('.sc-world-location').textContent(),COMPONENTS.find(x=>x.id===c.component).name);
   if(w===390&&round===0){await game.locator('.sc-scene').scrollIntoViewIfNeeded();await page.waitForTimeout(600);await page.screenshot({path:'/tmp/service-closeup-390.png'});await act(button(game,'Return to room view'));assert.equal(await game.locator('.sc-world-location').textContent(),'At the service bench');}
   await act(button(game,COMPONENTS.find(x=>x.id!==c.component).name));
   await act(button(game,'Diagnose fault'));
   let choice=page.getByRole('dialog',{name:'Choose a diagnosis',exact:true});await choice.waitFor();
   if(w===1280&&round===0){await page.keyboard.press('Escape');await choice.waitFor({state:'hidden'});await page.waitForFunction(()=>document.activeElement?.textContent.includes('Diagnose fault'));await page.keyboard.press('Enter');await choice.waitFor();}
   if(round===0){
    await act(choice.getByRole('button',{name:CASES.find(x=>x.id!==c.id).title,exact:true}));await act(button(choice,'Confirm diagnosis'));
    await game.getByRole('status').filter({hasText:'The evidence does not support'}).waitFor();
    await act(button(game,'Diagnose fault'));choice=page.getByRole('dialog',{name:'Choose a diagnosis',exact:true});await choice.waitFor();
   }
   await act(button(choice,c.title));await act(button(choice,'Confirm diagnosis'));await button(game,c.fix).waitFor();
   await check(game);
   await act(button(game,c.fix));await button(game,'Verify and finish').waitFor();
   assert.match(await game.getByLabel('Connected manifold readings',{exact:true}).textContent(),/Suction 50\/100.*Discharge 50\/100/);
   if(w===390&&round===0)await page.screenshot({path:'/tmp/service-verify-'+w+'.png'});
   await act(button(game,'Verify and finish'));await game.getByRole('heading',{name:'Good work, technician.'}).waitFor();
   await game.getByText('“'+CALL_CONTEXT[c.id].close+'”',{exact:true}).waitFor();
   assert.equal((await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),GAME_KEY)).phase,'done');
   if(round===0){await act(button(game,'Back to Kelvin'));await game.waitFor({state:'hidden'});
    // Reopen from the exact original destination, including automatic mobile menu return.
    if(w<768)await act(button(page,'Service Call'));else await button(page,'Service Call').click();game=page.getByRole('dialog',{name:'Kelvin Service Call',exact:true});await game.getByRole('heading',{name:'Good work, technician.'}).waitFor();
    if(w===320){await page.reload();game=await open(page,w);await game.getByRole('heading',{name:'Good work, technician.'}).waitFor();}
   }
   await check(game);
   if(round+1<rounds){await act(button(game,'Another fault'));current=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),GAME_KEY);}
   console.log('PASS',w,c.id,'evidence, diagnosis, repair, result, reopen');
  }
  const after=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.includes('mastery')||k.includes('exam')||k.includes('practice_v41'))));assert.deepEqual(after,initial);
  await act(button(game,'Back to Kelvin'));await game.waitFor({state:'hidden'});
  await context.close();
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
