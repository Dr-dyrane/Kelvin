import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args:['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const button = (scope,name) => scope.getByRole('button',{name,exact:true});
const progress = page => page.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>/progress|draft|score|round|mastery/i.test(k)).sort()));
try {
  for (const [width,zoom] of [[320,200],[375,150],[390,100]]) {
    const context = await browser.newContext({viewport:{width,height:760},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    try {
      const page = await context.newPage();
      const errors=[]; page.on('pageerror',e=>errors.push(e.message));
      page.setDefaultTimeout(8000);
      await page.goto(origin);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      if(width===320){await context.setOffline(true);await page.reload();}
      await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;font-size:${zoom}% !important}`});
      const before = await progress(page);
      await button(page,'Ask Kelvin').tap();
      const guide = page.getByRole('dialog',{name:'Kelvin Guide',exact:true});
      await button(guide,'Make sense of the chart').tap();
      const card=guide.getByRole('region',{name:'R-32 pressure and temperature'});
      const slider=card.getByRole('slider');
      const marker=card.locator('svg g[transform] > circle[r="6"]');
      await card.waitFor();
      assert.equal(await slider.getAttribute('aria-valuetext'),'133.1 psig, 45 degrees Fahrenheit saturation temperature');
      const mark = await marker.evaluate(el=>el.parentNode.getAttribute('transform'));
      await slider.press('ArrowRight');
      assert.equal(await slider.getAttribute('aria-valuetext'),'145.9 psig, 50 degrees Fahrenheit saturation temperature');
      assert.equal(await card.locator('[data-guide-pressure]').innerText(),'145.9 psig');
      assert.equal(await card.locator('[data-guide-saturation]').innerText(),'50°F');
      assert.notEqual(await marker.evaluate(el=>el.parentNode.getAttribute('transform')),mark);
      const plot=card.getByRole('img');
      await plot.scrollIntoViewIfNeeded();
      const box=await plot.boundingBox();
      await page.touchscreen.tap(box.x+box.width*0.13,box.y+box.height*0.45);
      await page.waitForFunction(()=>document.querySelector('[data-guide-saturation]')?.textContent==='0°F');
      const composer=guide.locator('footer').getByRole('textbox',{name:'Ask Kelvin'});
      await composer.fill('Make sense of the P/T chart'); await composer.press('Enter');
      assert.equal(await card.count(),2);
      assert.equal(await slider.first().getAttribute('aria-valuetext'),'49.2 psig, 0 degrees Fahrenheit saturation temperature');
      assert.equal(await slider.last().getAttribute('aria-valuetext'),'133.1 psig, 45 degrees Fahrenheit saturation temperature');
      assert(await guide.evaluate(el=>{
        const body=el.querySelector('.kelvin-choice-sheet-body'), footer=el.querySelector('footer');
        return body.scrollWidth<=body.clientWidth+1 && body.getBoundingClientRect().bottom<=footer.getBoundingClientRect().top+1;
      }));
      await button(guide,'Back to suggestions').press('Enter');
      await page.waitForFunction(()=>document.activeElement?.textContent?.trim()==='Make sense of the chart');
      await button(guide,'Make sense of the chart').tap();
      await button(card,'Open full Lab').tap();
      await guide.waitFor({state:'hidden'});
      await page.getByRole('heading',{name:'Lab',exact:true}).waitFor();
      await page.waitForFunction(()=>document.activeElement?.id==='kelvin-lab-title');
      await page.getByRole('img',{name:'R-32 pressure–temperature practice curve'}).waitFor();
      assert.equal(await progress(page),before);
      assert.deepEqual(errors,[]);
      console.log('PASS',width,zoom+'%','inline chart, exact rows, keyboard/touch, follow-up, Back focus, P/T Lab');
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
