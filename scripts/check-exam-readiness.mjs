import assert from 'node:assert/strict';
import { CORE_DRILLS } from '../src/coreDrills.js';
import { TYPE_STUDY_PRACTICE, ALL_TYPE_PRACTICE } from '../src/allTypePractice.js';
import { EXAM_BANK, shuffleDet } from '../src/examBank.js';
import { startUniversal, hydrateUniversal, questionKey } from '../src/universalExam.js';
import { NEXT_DAY_RECALL_KEY, recordRecallMiss } from '../src/nextDayRecall.js';
import { SCORES_KEY } from '../src/studyHubData.js';
import { recallTitle, recallCasesFor } from '../src/recallCases.js';

const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath?{executablePath,args:['--no-sandbox','--disable-dev-shm-usage']}: {});
const origin=process.env.KELVIN_TEST_URL??'http://localhost:4173';
const q=CORE_DRILLS.find(x=>x.id==='core-case-6');
const type=TYPE_STUDY_PRACTICE['Type II'][0];
const memory='type-lesson:small-recover';
const testBanks={Core: EXAM_BANK, ...ALL_TYPE_PRACTICE};
const saved=startUniversal(testBanks,'fixture-readiness');
const {pools}=hydrateUniversal(testBanks,saved);
saved.answers[questionKey(3,pools[3][0].id)]=pools[3][0].opts[1];
saved.position=99;
saved.submitted=true;
try {
  for(const width of [320,390,1280]){
    const narrow=width===320, mobile=width<768;
    const context=await browser.newContext({viewport:{width,height:mobile?830:900},isMobile:mobile,hasTouch:mobile,colorScheme:narrow?'light':'dark',reducedMotion:narrow?'reduce':'no-preference'});
    const page=await context.newPage(); page.setDefaultTimeout(10000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(({q,type,typePick,memory,recall,exam})=>{
      const seed={'kelvin_missed_v41':[q],'kelvin_type_practice_v41':{[type]:typePick},[memory]:recall,'kelvin_universal_exam_v41':exam};
      for(const [k,v] of Object.entries(seed))if(localStorage.getItem(k)===null)localStorage.setItem(k,JSON.stringify(v));
    },{q:q.id,type:type.id,typePick:shuffleDet(type.opts,type.id+'_type-v1').findIndex(x=>!x.ok), memory:NEXT_DAY_RECALL_KEY,recall:recordRecallMiss({},memory,Date.now()-2*86400000),exam:saved});
    await page.goto(origin);
    await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
    if(narrow){await context.setOffline(true); await page.reload();}
    await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${narrow?'font-size:200% !important;':''}}`});
    const b=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
    const view=name=>page.getByRole('dialog',{name,exact:true});
    if(mobile){ await b(page,'Study menu').tap();await b(view('Study menu'),/^My Study/).tap(); }
    else {await b(page,/^My Study/).first().click();}
    const my=mobile?view('My Study'):page.locator('.kelvin-study-hub');
    const click=async locator=>mobile?locator.tap():locator.click();
    await click(b(my,/^Exam readiness/));
    const readiness=mobile?view('Exam readiness'):page.locator('.kelvin-study-hub');
    const report=readiness.getByRole('region',{name:'Recommended next step'});
    await report.waitFor();
    const core=readiness.getByRole('region',{name:'Core readiness'});
    const t2=readiness.getByRole('region',{name:'Type II readiness'});
    const t1=readiness.getByRole('region',{name:'Type I readiness'});
    const t3=readiness.getByRole('region',{name:'Type III readiness'});
    await core.getByText('0/25 on latest Universal practice',{exact:false}).waitFor();
    await t3.getByText('24 unanswered on that test').waitFor();
    await core.getByText(/missed or guessed drill/).waitFor();
    await t2.getByText(/prior practice miss/).waitFor();
    await t1.getByText('Memory check due',{exact:true}).waitFor();
    assert.equal(errors.length,0);
    assert.equal(await readiness.evaluate(el=>el.scrollWidth<=el.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth+1),true);
    const row=core.locator('[data-identity-action^="readiness-Core-drill:"]').first();
    const id=await row.getAttribute('data-identity-action');
    assert.ok((await row.boundingBox()).height>=44);
    const before=await page.evaluate(k=>localStorage.getItem(k),SCORES_KEY);
    await click(row);
    const drills=view('Practice drills');
    await drills.getByRole('heading',{name:q.stem,exact:true}).waitFor();
    await click(b(drills,'Close assessment'));
    await report.waitFor();await page.waitForFunction(id=>document.activeElement?.getAttribute('data-identity-action')===id,id);
    // Correct the actual current miss. Historical test data and score don't change.
    await click(row);
    await click(b(drills,q.opts[0]));
    await drills.getByText('That’s right',{exact:true}).waitFor();
    await click(b(drills,'Close assessment'));
    await report.waitFor();
    assert.equal(await core.getByText(/missed or guessed drill/).count(),0);
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),SCORES_KEY),before);
    // Type first-answer evidence opens the same answered drill, never a fabricated lesson.
    await click(t2.locator('[data-identity-action^="readiness-Type II-drill:"]').first());
    await drills.getByRole('heading',{name:type.stem,exact:true}).waitFor();
    await drills.getByText('Here’s the clue',{exact:true}).waitFor();
    await click(b(drills,'Close assessment')); await report.waitFor();
    // Exact due spaced example launches directly, and return preserves the rest of the report.
    await click(t1.locator('[data-identity-action^="readiness-Type I-memory:"]').first());
    const check=view('Memory check');await check.getByRole('heading',{name:recallCasesFor(memory)[0].prompt,exact:true}).waitFor();
    await click(b(check,recallCasesFor(memory)[0].right));await check.getByRole('heading',{name:'Remembered'}).waitFor();
    await click(b(check,'Done'));await report.waitFor();
    assert.equal(await t1.getByText('Memory check due',{exact:true}).count(),0);
    await click(b(readiness,'Open Universal practice'));
    await view('Universal practice exam').waitFor();
    await click(b(view('Universal practice exam'),'Close Universal practice'));await report.waitFor();
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),SCORES_KEY),before);
    await click(b(readiness,'Back to My Study'));await b(my,/^Exam readiness/).waitFor();
    assert.equal(errors.length,0,errors.join('\n'));
    console.log('PASS',width,'readiness exact topics, offline test evidence, drill/memory/Universal return, no score mutation');
    await context.close();
  }
} finally {await browser.close();}
