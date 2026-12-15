import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const id = 'c14_1';
try {
  for (const [width, contrast] of [[320, false], [390, false], [320, true]]) {
    const small = width === 320;
    const context = await browser.newContext({ viewport:{ width, height:small?640:830 },
      isMobile:true, hasTouch:true, colorScheme:small?'light':'dark', reducedMotion:small?'reduce':'no-preference' });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(7500);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      if (contrast) await page.addInitScript(() => localStorage.setItem('kelvin_theme_v41', '"tinted"'));
      await page.goto(origin + '/?reels=1');
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      if (contrast) await page.waitForFunction(() => document.documentElement.dataset.kelvinAppearance === 'contrast');
      await page.addStyleTag({ content: `html:root{--safe-top:47px;--safe-bottom:34px;${small?'font-size:150% !important;':''}}` });
      const b = (scope, name) => scope.getByRole('button', { name, exact:typeof name === 'string' });
      const search = page.getByRole('dialog', {name:'Search Kelvin',exact:true});
      await b(page, 'Search Kelvin').tap();
      await b(search, 'All').tap();
      await search.getByRole('searchbox').fill('Keep the receipt');
      await b(search, /Keep the receipt/).tap();
      await search.waitFor({state:'hidden'});
      await page.waitForFunction(id => document.activeElement?.dataset.reelId === id, id);
      const reel = page.locator(`[data-reel-id="${id}"]`);
      const art = reel.getByRole('img', { name: /Mid-size appliance disposal record/ });
      await art.scrollIntoViewIfNeeded();
      for (const label of ['Each job', 'Place, date, gas', 'Monthly totals', 'Recovered by gas', 'Transfers', 'Who, when, amount']) {
        assert.equal(await art.getByText(label, {exact:true}).count(), 1);
      }
      assert(await art.evaluate(svg => {
        const v=svg.getBoundingClientRect();
        const boxes=[...svg.querySelectorAll('text')].map(e=>e.getBoundingClientRect());
        return boxes.every((b,i)=>b.left>=v.left && b.right<=v.right && b.top>=v.top &&
          b.bottom<=v.bottom && boxes.slice(i+1).every(m=>b.right<m.left || m.right<b.left ||
          b.bottom<m.top || m.bottom<b.top));
      }), 'Caption boxes must fit and not overlap');
      assert(await art.evaluate(svg => [...svg.querySelectorAll('text')].every(text => {
        const t = text.getBoundingClientRect();
        return [...svg.closest('article').querySelectorAll('.kelvin-reel-card-actions button svg')].every(icon => {
          const i = icon.getBoundingClientRect();
          return t.right + 2 < i.left || i.right < t.left || t.bottom < i.top || i.bottom < t.top;
        });
      })), 'Reel shortcuts must not overlap the labels');
      if (process.env.ART_CAPTURE) await art.screenshot({path:`/tmp/record-${width}-${contrast}.png`});
      await b(reel, 'Check yourself').tap();
      await reel.getByRole('heading',{name:/used refrigerant can be sold/i}).waitFor();
      await b(reel, 'Back to reel').tap();
      const path = page.getByRole('navigation', {name:'Kelvin tabs'});
      await b(path, 'Path').tap();
      await b(page, /^Chapter 14:/).first().tap();
      const checkpoint = page.locator('dialog[open]').last();
      await checkpoint.getByRole('img', {name:/Mid-size appliance disposal record/}).waitFor();
      await b(checkpoint, /^(Open|Continue|Review) lesson$/).tap();
      const lesson = page.getByRole('dialog', {name:/^Chapter 14:/});
      await b(lesson, 'Compare the jobs').tap();
      await b(lesson, 'Equipment label').tap();
      await b(lesson, 'Disposal record').tap();
      await lesson.getByText(/12 lb when full/).waitFor();
      await lesson.getByText(/month’s R-22 total/).waitFor();
      await b(lesson,'Save and close').tap();
      assert.deepEqual(errors, []);
      console.log(`PASS ${width}px contrast=${contrast}: record labels, Reel check and Core worked example`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
