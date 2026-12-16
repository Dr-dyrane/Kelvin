import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const samples = [
  { id:'reel-worksheet-high-head', title:/High head: look outside/, labels:['Entering air','Leaving air','Condenser'],
    note:/Find ambient temperature in the air entering the condenser/, first:'Entering air', other:'Leaving air',
    firstDetail:/Outdoor ambient is measured in the air entering the condenser/, otherDetail:/temperature is not outdoor ambient/ },
  { id:'reel-worksheet-low-suction', title:/Low suction: look indoors/, labels:['Indoor airflow','Feed side'],
    note:/A refrigerant-feed problem can also lower it/, first:'Indoor airflow', other:'Refrigerant feed',
    firstDetail:/low suction does not by itself prove a low charge/, otherDetail:/Low suction alone cannot tell these faults apart/ },
];

try {
  for (const [width, zoom, contrast] of [[320, 200, true], [390, 100, false]]) {
    const context = await browser.newContext({ viewport: {width, height:contrast ? 640 : 830}, isMobile:true, hasTouch:true,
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
        const explanation = sheet.getByText(sample.note);
        const first = sheet.getByRole('button',{name:sample.first,exact:true});
        const other = sheet.getByRole('button',{name:sample.other,exact:true});
        assert(await explanation.evaluate((el,button) => Boolean(el.compareDocumentPosition(button)&Node.DOCUMENT_POSITION_FOLLOWING),await first.elementHandle()),
          'The original explanation still comes before the teaching controls');
        assert.equal(await first.getAttribute('aria-pressed'),'true');
        await other.tap();
        assert.equal(await other.getAttribute('aria-pressed'),'true');
        await sheet.getByText(sample.otherDetail).waitFor();
        await first.focus();
        await page.keyboard.press('Enter');
        assert.equal(await first.getAttribute('aria-pressed'),'true');
        await sheet.getByText(sample.firstDetail).waitFor();
        await sheet.getByRole('button',{name:/^Close/}).tap();
        await sheet.waitFor({state:'hidden'});
        await page.waitForFunction(el => document.activeElement === el,await opener.elementHandle());
        if (contrast) await context.setOffline(false);
      }
      console.log(`PASS ${width}px/${zoom}%: art-first Reel sheets, intact comparison controls and focus return`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
