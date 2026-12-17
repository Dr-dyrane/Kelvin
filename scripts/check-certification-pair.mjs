import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath?{executablePath,args:['--no-sandbox']}:{});
const origin=process.env.KELVIN_TEST_URL??'http://localhost:4173';
try {
  for (const width of [320,390]) {
    const narrow=width===320;
    const context=await browser.newContext({viewport:{width,height:narrow?640:830},isMobile:true,
      hasTouch:true,colorScheme:'dark',reducedMotion:'reduce'});
    try {
      if(narrow) await context.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
      const page=await context.newPage();
      page.setDefaultTimeout(8000);
      await page.goto(origin+'/?reels=1');
      await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
      if(narrow) await context.setOffline(true);
      await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;font-size:${narrow?200:100}% !important}`});
      const b=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
      await b(page,'Search Kelvin').tap();
      const search=page.getByRole('dialog',{name:'Search Kelvin',exact:true});
      await b(search,'All').tap();
      await search.getByRole('searchbox').fill('The front-door key');
      await b(search,/The front-door key/).tap();
      await search.waitFor({state:'hidden'});
      await page.waitForFunction(()=>document.activeElement?.dataset.reelId==='c3_2');
      const reel=page.locator('[data-reel-id="c3_2"]');
      const diagram=reel.getByRole('img',{name:/A pass in Core plus a pass in Type II/});
      await diagram.waitFor();
      assert.deepEqual(await diagram.locator('text').allTextContents(),['Core','Type II','Type II','card']);
      if(process.env.ART_CAPTURE) await diagram.screenshot({path:`/tmp/kelvin-certification-${width}.png`});
      if(narrow) await b(reel,'Check yourself').press('Enter'); else await b(reel,'Check yourself').tap();
      await b(reel,'18/25 on Type II alone without Core').tap();
      await reel.getByRole('status').filter({hasText:/Not quite/}).waitFor();
      await b(reel,'Back to reel').tap();
      await diagram.waitFor();
      console.log(`PASS ${width}px: certification illustration, Reel check and return${narrow?' offline':''}`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
