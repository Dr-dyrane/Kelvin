import assert from 'node:assert/strict';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath?{executablePath,args:['--no-sandbox']}: {});
const origin=process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const cases = [
  ['liquid receiver', 'Two tanks, two jobs', /^Condenser → metering device/, 'Service valves and pump-down', /main line is open and the gauge port is closed/],
  ['suction accumulator', 'Two tanks, two jobs', /^Evaporator → compressor/, 'Why refrigerant pressure can freeze water', /refrigerant can boil cold enough to freeze water/],
  ['evacuation table', 'Find the right row', /^High pressure, Under 200 lb, 0 inches/, 'When the needle moves back', /pressure rises|pressure rose|rebound/i],
];
try {
  for (const width of [320,390]) {
    const context=await browser.newContext({viewport:{width,height:740},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    try {
      const page=await context.newPage();
      page.setDefaultTimeout(7500);
      const errors=[];page.on('pageerror',err=>errors.push(err.message));
      const btn=(target,name)=>target.getByRole('button',{name,exact:typeof name==='string'});
      const dialog=name=>page.getByRole('dialog',{name,exact:true});
      const search=dialog('Search Kelvin'),lesson=dialog('Types I–III lessons');
      if(width===390) await page.addInitScript(()=>localStorage.setItem('kelvin_lens_v41',JSON.stringify('simple')));
      await page.goto(origin);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      if(width===320){await context.setOffline(true);await page.reload();}
      await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${width===320?'font-size:200% !important;':''}}`});
      for(const [query,title,reveal,detail,cue] of cases){
        await btn(page,'Search Kelvin').tap();
        await search.getByRole('searchbox').fill(query);
        await btn(search, new RegExp('^' + title.replace(/[?]/g,'\\?'))).tap();
        await lesson.getByRole('heading',{name:title,exact:true}).waitFor();
        if (await btn(lesson,reveal).isVisible()) await btn(lesson,reveal).tap();
        const opener=btn(lesson,detail);
        await opener.press('Enter');
        const sheet=dialog(detail);
        await sheet.getByText(cue).waitFor();
        assert.ok(await sheet.locator('[data-kelvin-sheet-scroll]').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        await page.keyboard.press('Escape');
        await sheet.waitFor({state:'hidden'});
        await page.waitForFunction(label=>document.activeElement?.textContent?.trim()===label,detail);
        await btn(lesson,'Close Universal lessons').tap();
        await lesson.waitFor({state:'hidden'});
      }
      assert.deepEqual(errors,[]);
      console.log(`PASS ${width}px: Type II receiver, service valves, freezing risk and recovery rebound`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
