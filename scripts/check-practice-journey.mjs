import assert from 'node:assert/strict';
import { CORE_DRILLS, searchCoreDrills } from '../src/coreDrills.js';
import { QUICK_ROUND_KEY } from '../src/quickRound.js';
import { PRACTICE_DAYS_KEY } from '../src/dailyPractice.js';
import { ALL_TYPE_PRACTICE, TYPE_STUDY_PRACTICE } from '../src/allTypePractice.js';
import { NEXT_DAY_RECALL_KEY, recordRecallMiss } from '../src/nextDayRecall.js';
import { recallCasesFor, recallTitle } from '../src/recallCases.js';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const only = process.env.KELVIN_PRACTICE_ONLY;
const issues = [];
const recallId = 'core-case-5';

try {
for (const width of only ? [Number(process.env.KELVIN_PRACTICE_WIDTH ?? 320)] : [320,390]) {
  const narrow = width === 320;
  const context = await browser.newContext({ viewport:{width,height:narrow?640:830}, isMobile:true, hasTouch:true,
    colorScheme:narrow?'light':'dark', reducedMotion:narrow?'reduce':'no-preference' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(5500);
  try {
    await page.goto(origin);
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    if (narrow) { await context.setOffline(true); await page.reload(); }
    const applyInsets = () => page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${narrow?'font-size:150% !important;':''}}`});
    await applyInsets();
    const view = name => page.getByRole('dialog',{name,exact:typeof name==='string'});
    const openSheet = () => page.locator('dialog[open]').last();
    const button = (name,scope=page) => scope.getByRole('button',{name, exact:typeof name==='string'});
    const tap = (name,scope=page) => button(name,scope).tap();
    const fit = async (sheet,label) => {
      await sheet.waitFor();
      assert(await sheet.evaluate(el => {
        const pane = el.querySelector('.kelvin-choice-sheet-body');
        return document.documentElement.scrollWidth <= innerWidth+1 && pane && pane.scrollWidth <= pane.clientWidth+1;
      }),label+' must fit horizontally');
    };
    const visibleFeedback = async (sheet, expected) => {
      const notice = sheet.getByRole('status').filter({hasText:expected});
      await notice.waitFor();
      assert(await notice.evaluate(el => {
        const body = el.closest('[data-kelvin-sheet-scroll]');
        const pane = body.getBoundingClientRect(), heading = el.firstElementChild.getBoundingClientRect();
        return heading.top >= pane.top-1 && heading.bottom <= pane.bottom-24;
      }), 'Drill feedback should be readable before moving on');
    };
    const close = async (sheet,name=/^Close/) => {
      await button(name,sheet).first().tap();
      await sheet.waitFor({state:'hidden'});
    };
    const launch = async (group,item) => {
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      await tap('Study options');
      await tap(new RegExp('^'+group),view('Study options'));
      await tap(item,view(group));
    };
    const drills = view('Practice drills');
    const flows = {
      'New Type II cases': async () => {
        await tap('Drills & Proctor');
        await tap('Practice topic',drills);
        await tap('Type II',view('Practice topic'));
        await tap('Practice resources',drills);
        const resources = view('Practice resources');
        const esco = resources.getByRole('link',{name:/Official ESCO practice/});
        await esco.getByText(/10th Edition → Type II/).waitFor();
        assert.equal(await esco.getAttribute('href'),'https://www.escogroup.org/Practice/Default.aspx');
        assert.equal(await esco.getAttribute('target'),'_blank');
        await tap('Back to question',resources);
        await tap('New Type II cases',drills);
        const q = TYPE_STUDY_PRACTICE['Type II'][27];
        const heading = drills.getByRole('heading',{name:q.stem,exact:true});
        await heading.waitFor();
        await fit(drills,'New Type II question');
        await tap(q.opts[1],drills);
        await visibleFeedback(drills,/Here’s the clue/);
        await tap('Review this lesson',drills);
        const lesson = view('Types I–III lessons');
        await lesson.getByRole('heading',{name:'Find the right row',exact:true}).waitFor();
        const back = lesson.getByRole('button',{name:'Back to practice',exact:true}).last();
        await back.tap();
        await heading.waitFor();
        assert.equal(await button(q.opts[1],drills).getAttribute('aria-pressed'),'true');
        await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        await tap('Next',drills);
        await drills.getByRole('heading',{name:TYPE_STUDY_PRACTICE['Type II'][28].stem,exact:true}).waitFor();
      },
      Drills: async () => {
        await tap('Drills & Proctor');
        await fit(drills,'Practice');
        const edges = await drills.evaluate(el => {
          const head = el.querySelector('header'), pane = el.querySelector('.kelvin-choice-sheet-body');
          const foot = el.querySelector('footer'), box = pane.getBoundingClientRect();
          return {
            top: Math.round(head.getBoundingClientRect().bottom - box.top),
            bottom: Math.round(box.bottom - foot.getBoundingClientRect().top),
            headerBlur: getComputedStyle(head, '::before').backdropFilter,
            footerBlur: getComputedStyle(foot, '::before').backdropFilter,
            mask: getComputedStyle(pane).maskImage,
          };
        });
        assert.equal(edges.top,20);
        assert.equal(edges.bottom,20);
        assert.match(edges.headerBlur,/blur/);
        assert.match(edges.footerBlur,/blur/);
        assert.match(edges.mask,/linear-gradient/);
        await drills.evaluate(el => {
          const body = el.querySelector('.kelvin-choice-sheet-body');
          body.scrollTop = body.scrollHeight;
        });
        if (narrow) assert(await drills.evaluate(el => {
          const pane = el.querySelector('.kelvin-choice-sheet-body');
          const last = el.querySelector('.kelvin-practice-question > .space-y-2 > button:last-child');
          return pane.scrollTop > 0 && last.getBoundingClientRect().bottom <= el.querySelector('footer').getBoundingClientRect().top;
        }), 'last answer must clear the pinned footer after scrolling');

        await tap('Practice resources', drills);
        await fit(view('Practice resources'),'Practice resources');
        await tap('Back to question',view('Practice resources'));
        await tap('Calculator',drills);
        await fit(view('Calculator'),'Practice calculator');
        await tap('Back to question',view('Calculator'));
        await tap('Practice topic',drills);
        await tap('Type I',view('Practice topic'));
        const [first,second] = ALL_TYPE_PRACTICE['Type I'];
        await drills.getByRole('heading',{name:first.stem,exact:true}).waitFor();
        const choice = button(first.opts[0],drills);
        assert(await choice.evaluate(el => el.classList.contains('kelvin-choice-press')), 'An available drill answer uses immediate press feedback');
        await choice.tap();
        assert(!(await choice.evaluate(el => el.classList.contains('kelvin-choice-press'))), 'A revealed answer stays static');
        await visibleFeedback(drills,/That’s right/);
        await close(drills,'Close assessment');
        await page.reload();await applyInsets();
        await tap('Drills & Proctor');
        await tap('Practice topic',drills);
        await tap('Type I',view('Practice topic'));
        await drills.getByRole('heading',{name:second.stem,exact:true}).waitFor();
        await tap(second.opts[1],drills);
        await visibleFeedback(drills,/Here’s the clue/);
        const typeMiss = await page.evaluate(key=>JSON.parse(localStorage.getItem(key))?.['type-lesson:small'],NEXT_DAY_RECALL_KEY);
        assert.equal(typeMiss?.used,0,'a mapped incorrect Type drill queues an unseen follow-up');
        await tap('Previous question',drills);
        assert.equal(await button(first.opts[0],drills).getAttribute('aria-pressed'),'true');
        await visibleFeedback(drills,/That’s right/);
        await close(drills,'Close assessment');

        const query = 'superheat';
        const target = searchCoreDrills(query)[0];
        assert(target);
        await tap('Search Kelvin');
        const search = view('Search Kelvin');
        await tap('Practice',search);
        await search.getByRole('searchbox').fill(query);
        await search.getByRole('list',{name:'Search results'}).getByRole('button').first().tap();
        await drills.getByRole('heading',{name:target.title,exact:true}).waitFor();
        await fit(drills,'Search result drill');
        const question = CORE_DRILLS.find(q => q.id === target.id);
        await tap(question.opts[1],drills);
        await visibleFeedback(drills,/Here’s the clue/);
        await close(drills,'Close assessment');
        await tap('Drills & Proctor');
        await tap(/^Retry missed questions ·/,drills);
        await drills.getByRole('heading',{name:target.title,exact:true}).waitFor();
        await tap(question.opts[0],drills);
        await visibleFeedback(drills,/That’s right/);
        await close(drills,'Close assessment');
      },
      Quick: async () => {
        await launch('Core practice','Quick round · 3 questions');
        const round = view('Quick round');
        const answers = round.getByRole('group',{name:'Answer choices'}).getByRole('button');
        await fit(round,'Quick round');
        await answers.first().tap();
        const feedback = round.getByRole('heading',{name:/That’s right|Here’s the clue/});
        const label = await feedback.textContent();
        assert(await feedback.evaluate(el => el.classList.contains('kelvin-type-reading-title')));
        await close(round,'Close Quick round');
        await launch('Core practice','Quick round · 3 questions');
        await round.getByRole('heading',{name:label,exact:true}).waitFor();
        await tap('Next question',round);
        await tap('Previous question',round);
        await round.getByRole('heading',{name:label,exact:true}).waitFor();
        await tap('Next question',round);
        await answers.first().tap();
        await tap('Next question',round);
        await answers.first().tap();
        await tap('Finish round',round);
        await round.getByText('Round complete', {exact:true}).waitFor();
        await fit(round,'Quick Round results');await close(round,'Close Quick round');
      },
      'Path reminder dismissal': async () => {
        const now = Date.now();
        const key = 'kelvin_path_dismissals_v1';
        await page.evaluate(({ key, now, days, recall }) => {
          localStorage.removeItem(key);
          localStorage.removeItem(days);
          localStorage.removeItem(recall);
          localStorage.setItem('kelvin_mastery_v41', JSON.stringify({ ch2:{ts:now-100_000_000,mastery:1} }));
        },{key,now,days:PRACTICE_DAYS_KEY,recall:NEXT_DAY_RECALL_KEY});
        await page.reload(); await applyInsets();
        const hero=page.getByRole('region',{name:'Next up'});
        const reminder=button('Dismiss reminder',hero);
        await reminder.waitFor();
        await reminder.press('Enter');
        await reminder.waitFor({state:'hidden'});
        assert.equal(await page.locator('dialog[open]').count(),0);
        await page.waitForFunction(()=>document.activeElement?.classList.contains('kelvin-mission-primary'));
        const practice=button('Practice for 3 minutes',hero);
        await practice.waitFor();
        const notice=practice.locator('..');
        const dismiss = button('Dismiss Practice for 3 minutes',hero);
        assert(await dismiss.evaluate(el=>el.getBoundingClientRect().height>=44));
        assert(await notice.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        await dismiss.tap();
        await practice.waitFor({state:'hidden'});
        await page.reload(); await applyInsets();
        assert.equal(await practice.count(),0);
        assert.equal(await reminder.count(),0);
        assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('kelvin_mastery_v41')).ch2.mastery),1);
        await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
        await tap(/^Drills & Proctor/);
        await button(/^Quick Memory Refresh · 1 lesson due/,drills).waitFor();
        await close(drills,'Close assessment');
      },
      Daily: async () => {
        await page.evaluate(({round,days}) => {
          localStorage.removeItem(round);
          localStorage.removeItem('kelvin_path_dismissals_v1');
          localStorage.removeItem(days);
          localStorage.setItem('kelvin_mastery_v41', JSON.stringify({ ch2:{ts:Date.now(),mastery:1} }));
          localStorage.removeItem('kelvin_next_day_recall_v1');
        },{round:QUICK_ROUND_KEY,days:PRACTICE_DAYS_KEY});
        await page.reload();await applyInsets();
        await tap('Practice for 3 minutes');
        const daily = view('Daily practice');
        const answers = daily.getByRole('group',{name:'Answer choices'}).getByRole('button');
        for (let i=0;i<3;i++) {
          await answers.first().tap();
          await tap(i===2?'Finish round':'Next question',daily);
        }
        await daily.getByText('Round complete',{exact:true}).waitFor();
        const days = await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),PRACTICE_DAYS_KEY);
        assert.equal(days.length,1);
        await close(daily,'Close Daily practice');
      },
      Recall: async () => {
        const now = Date.now();
        await page.evaluate(({key, record})=>localStorage.setItem(key,JSON.stringify(record)),
          {key:NEXT_DAY_RECALL_KEY,record:recordRecallMiss({},recallId,now-2*86400000)});
        await page.evaluate(() => localStorage.setItem('kelvin_mastery_v41', JSON.stringify({ch2:{ts:Date.now()-100_000_000,mastery:1}})));
        await page.reload();await applyInsets();
        await tap(/^Drills & Proctor/);
        await tap('Next',drills);
        const prompt = drills.locator('h3.kelvin-type-question');
        const stem = await prompt.textContent();
        const refresh = button(/^Quick Memory Refresh · 1 lesson due/,drills);
        await refresh.tap();
        const lessonRecall = view(/^(Quick Memory Refresh|One fresh example)$/);
        await tap('Not now',lessonRecall);
        await prompt.waitFor();
        assert.equal(await prompt.textContent(),stem);
        await page.waitForFunction(()=>document.activeElement?.dataset.identityAction === 'drill-lesson-recall');
        await refresh.tap();
        await lessonRecall.getByRole('button',{name:/sealed and already filled|fully manufactured, charged, and hermetically sealed at the factory/}).tap();
        await tap('Done',lessonRecall);
        await prompt.waitFor();
        assert.equal(await refresh.count(),0);
        await page.waitForFunction(()=>document.activeElement?.classList.contains('kelvin-type-question'));
        assert.equal(await prompt.textContent(),stem);
        const memory = button(/^Memory checks · 1 ready/,drills);
        await memory.tap();
        await close(view('Memory checks'));
        await page.waitForFunction(()=>document.activeElement?.dataset.identityAction === 'drill-memory-checks');
        await memory.tap();
        await tap(recallTitle(recallId)+' · Core',view('Memory checks'));
        const check = view('Memory check');
        await tap(recallCasesFor(recallId)[0].wrong,check);
        await check.getByRole('heading',{name:'Worth another look'}).waitFor();
        await tap('Review this topic',check);
        await fit(view('Review topic'),'Memory correction');
        await tap('Back to memory check result',view('Review topic'));
        await check.getByRole('heading',{name:'Worth another look'}).waitFor();
        await tap('Done',check);
        const record = await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),NEXT_DAY_RECALL_KEY);
        assert.equal(record[recallId].used,1);
        await prompt.waitFor();
        assert.equal(await prompt.textContent(),stem);
        await page.waitForFunction(()=>document.activeElement?.classList.contains('kelvin-type-question'));
        await close(drills,'Close assessment');
      },
      Proctor: async () => {
        await tap('Drills & Proctor');
        await tap('Proctor',drills);
        const proctor = view('Proctor exam');
        await fit(proctor,'Proctor');
        const q = await proctor.locator('h3').last().textContent();
        const option = proctor.locator('button[aria-pressed="false"]').last();
        const picked = await option.textContent();
        await option.tap();
        assert.equal(await proctor.locator('[data-answer-outcome], [id^="kelvin-drill-answer-state-"]').count(), 0, 'Closed-book answers must not reveal correctness');
        await tap('Flag',proctor);
        await tap('PT Chart',proctor);
        await fit(view('Pressure–temperature chart'),'Proctor reference');
        await tap('Back to question',view('Pressure–temperature chart'));
        await close(proctor,'Close assessment');
        await tap('Drills & Proctor');
        await tap('Proctor',drills);
        await proctor.getByRole('heading',{name:q,exact:true}).waitFor();
        assert.equal(await button(picked,proctor).getAttribute('aria-pressed'),'true');
        await button('Flagged',proctor).waitFor();
        await tap(/^Questions · 1\/25/,proctor);
        await tap('Restart practice test',openSheet());
        await tap(/Keep/,view('Restart practice test'));
        if (await view('Questions').isVisible()) await tap('Back to question',view('Questions'));
        await proctor.getByRole('heading',{name:q,exact:true}).waitFor();
        await close(proctor,'Close assessment');
      },
      Universal: async () => {
        const group='Types I–III and Universal', entry='Universal practice exam';
        await launch(group,entry);
        const exam=view(entry);
        await tap('Start 100 questions',exam);
        const answers=exam.getByRole('group',{name:'Answer choices'}).getByRole('button');
        const choice=await answers.first().textContent();
        await answers.first().tap();
        await tap('Flag',exam);
        await close(exam,'Save and close Universal practice');
        await page.reload();await applyInsets();
        await launch(group,entry);
        assert.equal(await button(choice,exam).getAttribute('aria-pressed'),'true');
        await button('Flagged',exam).waitFor();
        await tap('Calculator',exam);
        await fit(view('Calculator'),'Universal calculator');
        await tap('Back to question',view('Calculator'));
        await tap('Question list',exam);
        await tap('Review and submit',view('Questions'));
        await tap('Submit exam',view('Ready to submit?'));
        await exam.getByRole('heading',{name:'Your Universal results'}).waitFor();
        await exam.getByText('Below pass mark',{exact:false}).first().waitFor();
        await tap(/^Badges/,exam);
        await fit(view('Practice badges'),'Practice badges');
        await tap('Back to results',view('Practice badges'));
        await close(exam,'Close Universal practice');
      },
    };
    for (const [name, flow] of Object.entries(flows)) {
      if (only && only!==name) continue;
      try { await flow(); console.log(`PASS ${width}px ${name}`); }
      catch (error) { issues.push(`${width}px ${name}: ${error.stack}`); console.error(issues.at(-1)); }
      if (!only) { await page.reload(); await applyInsets(); }
    }
    assert.deepEqual(errors,[]);
  } finally { await context.close(); }
}
assert.deepEqual(issues,[]);
} finally { await browser.close(); }
