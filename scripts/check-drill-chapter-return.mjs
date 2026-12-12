import assert from 'node:assert/strict';
import { corePracticePool } from '../src/coreDrills.js';
import { shuffleDet } from '../src/examBank.js';

const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE??'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath?{executablePath,args:['--no-sandbox']}:{});
const url=process.env.KELVIN_TEST_URL??'http://localhost:4173';
try {
  for (const width of [320,390]) {
    const context=await browser.newContext({viewport:{width,height:710},isMobile:true,hasTouch:true,colorScheme:'dark',
      reducedMotion:width===320?'reduce':'no-preference'});
    const page=await context.newPage();page.setDefaultTimeout(8000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url);
    await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
    await page.evaluate(()=>localStorage.setItem('kelvin_mastery_v41',JSON.stringify({ch2:{ts:Date.now(),mastery:1}})));
    await page.reload();
    if (width===320) await page.addStyleTag({content:'html:root {font-size:150% !important}'});
    const view=name=>page.getByRole('dialog',{name,exact:true});
    const tap=(scope,name)=>scope.getByRole('button',{name,exact:true}).tap();
    const drills=view('Practice drills');
    const domain='Cycle & Gauges';
    const pool=corePracticePool(domain);
    const index=pool.findIndex((q,i)=>i>0&&q.chNum===7);
    assert(index>0);
    const q=pool[index];
    const options=shuffleDet(q.opts,q.id+'_1');
    await tap(page,'Lab');
    await tap(page,'Drills & Proctor');
    await tap(drills,'Practice topic');
    await tap(view('Practice topic'),domain);
    for(let i=0;i<index;i++) await tap(drills,'Next');
    const selected = options.find(o=>!o.ok).item;
    const right = options.find(o=>o.ok).item;
    await tap(drills,'Guessing');
    await tap(drills,selected);
    await drills.getByRole('status').getByText('Here’s the clue').waitFor();
    const question=drills.getByRole('heading',{name:q.stem,exact:true});
    const chapter=drills.getByRole('button',{name:'Open Chapter 7',exact:true});
    await chapter.scrollIntoViewIfNeeded();
    const top = await chapter.evaluate(el=>el.closest('[data-kelvin-sheet-scroll]').scrollTop);
    assert(top>0);
    await chapter.tap();
    const lesson=page.getByRole('dialog',{name:/^Chapter 7:/});
    await lesson.waitFor();
    await lesson.getByRole('button',{name:/Close/i}).first().tap();
    await question.waitFor();
    const saved=drills.getByRole('button',{name:selected,exact:true});
    assert.equal(await saved.getAttribute('aria-pressed'),'true');
    assert.equal(await drills.getByRole('button',{name:'Guessing',exact:true}).getAttribute('aria-pressed'),'true');
    const rightResult=drills.getByRole('button',{name:right,exact:true});
    assert.ok(await rightResult.getAttribute('aria-describedby'));
    assert.equal(await saved.evaluate(el=>el.querySelector('[aria-hidden=true]')?.classList.contains('rounded-full')),true);
    await chapter.evaluate(el=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    assert.ok(Math.abs(await chapter.evaluate(el=>el.closest('[data-kelvin-sheet-scroll]').scrollTop)-top)<35);
    assert.equal(await chapter.evaluate(el=>el===document.activeElement),true);
    await tap(drills,'Close assessment');
    await tap(page,'Drills & Proctor');
    await question.waitFor();
    assert.equal(await saved.getAttribute('aria-pressed'),'true');
    await tap(drills,'Previous question');
    await drills.getByRole('heading',{name:pool[index-1].stem,exact:true}).waitFor();
    assert.deepEqual(errors,[]);
    await context.close();
    console.log('PASS '+width+'px: Lab → filtered drill → Chapter 7 → exact answer, confidence, focus and position on return');
  }
} finally {await browser.close();}
