import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args:['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const vessels = 'reel-worksheet-two-vessels';
try {
  for (const [width,height,zoom,contrast] of [[320,640,200,true],[390,830,100,false]]) {
    const context = await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,
      colorScheme:'dark',reducedMotion:'reduce'});
    try {
      if (contrast) await context.addInitScript(() => localStorage.setItem('kelvin_theme_v41','"tinted"'));
      const page = await context.newPage();
      page.setDefaultTimeout(8500);
      await page.goto(origin+'/?reel='+vessels);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      if (contrast) { await context.setOffline(true); await page.reload(); }
      await page.addStyleTag({content:`html:root{font-size:${zoom}% !important;--safe-top:47px;--safe-bottom:34px}`});
      await page.evaluate(()=>document.fonts.ready);
      const opener = page.locator(`[data-reel-id="${vessels}"]`).getByRole('button',{name:'Diagram',exact:true});
      await opener.tap();
      const sheet = page.getByRole('dialog',{name:'Trace the two lines'});
      const trace = sheet.getByRole('region',{name:'Trace the two vessel locations'});
      const receiver=trace.getByRole('button',{name:'Receiver',exact:true});
      const accumulator=trace.getByRole('button',{name:'Suction accumulator',exact:true});
      const pair=trace.getByRole('group',{name:'Choose a vessel to trace'});
      await pair.waitFor();
      const layout=await pair.evaluate(el=>{
        const sc=el.closest('[data-kelvin-sheet-scroll]');
        const f=sc.getBoundingClientRect();
        const within=e=>{
          const r=e.getBoundingClientRect();
          return r.top>=f.top-1 && r.bottom<=Math.min(f.bottom,innerHeight)+1 && r.width>=44 && r.height>=24;
        };
        return {start:sc.scrollTop, horizontal:sc.scrollWidth-sc.clientWidth,
          art:[...el.querySelectorAll('svg')].map(within),
          rows:[...el.querySelectorAll('button')].map(within),
          lineLabels:[...el.querySelectorAll('button')].map(b=>document.getElementById(b.getAttribute('aria-describedby'))?.textContent)};
      });
      assert.deepEqual(layout,{start:0,horizontal:0,art:[true,true],rows:[true,true],lineLabels:['Liquid line','Suction line']});
      assert.equal(await receiver.locator('[data-vessel-kind="receiver"] [data-vessel-fill]').count(),1);
      assert.equal(await accumulator.locator('[data-vessel-kind="accumulator"] [data-vessel-fill]').count(),0);
      const liquid = trace.getByRole('list',{name:'Liquid line order'});
      assert.deepEqual(await liquid.getByRole('listitem').allTextContents(),['Condenser','↓Receiver','↓Metering device']);
      await accumulator.tap();
      const suction = trace.getByRole('list',{name:'Suction line order'});
      assert.deepEqual(await suction.getByRole('listitem').allTextContents(),['Evaporator','↓Suction accumulator','↓Compressor']);
      assert.equal(await accumulator.locator('[data-vessel-kind="accumulator"] [data-vessel-fill]').count(),1);
      assert.equal(await receiver.locator('[data-vessel-kind="receiver"] [data-vessel-fill]').count(),0);
      await receiver.focus();
      await page.keyboard.press('Enter');
      assert.equal(await receiver.getAttribute('aria-pressed'),'true');
      await liquid.getByText('Metering device').waitFor();
      await trace.getByText('Not every system has both vessels.').waitFor();
      await sheet.getByRole('button',{name:/^Close/}).tap();
      await sheet.waitFor({state:'hidden'});
      await page.waitForFunction(el=>document.activeElement===el,await opener.elementHandle());
      console.log(`PASS ${width}×${height}/${zoom}%: both cutaways and path labels visible, touch and keyboard change the working route`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
