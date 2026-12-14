import assert from 'node:assert/strict';
import { EQUIPMENT_REVIEW } from '../src/lessonProgress.js';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const key = 'kelvin_mastery_v41';

try {
  for (const width of [320, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 320 ? 640 : 830 },
      isMobile: true, hasTouch: true, colorScheme: width === 320 ? 'light' : 'dark',
      reducedMotion: width === 320 ? 'reduce' : 'no-preference',
    });
    await context.addInitScript(({ key, tint }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ ch2: { ts: Date.now() - 172800000 } }));
      if (tint) localStorage.setItem('kelvin_theme_v41', '"tinted"');
    }, { key, tint: Boolean(process.env.TINT) });
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    await page.goto(process.env.KELVIN_TEST_URL ?? 'http://localhost:4173');
    await page.addStyleTag({ content: `html:root{--safe-top:47px;--safe-bottom:34px;${width === 320 ? 'font-size:150% !important;' : ''}}` });
    const dialog = name => page.getByRole('dialog', { name, exact: true });
    const button = (scope, name) => scope.getByRole('button', { name, exact: typeof name === 'string' });
    const mastery = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
    const before = await mastery();
    const menu = dialog('Study menu');
    const study = dialog('My Study');
    const review = page.getByRole('dialog', { name: /^(Quick Memory Refresh|One fresh example)$/ });
    const due = button(study, /^Lessons due/);
    await button(page, 'Study menu').tap();
    await button(menu, /^My Study/).tap();
    await due.tap();
    await review.waitFor();
    await button(review, /^Close/).tap();
    await review.waitFor({ state: 'detached' });
    assert.deepEqual(await mastery(), before);
    if (process.env.BASELINE) {
      assert.equal(await study.isVisible(), false, 'expected the prior build to drop My Study on close');
      console.log('REPRODUCED', width, 'Close dropped My Study');
      await context.close();
      continue;
    }
    await study.waitFor();
    await page.waitForFunction(() => document.activeElement?.getAttribute('data-identity-action') === 'lessonsDue');
    await due.tap();
    await button(review, EQUIPMENT_REVIEW.options[0][0]).tap();
    const feedback = review.getByRole('status');
    await feedback.scrollIntoViewIfNeeded();
    assert.match(await feedback.innerText(), /Remembered/);
    assert.ok(await feedback.evaluate(el => {
      const scroll = el.closest('[data-kelvin-sheet-scroll]');
      if (!scroll) return false;
      const a = scroll.getBoundingClientRect(), b = el.getBoundingClientRect();
      return b.top >= a.top - 1 && b.bottom <= a.bottom + 1;
    }), 'feedback fits within the sheet scroll area');
    await button(review, 'Done').tap();
    await study.waitFor();
    assert.equal(await due.count(), 0);
    await page.waitForFunction(() => document.activeElement?.hasAttribute('data-study-primary'));
    const { ch2 } = await mastery();
    assert.ok(ch2.reviewAt > before.ch2.ts);
    assert.equal(ch2.rememberedAt, ch2.reviewAt);
    await button(study, 'Back to Study menu').tap();
    await menu.waitFor();
    console.log('PASS', width, 'due lesson cancel, feedback, completion, preserved mastery and My Study return');
    await context.close();
  }
} finally {
  await browser.close();
}
