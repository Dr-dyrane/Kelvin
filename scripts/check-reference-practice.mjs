import assert from 'node:assert/strict';
import { CORE_CASES } from '../src/corePracticeCases.js';
import { REFERENCE_TYPE_CASES } from '../src/referencePracticeCases.js';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const cases = [CORE_CASES.at(-3), REFERENCE_TYPE_CASES[0], REFERENCE_TYPE_CASES[4], REFERENCE_TYPE_CASES[5]];
const phrases = ['a loop diagram', 'a sealed compact freezer', 'the crew used 0', 'a trainee writes'];
try {
  for (const width of [320,390]) {
    const small = width === 320;
    const context = await browser.newContext({ viewport:{width,height:small?640:830}, isMobile:true, hasTouch:true,
      colorScheme:small?'light':'dark', reducedMotion:small?'reduce':'no-preference' });
    const page = await context.newPage();
    page.setDefaultTimeout(8500);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    try {
      await page.goto(origin);
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
      if (small) { await context.setOffline(true); await page.reload(); }
      await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${small?'font-size:150% !important;':''}}`});
      const button = (scope, name) => scope.getByRole('button', {name,exact:typeof name === 'string'});
      const search = page.getByRole('dialog',{name:'Search Kelvin',exact:true});
      const drills = page.getByRole('dialog',{name:'Practice drills',exact:true});
      for (let i=0; i<cases.length; i++) {
        const {section, stem, cue, opts, source} = cases[i];
        await button(page,'Search Kelvin').tap();
        await button(search,'Practice').tap();
        await search.getByRole('searchbox').fill(phrases[i]);
        await search.getByText(stem,{exact:true}).tap();
        await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
        assert.equal(await drills.getByText('Key detail:',{exact:false}).count(),0);
        if (!section) {
          const confidence = drills.getByRole('group',{name:'Answer confidence'});
          if (await confidence.isVisible()) await confidence.getByRole('button').first().tap();
        }
        await button(drills,opts[i % 2]).tap();
        const feedback = drills.getByRole('status').filter({hasText:'Key detail:'});
        await feedback.getByText('“'+cue+'”',{exact:true}).waitFor();
        assert.equal(await feedback.getByRole('link').getAttribute('href'),source.url);
        assert.ok(await drills.evaluate(el => el.scrollWidth <= el.clientWidth+1));
        await button(drills,/^Close/).first().tap();
        await drills.waitFor({state:'hidden'});
        console.log('PASS',width,section??'Core',small?'offline':'online','exact search, cue after answer, source, close');
      }
      assert.deepEqual(errors,[]);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
