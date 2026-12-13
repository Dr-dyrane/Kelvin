import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const url = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  for (const [width, theme, contrast] of [[390, 'dark', 'no-preference'], [320, 'dark', 'more'], [320, 'light', 'no-preference'], [320, 'tinted', 'no-preference']]) {
    const context = await browser.newContext({ viewport: { width, height: 740 }, isMobile: true, hasTouch: true, contrast, reducedMotion: 'reduce' });
    try {
      const page = await context.newPage();
      await page.addInitScript(theme => localStorage.setItem('kelvin_theme_v41', JSON.stringify(theme)), theme);
      await page.goto(url);
      if (width === 320) await page.addStyleTag({ content: 'html:root{font-size:150% !important;--safe-bottom:34px}' });
      const button = (name, scope = page) => scope.getByRole('button', { name, exact: typeof name === 'string' });
      const sheet = name => page.getByRole('dialog', { name, exact: true });
      async function check(name, optedIn) {
        const panel = sheet(name);
        const styles = await panel.evaluate(el => {
          const list = el.querySelector('.kelvin-sheet-directory:not([hidden])');
          const body = el.querySelector('.kelvin-choice-sheet-body');
          return {
            material: el.dataset.material, fill: getComputedStyle(el).backgroundColor, blur: getComputedStyle(el).backdropFilter,
            scrim: getComputedStyle(el, '::backdrop').backgroundColor,
            list: list && getComputedStyle(list).backgroundColor, gradient: list && getComputedStyle(list).backgroundImage,
            fits: document.documentElement.scrollWidth <= innerWidth + 1 && body.scrollWidth <= body.clientWidth + 1,
          };
        });
        assert(styles.fits, name);
        assert.equal(styles.material, optedIn ? 'clear' : undefined, name);
        if (optedIn && theme === 'dark') {
          const solid = contrast === 'more';
          assert.equal(styles.fill, solid ? 'rgb(11, 12, 15)' : 'rgba(5, 6, 9, 0.54)', name);
          assert.equal(styles.scrim, solid ? 'rgba(0, 0, 0, 0.72)' : 'rgba(3, 4, 6, 0.42)', name);
          assert.equal(styles.blur.includes('18px'), !solid, name);
          if (styles.list) assert.deepEqual([styles.list, styles.gradient], ['rgba(0, 0, 0, 0)', 'none'], name);
        } else {
          assert(!styles.blur.includes('18px'), name);
          if (styles.list) assert.notEqual(styles.list, 'rgba(0, 0, 0, 0)', name);
        }
        return panel;
      }
      async function close(panel) {
        await button(/^Close/, panel).first().tap();
        await panel.waitFor({ state: 'hidden' });
      }
      await button('Study menu').tap();
      await button('Settings', await check('Study menu', true)).tap();
      await close(await check('Settings', true));
      await button('Study options').tap();
      await button(/^Getting started/, await check('Study options', true)).tap();
      await check('Getting started', true);
      await close(sheet('Getting started'));
      await button('Start basics').tap();
      await close(await check('Refrigeration basics', false));
      await button('Search Kelvin').tap();
      await sheet('Search Kelvin').getByRole('searchbox').fill('R-32');
      await sheet('Search Kelvin').getByRole('list', { name: 'Search results' }).waitFor();
      await close(await check('Search Kelvin', true));
      console.log(`PASS ${width}px ${theme} ${contrast}: clear directories, layout, and protected Basics surface`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
