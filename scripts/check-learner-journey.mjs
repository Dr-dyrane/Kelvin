import assert from 'node:assert/strict';
import { CORE_COOLING_EXAMPLES } from '../src/courseMissions.js';
import { HEAT_LEARNING } from '../src/heatLearning.js';
import { BASICS_FOCUS, BASICS_PROGRESS_KEY, BASICS_ROUTE } from '../src/refrigerationBasics.js';

import { CORE_PATH } from '../src/syllabus.js';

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
      if (process.env.KELVIN_JOURNEY_CONTRAST) await page.addInitScript(() => localStorage.setItem('kelvin_theme_v41', '"tinted"'));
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
      const enterHeat = async () => {
        await button(dialog, HEAT_LEARNING[0].next).tap();
        await dialog.getByRole('heading', { name: HEAT_LEARNING[1].title, exact: true }).waitFor();
      };
      const finishHeat = async () => {
        await button(dialog, HEAT_LEARNING[1].next).tap();
        await dialog.getByText(/2 × 1 × 10 ≈ 20 BTU/).waitFor();
        await button(dialog, HEAT_LEARNING[2].next).tap();
        await dialog.getByText(/12,000 BTU per hour/).waitFor();
      };
      const finishHeatFromLoop = async () => { await enterHeat(); await finishHeat(); };
      await enterHeat();
      assert.equal(await cutaway.count(), 0);
      const heat = dialog.getByRole('region', { name: 'Compare warming and melting' });
      await heat.getByText('Sensible heat · Temperature changes').waitFor();
      const melt = button(heat, 'Melt the ice');
      if (process.env.TAG) await page.screenshot({ path: `/tmp/kelvin372-heat-${viewport.width}.png` });
      const heatGeometry = await melt.evaluate(el => {
        const footer = el.closest('dialog').querySelector('footer').getBoundingClientRect();
        return { target: el.getBoundingClientRect().height, controlBottom: el.getBoundingClientRect().bottom, graphBottom: el.closest('section[aria-label]').querySelector('svg').getBoundingClientRect().bottom, footerTop: footer.top };
      });
      assert(heatGeometry.target >= 44);
      assert(Math.max(heatGeometry.controlBottom, heatGeometry.graphBottom) <= heatGeometry.footerTop + 1,
        'Heat controls should fit above the footer at initial paint: ' + JSON.stringify(heatGeometry));
      await melt.tap();
      assert.equal(await melt.getAttribute('aria-pressed'), 'true');
      await heat.getByRole('status').getByText(/144 BTU/).waitFor();
      const warm = button(heat, 'Warm the ice');
      await warm.press('Enter');
      await heat.getByRole('status').getByText(/about 5 BTU/).waitFor();
      await button(dialog, HEAT_LEARNING[1].next).tap();
      await close();
      await open('Continue basics');
      await dialog.getByRole('heading', { name: HEAT_LEARNING[2].title, exact: true }).waitFor();
      await button(dialog, 'Heat reference').tap();
      const reference = page.getByRole('dialog', { name: 'Heat reference', exact: true });
      await button(reference, 'Conversions').tap();
      await reference.getByText(/1,000 microns of mercury/).waitFor();
      await button(reference, 'Back to the lesson').tap();
      assert(await button(dialog, 'Heat reference').evaluate(el => el === document.activeElement));
      await button(dialog, 'Previous heat step').tap();
      await button(dialog, 'Previous heat step').tap();
      await button(dialog, 'Back to the overview').tap();
      const outline = dialog.getByRole('list', { name: 'Learning steps', exact: true });
      await button(outline, /^Read the chart/).tap();
      await dialog.getByRole('heading', { name: BASICS_ROUTE[2].title, exact: true }).waitFor();
      await button(dialog, 'See the full learning route').tap();
      const route = page.getByRole('dialog', { name: 'Your learning route' });
      assert.equal(await button(route, /^Read the chart/).getAttribute('aria-current'), 'step');
      const units = BASICS_ROUTE.at(-1);
      await button(route, /^Use the right units/).tap();
      await dialog.getByRole('heading', { name: units.title, exact: true }).waitFor();
      await button(dialog, BASICS_FOCUS.units.next).tap();
      await dialog.getByText(/Lower microns mean lower/).waitFor();
      await button(dialog, 'Try one question').tap();
      await button(dialog, units.choices[units.answer]).tap();
      await dialog.getByText('That’s right', { exact: true }).waitFor();
      await button(dialog, 'Next: Follow the heat').waitFor();
      await button(dialog, 'See the full learning route').tap();
      await button(route, /^Use the right units.*Completed/).waitFor();

      await button(route, /^Follow the heat/).tap();
      for (const [i, topic] of BASICS_ROUTE.slice(0, -1).entries()) {
        await dialog.getByRole('heading', { name: topic.title, exact: true }).waitFor();
        assert.deepEqual(Object.values(await scrollLayout()), [true, true, true, true], topic.id);
        if (topic.id === 'cycle') await finishHeatFromLoop();
        else {
          const detail = BASICS_FOCUS[topic.id];
          assert.equal(await button(dialog, 'Try one question').count(), 0, 'Teach both pages before moving to the check');
          if (topic.id === 'chart') {
            await button(dialog, '50 degrees Fahrenheit').tap();
            await button(dialog, 'More practice rows').tap();
            const full = page.getByRole('dialog', { name: 'P/T practice table', exact: true });
            assert.equal(await button(full, '50 degrees Fahrenheit').getAttribute('aria-pressed'), 'true');
            await button(full, 'Back to the lesson').tap();
            assert.equal(await button(dialog, '50 degrees Fahrenheit').getAttribute('aria-pressed'), 'true');
            assert(await button(dialog, 'More practice rows').evaluate(el => el === document.activeElement));
            await close();
            await open('Continue basics');
            assert.equal(await button(dialog, '50 degrees Fahrenheit').getAttribute('aria-pressed'), 'true');

          }
          if (topic.id === 'gauges') {
            await dialog.getByText(/10°F superheat/).waitFor();
            assert.equal(await dialog.getByText(/8°F subcooling/).count(), 0);
          }
          await button(dialog, detail.next).tap();
          const detailHeading = dialog.getByRole('heading', { name: detail.title, exact: true });
          await detailHeading.waitFor();
          assert.equal(await dialog.getByRole('heading', { name: topic.title, exact: true }).count(), 0);
          if (topic.id === 'gauges') {
            await dialog.getByText(/8°F subcooling/).waitFor();
            assert.equal(await dialog.getByText(/10°F superheat/).count(), 0);
            await close();
            await open('Continue basics');
            await detailHeading.waitFor();
            await button(dialog, 'Back to the example').tap();
            await dialog.getByText(/10°F superheat/).waitFor();
            await button(dialog, detail.next).tap();
            await detailHeading.waitFor();
          }
          if (topic.id === 'tools') await dialog.getByText(/0 psig is about 14.7 psia/).waitFor();
          assert.deepEqual(Object.values(await scrollLayout()), [true, true, true, true], topic.id + ' focused explanation');
        }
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
          await finishHeatFromLoop();
          await button(dialog, 'Try one question').tap();
          await dialog.getByText('Here’s the clue', { exact: true }).waitFor();
          await button(dialog, 'Back to the explanation').tap();
          await dialog.getByRole('heading', { name: HEAT_LEARNING[3].title, exact: true }).waitFor();
          await button(dialog, 'Try one question').tap();
          await dialog.getByText('Here’s the clue', { exact: true }).waitFor();
        }
        await button(dialog, i + 2 === BASICS_ROUTE.length ? 'See what you learned' : /^Next:/).tap();
      }
      await dialog.getByRole('heading', { name: 'What you learned', exact: true }).waitFor();
      await dialog.getByText('5 of 6 right.', { exact: false }).waitFor();
      await button(dialog, 'Retry: ' + BASICS_ROUTE[0].short).tap();
      await finishHeatFromLoop();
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
      await cooling.getByText(/The compressor is the vapor pump/).waitFor();
      const compare = button(cooling, 'Scroll or screw?');
      await compare.press('Enter');
      const compareDialog = page.getByRole('dialog', { name: 'Scroll or screw?', exact: true });
      await compareDialog.getByText('Scroll: two flat spirals', { exact: true }).waitFor();
      await compareDialog.getByText('Screw: rotating helical rotors', { exact: true }).waitFor();
      await button(compareDialog, 'Close Scroll or screw?').tap();
      await compareDialog.waitFor({ state: 'hidden' });
      assert(await compare.evaluate(el => el === document.activeElement));
      const heatTrigger = button(cooling, 'Explore warming and melting');
      await button(cooling, 'Save and close').focus();
      await heatTrigger.evaluate(el => el.click()); // touch browsers may not focus the tapped button
      const coreSheet = page.getByRole('dialog', { name: 'Explore warming and melting', exact: true });
      const coreHeat = coreSheet.getByRole('region', { name: 'Compare warming and melting' });
      await button(coreHeat, 'Melt the ice').tap();
      await coreHeat.getByRole('status').getByText(/144 BTU/).waitFor();
      await button(coreSheet, 'Close Explore warming and melting').tap();
      await coreSheet.waitFor({ state: 'hidden' });
      assert(await heatTrigger.evaluate(el => el === document.activeElement));
      assert(await cooling.locator('.kelvin-lesson-scroll').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      await button(cooling, 'Save and close').tap();
      await cooling.waitFor({ state: 'hidden' });
      await page.waitForFunction(() => document.activeElement?.matches('[data-path-lesson]'));
      for (const [id, example] of Object.entries(CORE_COOLING_EXAMPLES)) {
        const num = id.slice(2);
        const chapterPath = button(page, new RegExp('^Chapter ' + num + ':')).first();
        const lesson = page.getByRole('dialog', { name: new RegExp('^Chapter ' + num + ':') });
        const enter = async () => {
          await chapterPath.tap();
          await button(page.locator('dialog[open]').last(), /^(Open|Continue|Review) lesson$/).tap();
          await lesson.waitFor();
        };
        const resultLeads = example.leadResult || id === 'ch6';
        const heading = lesson.getByRole('heading', { name: resultLeads ? example.result : example.title, exact: true });
        const steps = lesson.getByRole('progressbar', { name: 'Lesson steps' });
        await enter();
        assert.equal(await steps.getAttribute('aria-valuetext'), 'Step 1 of 5');
        assert.equal(await heading.count(), 0);
        assert.equal(await button(lesson, 'Try it').count(), 0);
        await button(lesson, 'See the example').tap();
        await heading.waitFor();
        assert.equal(await steps.getAttribute('aria-valuetext'), 'Step 2 of 5');
        const result = example.result && !resultLeads ? lesson.getByText(example.result, { exact: true }) : heading;
        const geometry = await result.evaluate(el => {
          const bottom = el.getBoundingClientRect().bottom;
          const sheet = el.closest('[role="dialog"], dialog');
          const port = sheet.querySelector('.kelvin-lesson-scroll');
          const footer = sheet.querySelector('footer');
          return { resultBottom: bottom, portBottom: port.getBoundingClientRect().bottom,
            footerBottom: footer.getBoundingClientRect().bottom, viewportBottom: innerHeight,
            scrollWidth: port.scrollWidth, clientWidth: port.clientWidth };
        });
        assert(geometry.resultBottom <= geometry.portBottom + 1 && geometry.footerBottom <= geometry.viewportBottom + 1
          && geometry.scrollWidth <= geometry.clientWidth + 1,
          'The worked result and footer are above the fold in Chapter ' + num + ': ' + JSON.stringify(geometry));
        await button(lesson, 'Save and close').tap();
        await lesson.waitFor({ state: 'hidden' });
        await enter();
        await heading.waitFor();
        await button(lesson, 'Back to the explanation').tap();
        await button(lesson, 'See the example').tap();
        await button(lesson, 'Try it').tap();
        if (num === '6') await button(lesson, 'It goes up.').tap();
        else await lesson.locator(".kelvin-lesson-scroll").getByRole("group").first().getByRole("button").first().tap();
        assert.equal(await steps.getAttribute('aria-valuetext'), 'Step 3 of 5');
        await button(lesson, 'Back to the example').tap();
        await heading.waitFor();
        await button(lesson, 'Try it').tap();
        assert(await button(lesson, 'Spot the clue').isEnabled(), 'Back keeps the answer');
        await button(lesson, 'Save and close').tap();
        await lesson.waitFor({ state: 'hidden' });
      }
      assert.deepEqual(errors, []);
      console.log(`PASS ${viewport.width}px: six Basics steps and four guided Core examples with Back, resume, and feedback${narrow ? '; offline at 150% text with Reduce Motion' : ''}.`);
    } finally { await context.close(); }
  }
  for (const hasDraft of [false, true]) {
    const context = await browser.newContext({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true,
      colorScheme: 'dark', reducedMotion: 'reduce' });
    try {
      const page = await context.newPage();
      const at = Date.now();
      await page.addInitScript(fixture => {
        for (const [key, value] of Object.entries(fixture)) localStorage.setItem(key, JSON.stringify(value));
      }, {
        [BASICS_PROGRESS_KEY]: { phase: 'result', completed: true, answers: Object.fromEntries(BASICS_ROUTE.map(({id}) => [id, true])) },
        kelvin_mastery_v41: Object.fromEntries(CORE_PATH.map(({id}) => [id, { ts: at }])),
        kelvin_lesson_drafts_v41: hasDraft ? { ch5: { kind: 'course-mission', step: 0, examplePage: 1, updatedAt: at } } : {},
      });
      await page.goto(origin + '/?basics=1');
      await page.addStyleTag({ content: 'html:root{--safe-top:47px;--safe-bottom:34px;font-size:150% !important;}' });
      const basics = page.getByRole('dialog', { name: 'Refrigeration basics', exact: true });
      const go = basics.getByRole('button', { name: 'Continue to Core', exact: true });
      await basics.getByRole('heading', { name: 'What you learned' }).waitFor();
      if (hasDraft) {
        await go.press('Enter');
        const lesson = page.getByRole('dialog', { name: /^Chapter 5:/ });
        await lesson.getByRole('heading', { name: 'The inside coil picks up heat' }).waitFor();
        await lesson.getByRole('button', { name: 'Save and close' }).press('Enter');
        await lesson.waitFor({ state: 'hidden' });
        await page.waitForFunction(() => document.activeElement?.classList.contains('kelvin-mission-primary'));
      } else {
        assert.equal(await go.count(), 0, 'Completed Core does not offer a dead-end Continue action');
        await basics.getByRole('button', { name: 'Back to Path', exact: true }).press('Enter');
        await basics.waitFor({ state: 'hidden' });
        assert.equal(await page.getByRole('dialog', { name: /^Chapter / }).count(), 0);
        await page.locator('.kelvin-next-up').getByRole('heading', { level: 1, name: /Core lessons finished/ }).waitFor();
      }
      console.log('PASS Basics → Core with', hasDraft ? 'a saved example' : 'no remaining lessons');
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
