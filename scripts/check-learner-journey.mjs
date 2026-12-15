import assert from 'node:assert/strict';
import { BASICS_ROUTE } from '../src/refrigerationBasics.js';

const playwright = process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright';
const { chromium } = await import(playwright);
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE || undefined;
const launchOptions = executablePath ? { executablePath, args: ['--no-sandbox', '--disable-dev-shm-usage'] } : {};
const browser = await chromium.launch(launchOptions);
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';

try {
  for (const viewport of [{ width: 390, height: 830 }, { width: 320, height: 640 }]) {
    const narrow = viewport.width === 320;
    const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true,
      reducedMotion: narrow ? 'reduce' : 'no-preference', colorScheme: narrow ? 'light' : 'dark' });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(8500);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(origin);
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
      if (narrow) {
        await context.setOffline(true);
        await page.reload();
      }
      await page.addStyleTag({ content: `html:root{--safe-top:47px;--safe-bottom:34px;${narrow ? 'font-size:150% !important;' : ''}}` });
      const button = (scope, name) => scope.getByRole('button', { name, exact: typeof name === 'string' });
      const dialog = page.getByRole('dialog', { name: 'Refrigeration basics', exact: true });
      const open = async label => { await button(page, label).tap(); await dialog.waitFor(); await dialog.evaluate(e => Promise.all(e.getAnimations().map(a => a.finished.catch(() => {})))); };
      const close = async () => {
        await button(dialog, 'Close Refrigeration basics').tap();
        await dialog.waitFor({ state: 'detached' });
      };
      const scrollLayout = () => dialog.evaluate(e => {
        const body = e.querySelector('.kelvin-choice-sheet-body');
        const footer = e.querySelector('footer');
        return {
          noPageOverflow: document.documentElement.scrollWidth <= innerWidth + 1,
          noSheetOverflow: body.scrollWidth <= body.clientWidth + 1,
          reachesBottom: Math.abs(e.getBoundingClientRect().bottom - innerHeight) <= 1,
          footerClear: Boolean(footer) && parseFloat(getComputedStyle(footer).paddingBottom) >= 34,
        };
      });
      await open('Start basics');
      const cutaway = dialog.locator('.kelvin-cutaway-svg');
      await cutaway.waitFor();
      assert(await cutaway.evaluate(svg => {
        const sheet = svg.closest('dialog');
        const footer = sheet.querySelector('footer').getBoundingClientRect();
        const controls = sheet.querySelector('.kelvin-cutaway-controls').getBoundingClientRect();
        return svg.getBoundingClientRect().bottom <= footer.top - 8 && controls.bottom <= footer.top + 1;
      }), 'Basics opens with the whole cooling picture and Follow the loop above the footer');
      await dialog.getByText(/Heat in/).waitFor();
      const heat = dialog.getByRole('region', { name: 'Heat can change two things' });
      await heat.getByText('Sensible heat · Temperature changes').waitFor();
      const melt = button(heat, 'Melt the ice');
      await melt.tap();
      assert.equal(await melt.getAttribute('aria-pressed'), 'true');
      await heat.getByRole('status').getByText(/144 BTU/).waitFor();
      const warm = button(heat, 'Warm the ice');
      await warm.focus();
      await warm.press('Enter');
      await heat.getByRole('status').getByText(/≈ 5 BTU/).waitFor();
      await button(dialog, 'Back to the overview').tap();
      const outline = dialog.getByRole('list', { name: 'Learning steps', exact: true });
      await button(outline, /^Read the chart/).tap();
      await dialog.getByRole('heading', { name: BASICS_ROUTE[2].title, exact: true }).waitFor();
      await button(dialog, 'See the full learning route').tap();
      const route = page.getByRole('dialog', { name: 'Your learning route' });
      assert.equal(await button(route, /^Read the chart/).getAttribute('aria-current'), 'step');
      await button(route, /^Follow the heat/).tap();
      for (const [i, topic] of BASICS_ROUTE.entries()) {
        await dialog.getByRole('heading', { name: topic.title, exact: true }).waitFor();
        assert.deepEqual(Object.values(await scrollLayout()), [true, true, true, true], topic.id);
        if (topic.id === 'gauges') await dialog.getByText(/8°F subcooling/).waitFor();
        if (topic.id === 'tools') await dialog.getByText(/0 psig is about 14.7 psia/).waitFor();
        if (topic.id === 'units') await dialog.getByText(/Lower microns mean lower/).waitFor();
        await button(dialog, 'Try one question').tap();
        await dialog.getByRole('heading', { name: topic.stem, exact: true }).waitFor();
        const miss = i === 0;
        const chosen = topic.choices[miss ? Number(topic.answer === 0) : topic.answer];
        await button(dialog, topic.lookup ? topic.lookup.options[topic.answer] + " degrees Fahrenheit" : chosen).tap();
        await dialog.getByText(miss ? 'Here’s the clue' : 'That’s right', { exact: true }).waitFor();
        if (i === 0) {
          // A close / reopen is not a second attempt and must not undo feedback.
          await close();
          await open('Continue basics');
          await dialog.getByText('Here’s the clue', { exact: true }).waitFor();
          await button(dialog, 'See the full learning route').tap();
          await button(route, /^Use the right units/).tap();
          await dialog.getByRole('heading', { name: BASICS_ROUTE[5].title, exact: true }).waitFor();
          await button(dialog, 'See the full learning route').tap();
          await button(route, /^Follow the heat.*Completed/).tap();
          await dialog.getByRole('heading', { name: topic.title, exact: true }).waitFor();
          await button(dialog, 'Try one question').tap();
          await dialog.getByText('Here’s the clue', { exact: true }).waitFor();
          await button(dialog, 'Back to the explanation').tap();
          await dialog.getByRole('heading', { name: topic.title, exact: true }).waitFor();
          await button(dialog, 'Try one question').tap();
          await dialog.getByText('Here’s the clue', { exact: true }).waitFor();
        }
        await button(dialog, i + 1 === BASICS_ROUTE.length ? 'See what you learned' : /^Next:/).tap();
      }
      await dialog.getByRole('heading', { name: 'What you learned', exact: true }).waitFor();
      await dialog.getByText('5 of 6 right.', { exact: false }).waitFor();
      await button(dialog, 'Retry: ' + BASICS_ROUTE[0].short).tap();
      await button(dialog, 'Try one question').tap();
      const retry = BASICS_ROUTE[0].retry;
      await button(dialog, retry.choices[retry.answer]).tap();
      await button(dialog, 'Back to results').tap();
      await dialog.getByText('6 of 6 right.', { exact: false }).waitFor();
      await button(dialog, 'Continue to Core').tap();
      await dialog.waitFor({ state: 'hidden' });
      const firstCore = page.getByRole('dialog', { name: /^Chapter / });
      await firstCore.waitFor();
      await button(firstCore, 'Save and close').tap();
      await firstCore.waitFor({ state: 'hidden' });

      const chapterButton = button(page, /^Chapter 5:/).first();
      await chapterButton.tap();
      await button(page.locator('dialog[open]').last(), /^(Open|Continue|Review) lesson$/).tap();
      const cooling = page.getByRole('dialog', { name: /^Chapter 5:/ });
      const coreHeat = cooling.getByRole('region', { name: 'Heat can change two things' });
      await button(coreHeat, 'Melt the ice').tap();
      await coreHeat.getByRole('status').getByText(/144 BTU/).waitFor();
      await cooling.getByText(/Heat passes through the metal/).waitFor();
      assert(await cooling.locator('.kelvin-lesson-scroll').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      await button(cooling, 'Save and close').tap();
      await cooling.waitFor({ state: 'hidden' });
      await page.waitForFunction(() => document.activeElement?.matches('[data-path-lesson]'));
      assert.deepEqual(errors, []);
      console.log(`PASS ${viewport.width}px: all six Basics steps, feedback, Back, resume, and targeted retry${narrow ? '; offline at 150% text with Reduce Motion' : ''}.`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
