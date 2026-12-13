import assert from 'node:assert/strict';
import { ALL_TYPE_PRACTICE } from '../src/allTypePractice.js';
import { TYPE_THREE_EXAMPLES } from '../src/typeThreeGuides.js';
import { TYPE_ONE_PATH } from '../src/typeOnePath.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';
import { TYPE_II_PT, TYPE_II_PT_EXAMPLE } from '../src/typeTwoPt.js';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const onlyRegression = process.env.KELVIN_TEST_TYPE_RESUME === '1';

try {
  for (const viewport of [{ width: 320, height: 640 }, ...(onlyRegression ? [] : [{ width: 390, height: 830 }])]) {
    const narrow = viewport.width === 320;
    const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true,
      reducedMotion: narrow ? 'reduce' : 'no-preference', colorScheme: narrow ? 'light' : 'dark' });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(5500);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(origin);
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
      if (narrow && !onlyRegression) {
        await context.setOffline(true);
        await page.reload();
      }
      await page.addStyleTag({ content: `html:root{--safe-top:47px;--safe-bottom:34px;${narrow ? 'font-size:150% !important;' : ''}}` });
      const button = (scope, name) => scope.getByRole('button', { name, exact: typeof name === 'string' });
      const named = name => page.getByRole('dialog', { name, exact: typeof name === 'string' });
      const type = named('Types I–III lessons');
      async function tap(el) { await el.tap(); }
      async function close(view, caption = /^Close/) {
        await tap(button(view, caption).first());
        await view.waitFor({ state: 'detached' });
      }
      async function track(name) {
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await tap(button(page, 'Study track'));
        await tap(button(named('Study track'), name));
        await named('Study track').waitFor({ state: 'detached' });
      }
      async function checkpoint(prefix, number) {
        await tap(button(page, new RegExp(`^${prefix} ${number}:`)));
      }
      async function layout(view, label) {
        assert.deepEqual(await view.evaluate(e => {
          const body = e.querySelector(':scope > [data-kelvin-sheet-scroll], .kelvin-choice-sheet-body, .kelvin-lesson-scroll');
          const rect = e.getBoundingClientRect();
          return [document.documentElement.scrollWidth <= innerWidth + 1, !body || body.scrollWidth <= body.clientWidth + 1,
            rect.left >= -1 && rect.right <= innerWidth + 1];
        }), [true, true, true], label);
      }
      async function feedback(text) {
        const notice = type.getByText(text, { exact: false });
        await notice.waitFor();
        assert(await notice.evaluate(el => {
          const body = el.closest('[data-kelvin-sheet-scroll]');
          const visible = body.getBoundingClientRect();
          const line = el.getBoundingClientRect();
          return line.top >= visible.top - 1 && line.bottom <= visible.bottom + 1;
        }), 'Feedback must be readable without another scroll');
      }
      async function reveal(lesson) {
        if (TYPE_ONE_PATH[lesson.id]) return tap(button(type, TYPE_ONE_PATH[lesson.id].reveal));
        if (lesson.id === TYPE_II_PT) return tap(button(type, `${TYPE_II_PT_EXAMPLE.pressure} psig`));
        if (lesson.id === 'type2-recover') return tap(button(type, /High pressure, Under 200 lb, 0 inches Hg vacuum/i));
        return tap(type.getByRole('group').first().getByRole('button').first());
      }
      async function checkFinishedTrack() {
        const [small, ...others] = UNIVERSAL_LESSONS['Type I'].lessons;
        await page.evaluate(ids => localStorage.setItem('kelvin_type_lessons_v41',
          JSON.stringify(Object.fromEntries(ids.map(id => [id, true])))), others.map(l => l.id));
        await page.reload();
        await page.addStyleTag({ content: `html:root{--safe-top:47px;--safe-bottom:34px;${narrow ? 'font-size:150% !important;' : ''}}` });
        await track('Type I');
        await checkpoint('Type I lesson', 1);
        if (await button(type, 'Back to the explanation').count()) await tap(button(type, 'Back to the explanation'));
        if (await button(type, 'Try a quick check').isDisabled()) await reveal(small);
        await tap(button(type, 'Try a quick check'));
        await tap(button(type, small.options[0]));
        await tap(button(type, 'Finish lesson'));
        const result = type.getByRole('region', { name:'Lesson complete' });
        await result.getByText('You’ve finished every Type I lesson.', {exact:true}).waitFor();
        assert.equal(await result.locator('.kelvin-lesson-next').count(), 1);
        assert.equal(await button(result,'Next lesson').count(),0);
        await layout(type, 'Complete Type I track');
        if (process.env.KELVIN_TYPE_COMPLETION_CAPTURE) {
          await page.screenshot({ path: `${process.env.KELVIN_TYPE_COMPLETION_CAPTURE}-${viewport.width}.png` });
        }
        await tap(button(type, 'Back to section'));
        const outline = type.getByRole('list', {name:'Type I lessons'});
        await outline.waitFor();
        assert.equal(await outline.getByRole('button').count(),5);
        await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Small appliances');
        await tap(button(outline, new RegExp('^' + small.title)));
        if (await button(type, 'Try a quick check').isDisabled()) await reveal(small);
        await tap(button(type, 'Try a quick check'));
        await tap(button(type, small.options[0]));
        await tap(button(type, 'Finish lesson'));
        await tap(button(result,'Try a practice case'));
        const exact = ALL_TYPE_PRACTICE['Type I'].find(q => q.id === TYPE_ONE_PATH[small.id].practice);
        await named('Practice drills').getByText(exact.stem,{exact:true}).waitFor();
        await close(named('Practice drills'), 'Close assessment');
        console.log(`${viewport.width}px: final Type I result, outline focus and exact targeted practice`);
      }
      if (process.env.KELVIN_TEST_TYPE_COMPLETE === '1') {
        await checkFinishedTrack();
        assert.deepEqual(errors, []);
        continue;
      }
      const [small, recovery] = UNIVERSAL_LESSONS['Type I'].lessons;
      await track('Type I');
      await checkpoint('Type I lesson', 1);
      assert(await button(type, 'Try a quick check').isDisabled());
      await reveal(small);
      const classification = type.getByRole('region', { name: 'Worked Type I example' });
      await classification.getByText('5 lb window unit · Type I', { exact: true }).waitFor();
      await classification.getByText('5 lb mini-split · Not Type I', { exact: true }).waitFor();
      await layout(type, 'Type I worked classification');
      await tap(button(type, 'Try a quick check'));
      await tap(button(type, small.options[1]));
      assert.equal(await button(type, small.options[1]).getAttribute('data-answer-outcome'),'incorrect');
      assert.equal(await button(type, small.options[1]).getAttribute('aria-describedby') !== null, true);
      await feedback('Not quite.');
      const order = await type.locator('section[aria-labelledby] > button[aria-pressed]').allTextContents();
      await tap(button(type, 'Back to the explanation'));
      await tap(button(type, 'Back to section'));
      await tap(button(type, recovery.title));
      await reveal(recovery);
      const workedRecovery = type.getByRole('region', { name: 'Compressor comparison' });
      await workedRecovery.getByText('90%', { exact: true }).waitFor();
      await workedRecovery.getByText('80%', { exact: true }).waitFor();
      await workedRecovery.getByText(/4 in Hg vacuum alternative/).waitFor();
      await layout(type, 'Type I worked recovery');
      await tap(button(type, 'Try a quick check'));
      await tap(button(type, recovery.options[0]));
      await feedback('That’s right');
      await tap(button(type, 'Finish lesson'));
      const completion = type.getByRole('region', { name: 'Lesson complete' });
      await completion.getByRole('heading', {name: recovery.title, exact: true}).waitFor();
      await completion.getByText('Type I · 1/5 finished', {exact:true}).waitFor();
      await completion.getByText(small.title, {exact:true}).waitFor();
      assert.equal(await type.getByRole('list', {name:'Type I lessons'}).count(), 0, 'Completion does not repeat the outline');
      assert.equal(await completion.locator('.kelvin-lesson-next').count(),1, 'Completion has one primary action');
      assert(await button(completion, 'Try a practice case').isEnabled());
      await layout(type, 'Type I completion and resume');
      await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Lesson complete');
      const resume = button(type, 'Continue lesson');
      assert.equal(await resume.count(), 1, 'Finishing the second lesson must keep the earlier lesson available to resume');
      await tap(resume);
      await tap(button(type, 'Try a quick check'));
      await feedback('Not quite.');
      assert.deepEqual(await type.locator('section[aria-labelledby] > button[aria-pressed]').allTextContents(), order);
      assert.equal(await button(type, small.options[1]).getAttribute('aria-pressed'), 'true');
      await close(type, 'Close Universal lessons');
      await checkpoint('Type I lesson', 1);
      await feedback('Not quite.');
      await tap(button(type, 'Back to the explanation'));
      await tap(button(type, 'Back to section'));
      const typeTopics = type.getByRole('list', { name: 'Type I lessons' });
      await tap(button(typeTopics, new RegExp('^' + small.title)));
      await button(type, 'Try a quick check').waitFor();
      await tap(button(type, 'Try a quick check'));
      await feedback('Not quite.');
      assert.equal(await button(type, small.options[1]).getAttribute('aria-pressed'), 'true');
      await close(type, 'Close Universal lessons');
      console.log(`${viewport.width}px: Type I sibling completion and Path reopen preserved the exact answer`);
      if (onlyRegression) continue;

      for (const [section, { lessons }] of Object.entries(UNIVERSAL_LESSONS)) {
        if (section !== 'Type I') await track(section);
        for (const [i, lesson] of lessons.entries()) {
          await checkpoint(`${section} lesson`, i + 1);
          await layout(type, lesson.id);
          let check = button(type, 'Try a quick check');
          if ((await check.count()) === 0) {
            await tap(button(type, 'Back to the explanation'));
            check = button(type, 'Try a quick check');
          }
          if (lesson.id === 'type2-class') {
            await type.getByText(/factory-sealed window AC is Type I/).waitFor();
            await type.getByText(/high-pressure split AC is Type II/).waitFor();
          }
          if (lesson.id === 'type2-recover') {
            await type.getByText(/high-pressure row and the under-200 lb column/).waitFor();
            await type.getByText('Example', { exact: true }).waitFor();
          }
          if (lesson.id === 'type2-exceptions') await type.getByText(/exception applies only there/).waitFor();
          if (lesson.id === 'type2-components') await type.getByText(/receiver stores liquid after the condenser/).waitFor();
          if (lesson.id === TYPE_II_PT) await type.getByText(/gauge matches the 40°F row/).waitFor();
          const typeThreeExample = TYPE_THREE_EXAMPLES[lesson.id];
          if (typeThreeExample) {
            const example = type.getByRole('region', { name: typeThreeExample.title });
            await example.getByText(typeThreeExample.explanation, { exact: true }).waitFor();
            await example.getByText(typeThreeExample.takeaway, { exact: true }).waitFor();
            assert.equal(await check.isDisabled(), true);
          }
          if (lesson.id === 'type2-leak')
            await type.getByText(/doesn’t identify the leaking joint/).waitFor();
          if (await check.isDisabled()) await reveal(lesson);
          if (lesson.id === 'type3-purge') {
            await button(type, 'Purge log or annual leak rate?').waitFor();
            await button(type, 'What the room alarm means').waitFor();
          }
          if (lesson.id === 'type2-leak') await button(type, 'When the room alarm sounds').waitFor();
          if (lesson.id === 'type2-class') await button(type, 'When the labels disagree').waitFor();
          if (lesson.id === 'type2-exceptions') await type.getByText(/never above 0 psig/).waitFor();
          if (lesson.id === TYPE_II_PT) {
            await type.getByText(/12°F superheat/).waitFor();
            await button(type, 'What do psig and psia mean?').waitFor();
          }
          if (lesson.id === 'type2-charge') await type.getByText(/share replaced on this visit, not the annual leak rate/).waitFor();
          if (lesson.id === 'type2-paper') {
            await type.getByText('Follow-up verification', { exact: true }).waitFor();
            await button(type, 'When a repair part is late').waitFor();
          }
          if (lesson.id === 'type2-leak') {
            await type.getByText(/exceeds the 20% threshold for commercial refrigeration/).waitFor();
            await button(type, 'Before you recharge').waitFor();
          }
          if (lesson.id === 'type2-recover') {
            await button(type, 'Don’t start it under vacuum').waitFor();
            await button(type, 'When passive recovery is allowed').waitFor();
          }
          if (lesson.id === 'type2-exceptions') await button(type, 'Fan motor or condenser?').waitFor();
          if (lesson.id === 'type3-purge') {
            await button(type, 'When a leak needs a report').waitFor();
            await button(type, 'What makes a chiller low-pressure?').waitFor();
          }
          if (lesson.id === 'small-safety') await button(type, 'Try a nameplate').waitFor();
          if (lesson.id === 'type3-recover') {
            await button(type, 'Which rule fits this job?').waitFor();
            await button(type, 'Read the R-123 chart').waitFor();
          }


          if (lesson.id === 'type2-recover') await type.getByText(/does not mean skip recovery/).waitFor();
          if (lesson.id === 'small-disposal' || lesson.id === 'small-access') {
            const disposal = lesson.id === 'small-disposal';
            const example = type.getByRole('region', { name: disposal ? 'Worked disposal example' : 'Worked fitting example' });
            await example.getByText(disposal ? /on site for three years/ : /It does not recover the charge/).waitFor();
            await layout(type, lesson.id + ' worked example');
          }
          for (const opener of await type.locator('[data-kelvin-sheet-scroll] button[aria-haspopup="dialog"]').all()) {
            const openerLabel = (await opener.getAttribute('aria-label')) || (await opener.textContent())?.trim();
            await tap(opener);
            const child = page.locator('dialog[open]');
            await layout(child, lesson.id + ' detail');
            if (openerLabel === 'Before you recharge' || openerLabel === 'Don’t start it under vacuum') {
              const safety = child.getByRole('region', { name: 'Worked safety example' });
              await safety.getByText(openerLabel === 'Before you recharge' ? /regulated dry nitrogen/ : /Don’t energize it in a vacuum/).waitFor();
              await safety.getByRole('link', { name: 'EPA safety study topics' }).waitFor();
            }
            if (openerLabel === 'Fan motor or condenser?') {
              await child.getByRole('region', {name:'Worked repair classification example'}).getByText(/over 4 square inches.*over 15 minutes/).waitFor();
            }
            if (openerLabel === 'When passive recovery is allowed') {
              await child.getByRole('region', {name:'Worked recovery equipment example'}).getByText(/pump-out unit permanently attached/).waitFor();
              await child.getByText(/Exactly 15 lb is not over/).waitFor();
            }
            if (openerLabel === 'Which rule fits this job?') {
              const worked = child.getByRole('region', {name:'Worked chiller service examples'});
              await worked.getByText(/82°F at standard atmospheric pressure/).waitFor();
              await tap(button(worked,'0 psig'));
              await worked.getByRole('status').getByText(/^not quite/i).waitFor();
              await tap(button(worked,'25 mm Hg absolute'));
              await worked.getByRole('status').getByText(/^right/i).waitFor();
            }
            if (openerLabel === 'Read the R-123 chart') {
              const worked = child.getByRole('region', {name:'Worked chiller chart example'});
              await worked.getByRole('row', {name:/80°F 1.2 Hg/}).waitFor();
              await worked.getByText(/not a recovery target/).waitFor();
              await tap(button(worked,'0.9 in Hg vacuum'));
              await worked.getByRole('status').getByText(/^not quite/i).waitFor();
              await tap(button(worked,'0.9 psig'));
              await worked.getByRole('status').getByText(/^right/i).waitFor();
            }
            if (openerLabel === 'Try a nameplate') {
              const worked = child.getByRole('region', {name:'Refrigerant label check'});
              await worked.getByText(/faded label reads HFC-134a/).waitFor();
              await tap(button(worked,'R-12'));
              await worked.getByRole('status').getByText(/^not quite/i).waitFor();
              await tap(button(worked,'R-134a'));
              await worked.getByRole('status').getByText(/^right/i).waitFor();
            }
            if (openerLabel === 'What makes a chiller low-pressure?') {
              const worked = child.getByRole('region', { name:'Worked low-pressure classification example' });
              await worked.getByText('7.7 psig + 14.7 psi ≈ 22.4 psia', {exact:true}).waitFor();
              await tap(button(worked, 'Yes, 46 psia qualifies'));
              await worked.getByRole('status').getByText(/^not quite/i).waitFor();
              await tap(button(worked, 'No, 46 psia is above the cutoff'));
              await worked.getByRole('status').getByText(/^right/i).waitFor();
            }
            if (openerLabel === 'What do psig and psia mean?') {
              const worked = child.getByRole('region', { name:'Worked gauge-to-absolute example' });
              await worked.getByText('118 psig + 14.7 psi ≈ 132.7 psia', {exact:true}).waitFor();
              await tap(button(worked, '94.7 psia'));
              await worked.getByRole('status').getByText(/^not quite/i).waitFor();
              await tap(button(worked, '92.2 psia'));
              assert.equal(await button(worked,'92.2 psia').getAttribute('data-answer-outcome'),'correct');
              await worked.getByRole('status').getByText(/^right/i).waitFor();
            }
            if (openerLabel === 'When the labels disagree') {
              const worked = child.getByRole('region', { name: 'Worked refrigerant identification example' });
              await worked.getByText(/factory plate says R-22/).waitFor();
              await tap(button(worked, 'Yes, the chart match confirms it'));
              await worked.getByRole('status').getByText(/^not quite/i).waitFor();
              await tap(button(worked, 'No, verify what is in the system'));
              await worked.getByRole('status').getByText(/^right/i).waitFor();
            }
            if (openerLabel === 'When the room alarm sounds') {
              const worked = child.getByRole('region', { name: 'Worked machinery-room alarm example' });
              await worked.getByText(/notify the designated site contact/).waitFor();
              await tap(button(worked, 'Go in because the fan is running'));
              await worked.getByRole('status').getByText(/^not quite/i).waitFor();
              await tap(button(worked, 'Stay out and follow the posted procedure'));
              await worked.getByRole('status').getByText(/^right/i).waitFor();
            }
            if (openerLabel === 'When a repair part is late') {
              const worked = child.getByRole('region', { name: 'Worked repair extension example' });
              await worked.getByText('By day 92', { exact:true }).waitFor();
              await worked.getByText(/Finish and verify the other significant leak repairs/).waitFor();
              await tap(button(worked, 'Day 195'));
              await worked.getByRole('status').getByText(/^not quite/i).waitFor();
              await tap(button(worked, 'Day 180'));
              await worked.getByRole('status').getByText(/^right/i).waitFor();
            }
            if (openerLabel === 'When a leak needs a report') {
              const worked = child.getByRole('region', { name: 'Worked chronic leak reporting example' });
              await worked.getByText('100 ÷ 80 × 100 = 125%', { exact: true }).waitFor();
              await worked.getByText(/March 1 of the following year/).waitFor();
              await tap(button(worked, 'Yes, more than a full charge leaked'));
              await worked.getByRole('status').getByText(/^not quite/i).waitFor();
              await tap(button(worked, 'No, below the reporting threshold'));
              await worked.getByRole('status').getByText(/^right/i).waitFor();
              await worked.getByRole('link', { name:'EPA chronic leak reporting rule' }).waitFor();
            }
            if (openerLabel === 'What the room alarm means') {
              const worked = child.getByRole('region', { name: 'Worked chiller alarm example' });
              await worked.getByText(/crew (still )?stays outside/i).waitFor();
              await tap(button(worked, 'Enter because the purge log is normal'));
              await worked.getByRole('status').getByText(/not quite/i).waitFor();
              await tap(button(worked, 'Stay out and follow the alarm procedure'));
              await worked.getByRole('status').getByText(/^right/i).waitFor();
            }
            if (openerLabel === 'Where the charge goes') {
              const caseStudy = child.getByRole('region', { name: 'Worked chiller charging example' });
              await caseStudy.getByText(/evaporator charging valve tells you where/i).waitFor();
              await caseStudy.getByText(/vapor first tells you the order/i).waitFor();
              await caseStudy.getByRole('link', { name: 'EPA chiller study topics' }).waitFor();
            }
            if (openerLabel === 'When the needle moves back') {
              const example = child.getByRole('region', { name: 'Worked recovery example' });
              await example.getByText(/10 to 8 in. Hg vacuum/).waitFor();
              await example.getByText(/pressure went up/).waitFor();
            }
            if (await child.getByRole('heading', { name: 'When pressure doesn’t match', exact: true }).count()) {
              await child.getByText(/temperature and pressure are still changing/).waitFor();
              await child.getByText(/80°F.*86\.7 psig.*101 psig/).waitFor();
              await tap(button(child, 'No. Wait for temperature and pressure to stabilize.'));
              await child.getByRole('status').getByText(/at equilibrium/).waitFor();
              await child.getByRole('link', { name: 'ESCO pressure–temperature chart' }).waitFor();
            }
            if (await child.getByRole('heading', { name: 'Why heat still matters', exact: true }).count()) {
              await child.getByText(/hydrogen fluoride/).waitFor();
              await child.getByRole('link', { name: 'Chemours R-134a safety guidance' }).waitFor();
            }
            if (lesson.id === 'type3-purge' && await child.getByText(/100 lb of R-123/).count())
              await child.getByText(/each calendar year/).waitFor();
            await close(child);
          }
          await tap(check);
          await button(type, lesson.options[0]).waitFor();
          const prompt = type.getByRole('heading', {name:lesson.prompt,exact:true});
          assert.equal(await prompt.count(),1,'the Type check has one distinct focal prompt');
          await layout(type, lesson.id + ' check');
          await close(type, 'Close Universal lessons');
        }
        console.log(`${viewport.width}px: ${section} all ${lessons.length} lesson entries, disclosures and check layouts`);
      }

      await track('Core');
      for (let chapter = 2; chapter <= 16; chapter++) {
        await checkpoint('Chapter', chapter);
        const preview = page.locator('dialog[open]');
        await layout(preview, `Chapter ${chapter} checkpoint`);
        await tap(button(preview, /^(Open|Continue|Review) lesson$/));
        const lesson = named(new RegExp(`^Chapter ${chapter}:`));
        await button(lesson, 'Manual notes').waitFor();
        await layout(lesson, `Chapter ${chapter}`);
        await tap(button(lesson, 'Manual notes'));
        await layout(named('Manual notes'), `Chapter ${chapter} manual notes`);
        await close(named('Manual notes'));
        await tap(button(lesson, 'Topics in this unit'));
        const unit = page.locator('dialog[open]');
        await unit.getByRole('list', { name: 'Unit lessons' }).waitFor();
        await layout(unit, `Chapter ${chapter} topic list`);
        await close(unit);
        const diagram = button(lesson, 'Explore the diagram');
        if (await diagram.count()) {
          await tap(diagram);
          await layout(named('Explore the diagram'), `Chapter ${chapter} diagram`);
          await close(named('Explore the diagram'));
        }
        if (chapter === 2) {
          await tap(button(lesson, 'Topics in this unit'));
          const destinations = page.getByRole('list', { name: 'Unit lessons' });
          assert.equal(await destinations.getByRole('button', {name:/Chapter 2/}).getAttribute('aria-current'), 'step');
          await tap(destinations.getByRole('button', {name:/Chapter 3/}));
          const nextLesson = named(/^Chapter 3:/);
          await nextLesson.getByRole('button', {name:'Topics in this unit'}).waitFor();
          await tap(button(nextLesson, 'Topics in this unit'));
          await tap(destinations.getByRole('button', {name:/Chapter 2/}));
          await button(lesson, 'Topics in this unit').waitFor();
        }
        await close(lesson, 'Save and close');
        console.log(`${viewport.width}px: Core Chapter ${chapter}, checkpoint, manual notes, topics and available diagram`);
      }
      await checkFinishedTrack();
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
