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
      const cycle = page.locator('[data-path-stop="ch5"] svg:has([data-cooling-loop-preview])');
      await cycle.scrollIntoViewIfNeeded();
      const layout = await cycle.evaluate(svg => {
        const view = svg.viewBox.baseVal;
        const art = svg.querySelector('[data-reel-object]').getBBox();
        const labels = [...svg.querySelectorAll('text')].map(t => {
          const b = t.getBBox();
          return { name: t.textContent, x: b.x, y: b.y, width: b.width, height: b.height };
        });
        return {
          centered: Math.abs(art.x + art.width / 2 - (view.x + view.width / 2)) <= 2,
          safe: labels.every(b => b.x >= view.x + 12 && b.x + b.width <= view.x + view.width - 12
            && b.y >= view.y && b.y + b.height <= view.y + view.height),
          labels: labels.map(x => x.name),
          nestedPanel: !!svg.querySelector(':scope > rect'),
        };
      });
      assert(layout.centered && layout.safe && !layout.nestedPanel, JSON.stringify(layout));
      assert.deepEqual(layout.labels, ['Compressor', 'Condenser', 'Evaporator', 'Metering device', 'Heat in', 'Heat out']);
      if (process.env.ART_CAPTURE) await cycle.screenshot({ path: `/tmp/kelvin-cycle-path-${width}-${zoom}.png` });
      for (const id of ['ch7', 'ch8', 'ch9', 'ch10', 'ch11']) {
        const stop = page.locator(`[data-path-stop="${id}"]`);
        const art = stop.locator('.kelvin-path-story-art');
        await art.scrollIntoViewIfNeeded();
        const result = await art.evaluate(stage => {
          const svg = stage.querySelector('svg.kelvin-study-vignette');
          const drawing = svg.querySelector('[data-study-comparison]');
          const objects = drawing.querySelector('[data-reel-object]').getBoundingClientRect();
          const divider = drawing.querySelector('[data-comparison-divider]')?.getBoundingClientRect();
          const stageRect = stage.getBoundingClientRect();
          const middle = stageRect.left + stageRect.width / 2;
          const captions = [...drawing.querySelectorAll('[data-comparison-caption]')].map(x => x.getBoundingClientRect());
          const maxTextHeight = Math.max(...[...drawing.querySelectorAll('[data-comparison-caption] text:not(:has(tspan)), [data-comparison-caption] tspan')].map(x => x.getBoundingClientRect().height));
          return {
            hasDivider: Boolean(divider),
            dividerOffset: divider ? Math.abs(divider.left + divider.width / 2 - middle) : 0,
            artOffset: Math.abs(objects.left + objects.width / 2 - middle),
            labelRatio: maxTextHeight / objects.height,
            captionGutter: Math.min(middle - captions[0].right, captions[1].left - middle),
            edgeGutter: Math.min(captions[0].left - stageRect.left, stageRect.right - captions[1].right),
            innerSurface: !!svg.querySelector(':scope > rect'),
          };
        });
        assert.equal(result.hasDivider, id !== 'ch11', id);
        assert(result.dividerOffset <= 2 && result.artOffset <= 7, JSON.stringify({id, ...result}));
        assert(result.labelRatio <= .34 && result.captionGutter >= 3 && result.edgeGutter >= 8, JSON.stringify({id, ...result}));
        assert.equal(result.innerSurface, false, id);
        if (process.env.ART_CAPTURE && ['ch10', 'ch11'].includes(id)) {
          await page.screenshot({ path: `/tmp/kelvin-comparison-${id}-${width}-${zoom}.png` });
        }
      }
      console.log(`PASS ${width}px ${zoom}% ${theme}: centered loop and five readable Path comparisons`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
