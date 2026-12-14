import assert from 'node:assert/strict';
import { NEXT_DAY_RECALL_KEY, recordRecallMiss } from '../src/nextDayRecall.js';
import { SCORES_KEY } from '../src/studyHubData.js';
import { recallCasesFor, recallTitle } from '../src/recallCases.js';
const {chromium} = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
try {
 for(const width of [320,390]) {
  const ctx=await browser.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,colorScheme:width===320?'light':'dark',reducedMotion:width===320?'reduce':'no-preference'});
  const page=await ctx.newPage();page.setDefaultTimeout(6500);
  const id='core-case-5';
  const score=SCORES_KEY;
  await page.addInitScript(({key, record, tint})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(record));
    if(tint)localStorage.setItem('kelvin_theme_v41','"tinted"');
  },{key:NEXT_DAY_RECALL_KEY,record:recordRecallMiss({},id,Date.now()-2*86400000),tint:Boolean(process.env.TINT)});
  await page.goto(process.env.KELVIN_TEST_URL ?? 'http://localhost:4173');
  await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${width===320?'font-size:150% !important;':''}}`});
  const b=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
  const view=name=>page.getByRole('dialog',{name,exact:true});
  const capture=async phase=>{if(!process.env.TAG)return;await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(340);await page.screenshot({path:`/tmp/mystudy-memory-${width}-${process.env.TAG}-${phase}.png`});};
  const data=key=>page.evaluate(k=>localStorage.getItem(k),key);
  const scoresBefore=await data(score);
  await b(page,'Study menu').tap();await b(view('Study menu'),/^My Study/).tap();
  const my=view('My Study'),list=view('Memory checks'), check=view('Memory check');
  const row=b(my,/^Memory checks/);
  await row.tap();await list.waitFor();
  if(process.env.TAG!=='before'){
   await b(list,/^Close/).tap();await my.waitFor();
   await page.waitForFunction(()=>document.activeElement?.textContent.includes('Memory checks'));
   await row.tap();await list.waitFor();
  }
  await b(list,recallTitle(id)+' · Core').tap();
  await b(check,recallCasesFor(id)[0].wrong).tap();
  await check.getByRole('heading',{name:'Worth another look'}).waitFor();
  await capture('feedback');
  await b(check,'Review this topic').tap();
  const topic=view('Review topic');
  await b(topic,'Back to memory check result').tap();
  await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this topic');
  await b(check,'Done').tap();await check.waitFor({state:'detached'});
  await capture('done');
  assert.equal(JSON.parse(await data(NEXT_DAY_RECALL_KEY))[id].used,1);
  assert.equal(await data(score),scoresBefore);
  if(process.env.TAG==='before'){console.log('BASE',width,'My Study visible after Done:',await my.isVisible());await ctx.close();continue;}
  await my.waitFor();assert.equal(await list.count(),0);
  assert.equal(await row.count(),0);
  await page.waitForFunction(()=>document.activeElement?.hasAttribute('data-study-primary'));
  await b(my,'Back to Study menu').tap();await view('Study menu').waitFor();
  console.log('PASS',width,'My Study cancel and completed return, feedback, parent and saved review');
  await ctx.close();
 }
}finally{await browser.close();}
