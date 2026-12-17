import assert from 'node:assert/strict';
import { NEXT_DAY_RECALL_KEY, recordRecallMiss } from '../src/nextDayRecall.js';
import { SCORES_KEY } from '../src/studyHubData.js';
import { recallCasesFor, recallSection, recallTitle } from '../src/recallCases.js';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args:['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const subject = process.env.KELVIN_SPACED_TOPIC ?? 'type2-charge';
assert.ok(['type2-charge','type2-exceptions','type2-components','basics-gauges','small-disposal','type3-oil','type3-freeze','type3-purge','type2-pt','type3-recover','type2-leak','small-recover','basics-cycle','basics-units'].includes(subject));
const id = subject.startsWith('basics-') ? subject : 'type-lesson:' + subject;
const day = n => new Date(2026, 11, n, 15).getTime();

try {
  for (const width of [320,390]) {
    const context = await browser.newContext({viewport:{width,height:830},isMobile:true,hasTouch:true,
      colorScheme:'dark', reducedMotion:'reduce'});
    try {
      const page = await context.newPage();
      await page.clock.setFixedTime(day(15));
      page.setDefaultTimeout(6500);
      await context.addInitScript(({key,record,contrast})=>{
        if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(record));
        if(contrast) localStorage.setItem('kelvin_theme_v41','"tinted"');
      },{key:NEXT_DAY_RECALL_KEY,record:recordRecallMiss({},id,day(14)),contrast:width===320});
      const get = key => page.evaluate(k=>localStorage.getItem(k),key);
      const record = async () => JSON.parse(await get(NEXT_DAY_RECALL_KEY))[id];
      const b = (scope,name) => scope.getByRole('button',{name,exact:typeof name==='string'});
      const view = name => page.getByRole('dialog',{name,exact:true});
      const my = view('My Study'), list = view('Memory checks'), check = view('Memory check'), topic = view('Review topic');
      const row = b(my,/^Memory checks/);
      const openStudy = async () => {
        await b(page,'Study menu').tap();
        await b(view('Study menu'),/^My Study/).tap();
      };
      const openDue = async () => {
        await row.tap();
        await b(list,recallTitle(id)+' · '+recallSection(id)).tap();
      };
      const zoom = async()=>page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${width===320?'font-size:200% !important;':''}}`});
      await page.goto(origin);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      if(width===320) await context.setOffline(true);
      await zoom();
      const scores = await get(SCORES_KEY);
      const first = recallCasesFor(id)[0];
      await openStudy();
      await openDue();
      await check.getByRole('heading',{name:first.prompt, exact:true}).waitFor();
      await b(check,first.wrong).tap();
      await check.getByRole('heading',{name:'Worth another look'}).waitFor();
      assert.equal((await record()).used,1);
      assert.equal((await record()).remembered,false);
      await b(check,'Review this topic').tap();
      await topic.getByRole('heading',{name:recallTitle(id)}).waitFor();
      if (subject === 'type2-leak') await topic.getByText(/purpose to pick the threshold/).waitFor();
      if (subject === 'type2-exceptions') await topic.getByText(/A leak alone doesn’t qualify/).waitFor();
      if (subject === 'type2-pt') await topic.getByText(/same point under the same operating conditions/).waitFor();
      if (subject === 'type2-components') await topic.getByText(/Follow each pipe/).waitFor();
      if (subject === 'basics-gauges') await topic.getByText(/must describe the same point/).waitFor();
      if (subject === 'small-disposal') await topic.getByText(/reason to believe it’s false/).waitFor();
      if (subject === 'type3-recover') await topic.getByText(/absolute scale starts at a perfect vacuum/).waitFor();
      if (subject === 'type3-purge') await topic.getByText(/squeezed bottle let go underwater/).waitFor();
      if (subject === 'type3-freeze') await topic.getByText(/standing water in the tubes/).waitFor();
      if (subject === 'type3-oil') await topic.getByText(/does not verify the evacuation required for disposal/).waitFor();
      await b(topic,'Back to memory check result').tap();
      await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this topic');
      await b(check,'Done').tap();
      await my.waitFor();
      assert.equal(await row.count(),0,'A miss does not immediately offer the same check');
      await page.clock.setFixedTime(day(16));
      await page.reload();
      await zoom();
      await openStudy();
      await openDue();
      const second = recallCasesFor(id)[1];
      assert.notEqual(first.prompt,second.prompt);
      await check.getByRole('heading',{name:second.prompt,exact:true}).waitFor();
      await b(check,second.right).tap();
      await check.getByRole('heading',{name:'Remembered'}).waitFor();
      if (subject === 'type2-leak') await check.getByRole('status').getByText(/above 10% for comfort cooling but below 20%/).waitFor();
      if (subject === 'type3-recover') await check.getByRole('status').getByText(/when local air pressure is different/).waitFor();
      if (subject === 'type3-purge') await check.getByRole('status').getByText(/at the opening, not the equipment label/).waitFor();
      if (subject === 'type3-freeze') await check.getByRole('status').getByText(/compressor switch is not proof/).waitFor();
      if (subject === 'type2-pt') await check.getByRole('status').getByText(/same spot still need to describe/).waitFor();
      if (subject === 'type2-components') await check.getByRole('status').getByText(/Follow the pipes/).waitFor();
      assert.ok(await check.getByRole('status').getByText(second.why,{exact:true}).isVisible());
      assert.equal((await record()).used,2);
      assert.equal((await record()).remembered,true);
      assert.equal(await get(SCORES_KEY),scores);
      await b(check,'Done').tap();
      await my.waitFor();
      assert.equal(await row.count(),0,'A successful answer closes the follow-up');
      console.log(`PASS ${width}px: ${subject} wrong answer, lesson return, clean later-day transfer and isolated score`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
