import assert from 'node:assert/strict';
const {chromium} = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox','--disable-dev-shm-usage']} : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const b = (scope,name) => scope.getByRole('button',{name,exact:typeof name==='string'});
try {
  for (const [width,zoom] of [[320,200],[390,100]]) {
    const context = await browser.newContext({viewport:{width,height:760},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      const errors = []; page.on('pageerror', err => errors.push(err.message));
      await page.goto(origin);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      if(width===320){await context.setOffline(true);await page.reload();}
      await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;font-size:${zoom}% !important}`});
      const before = await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([key])=>/progress|draft|score|round|mastery/i.test(key)).sort()));
      const guide = page.getByRole('dialog',{name:'Kelvin Guide',exact:true});
      await b(page,'Ask Kelvin').tap();
      const suggestion = b(guide,/^Explain this topic/);
      assert.match(await suggestion.innerText(), /Heat & refrigeration basics/);
      await suggestion.tap();
      await guide.getByRole('heading',{name:'How heat moves',exact:true}).waitFor();
      const composer = guide.locator('footer').getByRole('textbox',{name:'Ask Kelvin'});
      await composer.fill('What is superheat?'); await composer.press('Enter');
      await guide.getByRole('heading',{name:'Superheat',exact:true}).waitFor();
      await composer.fill('Show me an example'); await composer.press('Enter');
      await guide.getByRole('heading',{name:'Superheat',exact:true}).last().waitFor();
      assert.equal(await guide.getByText('Kelvin lesson 7 · page 4',{exact:true}).count(),2);
      const last = guide.getByRole('list',{name:'Kelvin conversation'}).locator(':scope > li').last();
      await b(last,'Open the worked visual').waitFor();
      assert(await guide.evaluate(el=>{
        const scroll=el.querySelector('.kelvin-choice-sheet-body');
        return scroll.scrollWidth<=scroll.clientWidth+1 && el.querySelector('input').getBoundingClientRect().height>=44;
      }));
      await b(guide,'Back to suggestions').tap();
      await page.waitForFunction(()=>document.activeElement?.textContent?.includes('Explain this topic'));
      await b(guide,/^Close/).first().tap();
      await guide.waitFor({state:'hidden'});
      assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([key])=>/progress|draft|score|round|mastery/i.test(key)).sort())),before);
      // A different screen should present its own context, not the Core Path.
      const tabs = page.getByRole('navigation',{name:'Kelvin tabs'});
      await b(tabs,'Chart').tap();
      await b(page,'Search Kelvin').tap();
      const search = page.getByRole('dialog',{name:'Search Kelvin',exact:true});
      await b(search,'Ask Kelvin').tap();
      assert.match(await suggestion.innerText(),/Refrigerant chart/);
      await suggestion.tap();
      await guide.getByRole('heading',{name:'How to use this chart',exact:true}).waitFor();
      await b(guide,'Open the refrigerant chart').waitFor();
      await b(guide,'Back to suggestions').tap();
      await b(guide,/^Close/).first().tap();
      await guide.waitFor({state:'hidden'});
      assert.deepEqual(errors,[]);
      console.log('PASS',width,zoom+'%', 'current page, exact topic, follow-up, offline progress invariance and focus return');
    } finally {await context.close();}
  }
} finally {await browser.close();}
