import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
try {
  for (const width of [320, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 320 ? 640 : 830 }, isMobile: true, hasTouch: true,
      colorScheme: width === 320 ? 'light' : 'dark', reducedMotion: width === 320 ? 'reduce' : 'no-preference',
    });
    await context.addInitScript(({ contrast }) => {
      if (!localStorage.getItem('kelvin_lesson_drafts_v41')) localStorage.setItem('kelvin_lesson_drafts_v41', JSON.stringify({ ch5: { kind: 'classic', step: 0 } }));
      if (contrast) localStorage.setItem('kelvin_theme_v41', '"tinted"');
    }, { contrast: Boolean(process.env.TINT) });
    const page = await context.newPage();
    page.setDefaultTimeout(6500);
    await page.goto(process.env.KELVIN_TEST_URL ?? 'http://localhost:4173');
    await page.addStyleTag({ content: `html:root{--safe-top:47px;--safe-bottom:34px;${width === 320 ? 'font-size:150% !important;' : ''}}` });
    const b = (scope, name) => scope.getByRole('button', { name, exact: typeof name === 'string' });
    const dialogs = () => page.locator('dialog[open]');
    const close = async sheet => {
      await b(sheet, /^Close/).first().tap();
      await sheet.waitFor({ state: 'detached' });
    };
    const shot = async (sheet, view) => {
      await sheet.waitFor();
      const overflow = await sheet.evaluate(el => {
        const scroll = el.querySelector('[data-kelvin-sheet-scroll]');
        return [document.documentElement.scrollWidth - innerWidth, scroll.scrollWidth - scroll.clientWidth];
      });
      assert(overflow.every(value => value <= 1), view + ' overflows ' + overflow);
      if (process.env.SHOT) {
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(340);
        await page.screenshot({ path: `/tmp/k-detail-${width}-${view}-${process.env.SHOT}.png` });
      }
    };
    await b(page, /^Chapter 5:/).tap();
    await b(dialogs().last(), /^(Open|Continue|Review) lesson$/).tap();
    const topics = b(page, 'Topics in this unit');
    const notes = b(page, 'Manual notes');
    await topics.tap();
    await page.getByRole('list', { name: 'Unit lessons' }).waitFor();
    const topicSheet = page.locator('dialog[open]').filter({ has: page.getByRole('list', { name: 'Unit lessons' }) });
    await shot(topicSheet, 'topics');
    assert.equal(await topicSheet.locator('[aria-current="step"]').count(),1);
    assert.equal(await topicSheet.getByText('Lessons in this unit', { exact: true }).count(), 0);
    const icons = await topicSheet.locator('.kelvin-identity-orb').evaluateAll(els => els.map(el => el.querySelector('svg')?.getAttribute('class')));
    assert.notEqual(icons.at(-1), icons.at(-2), 'moisture and gauge rows should not repeat the same symbol');
    await close(topicSheet);
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Topics in this unit');
    await notes.tap();
    const manual = page.getByRole('dialog', { name:'Manual notes', exact:true });
    await shot(manual, 'manual');
    const source = manual.locator('[data-manual-source]');
    const art = manual.locator('[data-figure-canvas]');
    assert.ok(await art.evaluate(el => Boolean(el.compareDocumentPosition(el.closest('[data-manual-reading]').querySelector('[data-manual-source]')) & Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.match(await source.innerText(), /superheated vapor/);
    await source.scrollIntoViewIfNeeded();
    assert.ok(await source.evaluate(el => el.getBoundingClientRect().top < innerHeight - 44), 'The source remains reachable by scrolling');
    await manual.getByRole('button', { name:'Reject heat', exact:true }).press('Enter');
    assert.equal(await manual.getByRole('button', { name:'Reject heat', exact:true }).getAttribute('aria-pressed'), 'true');
    await close(manual);
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Manual notes');
    assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem('kelvin_lesson_drafts_v41'))).ch5.step,0);
    await topics.tap();
    await b(topicSheet, /Read the dials/).tap();
    await b(page, 'Manual notes').tap();
    const analog = manual.getByRole('img', { name:/^Analog manifold/ });
    await analog.waitFor();
    assert.ok(await analog.evaluate(el => el.getBoundingClientRect().bottom <= el.closest('dialog').getBoundingClientRect().bottom - 8), 'The analog manifold fits on the first screen');
    await analog.locator('[data-diagram-part="1"]').tap();
    assert.equal(await b(manual, 'High side').getAttribute('aria-pressed'), 'true');
    assert.equal(await analog.locator('[data-manifold-active]').getAttribute('data-manifold-hose'), '1');
    if (width === 320) assert.equal(await analog.locator('.kelvin-cycle-flow-feedback').evaluate(el => getComputedStyle(el).animationName), 'none');
    await b(manual, 'Center port').press('Enter');
    assert.equal(await analog.locator('[data-manifold-active]').getAttribute('data-manifold-hose'), '2');
    await b(manual, 'Digital').press('Enter');
    assert.equal(await b(manual, 'Digital').getAttribute('aria-pressed'), 'true');
    const digital = manual.getByRole('img', { name:/^Digital manifold/ });
    await digital.waitFor();
    assert.match(await digital.textContent(), /Pipe clamps/);
    assert.match(await digital.textContent(), /Suction line.*Liquid line/);
    await b(manual, 'Low side').press('Enter');
    await analog.waitFor();
    await close(manual);
    await b(page, 'Save and close').tap();
    await b(page.getByRole('navigation', { name:'Kelvin tabs' }), 'Reels').tap();
    const firstReel = page.getByRole('region', { name:'Reels', exact:true }).getByRole('article').first();
    const reelNotes = b(firstReel, 'Manual notes');
    await reelNotes.tap();
    await manual.locator('[data-manual-source]').waitFor();
    await close(manual);
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Manual notes');
    console.log('PASS', width, 'Core topics and manual notes, cycle/gauges and Reel entry/exit');
    await context.close();
  }
} finally { await browser.close(); }
