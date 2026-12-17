import assert from 'node:assert/strict';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  for (const [width, scale, stack] of [[320,100,false], [390,150,false], [320,200,true]]) {
    const context = await browser.newContext({
      viewport:{ width, height:830 }, isMobile:true, hasTouch:true, colorScheme:'dark', reducedMotion:'reduce',
    });
    try {
      const page = await context.newPage();
      await page.goto(origin);
      await page.addStyleTag({ content:`html:root{--safe-top:47px;--safe-bottom:34px;font-size:${scale}% !important;}` });
      const header = page.locator('.kelvin-mobile-header');
      const lens = header.getByRole('group', { name:'Learn or Exam' });
      const [learn, exam] = await lens.getByRole('button').all();
      const orb = header.getByRole('button',{name:'Search Kelvin',exact:true});
      const geometry = async () => {
        const control = await lens.boundingBox(), action = await orb.boundingBox();
        assert.ok(control && action && control.x >= 0 && control.x + control.width <= width);
        assert.equal(control.y >= action.y + action.height, stack, 'the second row is only used when needed');
        for (const button of [learn, exam]) {
          const metrics = await button.evaluate(el => {
            const box = el.getBoundingClientRect(), range = document.createRange();
            range.selectNodeContents(el);
            const lines = [...range.getClientRects()];
            return [box.height, lines.length, lines[0].left >= box.left - .5, lines[0].right <= box.right + .5];
          });
          assert.ok(metrics[0] >= 44, 'keep the full tap target');
          assert.deepEqual(metrics.slice(1),[1,true,true],'each label stays on one line without clipping');
        }
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      };
      await geometry();
      assert.equal(await exam.getAttribute('aria-pressed'),'true','a fresh install starts in Exam');
      await exam.tap();
      assert.equal(await exam.getAttribute('aria-pressed'),'true');
      await learn.press('Enter');
      assert.equal(await learn.getAttribute('aria-pressed'),'true');
      await geometry();
      const extra = () => page.evaluate(() => Number.parseFloat(document.documentElement.style.getPropertyValue('--kelvin-header-extra-row')) || 0);
      if (stack) {
        await page.waitForFunction(() => parseFloat(document.documentElement.style.getPropertyValue('--kelvin-header-extra-row')) >= 44);
        const result = await page.evaluate(() => {
          const shell = document.querySelector('.kelvin-mobile-shell');
          const previous = shell.dataset.pathChrome;
          shell.dataset.pathChrome = 'controls';
          const top = parseFloat(getComputedStyle(document.querySelector('.kelvin-path-start')).insetBlockStart);
          const height = document.querySelector('.kelvin-mobile-header').getBoundingClientRect().height;
          shell.dataset.pathChrome = previous;
          return [top, height];
        });
        assert.ok(Math.abs(result[0] - result[1]) < 2,'sticky Path tools clear both header rows');
        await page.setViewportSize({width:390,height:830});
        await page.waitForFunction(() => !document.documentElement.style.getPropertyValue('--kelvin-header-extra-row'));
      } else assert.equal(await extra(), 0);
      await page.waitForFunction(() => localStorage.getItem('kelvin_lens_v41') === JSON.stringify('simple'));
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
      if (stack) await context.setOffline(true);
      await page.reload();
      await learn.waitFor();
      assert.equal(await learn.getAttribute('aria-pressed'),'true','a saved Learn preference survives a reload');
      console.log(`PASS ${width}px at ${scale}%: unbroken labels, normal-or-stacked header, tap and keyboard`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
