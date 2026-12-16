import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args:['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';

try {
  for (const [width,height,zoom,contrast] of [[320,640,200,true],[390,830,100,false]]) {
    const context = await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,
      reducedMotion:'reduce',colorScheme:'dark'});
    try {
      if (contrast) await context.addInitScript(() => localStorage.setItem('kelvin_theme_v41','"tinted"'));
      const page = await context.newPage();
      page.setDefaultTimeout(8500);
      await page.goto(origin + '/?reel=reel-worksheet-superheat');
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
      if (contrast) { await context.setOffline(true); await page.reload(); }
      await page.addStyleTag({content:`html:root{font-size:${zoom}% !important;--safe-top:47px;--safe-bottom:34px}`});
      await page.evaluate(() => document.fonts.ready);
      const card = page.locator('[data-reel-id="reel-worksheet-superheat"]');
      const opener = card.getByRole('button',{name:'Diagram',exact:true});
      await opener.tap();
      const sheet = page.getByRole('dialog',{name:'Chart and pipe temperature',exact:true});
      await sheet.waitFor();
      const readings = sheet.getByRole('group',{name:'Compare the two readings'});
      const chart = readings.getByRole('button',{name:/P\/T chart.*43°F/});
      const clamp = readings.getByRole('button',{name:/Pipe clamp.*55°F/});
      const formula = sheet.getByText('55°F − 43°F = 12°F of superheat',{exact:true});
      await formula.waitFor();
      const opening = await formula.evaluate(result=>{
        const sc=result.closest('[data-kelvin-sheet-scroll]');
        const body=sc.getBoundingClientRect();
        const graph=sc.querySelector('svg:has([data-reading-point])');
        const controls=sc.querySelector('[aria-label="Compare the two readings"]');
        const frame=el=>{
          const r=el.getBoundingClientRect();
          return [Math.round(r.top),Math.round(r.bottom)];
        };
        return {scroll:sc.scrollTop,fold:Math.round(Math.min(body.bottom,innerHeight)),top:Math.round(body.top),
          controls:frame(controls),graph:frame(graph),result:frame(result)};
      });
      assert.equal(opening.scroll,0);
      for (const key of ['controls','graph','result']) {
        assert(opening[key][0]>=opening.top-1 && opening[key][1]<=opening.fold+1,
          `${key} should fit above the opening fold at ${width}×${height}/${zoom}: ${JSON.stringify(opening)}`);
      }
      assert(opening.controls[1]<=opening.graph[0] && opening.graph[1]<=opening.result[0],'Readings, graph and result stay in one visual sequence');
      assert.equal(await chart.getAttribute('aria-pressed'),'false');
      await clamp.tap();
      assert.equal(await clamp.getAttribute('aria-pressed'),'true');
      assert.equal(await sheet.locator('[data-reading-point="clamp"]').getAttribute('data-active'),'true');
      await sheet.getByText(/actual pipe temperature, not a value from the chart/).waitFor();
      await chart.focus();
      await page.keyboard.press('Enter');
      assert.equal(await chart.getAttribute('aria-pressed'),'true');
      assert.equal(await sheet.locator('[data-reading-point="chart"]').getAttribute('data-active'),'true');
      await sheet.getByText(/pressure at the same point as the clamp/).waitFor();
      await formula.waitFor();
      await sheet.getByText(/Superheat is suction-line temperature minus vapor saturation/).waitFor();
      await sheet.getByRole('button',{name:/^Close/}).tap();
      await sheet.waitFor({state:'hidden'});
      await page.waitForFunction(el=>document.activeElement===el,await opener.elementHandle());
      console.log(`PASS ${width}×${height}/${zoom}%: both measurements, graph and unchanged result fit before interaction; touch, keyboard and focus preserved`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
