import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args:['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const button = (scope, name) => scope.getByRole('button', { name, exact: typeof name === 'string' });
try {
  for (const width of [320, 390]) {
    const narrow = width === 320;
    const context = await browser.newContext({
      viewport:{ width, height:narrow ? 640 : 830 }, isMobile:true, hasTouch:true,
      reducedMotion:'reduce', colorScheme:narrow ? 'light' : 'dark',
    });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      if (narrow) await page.addInitScript(() => localStorage.setItem('kelvin_theme_v41','"tinted"'));
      await page.goto(origin);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      if (narrow) { await context.setOffline(true); await page.reload(); }
      await page.addStyleTag({content:'html:root{--safe-top:47px;--safe-bottom:34px}'});
      await button(page,'Lab').tap();
      const lab = page.locator('main[data-kelvin-tab=lab]');
      await button(lab,'Choose a lab').tap();
      await button(page.getByRole('dialog',{name:'Choose a lab',exact:true}),/^How cooling works/).tap();
      const cycle = lab.getByRole('region',{name:'Live cycle and gauge manifold'});
      await button(cycle,'Gauges').tap();
      const diagram = cycle.locator('svg g[role=button]');
      assert.equal(await diagram.count(),4);
      const clips = button(cycle,/^Pipe clips/);
      const hose = button(cycle,/^Middle hose/);
      const areas = clips.locator('[data-manifold-tap-area]');
      assert.equal(await areas.count(),3);
      const [left,right] = await areas.evaluateAll(rects=>rects.map(e=>{
        const r=e.getBoundingClientRect(); return { width:r.width,height:r.height };
      }));
      assert.ok([left,right].every(r=>r.width>=44 && r.height>=44));
      await clips.press('Space');
      assert.equal(await clips.getAttribute('aria-pressed'),'true');
      assert.equal(await clips.locator('rect').last().evaluate(e => getComputedStyle(e).opacity),'1');
      const tapHose = async () => {
        await hose.locator('[data-manifold-tap-area]').tap({position:{x:20,y:60}});
        assert.equal(await hose.getAttribute('aria-pressed'),'true');
      };
      await tapHose();
      for (const i of [0,1]) {
        // This point was above the original clip target, not on the clip glyph.
        await areas.nth(i).tap({position:{x:26,y:4}});
        assert.equal(await clips.getAttribute('aria-pressed'),'true');
        await tapHose();
      }
      await areas.nth(2).tap();
      assert.equal(await clips.getAttribute('aria-pressed'),'true','the shared text label still selects the clips');
      console.log('PASS',width,narrow?'offline Contrast':'Dark','both pipe clips ≥44px tall; separate hose and one keyboard stop');
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
