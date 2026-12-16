import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const samples = [
  { id: 'reel-what-moves-the-air', title: /What moves the air/, labels: ['Natural','Forced','Warm air rises','Fan moves air'] },
  { id: 'reel-worksheet-heat-transfer', title: /Three ways heat travels/, labels: ['Contact','Airflow','Waves'], interactive: true },
];

try {
  for (const [width, zoom, contrast] of [[320, 200, true], [390, 100, false]]) {
    const context = await browser.newContext({ viewport: {width, height:830}, isMobile:true, hasTouch:true,
      reducedMotion:'reduce', colorScheme:'dark' });
    try {
      if (contrast) await context.addInitScript(() => localStorage.setItem('kelvin_theme_v41','"tinted"'));
      const page = await context.newPage();
      page.setDefaultTimeout(8500);
      for (const sample of samples) {
        await page.goto(origin + '/?reels=1');
        await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
        if (contrast) await context.setOffline(true);
        await page.addStyleTag({content:`html:root{font-size:${zoom}% !important;--safe-top:47px;--safe-bottom:34px}`});
        await page.evaluate(() => document.fonts.ready);
        await page.getByRole('button',{name:'Search Kelvin',exact:true}).tap();
        const search = page.getByRole('dialog',{name:'Search Kelvin',exact:true});
        await search.getByRole('button',{name:'All',exact:true}).tap();
        await search.getByRole('searchbox').fill(sample.title.source);
        await search.getByRole('button',{name:sample.title}).first().tap();
        await search.waitFor({state:'hidden'});
        await page.waitForFunction(id => document.activeElement?.dataset.reelId === id, sample.id);
        const opener = page.locator(`[data-reel-id="${sample.id}"]`).getByRole('button',{name:'Diagram',exact:true});
        await opener.tap();
        const sheet = page.getByRole('dialog');
        const art = sheet.locator('svg.kelvin-study-vignette');
        await art.waitFor();
        const opening = await art.evaluate(svg => {
          const scroller = svg.closest('[data-kelvin-sheet-scroll]');
          const bounds = scroller.getBoundingClientRect();
          const drawing = svg.getBoundingClientRect();
          return { start:scroller.scrollTop, top:drawing.top, bottom:drawing.bottom,
            bodyTop:bounds.top, bodyBottom:Math.min(bounds.bottom, innerHeight) };
        });
        assert.equal(opening.start,0, sample.id);
        assert.ok(opening.top >= opening.bodyTop - 1 && opening.bottom <= opening.bodyBottom - 2,
          `${sample.id} art should be fully visible without scrolling at ${width}/${zoom}: ${JSON.stringify(opening)}`);
        assert.deepEqual(await art.locator('text').allTextContents(),sample.labels);
        if (sample.interactive) {
          const convection = sheet.getByRole('button',{name:'Convection',exact:true});
          await convection.tap();
          assert.equal(await convection.getAttribute('aria-pressed'),'true');
          await sheet.getByText(/fan moves warm room air/).waitFor();
          const radiation = sheet.getByRole('button',{name:'Radiation',exact:true});
          await radiation.focus();
          await page.keyboard.press('Enter');
          assert.equal(await radiation.getAttribute('aria-pressed'),'true');
          await sheet.getByText(/electromagnetic waves/).first().waitFor();
        }
        await sheet.getByRole('button',{name:/^Close/}).tap();
        await sheet.waitFor({state:'hidden'});
        await page.waitForFunction(el => document.activeElement === el,await opener.elementHandle());
        if (contrast) await context.setOffline(false);
      }
      console.log(`PASS ${width}px/${zoom}%: art-first Reel sheets, intact comparison controls and focus return`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
