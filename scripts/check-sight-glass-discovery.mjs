import assert from 'node:assert/strict';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const draftKey = 'kelvin_type_lesson_draft_v41';
const saved = { section:'Type II', lessonId:'type2-components', stage:'check',
  active:true, prediction:'liquid-line', selected:1, optionOrder:[2,1,0] };

try {
  for (const width of [320,390]) {
    const context = await browser.newContext({viewport:{width,height:740},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    try {
      const page=await context.newPage();
      page.setDefaultTimeout(7500);
      const errors=[]; page.on('pageerror',error=>errors.push(error.message));
      const btn=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
      const dialog=name=>page.getByRole('dialog',{name,exact:true});
      const search=dialog('Search Kelvin'), lesson=dialog('Types I–III lessons');
      const detail=dialog('What do the bubbles mean?');
      const searchOpener=btn(page,'Search Kelvin');
      const question='Why are there bubbles in the sight glass?';
      const snapshot=()=>page.evaluate(key=>({
        current:localStorage.getItem(key), archive:localStorage.getItem('kelvin_type_lesson_drafts_v41')
      }),draftKey);
      await page.goto(origin);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      if (width===320) { await context.setOffline(true); await page.reload(); }
      await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${width===320?'font-size:200% !important;':''}}`});
      await page.evaluate(({key,draft})=>localStorage.setItem(key,JSON.stringify(draft)),{key:draftKey,draft:saved});
      const before=await snapshot();

      for (const mode of ['search','ask']) {
        await searchOpener.tap();
        if(mode==='search') {
          await search.getByRole('searchbox').fill(question);
          await btn(search,/^What do the bubbles mean/).tap();
        } else {
          if(await btn(search,'Clear search').isVisible()) await btn(search,'Clear search').tap();
          await btn(search,'Ask Kelvin').tap();
          await page.getByRole('textbox',{name:'Ask Kelvin'}).fill(question);
          await btn(page,'Ask question').tap();
          await page.getByText(/Bubbles in a sight glass don’t prove a low charge/).waitFor();
          await btn(page,'Open “What do the bubbles mean?”').tap();
        }
        await detail.getByText('Bubbles visible',{exact:true}).waitFor();
        await detail.getByText('Moisture: dry',{exact:true}).waitFor();
        await btn(detail,'Show bubbles').tap();
        await detail.getByText('Clear liquid',{exact:true}).waitFor();
        assert.equal(await detail.locator('[data-sight-glass]').getAttribute('data-wet'),'false');
        if(mode==='search') await btn(detail,'Back to Two tanks, two jobs').tap();
        else await page.keyboard.press('Escape');
        await detail.waitFor({state:'hidden'});
        await lesson.getByRole('heading',{name:'Two tanks, two jobs',exact:true}).waitFor();
        await page.waitForFunction(()=>document.activeElement?.textContent?.trim()==='Two tanks, two jobs');
        assert.equal(await btn(lesson,'Liquid receiver').getAttribute('aria-pressed'),'true');
        assert.deepEqual(await snapshot(),before,'Opening the explanation does not rewrite either saved draft');
        await btn(lesson,'Close Universal lessons').tap();
        await lesson.waitFor({state:'hidden'});
        await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Search Kelvin');
      }
      assert.deepEqual(errors,[]);
      console.log(`PASS ${width}px: exact worked example, prior answer and focus preserved`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
