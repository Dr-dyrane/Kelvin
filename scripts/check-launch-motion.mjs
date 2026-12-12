import assert from 'node:assert/strict';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args:['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const css = '**/assets/index-*.css';

try {
  for (const mode of ['dark', 'light', 'contrast', 'desktop']) {
    const desktop = mode === 'desktop';
    const context = await browser.newContext({
      viewport: {width: desktop ? 1024 : mode === 'contrast' ? 320 : 390, height:830},
      isMobile:!desktop, hasTouch:!desktop, colorScheme:mode === 'dark' || mode === 'contrast' ? 'dark' : 'light',
      reducedMotion:mode === 'light' || mode === 'contrast' ? 'reduce' : 'no-preference',
    });
    try {
      const page = await context.newPage();
      if (mode === 'contrast') await page.addInitScript(() => localStorage.setItem('kelvin_theme_v41', JSON.stringify('tinted')));
      let release;
      const pending = new Promise(resolve => { release = resolve; });
      await page.route(css, async route => { await pending; await route.continue(); });
      await page.goto(origin, {waitUntil:'commit'});
      const boot = page.locator('#kelvin-boot');
      const path = page.locator('.kelvin-boot-path');
      const chrome = path.locator(desktop ? '.kelvin-boot-sidebar' : '.kelvin-boot-top');
      await chrome.waitFor();
      assert.equal(await path.locator(desktop ? '.kelvin-boot-dock' : '.kelvin-boot-sidebar').isVisible(), false);
      if (!desktop) await path.locator(".kelvin-boot-dock").waitFor();
      assert.equal(await boot.getByRole('button').count(),0);
      assert.equal(await boot.evaluate(el => el.getAnimations({subtree:true}).length),0,'No intro animation in any motion mode');
      assert.equal(await page.locator('main[data-kelvin-tab="path"]').count(),0,'Launch outline paints before app CSS');
      assert.equal(await page.locator('html').getAttribute('data-kelvin-appearance'), desktop ? 'light' : mode);
      assert.equal(await page.locator('meta[name="theme-color"]').getAttribute('content'),
        ({dark:'#0b090d',contrast:'#0c0610'})[mode] ?? '#f2f3f7');
      if (process.env.KELVIN_LAUNCH_SHOTS) await page.screenshot({path:`${process.env.KELVIN_LAUNCH_SHOTS}/before-${mode}.png`});
      release();
      await page.locator('main[data-kelvin-tab="path"]').waitFor();
      assert.equal(await boot.count(),0,'First styled frame must not wait for an overlay');
      await page.unroute(css);
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
      await context.setOffline(true);
      await page.reload();
      await page.locator('main[data-kelvin-tab="path"]').waitFor();
      assert.equal(await boot.count(),0,'Offline reopening must not gate the app behind an overlay');
      if (process.env.KELVIN_LAUNCH_SHOTS) await page.screenshot({path:`${process.env.KELVIN_LAUNCH_SHOTS}/after-${mode}.png`});
      console.log(`PASS ${mode}: static first paint, immediate handoff, offline reopening`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
