import assert from 'node:assert/strict';
import { corePracticePool } from '../src/coreDrills.js';
import { shuffleDet } from '../src/examBank.js';

const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE??'playwright');
const path=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(path?{executablePath:path,args:['--no-sandbox']}:{});
const url=process.env.KELVIN_TEST_URL??'http://localhost:4173';
try {
  for (const [width,finishWith] of [[320,'Done'],[390,'Close assessment']]) {
    const ctx=await browser.newContext({viewport:{width,height:700},isMobile:true,hasTouch:true,colorScheme:'dark',
      reducedMotion:width===320?'reduce':'no-preference'});
    const page=await ctx.newPage();page.setDefaultTimeout(8000);
    const q=corePracticePool('Cycle & Gauges').find(x=>x.chNum===7);
    const answer=shuffleDet(q.opts,q.id+'_1').find(x=>x.ok).item;
    await page.goto(url);
    await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
    await page.evaluate(id=>{
      localStorage.setItem('kelvin_mastery_v41',JSON.stringify({ch2:{ts:Date.now(),mastery:1}}));
      localStorage.setItem('kelvin_missed_v41',JSON.stringify([id]));
    },q.id);
    await page.reload();
    const d=name=>page.getByRole('dialog',{name,exact:true});
    const tap=(where,name)=>where.getByRole('button',{name,exact:true}).tap();
    const drills=d('Practice drills');
    const opener=page.getByRole('button',{name:'Drills & Proctor',exact:true});
    await opener.tap();
    await tap(drills,'Practice topic');
    await tap(d('Practice topic'),'Cycle & Gauges');
    const startStem=corePracticePool('Cycle & Gauges')[0].stem;
    await tap(drills,'Retry missed questions · 1 to review');
    await drills.getByRole('heading',{name:q.stem,exact:true}).waitFor();
    assert.equal(await drills.getByRole('button',{name:'Previous question',exact:true}).count(),0);
    assert.equal(await drills.getByRole('button',{name:'Next',exact:true}).count(),0);
    assert.equal(await drills.getByRole('button',{name:'Done',exact:true}).count(),0);
    await tap(drills,answer);
    await drills.getByRole('status').getByText('That’s right').waitFor();
    await drills.getByRole('button',{name:'Done',exact:true}).waitFor();
    await tap(drills,finishWith);
    await drills.waitFor({state:'hidden'});
    await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Drills & Proctor');
    await opener.tap();
    await drills.getByRole('heading',{name:startStem,exact:true}).waitFor();
    assert.equal(await drills.getByRole('button',{name:/Retry missed questions/}).count(),0);
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('kelvin_missed_v41'))),[]);
    await ctx.close();
    console.log('PASS '+width+'px: single retry, '+finishWith+' returns to launcher, corrected retry stays cleared');
  }
} finally { await browser.close(); }
