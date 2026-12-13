import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';

try {
  for (const [width, theme, contrast] of [[390, 'dark', 'no-preference'], [320, 'dark', 'more'], [320, 'light', 'no-preference'], [320, 'tinted', 'no-preference']]) {
    const context = await browser.newContext({ viewport: { width, height: 740 }, isMobile: true, hasTouch: true, contrast, reducedMotion: 'reduce' });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(7500);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(theme => localStorage.setItem('kelvin_theme_v41', JSON.stringify(theme)), theme);
      await page.goto(origin);
      await page.addStyleTag({ content: 'html:root{--safe-top:47px;--safe-bottom:34px}' + (width === 320 ? 'html:root{font-size:150% !important}' : '') });
      const button = (name, scope = page) => scope.getByRole('button', { name, exact: typeof name === 'string' });
      const dialog = name => page.getByRole('dialog', { name, exact: typeof name === 'string' });
      const active = () => page.locator('dialog[open]').last();
      const fill = locator => locator.evaluate(el => getComputedStyle(el).backgroundColor);
      const dark = theme === 'dark';
      const solid = contrast === 'more';
      async function checkFill(locator, regular, accessible) {
        const actual = await fill(locator);
        const expected = solid ? accessible : regular;
        if (dark) assert.equal(actual, expected);
        else assert.notEqual(actual, expected, 'The dark-only ramp must not leak into other themes');
      }
      async function fits(sheet) {
        assert(await sheet.evaluate(el => {
          const body = el.querySelector('.kelvin-choice-sheet-body, .kelvin-lesson-scroll');
          return document.documentElement.scrollWidth <= innerWidth + 1 && body?.scrollWidth <= body?.clientWidth + 1;
        }));
      }
      async function close(sheet, name = /^Close/) {
        await button(name, sheet).first().tap();
        await sheet.waitFor({ state: 'hidden' });
      }
      await checkFill(page.locator('.kelvin-heat-preview').first(), 'rgba(5, 6, 9, 0.28)', 'rgb(16, 17, 22)');
      const dock = page.locator('.kelvin-mobile-dock .kelvin-dock-expanded');
      await checkFill(dock, 'rgba(5, 6, 9, 0.37)', 'rgb(20, 21, 27)');
      if (dark) assert.equal((await dock.evaluate(el => getComputedStyle(el).backdropFilter)).startsWith('blur(28px)'), !solid);

      await button(/^Chapter 5:/).first().tap();
      await button(/^(Open|Continue|Review) lesson$/, active()).tap();
      const lesson = dialog(/^Chapter 5:/);
      await fits(lesson);
      const art = lesson.locator('.kelvin-reading-figure').first();
      await checkFill(art, 'rgba(5, 6, 9, 0.28)', 'rgb(16, 17, 22)');
      await close(lesson, 'Save and close');

      await page.locator('.kelvin-mobile-dock').getByRole('button', { name: 'Chart', exact: true }).tap();
      await button('Read the P/T chart').tap();
      await button('Chart tools', active()).tap();
      await button(/^All P\/T refrigerants/, active()).tap();
      const tableView = active();
      await fits(tableView);
      await button('Table', tableView).tap();
      await checkFill(tableView.locator('.kelvin-reference-grid'), 'rgba(8, 9, 13, 0.42)', 'rgb(13, 14, 19)');
      if (dark) assert.equal(await fill(tableView.locator('thead')), 'rgb(19, 21, 27)');
      const row = button('45 degrees Fahrenheit', tableView);
      await row.tap();
      assert.equal(await row.getAttribute('aria-pressed'), 'true');
      const amber = await fill(row.locator('xpath=ancestor::tr'));
      if (dark) assert.notEqual(amber, await fill(tableView.locator('thead')));
      await close(tableView);

      await button('Drills & Proctor').tap();
      await button('Proctor', dialog('Practice drills')).tap();
      const proctor = dialog('Proctor exam');
      await fits(proctor);
      await checkFill(proctor, 'rgba(5, 6, 9, 0.78)', 'rgb(11, 12, 15)');
      const stem = proctor.locator('.kelvin-proctor-reading');
      await checkFill(stem, 'rgba(5, 6, 9, 0.52)', 'rgb(21, 22, 27)');
      const question = await stem.locator('h3').textContent();
      const answer = stem.locator('button[aria-pressed="false"]').last();
      const picked = await answer.textContent();
      await answer.tap();
      assert.equal(await proctor.locator('[data-answer-outcome]').count(), 0);
      await button('Flag', proctor).tap();
      await button('PT Chart', proctor).tap();
      const reference = dialog('Pressure–temperature chart');
      await fits(reference);
      if (dark) assert.equal(await fill(reference.locator('.kelvin-table-corner')), 'rgb(19, 21, 27)');
      await button('Back to question', reference).tap();
      await proctor.getByRole('heading', { name: question, exact: true }).waitFor();
      assert.equal(await button(picked, proctor).getAttribute('aria-pressed'), 'true');
      await button('Flagged', proctor).waitFor();
      await close(proctor, 'Close assessment');
      assert.deepEqual(errors, []);
      console.log(`PASS ${width}px ${theme} ${contrast}: Path, dock, reading, both table roles, and Proctor return`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
