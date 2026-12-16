import assert from 'node:assert/strict';
import {SCORES_KEY} from '../src/studyHubData.js';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath?{executablePath,args:['--no-sandbox']}:{});
const origin=process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const button=(scope,name)=>scope.getByRole('button',{name,exact:true});
const value=JSON.stringify([{kind:'quick',id:'existing',score:2,at:1}]);
try{
 for(const [width,zoom] of [[320,200],[390,100]]){
  const narrow=width===320;
  const context=await browser.newContext({viewport:{width,height:narrow?640:830},isMobile:true,hasTouch:true,reducedMotion:'reduce',colorScheme:'dark'});
  try{
   await context.addInitScript(({key,value,narrow})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);if(narrow)localStorage.setItem('kelvin_theme_v41','"tinted"');},{key:SCORES_KEY,value,narrow});
   const page=await context.newPage();page.setDefaultTimeout(8000);
   await page.goto(origin);
   if(narrow){await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:20000});await context.setOffline(true);await page.reload();}
   await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;font-size:${zoom}% !important}`});
   await button(page,'Study menu').tap();
   await button(page.getByRole('dialog',{name:'Study menu'}),'Settings').tap();
   const settings=page.getByRole('dialog',{name:'Settings',exact:true});
   await button(settings,'Study backup').tap();
   const backup=page.getByRole('dialog',{name:'Study backup',exact:true});
   const choose=button(backup,'Choose a backup');
   await choose.scrollIntoViewIfNeeded();
   await choose.focus();
   const file=backup.locator('input[type=file]');
   await file.setInputFiles({name:'not-a-backup.json',mimeType:'application/json',buffer:Buffer.from('{}')});
   const status=backup.getByRole('alert').filter({hasText:'This file isn’t a supported Kelvin backup.'});
   await status.waitFor();
   const result=await status.evaluate(e=>{const p=e.closest('[data-kelvin-sheet-scroll]').getBoundingClientRect(),r=e.getBoundingClientRect();return [p.top,p.bottom,r.top,r.bottom,document.activeElement?.textContent.trim()];});
   assert(result[2]>=result[0]-1 && result[3]<=result[1]+1, 'The complete rejection reason is visible without asking the learner to scroll');
   assert.equal(result[4],'This file isn’t a supported Kelvin backup.');
   assert.equal(await page.evaluate(k=>localStorage.getItem(k),SCORES_KEY),value);
   const valid=JSON.stringify({format:'kelvin-study',version:1,records:{[SCORES_KEY]:[{kind:'quick',id:'candidate',score:1,at:1}]}});
   await file.setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(valid)});
   await backup.getByRole('heading',{name:'Restore this backup?'}).waitFor();
   await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Restore this backup?');
   assert.equal(await status.count(),0);
   await button(backup,'Back to backup options').tap();
   await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Choose a backup');
   assert.equal(await page.evaluate(k=>localStorage.getItem(k),SCORES_KEY),value);
   await button(backup,'Back to Settings').tap();
   assert(await button(settings,'Study backup').evaluate(e=>e===document.activeElement));
   console.log('PASS',width,zoom+'%','visible file error, cancel valid preview, scores and exact return intact',narrow?'offline':'online');
  } finally {await context.close();}
 }
}finally{await browser.close();}
