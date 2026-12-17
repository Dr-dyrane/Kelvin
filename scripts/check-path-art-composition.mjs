import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  for (const [width, zoom, theme] of [[390, 100, 'dark'], [320, 100, 'light'], [320, 200, 'tinted']]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 390 ? 844 : 640 },
      isMobile: true, hasTouch: true, colorScheme: theme === 'dark' ? 'dark' : 'light', reducedMotion: 'reduce',
    });
    try {
      await context.addInitScript(theme => localStorage.setItem('kelvin_theme_v41', JSON.stringify(theme)), theme);
      const page = await context.newPage();
      await page.goto(origin);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      if (zoom === 200) { await context.setOffline(true); await page.reload(); }
      await page.addStyleTag({ content: `html:root{--safe-top:47px;--safe-bottom:34px;font-size:${zoom}% !important}` });
      await page.evaluate(() => document.fonts.ready);
      for (const id of ['ch7', 'ch8', 'ch9']) {
        const stop = page.locator(`[data-path-stop="${id}"]`);
        const art = stop.locator('.kelvin-path-story-art');
        await art.scrollIntoViewIfNeeded();
        const result = await art.evaluate(stage => {
          const svg = stage.querySelector('svg.kelvin-study-vignette');
          const drawing = svg.querySelector('[data-study-comparison]');
          const objects = drawing.querySelector('[data-reel-object]').getBoundingClientRect();
          const divider = drawing.querySelector(':scope > path').getBoundingClientRect();
          const stageRect = stage.getBoundingClientRect();
          const middle = stageRect.left + stageRect.width / 2;
          const captions = [...drawing.querySelectorAll('[data-comparison-caption]')].map(x => x.getBoundingClientRect());
          const maxTextHeight = Math.max(...[...drawing.querySelectorAll('text:not(:has(tspan)), tspan')].map(x => x.getBoundingClientRect().height));
          return {
            dividerOffset: Math.abs(divider.left + divider.width / 2 - middle),
            artOffset: Math.abs(objects.left + objects.width / 2 - middle),
            labelRatio: maxTextHeight / objects.height,
            captionGutter: Math.min(divider.left - captions[0].right, captions[1].left - divider.right),
            edgeGutter: Math.min(captions[0].left - stageRect.left, stageRect.right - captions[1].right),
            innerSurface: !!svg.querySelector(':scope > rect'),
          };
        });
        assert(result.dividerOffset <= 2 && result.artOffset <= 7, JSON.stringify({id, ...result}));
        assert(result.labelRatio <= .34 && result.captionGutter >= 3 && result.edgeGutter >= 8, JSON.stringify({id, ...result}));
        assert.equal(result.innerSurface, false, id);
        if (process.env.ART_CAPTURE && id === 'ch8') {
          await page.screenshot({ path: `/tmp/kelvin-microns-path-${width}-${zoom}.png` });
        }
      }
      console.log(`PASS ${width}px ${zoom}% ${theme}: centered gauge, vacuum, and atmosphere comparisons`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
