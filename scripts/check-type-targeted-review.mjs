import assert from 'node:assert/strict';
import { recallCasesFor, recallTitle } from '../src/recallCases.js';
import { recordRecallMiss } from '../src/nextDayRecall.js';
import { typeReviewTarget } from '../src/typeReviewTargets.js';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const path = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(path ? { executablePath:path, args:['--no-sandbox'] } : {});
const url = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  for (const [width, questionId] of [[320,'tp-1-3'],[390,'tp-2-4'],[375,'tp-3-12']]) {
    const id = typeReviewTarget(questionId);
    const example = recallCasesFor(id)[0];
    const context = await browser.newContext({viewport:{width,height:700},hasTouch:true,isMobile:true,
      colorScheme:width === 320 ? 'light' : 'dark', reducedMotion:width === 320 ? 'reduce' : 'no-preference'});
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url);
    await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
    const answers = {[questionId]:1};
    await page.evaluate(({log,answers})=>{
      localStorage.setItem('kelvin_next_day_recall_v1',JSON.stringify(log));
      localStorage.setItem('kelvin_type_practice_v41',JSON.stringify(answers));
      localStorage.setItem('kelvin_mastery_v41',JSON.stringify({ch2:{ts:Date.now(),mastery:1}}));
    },{log:recordRecallMiss({},id,Date.now()-48*3600000),answers});
    await context.setOffline(true);
    await page.reload();
    if(width===320) await page.addStyleTag({content:'html:root{font-size:150% !important}'});
    const dialog = name=>page.getByRole('dialog',{name,exact:true});
    const tap = (target,name)=>target.getByRole('button',{name,exact:true}).tap();
    await tap(page,'Study menu');
    await tap(dialog('Study menu'),'My Study');
    const study=dialog('My Study'), review=dialog('Review topic');
    await study.getByText(recallTitle(id),{exact:true}).waitFor();
    await tap(study,'Review this topic');
    await review.getByRole('heading',{name:recallTitle(id),exact:true}).waitFor();
    assert.equal(await review.getByText(example.prompt,{exact:true}).count(),0);
    await tap(review,'Try a fresh example');
    await review.getByText(example.prompt,{exact:true}).waitFor();
    assert.equal(await review.evaluate(el=>{const body=el.querySelector('.kelvin-choice-sheet-body');return body.scrollWidth<=body.clientWidth+1}),true);
    await tap(review,example.right);
    await review.getByRole('heading',{name:'Remembered',exact:true}).waitFor();
    await tap(review,'Done');
    await study.waitFor();
    assert.equal(await study.getByRole('button',{name:'Review this topic',exact:true}).count(),0);
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('kelvin_type_practice_v41'))),answers);
    assert.deepEqual(errors,[]);
    await context.close();
    console.log('PASS '+width+'px: '+id+' teaching, separate check, offline, clean return and unchanged drill answers');
  }
} finally {await browser.close();}
