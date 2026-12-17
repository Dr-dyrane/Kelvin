import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath?{executablePath,args:['--no-sandbox']}: {});
const origin=process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  for(const width of [320,390]){
    const context=await browser.newContext({viewport:{width,height:740},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    try {
      const page=await context.newPage();
      page.setDefaultTimeout(7000);
      const errors=[]; page.on('pageerror', e=>errors.push(e.message));
      const b=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
      const search=page.getByRole('dialog',{name:'Search Kelvin',exact:true});
      const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
      const searchButton=b(page,'Search Kelvin');
      const heading=lesson.getByRole('heading',{name:'A leak can pull air in',exact:true});
      await page.goto(origin);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      if(width===320){await context.setOffline(true);await page.reload();}
      await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${width===320?'font-size:200% !important;':''}}`});
      await searchButton.tap();
      await search.getByRole('searchbox').fill('How does a purge unit work?');
      await b(search,/^A leak can pull air in/).tap();
      await heading.waitFor();
      await b(lesson,/^Close/).first().tap();
      await lesson.waitFor({state:'hidden'});
      await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Search Kelvin');
      await searchButton.tap();
      if(await b(search,'Clear search').isVisible()) await b(search,'Clear search').tap();
      await b(search,'Ask Kelvin').tap();
      const form=page.getByRole('textbox',{name:'Ask Kelvin'});
      await form.fill('How does a purge unit work?');
      await b(page,'Ask question').tap();
      await page.getByText(/frequent purging doesn’t locate a leak/i).waitFor();
      await b(page,/^Open “A leak can pull air in”/).tap();
      await heading.waitFor();
      await b(lesson,/^Close/).first().tap();
      await lesson.waitFor({state:'hidden'});
      await searchButton.tap();
      if(await b(search,'Clear search').isVisible()) await b(search,'Clear search').tap();
      await b(search,'Browse lessons on Path').tap();
      await search.waitFor({state:'hidden'});
      await b(page.getByRole('navigation',{name:'Kelvin tabs'}),'Path').waitFor();
      const question='Can air in a recovery cylinder raise its pressure?';
      const recoveryHeading=lesson.getByRole('heading',{name:'Where does the gas go?',exact:true});
      await searchButton.tap();
      await search.getByRole('searchbox').fill(question);
      await b(search,/^Where does the gas go/).tap();
      await recoveryHeading.waitFor();
      await b(lesson,/^Close/).first().tap();
      await lesson.waitFor({state:'hidden'});
      await searchButton.tap();
      if(await b(search,'Clear search').isVisible()) await b(search,'Clear search').tap();
      await b(search,'Ask Kelvin').tap();
      await form.fill(question);
      await b(page,'Ask question').tap();
      await page.getByText(/with liquid and vapor both present/).waitFor();
      await b(page,/^Open “Where does the gas go/).tap();
      await recoveryHeading.waitFor();
      await b(lesson,'Compare a working and stopped compressor').tap();
      await b(lesson,'When pressure doesn’t match').tap();
      await page.getByRole('dialog',{name:'When pressure doesn’t match',exact:true}).getByText(/If no liquid remains/).waitFor();
      await b(page.getByRole('dialog',{name:'When pressure doesn’t match',exact:true}),/^Back|^Close/).first().tap();
      await b(lesson,/^Close/).first().tap();
      await lesson.waitFor({state:'hidden'});
      for (const [phrase,title,body] of [
        ['Do I need follow-up verification below 200 lb?', 'Make the repair count', /Neither 200 lb nor a 35% leak rate/],
        ['Chiller purge', 'A leak can pull air in', /frequent purging doesn’t locate a leak/],
        ['Does mothballing a chiller pause the repair clock?', 'A leak can pull air in', /resume when refrigerant is added/],
        ['Pump says On but no flow', 'Cold enough to freeze', /does not prove water is moving/],
      ]) {
        await searchButton.tap();
        await search.getByRole('searchbox').fill(phrase);
        await b(search,new RegExp('^'+title)).tap();
        await lesson.getByRole('heading',{name:title,exact:true}).waitFor();
        await b(lesson,/^Close/).first().tap();
        await lesson.waitFor({state:'hidden'});
        await searchButton.tap();
        if(await b(search,'Clear search').isVisible()) await b(search,'Clear search').tap();
        await b(search,'Ask Kelvin').tap();
        await form.fill(phrase);
        await b(page,'Ask question').tap();
        await page.getByText(body).waitFor();
        await b(page,'Open “'+title+'”').tap();
        await lesson.getByRole('heading',{name:title,exact:true}).waitFor();
        if (title === 'Make the repair count') {
          await b(lesson,'Follow up and record the result').tap();
          await b(lesson,'Two deadlines to know').tap();
          const deadline=page.getByRole('dialog',{name:'Two deadlines to know',exact:true});
          await deadline.getByText(body).waitFor();
          await b(deadline,/^Back|^Close/).first().tap();
        }
        if (phrase.includes('mothballing')) {
          await b(lesson,'From the room into the chiller').tap();
          await b(lesson,'Plan to retrofit or retire').tap();
          const rule=page.getByRole('dialog',{name:'Plan to retrofit or retire',exact:true});
          await rule.getByRole('heading',{name:'Shutdown isn’t enough'}).waitFor();
          await rule.getByText(body).waitFor();
          await b(rule,/^Back|^Close/).first().tap();
          await b(lesson,'Plan to retrofit or retire').waitFor();
        }
        await b(lesson,/^Close/).first().tap();
        await lesson.waitFor({state:'hidden'});
      }
      assert.deepEqual(errors,[]);
      console.log(`PASS ${width}px: Search and Ask open the same lesson; Browse returns to Path`);
    } finally {await context.close();}
  }
} finally {await browser.close();}
