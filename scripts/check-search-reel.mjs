import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const id = 'reel-water-on-the-cold-coil';
try {
  for (const width of [320, 390]) {
    const small = width === 320;
    const context = await browser.newContext({ viewport:{ width, height:small?640:830 },
      isMobile:true, hasTouch:true, colorScheme:small?'light':'dark', reducedMotion:small?'reduce':'no-preference' });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(7500);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(origin + '/?reels=1');
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      if (small) await context.setOffline(true);
      await page.addStyleTag({ content: `html:root{--safe-top:47px;--safe-bottom:34px;${small?'font-size:150% !important;':''}}` });
      const b = (scope, name) => scope.getByRole('button', { name, exact:typeof name === 'string' });
      const filter = page.getByRole('dialog', {name:'Filter reels', exact:true});
      await b(page, 'Filter reels').tap();
      await b(filter, small ? 'Saved (0)' : 'Heat & cooling').tap();
      if (!small) await b(page.getByRole('navigation', {name:'Kelvin tabs'}), 'Chart').tap();
      const search = page.getByRole('dialog', {name:'Search Kelvin',exact:true});
      await b(page, 'Search Kelvin').tap();
      await b(search, 'All').tap();
      await search.getByRole('searchbox').fill(small ? 'water on the cold coil' : 'Why the cold coil drips');
      await b(search, /Why the cold coil drips/).tap();
      await search.waitFor({state:'hidden'});
      await page.waitForFunction(id => document.activeElement?.dataset.reelId === id, id);
      const reel = page.locator(`[data-reel-id="${id}"]`);
      const placement = await reel.evaluate(el => {
        const viewport = el.closest('[role=region]');
        const snap = viewport.getBoundingClientRect().top + (parseFloat(getComputedStyle(viewport).scrollPaddingTop) || 0);
        const card = el.getBoundingClientRect();
        const visible = Math.min(viewport.getBoundingClientRect().bottom, card.bottom) - Math.max(snap, card.top);
        return { top: card.top - snap, visible };
      });
      assert.ok(placement.top >= -8 && placement.top < 72 && placement.visible > 300,
        'Selected Reel must be in view beneath the reading edge: '+JSON.stringify(placement));
      await b(reel, 'Check yourself').tap();
      await b(reel, 'The 54°F surface').tap();
      await reel.getByText('That’s right.').waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      assert.deepEqual(errors, []);
      console.log(`PASS ${width}px: exact Reel from ${small?'Saved offline':'Heat'}, focus, reading line, unscored check`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
