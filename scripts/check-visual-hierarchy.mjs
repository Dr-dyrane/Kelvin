import assert from 'node:assert/strict';
import { CORE_PATH } from '../src/syllabus.js';
import { TYPE_TRAILS } from '../src/typeTrails.js';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const now = Date.now();
const done = Object.fromEntries(CORE_PATH.map(({id}) => [id, {ts:now}]));
const fixtures = [
  ['first visit', {}, 'Start basics'],
  ['Core resume', {kelvin_mastery_v41:{[CORE_PATH[0].id]:{ts:now}},kelvin_lesson_drafts_v41:{[CORE_PATH[3].id]:{step:1,updatedAt:now}}}, 'Continue lesson'],
  ['Core recall', {kelvin_mastery_v41:{[CORE_PATH[0].id]:{ts:now-100_000_000}}}, 'Practice for 3 minutes'],
  ['Core handoff', {kelvin_mastery_v41:done}, 'Practice for 3 minutes'],
  ...Object.entries(TYPE_TRAILS).flatMap(([key, track]) => [
    [key, {kelvin_trail_v41:key}, 'Start lesson'],
    [key+' handoff', {kelvin_trail_v41:key,kelvin_type_lessons_v41:Object.fromEntries(track.lessons.map(({id})=>[id,true]))}, null],
  ]),
];
try {
for (const [width, theme] of [[390,'dark'],[320,'light'],[320,'tinted']]) {
  for (const [scenario, fixture, expected] of fixtures) {
    const context = await browser.newContext({ viewport:{width,height:width===390?830:640},isMobile:true,hasTouch:true,
      colorScheme:theme==='light'?'light':'dark',reducedMotion:width===320?'reduce':'no-preference' });
    try {
      const page = await context.newPage();
      await page.addInitScript(record=>{
        for (const [k,v] of Object.entries(record)) localStorage.setItem(k,JSON.stringify(v));
      },{kelvin_theme_v41:theme,...fixture});
      await page.goto(origin);
      await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${width===320?'font-size:150% !important;':''}}`});
      const hero = page.locator('.kelvin-next-up');
      const primary = hero.locator('.kelvin-mission-primary');
      await primary.waitFor({timeout:5000});
      assert.equal(await hero.locator('h1').count(),1,scenario);
      assert.equal(await primary.count(),1,scenario);
      if(expected) assert.equal((await primary.innerText()).trim(),expected,scenario);
      assert.doesNotMatch(await hero.innerText(),/\d+\/\d+ finished/,scenario);
      if(scenario.endsWith('handoff')) assert.match(await hero.locator('h1').innerText(),/lessons finished/);
      const state=await hero.evaluate(el=>{
        const read=selector=>getComputedStyle(document.querySelector(selector)).fontWeight;
        return [read('.kelvin-next-up h1'),read('.kelvin-path-story-title'),
          getComputedStyle(document.querySelector('.kelvin-track-progress')).fontVariantNumeric,
          document.documentElement.scrollWidth<=innerWidth+1];
      });
      assert.deepEqual(state,['600','500','tabular-nums',true],scenario);
      const hierarchy = await hero.evaluate(el => {
        const action = el.querySelector('.kelvin-mission-primary');
        const tools = el.querySelector('.kelvin-study-tools');
        const shell = el.closest('[data-kelvin-destination]');
        return {
          canvas: getComputedStyle(shell).getPropertyValue('--kelvin-ambient-base').trim(),
          toolsClearAction: !tools || tools.getBoundingClientRect().top - action.getBoundingClientRect().bottom >= 12,
          toolsFit: !tools || [...tools.children].every(tool =>
            tool.scrollWidth <= tool.clientWidth + 1 && tool.getBoundingClientRect().height >= 43),
        };
      });
      assert.equal(hierarchy.canvas === '#000', theme === 'dark', scenario + ' scoped AMOLED');
      assert(hierarchy.toolsClearAction && hierarchy.toolsFit, scenario + ' clearly spaced, reachable study links');
      if (scenario === 'Core resume' && theme === 'dark') {
        if (process.env.KELVIN_PILOT_SCREENSHOTS) await page.screenshot({path:process.env.KELVIN_PILOT_SCREENSHOTS + '/kelvin-amoled-path.png'});
        await hero.getByRole('button',{name:'Cycle, chart & gauges'}).tap();
        const sheet = page.getByRole('dialog',{name:'From loop to gauges'});
        await sheet.waitFor();
        assert.match(await sheet.evaluate(el => getComputedStyle(el).backgroundColor), /^rgba\(18, 18, 20, 0\.88/);
        await sheet.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished.catch(() => {}))));
        if (process.env.KELVIN_PILOT_SCREENSHOTS) await page.screenshot({path:process.env.KELVIN_PILOT_SCREENSHOTS + '/kelvin-amoled-sheet.png'});
      }
    } finally { await context.close(); }
  }
  console.log(`PASS Path hierarchy: ${fixtures.length} states, ${width}px ${theme}`);
}
} finally {await browser.close();}
