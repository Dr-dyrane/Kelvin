import assert from 'node:assert/strict';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  for (const width of [320, 390]) {
    const context = await browser.newContext({ viewport:{ width, height:width===320?640:830 }, isMobile:true, hasTouch:true,
      colorScheme:width===320?'light':'dark', reducedMotion:width===320?'reduce':'no-preference' });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(7500);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      if (process.env.TINT) await page.addInitScript(() => localStorage.setItem('kelvin_theme_v41','"tinted"'));
      await page.goto(origin + '/?reels=1');
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
      if (width === 320) await context.setOffline(true);
      await page.addStyleTag({ content: `html:root{--safe-top:47px;--safe-bottom:34px;${width===320?'font-size:150% !important;':''}}` });
      const b = (scope, name) => scope.getByRole('button',{name, exact:typeof name==='string'});
      const view = name => page.getByRole('dialog',{name, exact:true});
      const dock = page.getByRole('navigation',{name:'Kelvin tabs'});
      await b(page,'Filter reels').tap();
      await b(view('Filter reels'),'Heat & cooling').tap();
      const feed = page.getByRole('region',{name:'Reels',exact:true});
      const reel = feed.getByRole('article').filter({has:page.getByRole('heading',{name:'What moves the air?',exact:true})});
      const opener = b(reel,'Manual notes');
      await opener.tap();
      await view('Manual notes').getByText(/Chapter 5/).first().waitFor();
      await b(view('Manual notes'),'Close Manual notes').tap();
      await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "Manual notes");
      assert.equal(await opener.evaluate(el => el === document.activeElement), true);
      await b(reel,'Check yourself').tap();
      const quiz = feed.getByRole('article').filter({has:page.getByRole('heading',{name:/A blower pushes room air/})});
      const answer = b(quiz,'Natural convection');
      await answer.tap();
      await quiz.getByText(/The blower drives the airflow/).waitFor();
      const score = await page.evaluate(() => localStorage.getItem('kelvin_study_scores_v1'));
      await b(dock,'Chart').tap();
      await b(page,'Read the P/T chart').tap();
      const chart = view('ESCO 2026 P/T reference');
      await chart.waitFor();
      await b(chart,/^Close/).tap();
      await b(dock,'Reels').tap();
      await quiz.waitFor();
      assert.equal(await answer.getAttribute('aria-pressed'),'true');
      await quiz.getByText(/The blower drives the airflow/).waitFor();
      const placement = await quiz.evaluate(el => {
        const viewport = el.closest('[role=region]').getBoundingClientRect();
        const card = el.getBoundingClientRect();
        return Math.min(viewport.bottom,card.bottom) - Math.max(viewport.top,card.top);
      });
      assert.ok(placement > 150,'The same check stays in view without scrolling back to it');
      await b(quiz,'Forced convection').tap();
      await quiz.getByText('That’s right.').waitFor();
      assert.equal(await page.evaluate(() => localStorage.getItem('kelvin_study_scores_v1')),score);
      await b(quiz,'Back to reel').tap();
      await b(reel,'Check yourself').tap();
      await quiz.waitFor();
      assert.equal(await quiz.getByRole('button',{pressed:true}).count(),0,'A deliberate retry starts fresh');
      assert.deepEqual(errors,[]);
      console.log(`PASS ${width}px: Manual notes focus and Reel check through Chart, unchanged scores`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
