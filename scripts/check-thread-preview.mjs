import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const id = 'c16_2';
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
      await search.getByRole('searchbox').fill('Left can be tight');
      await b(search, /Left can be tight/).tap();
      await search.waitFor({state:'hidden'});
      await page.waitForFunction(id => document.activeElement?.dataset.reelId === id, id);
      const reel = page.locator(`[data-reel-id="${id}"]`);
      const art = reel.getByRole('img', { name: /right-hand threads tighten clockwise/ });
      await art.scrollIntoViewIfNeeded();
      const sides = { right:['Right-hand','Clockwise'], left:['Left-hand','Counterclockwise'] };
      for (const side of Object.keys(sides)) {
        const panel = art.locator(`[data-thread-side="${side}"]`);
        for (const label of sides[side]) assert.equal(await panel.getByText(label, {exact:true}).count(), 1);
      }
      assert(await art.evaluate(svg => {
        const v=svg.viewBox.baseVal;
        const boxes=[...svg.querySelectorAll('text')].map(e=>e.getBBox());
        return boxes.every((b,i)=>b.x>=v.x && b.x+b.width<=v.x+v.width && b.y>=v.y &&
          b.y+b.height<=v.y+v.height && boxes.slice(i+1).every(m=>b.x+b.width<m.x || m.x+m.width<b.x ||
          b.y+b.height<m.y || m.y+m.height<b.y));
      }), 'Caption boxes must fit and not overlap');
      assert(await art.evaluate(svg => [...svg.querySelectorAll('text')].every(text => {
        const t = text.getBoundingClientRect();
        return [...svg.closest('article').querySelectorAll('.kelvin-reel-card-actions button svg')].every(icon => {
          const i = icon.getBoundingClientRect();
          return t.right + 2 < i.left || i.right < t.left || t.bottom < i.top || i.bottom < t.top;
        });
      })), 'Reel shortcuts must not overlap the labels');
      if (process.env.ART_CAPTURE) await art.screenshot({path:`/tmp/thread-${width}-${contrast}.png`});
      await b(reel, 'Diagram').tap();
      const diagram = page.getByRole('dialog', { name:'Study diagram', exact:true });
      await diagram.waitFor();
      await b(diagram,/^Close/).tap();
      await diagram.waitFor({state:'hidden'});
      await b(reel, 'Check yourself').tap();
      await reel.getByRole('heading',{name:/A2L/}).waitFor();
      assert.deepEqual(errors, []);
      console.log(`PASS ${width}px contrast=${contrast}: both thread labels, existing cylinder diagram and Reel check`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
