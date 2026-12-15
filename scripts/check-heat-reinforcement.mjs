import assert from 'node:assert/strict';
import { CORE_CASES } from '../src/corePracticeCases.js';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  for (const [width, height, colorScheme] of [[320, 640, 'light'], [390, 830, 'dark']]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true,
      colorScheme, reducedMotion: width === 320 ? 'reduce' : 'no-preference' });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(8500);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(origin + '/?reels=1');
      await page.addStyleTag({ content: `html:root{--safe-top:47px;--safe-bottom:34px;${width === 320 ? 'font-size:150% !important' : ''}}` });
      const button = (scope, name) => scope.getByRole('button', { name, exact: typeof name === 'string' });
      const dialog = name => page.getByRole('dialog', { name, exact: true });
      await button(page, 'Filter reels').tap();
      await button(dialog('Filter reels'), 'Heat & cooling').tap();
      const feed = page.getByRole('region', { name: 'Reels', exact: true });
      const reel = feed.getByRole('article').first();
      await reel.getByRole('heading', { name: 'Still 32°F. Where did the heat go?' }).waitFor();
      await reel.getByRole('img', { name: /ice warms to 32°F/ }).waitFor();
      await button(reel, 'Diagram').tap();
      const live = dialog('Live diagram');
      const heat = live.getByRole('region', { name: 'Heat can change two things' });
      await button(heat, 'Melt the ice').tap();
      await heat.getByRole('status').getByText(/144 BTU/).waitFor();
      await button(live, 'Close Live diagram').tap();
      await button(reel, 'Check yourself').tap();
      await button(reel, 'Latent heat').tap();
      await reel.getByText(/Latent heat changes phase/).waitFor();
      await button(reel, 'Back to reel').tap();
      const airflow = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: 'What moves the air?', exact: true }) });
      const picture = airflow.getByRole('img', { name: /Natural convection: warm air rises above a radiator/ });
      await picture.scrollIntoViewIfNeeded();
      for (const label of ['Natural', 'Forced', 'Warm air rises', 'Fan moves air']) {
        assert.equal(await picture.getByText(label, { exact: true }).count(), 1);
      }
      assert(await picture.evaluate(svg => {
        const rect = svg.closest('article').querySelector('.kelvin-reel-card-actions').getBoundingClientRect();
        return [...svg.querySelectorAll('text')].every(t => {
          const b = t.getBoundingClientRect();
          return b.right <= rect.left || b.left >= rect.right || b.bottom <= rect.top || b.top >= rect.bottom;
        });
      }));
      if (process.env.ART_CAPTURE) await picture.screenshot({path:`/tmp/kelvin-airflow-${width}.png`});
      await button(airflow, 'Diagram').tap();
      const airflowDiagram = dialog('Study diagram');
      await airflowDiagram.getByRole('img', { name: /Natural convection: warm air rises above a radiator/ }).waitFor();
      await button(airflowDiagram, 'Close Study diagram').tap();
      await button(airflow, 'Check yourself').tap();
      const airflowQuiz = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: /A blower pushes room air/ }) });
      await button(airflowQuiz, 'Forced convection').tap();
      await airflowQuiz.getByText(/The blower drives the airflow/).waitFor();
      await button(airflowQuiz, 'Back to reel').tap();
      await button(page.locator('.kelvin-mobile-dock'), 'Path').tap();
      await page.getByRole('heading', { name: 'Heat & cooling' }).waitFor();
      const search = dialog('Search Kelvin');
      const field = search.getByRole('searchbox');
      const drills = dialog('Practice drills');
      for (const [id, query, feedback] of [
        ['core-case-30', 'local barometer reads 12', /5 \+ 12 = 17 psia/],
        ['core-case-31', 'each absorbs 60 BTU', /60 ÷ 3 = 20°F and 60 ÷ 6 = 10°F/],
        ['core-case-32', 'sunlight warms a concrete floor', /buoyant flow carries heat upward by natural convection/],
        ['core-case-33', 'a freezer turns 3 lb', /3 × 144 = 432 BTU.*Melting the same mass reverses the heat flow/],
        ['core-case-34', 'suction pipe measures 12', /5 × 1.8 = 9°F.*offset applies only when converting an individual reading/],
        ['core-case-35', 'training chamber’s vacuum log', /0.75 × 1,000 = 750 microns.*same vacuum/],
        ['core-case-36', 'a lab ice sample weighs', /20 \+ 288 = 308 BTU/],
        ['core-case-37', 'a clamp at the evaporator outlet reads', /54 − 42 = 12°F/],
        ['core-case-38', '144 BTU/h heater melts', /970 ÷ 144 ≈ 6.7 hours/],
        ['core-case-39', 'a pound of dry air', /Air: 1 × 0.24 × 10 = 2.4 BTU.*Water: 1 × 1.0 × 10 = 10 BTU/],
        ['core-case-40', 'the indoor coil absorbs heat', /9,600 \+ 2,400 = 12,000 BTU\/h.*cooling capacity is still 9,600 BTU\/h/],
        ['core-case-41', 'a training vessel stays at 13', /13 − 14 = −1 psig.*13 − 12 = \+1 psig/],
        ['core-case-42', 'two sealed lab vessels', /same saturation pressure while liquid and vapor coexist.*cannot tell how much liquid is there/],
        ['core-case-40', 'heat rejection', /9,600 \+ 2,400 = 12,000 BTU\/h/],
        ['core-case-42', 'saturation pressure', /same saturation pressure while liquid and vapor coexist/],
        ['core-case-43', 'absolute temperature', /100 × 313 ÷ 293 ≈ 107 kPa/],
        ['core-case-44', 'coil dehumidification', /water vapor also changes to liquid and gives up heat/],
        ['core-case-45', 'cooling capacity over time', /24,000 × 0.5 = 12,000 BTU/],
      ]) {
        const q = CORE_CASES.find(item => item.id === id);
        await button(page, 'Search Kelvin').tap();
        await field.fill(query);
        await field.press('Enter');
        await search.getByText(q.stem, { exact: true }).tap();
        await drills.getByRole('heading', { name: q.stem, exact: true }).waitFor();
        await button(drills, q.opts[0]).tap();
        await drills.getByText(feedback).waitFor();
        await button(drills, /Close/).first().tap();
        await drills.waitFor({ state: 'hidden' });
      }
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      assert.deepEqual(errors, []);
      console.log(`PASS ${width}px: Path, focused Reels, live diagram, Reel check and exact-match Core Drill`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
