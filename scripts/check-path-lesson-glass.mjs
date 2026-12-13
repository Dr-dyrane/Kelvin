import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const base = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  for (const [width, colorScheme, moreContrast] of [[320, 'light', false], [390, 'dark', false], [390, 'dark', true]]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 320 ? 640 : 830 }, isMobile: true, hasTouch: true,
      colorScheme, contrast: moreContrast ? 'more' : 'no-preference', reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    await page.goto(base);
    await page.addStyleTag({ content: `html:root{--safe-top:47px;--safe-bottom:34px;${width === 320 ? 'font-size:150% !important;' : ''}}` });
    const assertMaterial = async (button) => {
      const material = await button.evaluate(el => {
        const css = getComputedStyle(el);
        return { fill: css.backgroundColor, blur: css.backdropFilter, height: el.getBoundingClientRect().height };
      });
      assert.ok(material.height >= 44);
      if (moreContrast) {
        assert.match(material.fill, /^rgb\(/);
        assert.equal(material.blur, 'none');
      } else {
        assert.match(material.fill, /^rgba\(/);
        assert.match(material.blur, /blur\(22px\)/);
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    };
    const card = page.getByRole('button', { name: /^Chapter \d+:.*Preview lesson$/ }).first();
    await assertMaterial(card);
    await card.tap();
    const preview = page.getByRole('dialog');
    const open = preview.getByRole('button', { name: 'Open lesson', exact: true });
    await assertMaterial(open);
    await open.tap();
    await preview.getByRole('button', { name: 'Open lesson', exact: true }).waitFor({ state: 'hidden' });
    const close = page.getByRole('dialog').getByRole('button', { name: 'Save and close', exact: true }).first();
    await close.tap();
    await page.waitForFunction(() => document.activeElement?.matches('[data-path-lesson]'));
    console.log(`PASS ${width}px ${colorScheme}${moreContrast ? ' increased contrast' : ''}: preview label, material, lesson and return focus`);
    await context.close();
  }
} finally {
  await browser.close();
}
