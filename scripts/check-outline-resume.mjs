import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args:['--no-sandbox'] } : {});
const url = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const key = 'kelvin_lesson_drafts_v41';
const saved = {
  ch6: {kind:'course-mission',step:0,examplePage:1,practiceOpen:false,prediction:1,revealed:true,pick:0,updatedAt:10},
  ch7: {kind:'classic',step:3,finalSub:'quiz',numDone:true,picked:0,updatedAt:20},
};
try {
  for (const width of [320,390]) {
    const context=await browser.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,
      colorScheme:width===320?'light':'dark',reducedMotion:width===320?'reduce':'no-preference'});
    try {
      const page=await context.newPage();
      page.setDefaultTimeout(8000);
      const errors=[];
      if(width===320) await page.addInitScript(()=>localStorage.setItem('kelvin_theme_v41',JSON.stringify('tinted')));
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(url);
      await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
      await page.evaluate(([k,drafts])=>localStorage.setItem(k,JSON.stringify(drafts)),[key,saved]);
      if(width===320) await context.setOffline(true);
      await page.reload();
      await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${width===320?'font-size:200% !important;':''}}`});
      const b=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
      const lesson=n=>page.getByRole('dialog',{name:new RegExp('^Chapter '+n+':')});
      async function open(n) {
        await b(page,new RegExp('^Chapter '+n+':')).first().tap();
        await b(page.locator('dialog[open]').last(),/^(Open|Continue|Review) lesson$/).tap();
        await lesson(n).waitFor();
      }
      async function jump(from,to) {
        await b(lesson(from),'Topics in this unit').tap();
        const list=page.getByRole('list',{name:'Unit lessons'});
        const current=list.locator('button[aria-current=step]');
        await current.waitFor();
        assert(await current.evaluate(row=>{
          const title=row.querySelector('.kelvin-type-row-title');
          const style=getComputedStyle(title);
          return title.getBoundingClientRect().width>=144 && row.scrollWidth<=row.clientWidth+1
            && row.getBoundingClientRect().height>=44 && parseFloat(style.fontSize)>=(innerWidth<=320 ? 28 : 15);
        }),'The current lesson leaves usable room for its large-text title');
        await b(list,new RegExp('Chapter '+to)).tap();
        await lesson(to).waitFor();
      }
      const drafts=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
      await open(5);
      await jump(5,6);
      await b(lesson(6),'See the example').waitFor();
      await jump(6,7);
      await b(lesson(7),'Save and close').tap();
      await lesson(7).waitFor({state:'hidden'});
      const after=await drafts();
      assert.deepEqual(after.ch6,saved.ch6,'Reading from the outline must not erase the guided worked-example marker');
      assert.deepEqual(after.ch7,saved.ch7,'Reading from the outline must not erase the Classic answer or resume marker');
      await open(6);
      await b(lesson(6),'Try it').waitFor();
      await jump(6,5);
      await jump(5,6);
      await b(lesson(6),'See the example').tap();
      await b(lesson(6),'Try it').waitFor();
      assert.equal((await drafts()).ch6.examplePage,1);
      assert.ok((await drafts()).ch6.updatedAt>saved.ch6.updatedAt,'Moving forward from the outline resumes normal saving');
      assert.equal((await drafts()).ch6.pick,saved.ch6.pick);
      await b(lesson(6),'Save and close').tap();
      await lesson(6).waitFor({state:'hidden'});
      assert.deepEqual(errors,[]);
      console.log(`PASS ${width}px: outline opens explanations, saved guided and Classic markers survive, active reading still saves`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
