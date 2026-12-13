import assert from 'node:assert/strict';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  for (const width of [320, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 320 ? 640 : 830 }, isMobile: true, hasTouch: true,
      colorScheme: width === 320 ? 'light' : 'dark', reducedMotion: width === 320 ? 'reduce' : 'no-preference',
    });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(7500);
      await page.goto(origin);
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
      if (width === 320) {
        await context.setOffline(true);
        await page.reload();
        await page.addStyleTag({ content: 'html:root{font-size:150%!important;--safe-top:47px;--safe-bottom:34px;}' });
      }
      const button = (scope, name) => scope.getByRole('button', { name, exact: typeof name === 'string' });
      const dialog = name => page.getByRole('dialog', { name, exact: true });
      await button(page, 'Chart').tap();
      await button(page, 'Read the P/T chart').tap();
      await button(dialog('P/T Chart'), 'Chart tools').tap();
      await button(dialog('Chart tools'), /^All P\/T refrigerants/).tap();
      const ref = dialog('ESCO 2026 P/T reference');
      const note = ref.getByText(/printed manual and ESCO’s online chart give different readings/);
      assert.equal(await note.count(), 0, 'do not add the caveat to unaffected gases');
      await button(ref, 'Refrigerant · R-32').tap();
      const picker = dialog('Choose refrigerant');
      await picker.getByRole('searchbox', { name:'Find a refrigerant' }).fill('441a');
      await button(picker, /^R-441A/).tap();
      await note.waitFor();
      await button(ref, "Table").tap();
      const row = ref.getByRole('row').filter({ has: button(page, '45 degrees Fahrenheit') });
      assert.deepEqual(await row.getByRole('cell').allTextContents(), ['59.5 psig', '27.2 psig']);
      await button(ref, 'Refrigerant · R-441A').tap();
      await picker.getByRole('searchbox', { name:'Find a refrigerant' }).fill('124');
      await button(picker, /^R-124\b/).tap();
      await ref.getByText(/printed manual shows 11.8 in. Hg for R-124/).waitFor();
      assert.equal(await note.count(), 0, 'only show the note for the selected refrigerant');
      await button(ref, 'Table').tap();
      const vacuumRow = ref.getByRole('row').filter({ has: button(page, '-25 degrees Fahrenheit') });
      assert.deepEqual(await vacuumRow.getByRole('cell').allTextContents(), ['17.8 in Hg vacuum']);
      assert.ok(await ref.evaluate(el => el.scrollWidth <= el.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1));
      await button(ref, 'Back to chart tools').tap();
      await button(dialog('Chart tools'), 'Back to example').tap();
      await button(dialog('P/T Chart'), /^Close/).tap();
      await dialog('P/T Chart').waitFor({ state:'hidden' });
      await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Read the P/T chart');
      console.log(`PASS ${width}px: selected R-441A and R-124 caveats, unchanged readings, Back and return focus`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
