import assert from 'node:assert/strict';
import { CORE_CASES } from '../src/corePracticeCases.js';
import { selectTargetedReview } from '../src/targetedReview.js';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const path = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(path ? { executablePath: path, args: ['--no-sandbox'] } : {});
const url = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  const cases = [[320,'core-case-1'], [390,'core-case-1'], [320,'core-case-4'], [390,'core-case-4'], [320,'core-case-13'], [390,'q_ex6'], [375,'q_ch7'], [320,'core-case-40'], [390,'core-case-40'], [320,'core-case-42'], [390,'core-case-42'], [320,'core-case-44'], [390,'core-case-44'], [320,'core-case-45'], [390,'core-case-45']];
  for (const [width,id] of cases) {
    if(process.env.KELVIN_TARGETED_ID && id!==process.env.KELVIN_TARGETED_ID) continue;
    const example=selectTargetedReview([id]).item;
    const context = await browser.newContext({ viewport: { width, height: 680 }, hasTouch: true,
      isMobile: true, colorScheme: width === 320 ? 'light' : 'dark', reducedMotion: width === 320 ? 'reduce' : 'no-preference' });
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await page.evaluate(miss => {
      localStorage.setItem('kelvin_missed_v41', JSON.stringify(['core-case-40','core-case-42','core-case-44','core-case-45'].includes(miss) ? ['q_ch6'] : [miss, 'q_ch6']));
      localStorage.setItem('kelvin_mastery_v41', JSON.stringify({ ch2: { ts: Date.now(), mastery: 1 } }));
    }, id);
    await context.setOffline(true);
    await page.reload();
    if (width === 320) await page.addStyleTag({ content: `html:root{font-size:${['core-case-1','core-case-4'].includes(id)?200:150}% !important}` });
    const dialog = name => page.getByRole('dialog', { name, exact: true });
    const tap = (target, name) => target.getByRole('button', { name, exact: true }).tap();
    const misses = () => page.evaluate(() => JSON.parse(localStorage.getItem('kelvin_missed_v41')));
    const originalScores = await page.evaluate(() => localStorage.getItem('kelvin_study_scores_v1'));
    if (['core-case-40','core-case-42','core-case-44','core-case-45'].includes(id)) {
      const drill = CORE_CASES.find(item => item.id === id);
      await tap(page, 'Search Kelvin');
      const search = dialog('Search Kelvin');
      const field = search.getByRole('searchbox');
      await field.fill(({ 'core-case-42':'saturation pressure', 'core-case-44':'coil dehumidification', 'core-case-45':'cooling capacity over time' })[id] ?? 'heat rejection');
      await field.press('Enter');
      await search.getByText(drill.stem, { exact: true }).tap();
      const practice = dialog('Practice drills');
      await tap(practice, drill.opts[1]);
      assert.ok((await misses()).includes(id), 'missing the real drill records the exact question');
      await practice.getByRole('button', { name: /^Close/ }).first().tap();
      await practice.waitFor({ state: 'hidden' });
    }
    await tap(page, 'Study menu');
    await tap(dialog('Study menu'), 'My Study');
    const study = dialog('My Study');
    const review = dialog('Review topic');
    await study.getByText(example.title, { exact: true }).waitFor();
    await tap(study, 'Review this topic');
    await review.getByText(example.clue, { exact: true }).waitFor();
    if (id === 'core-case-1') {
      const drawing=review.getByRole('img',{name:/certified technician stays with the apprentice/});
      await drawing.waitFor();
      assert((await drawing.boundingBox()).height>=112);
      assert.deepEqual(await drawing.locator('text').allTextContents(),['Active supervision','Certified tech','Apprentice']);
      await page.evaluate(()=>document.fonts.ready);
      assert(await drawing.evaluate(svg=>{
        const frame=svg.querySelector('[data-supervision-frame]').getBoundingClientRect();
        const art=svg.getBoundingClientRect();
        const labels=[...svg.querySelectorAll('text')].map(el=>el.getBoundingClientRect());
        return Math.abs((art.left+art.right-frame.left-frame.right)/2)<1 &&
          labels.every((t,i)=>t.left>=frame.left&&t.right<=frame.right&&t.top>=frame.top&&t.bottom<=art.bottom&&
            labels.slice(i+1).every(a=>a.left>=t.right||a.right<=t.left||a.top>=t.bottom||a.bottom<=t.top));
      }), 'Supervision labels fit the centered diagram');
      if(process.env.ART_CAPTURE) await drawing.screenshot({path:`/tmp/kelvin-supervision-${width}.png`});
    }
    if (id === 'core-case-4') {
      await review.getByRole('img',{name:/checked badge has a profile portrait/}).waitFor();
      assert.equal(await review.locator('[data-supervision-preview]').count(),0);
    }
    if (id === 'core-case-42') {
      const drawing = review.getByRole('img',{name:/A lab vessel weighs 12 pounds total/});
      await drawing.getByText('12 − 8 = 4 lb',{exact:true}).waitFor();
      assert.equal(await drawing.locator('[data-net-weight-preview]').count(),1);
    }
    if (id === 'core-case-44') {
      await review.getByRole('img', {name:/refrigerant boils inside.*water vapor from room air condenses/}).waitFor();
    }
    if (id === 'core-case-45') {
      await review.getByRole('img', {name:/Clockwise refrigerant loop/}).waitFor();
    }
    assert.equal(await review.getByRole('group', { name: 'Review answer choices' }).count(), 0);
    await tap(review, 'Try an example');
    await review.getByText(example.prompt, { exact: true }).waitFor();
    assert.equal(await review.evaluate(el => {
      const body = el.querySelector('.kelvin-choice-sheet-body');
      return body.scrollWidth <= body.clientWidth + 1;
    }), true, 'review fits inside the mobile sheet');
    await tap(review, example.options[1 - example.answer]);
    await review.getByRole('status').getByText('Here’s the clue').waitFor();
    await tap(review, 'Done');
    assert.ok((await misses()).includes(id), 'wrong follow-up stays in review');
    await tap(study, 'Review this topic');
    await tap(review, 'Try an example');
    await tap(review, example.options[example.answer]);
    await review.getByRole('status').getByText('That’s right').waitFor();
    await tap(review, 'Done');
    await study.waitFor();
    assert.deepEqual(await misses(), ['q_ch6'], 'correcting the follow-up clears only the matching practice miss');
    assert.equal(await study.getByRole('button', { name: 'Review this topic', exact: true }).count(), 0);
    assert.equal(await page.evaluate(() => localStorage.getItem('kelvin_study_scores_v1')), originalScores);
    assert.deepEqual(errors, []);
    await context.close();
    console.log('PASS ' + width + 'px offline: targeted lesson, optional transfer, feedback, return and scoring isolation');
  }
} finally { await browser.close(); }
