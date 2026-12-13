import assert from 'node:assert/strict';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  for (const [width, zoom, colorScheme] of [[390, 100, 'dark'], [390, 150, 'dark'], [320, 200, 'light']]) {
    const context = await browser.newContext({
      viewport: { width, height: 830 }, isMobile: true, hasTouch: true, colorScheme, reducedMotion: 'reduce',
    });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(7000);
      await page.goto(origin);
      if (zoom !== 100) await page.addStyleTag({ content: `html:root { font-size: ${zoom}% !important }` });
      const track = page.getByRole('button', { name: 'Study track', exact: true });
      const lab = page.getByRole('button', { name: 'Lab', exact: true });
      const clip = locator => locator.evaluate(el => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const lines = [...range.getClientRects()];
        const box = el.getBoundingClientRect();
        return lines.length === 1 && lines[0].left >= box.left - 1 && lines[0].right <= box.right + 1;
      });
      const headline = page.getByRole('heading', { name: 'Refrigeration basics', exact: true });
      await headline.waitFor();
      await page.evaluate(() => document.fonts.ready);
      const titleWord = await headline.evaluate(el => {
        const word = el.textContent.split(' ')[0];
        const textNode = el.firstChild;
        const range = document.createRange();
        range.setStart(textNode, 0);
        range.setEnd(textNode, word.length);
        const lines = [...range.getClientRects()];
        return { lines: lines.length, left: lines[0].left, right: lines[0].right, size: getComputedStyle(el).fontSize };
      });
      assert.equal(titleWord.lines, 1, 'Refrigeration is not split across lines');
      assert.ok(titleWord.left >= 0 && titleWord.right <= width);
      if (zoom === 200) assert.ok(Number.parseFloat(titleWord.size) >= 52, 'large-text heading was not shrunk');
      const core = track.locator('.kelvin-picker-copy > span').last();
      assert.equal(await core.textContent(), 'Core');
      assert.ok(await clip(core), 'Core must stay intact and uncut');
      for (const endpoint of ['Indoors', 'Outdoors']) {
        const label = page.locator('.kelvin-heat-preview > div > span').filter({ hasText: endpoint });
        assert.ok(await clip(label), `${endpoint} must stay intact and uncut`);
      }
      const layout = async () => {
        const picker = await track.boundingBox();
        const labButton = await lab.boundingBox();
        assert.ok(picker && labButton && picker.x + picker.width <= labButton.x);
        assert.ok(picker.y < labButton.y + labButton.height && labButton.y < picker.y + picker.height);
        assert.ok(labButton.x + labButton.width <= width);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      };
      await layout();
      if (process.env.KELVIN_TOOL_SCREENSHOTS) await page.screenshot({ path: `${process.env.KELVIN_TOOL_SCREENSHOTS}/path-large-${width}-${zoom}.png` });
      await track.tap();
      const sheet = page.getByRole('dialog', { name: 'Study track' });
      await sheet.getByRole('button', { name: 'Type III', exact: true }).tap();
      await sheet.waitFor({ state: 'hidden' });
      assert.equal(await core.textContent(), 'Type III');
      assert.ok(await clip(core));
      await layout();
      await lab.tap();
      await page.locator('[data-kelvin-destination="lab"]').waitFor();
      console.log(`PASS ${width}px at ${zoom}%: unbroken labels, track choice and Lab`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
