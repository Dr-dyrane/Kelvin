import assert from 'node:assert/strict';
import { CORE_DRILLS } from '../src/coreDrills.js';
import { SCORES_KEY } from '../src/studyHubData.js';
const {chromium} = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
try {
 for(const width of [320,390]){
  const ctx=await browser.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,colorScheme:width===320?'light':'dark',reducedMotion:width===320?'reduce':'no-preference'});
  const page=await ctx.newPage();page.setDefaultTimeout(6500);
  const question=CORE_DRILLS.find(q=>q.id==='core-case-6');
  await page.addInitScript(({id,tint})=>{
   if(!localStorage.getItem('kelvin_missed_v41'))localStorage.setItem('kelvin_missed_v41',JSON.stringify([id]));
   if(tint)localStorage.setItem('kelvin_theme_v41','"tinted"');
  },{id:question.id,tint:Boolean(process.env.TINT)});
  await page.goto(process.env.KELVIN_TEST_URL ?? 'http://localhost:4173');
  await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${width===320?'font-size:150% !important;':''}}`});
  const b=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
  const view=name=>page.getByRole('dialog',{name,exact:true});
  const my=view('My Study'), drills=view('Practice drills'), menu=view('Study menu'), trigger=b(my,/^Retry missed questions/);
  const scores=()=>page.evaluate(key=>localStorage.getItem(key),SCORES_KEY);
  const startScores=await scores();
  await b(page,'Study menu').tap();await b(menu,/^My Study/).tap();
  await trigger.tap();await drills.getByRole('heading',{name:question.stem,exact:true}).waitFor();
  await b(drills,'Close assessment').tap();await drills.waitFor({state:'detached'});
  if(process.env.TAG==='before'){console.log('BASE',width,'returned to My Study:',await my.isVisible());await ctx.close();continue;}
  await my.waitFor();await page.waitForFunction(()=>document.activeElement?.textContent.includes('Retry missed questions'));
  await trigger.tap();await drills.getByRole('heading',{name:question.stem,exact:true}).waitFor();
  await b(drills,question.opts[0]).tap();
  await drills.getByText('That’s right',{exact:true}).waitFor();
  await b(drills,'Done').tap();await drills.waitFor({state:'detached'});
  await my.waitFor();assert.equal(await trigger.count(),0);
  await page.waitForFunction(()=>document.activeElement?.hasAttribute('data-study-primary'));
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('kelvin_missed_v41'))),[]);
  assert.equal(await scores(),startScores);
  await b(my,'Back to Study menu').tap();await menu.waitFor();
  await b(menu,/^Close/).tap();await menu.waitFor({state:'detached'});
  await b(page,'Drills & Proctor').tap();await drills.waitFor();
  assert.equal(await my.count(),0);
  await b(drills,'Close assessment').tap();await drills.waitFor({state:'detached'});
  assert.equal(await my.count(),0);
  console.log('PASS',width,'exact missed question, cancel and Done, parent focus, and normal drill exit');
  await ctx.close();
 }
}finally{await browser.close();}
