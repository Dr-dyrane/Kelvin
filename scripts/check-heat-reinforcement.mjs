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
      await button(page.locator('.kelvin-mobile-dock'), 'Path').tap();
      await page.getByRole('heading', { name: 'Heat & cooling' }).waitFor();
      const q = CORE_CASES.find(item => item.id === 'core-case-30');
      await button(page, 'Search Kelvin').tap();
      const search = dialog('Search Kelvin');
      const field = search.getByRole('searchbox');
      await field.fill('local barometer reads 12');
      await field.press('Enter');
      await button(search, /local barometer reads 12/).tap();
      const drills = dialog('Practice drills');
      await drills.getByRole('heading', { name: q.stem, exact: true }).waitFor();
      await button(drills, '17 psia.').tap();
      await drills.getByText(/5 \+ 12 = 17 psia/).waitFor();
      const water = CORE_CASES.find(item => item.id === 'core-case-31');
      await button(drills, /Close/).first().tap();
      await drills.waitFor({ state: 'hidden' });
      await button(page, 'Search Kelvin').tap();
      await field.fill('each absorbs 60 BTU');
      await field.press('Enter');
      await button(search, /each absorbs 60 BTU/i).tap();
      await drills.getByRole('heading', { name: water.stem, exact: true }).waitFor();
      await button(drills, water.opts[0]).tap();
      await drills.getByText(/60 ÷ 3 = 20°F and 60 ÷ 6 = 10°F/).waitFor();
      const radiation = CORE_CASES.find(item => item.id === 'core-case-32');
      await button(drills, /Close/).first().tap();
      await drills.waitFor({ state: 'hidden' });
      await button(page, 'Search Kelvin').tap();
      await field.fill('sunlight warms a concrete floor');
      await field.press('Enter');
      await button(search, /sunlight warms a concrete floor/i).tap();
      await drills.getByRole('heading', { name: radiation.stem, exact: true }).waitFor();
      await button(drills, radiation.opts[0]).tap();
      await drills.getByText(/buoyant flow carries heat upward by natural convection/).waitFor();
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      assert.deepEqual(errors, []);
      console.log(`PASS ${width}px: Path, focused Reels, live diagram, Reel check and exact-match Core Drill`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
