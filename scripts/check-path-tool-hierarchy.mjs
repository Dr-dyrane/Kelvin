import assert from 'node:assert/strict';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  for (const [width, colorScheme, largeText, compact] of [
    [320, 'light', false, true], [390, 'dark', false, false], [390, 'dark', true, true],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height: 830 }, isMobile: true, hasTouch: true, colorScheme, reducedMotion: 'reduce',
    });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(7000);
      await page.goto(origin);
      if (largeText) await page.addStyleTag({ content: 'html:root { font-size: 150% !important }' });
      const bar = page.locator('.kelvin-path-trail-bar');
      const tools = bar.getByRole('button', { name: 'Study options', exact: true });
      const guide = bar.getByRole('button', { name: 'Cycle, chart & gauges', exact: true });
      const trail = bar.getByRole('button', { name: 'Open Core trail index', exact: true });
      const geometry = await bar.evaluate(el => {
        const buttons = [...el.querySelectorAll('.kelvin-trail-tool')];
        return buttons.map(button => {
          const { left, right, height, width, y } = button.getBoundingClientRect();
          const { color, fontWeight } = getComputedStyle(button);
          return { left, right, width, height, y, color, fontWeight, visibleLabel: button.querySelector('span').getClientRects().length > 0 };
        });
      });
      const [first, second, index] = geometry;
      assert.equal(geometry.length, 3);
      assert.ok(geometry.every(button => button.width >= 44 && button.height >= 44));
      assert.ok(geometry.every(button => Math.abs(button.y - index.y) <= 1), 'controls stay on one row');
      assert.ok(first.right <= second.left && second.right <= index.left && index.right <= width);
      assert.notEqual(first.color, index.color);
      assert.equal(first.color, second.color);
      assert.ok(Number(first.fontWeight) < Number(index.fontWeight));
      assert.deepEqual(geometry.map(button => button.visibleLabel), [!compact, !compact, true]);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await bar.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      if (process.env.KELVIN_TOOL_SCREENSHOTS) {
        await page.screenshot({ path: `${process.env.KELVIN_TOOL_SCREENSHOTS}/path-${width}${largeText ? '-large' : ''}.png` });
      }
      for (const [trigger, sheetName] of [[tools, 'Study options'], [guide, 'From loop to gauges'], [trail, 'Core trail index']]) {
        await trigger.tap();
        const sheet = page.getByRole('dialog', { name: sheetName, exact: true });
        await sheet.getByRole('button', { name: /^Close/ }).first().tap();
        await sheet.waitFor({ state: 'hidden' });
        assert.ok(await trigger.evaluate(el => el === document.activeElement), 'focus returns to its trigger');
      }
      console.log(`PASS ${width}px ${colorScheme}${largeText ? ' at 150%' : ''}: quieter tools, visible index, no wrap, open/close/focus`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
