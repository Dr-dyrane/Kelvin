import assert from 'node:assert/strict';
import { HUMAN_CHAPTERS } from '../src/humanPractice.js';
import { selectReelFeed } from '../src/studySelectors.js';
import { PT_REFERENCE_GASES, PT_REFERENCE, ptReferenceRows } from '../src/ptReferenceSeries.js';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const only = process.env.KELVIN_EXPLORE_ONLY;
const group = process.env.KELVIN_EXPLORE_GROUP;
const selected = name => (!only || name === only) && (!group || new RegExp(group,'i').test(name));
const problems = [];

try {
for (const width of only ? [Number(process.env.KELVIN_EXPLORE_WIDTH ?? 320)] : [320, 390]) {
  const narrow = width === 320;
  const context = await browser.newContext({ viewport: { width, height: narrow ? 640 : 830 },
    isMobile: true, hasTouch: true, reducedMotion: narrow ? 'reduce' : 'no-preference', colorScheme: narrow ? 'light' : 'dark', contrast:process.env.KELVIN_EXPLORE_CONTRAST ?? 'no-preference' });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(6000);
    if (process.env.KELVIN_EXPLORE_CONTRAST === 'more')
      await page.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
    await page.goto(origin);
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    if (narrow) {
      await context.setOffline(true);
      await page.reload();
    }
    await page.addStyleTag({content: `html:root{--safe-top:47px;--safe-bottom:34px;${narrow ? 'font-size:150% !important;' : ''}}`});
    const all = () => page.locator('dialog[open]');
    const dialog = name => page.getByRole('dialog', { name, exact: typeof name === 'string' });
    const button = (name, scope=page) => scope.getByRole('button', { name, exact: typeof name === 'string' });
    const click = (name, scope=page) => button(name, scope).tap();
    const check = async view => {
      await view.waitFor();
      const overflow = await view.evaluate(el => {
        const scroll = el.matches('dialog') ? el.querySelector(':scope > [data-kelvin-sheet-scroll], .kelvin-story-scroll') : el;
        return { page: document.documentElement.scrollWidth - innerWidth, pane: scroll ? scroll.scrollWidth - scroll.clientWidth : 0 };
      });
      assert(overflow.page <= 1 && overflow.pane <= 1, 'Horizontal overflow: ' + JSON.stringify(overflow));
    };
    const firstScreen = target => target.evaluate(el => {
      const box = el.getBoundingClientRect();
      const dock = document.querySelector('nav[aria-label="Kelvin tabs"]')?.getBoundingClientRect();
      const ok = box.top >= -1 && box.bottom <= (dock?.top || innerHeight - 75) && box.left >= -1 && box.right <= innerWidth + 1;
      if (!ok) return { label: el.getAttribute('aria-label'), top:box.top, bottom:box.bottom, left:box.left, right:box.right, dock:dock?.top, height:innerHeight, scroll:scrollY };
      return true;
    });
    const close = async (view=all().last(), name=/^Close/) => {
      await button(name, view).first().tap();
      await view.waitFor({ state: 'hidden' });
    };
    const tab = async name => {
      await click(name, page.getByRole('navigation', {name:'Kelvin tabs'}));
      await page.locator(`main[data-kelvin-tab="${(name === 'Reels' ? 'reel' : name.toLowerCase())}"]`).waitFor();
    };
    const pick = async (trigger, item) => {
      await click(trigger);
      const sheet = dialog(trigger);
      await check(sheet);
      await click(item, sheet);
      await sheet.waitFor({state:'hidden'});
    };
    const flows = {
      Navigation: async () => {
        await tab('Path');
        const nav = page.getByRole('navigation', { name:'Kelvin tabs' });
        const tabs = nav.getByRole('button');
        assert.equal(await tabs.count(), 3);
        assert.deepEqual(await tabs.evaluateAll(nodes=>nodes.map(el=>[el.getAttribute('aria-label'),el.textContent.trim()])),
          [['Path',''],['Reels',''],['Chart','']]);
        const dock = await nav.boundingBox();
        assert(Math.abs(dock.x + dock.width / 2 - width / 2) < 2 && dock.width >= width * .65 && dock.width <= width * .71);
        assert(await tabs.evaluateAll(nodes=>nodes.every(el=>el.offsetHeight >= 44 && el.offsetWidth >= 44)));
        assert.deepEqual(await tabs.evaluateAll(nodes=>nodes.map(el=>el.querySelector('svg')?.dataset.navGlyph)),['path','reel','chart']);
        const trackBar = page.locator('.kelvin-path-start');
        const labAtTop = button('Lab',trackBar);
        assert(await labAtTop.evaluate(el => {
          const rect=el.getBoundingClientRect();return rect.top >= 0 && rect.bottom < innerHeight * .45 && rect.right <= innerWidth;
        }), 'Lab should be visible near the top with no scrolling');
        const header = page.locator('.kelvin-mobile-header');
        const search = await button('Search Kelvin',header).boundingBox();
        const drills = await button('Drills & Proctor',header).boundingBox();
        assert(search.width >= 44 && drills.width >= 44 && search.x + search.width <= drills.x);
        assert.equal(await nav.getByRole('button',{name:'Search Kelvin'}).count(),0);
        const hero = page.locator('.kelvin-path-hero-page');
        const trail = page.getByRole('region', { name:'Learning trail' });
        await click('Ask Kelvin',hero);
        const guide = dialog('Kelvin Guide');
        await check(guide);
        await close(guide);
        await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Ask Kelvin');
        assert(await trail.evaluate(el=>el.previousElementSibling?.matches('.kelvin-path-hero-stage')));
        assert(parseFloat(await trail.evaluate(el=>getComputedStyle(el,'::before').borderTopLeftRadius)) > 0);
        await page.waitForTimeout(320); // Allow the restored-scroll guard to expire.
        const first = await trail.boundingBox(), heroBefore = await hero.boundingBox();
        await page.evaluate(()=>scrollBy({ top:95, behavior:'instant' }));
        const second = await trail.boundingBox(), heroAfter = await hero.boundingBox();
        assert(first.y - second.y > 85, 'the trail rises with native document scroll');
        if (narrow) assert(heroBefore.y - heroAfter.y > 85, 'Reduce Motion keeps normal document flow');
        else {
          assert(Math.abs(heroBefore.y-heroAfter.y)<5, 'the hero stays anchored as the trail moves');
          assert(second.y < heroAfter.y + heroAfter.height - 30, 'trail overlaps the pinned hero');
          const paint = await trail.evaluate(el=>getComputedStyle(el,'::before').backgroundColor);
          assert(!paint.includes('rgba(') || paint.endsWith(', 1)'), 'trail must cover, not ghost, the hero');
          await page.evaluate(()=>scrollBy({top:710,behavior:'instant'}));
          await page.waitForFunction(()=>document.querySelector('.kelvin-path-hero-page').inert);
          await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
          await page.waitForFunction(()=>!document.querySelector('.kelvin-path-hero-page').inert);
          await page.waitForTimeout(320);
        }
        assert.equal(await hero.getByRole('button',{name:'Cycle, chart & gauges'}).count(),0);
        await button('Cycle, chart & gauges',trail).waitFor();
        await page.evaluate(()=>scrollBy({ top:115, behavior:'instant' }));
        await page.locator('[data-path-chrome="track"]').waitFor();
        const opener = labAtTop;
        await opener.evaluate(el=>el.focus({preventScroll:true}));
        const from = await page.evaluate(()=>scrollY);
        assert(from > 0,'the return check starts away from the top of Path');
        await opener.press('Enter');
        const lab = page.locator('main[data-kelvin-tab=lab]');
        await check(lab);
        await page.waitForFunction(()=>document.activeElement?.id==='kelvin-lab-title');
        assert.equal(await button('Path',nav).getAttribute('aria-current'),'page');
        await pick('Choose a lab',/^How cooling works/);
        await button('Back to Path',lab).tap();
        await page.waitForFunction(()=>document.activeElement?.id==='kelvin-path-lab');
        assert(Math.abs(await page.evaluate(()=>scrollY)-from) < 6, 'return restores the Path position');
        await opener.tap();
        await button('Choose a lab',lab).getByText('How cooling works').waitFor();
        await button('Path',nav).tap();
        await page.waitForFunction(()=>document.activeElement?.id==='kelvin-path-lab');
        await tab('Reels');
        await tab('Chart');
        await tab('Path');
        await page.evaluate(()=>scrollTo({ top:0, behavior:'instant' }));
        await button('Search Kelvin',header).waitFor();
        await click('Drills & Proctor',header);
        await check(all().last());
        await close();
      },
      'Path layout': async () => {
        await tab('Path');
        const trail = page.getByRole('region',{name:'Learning trail'});
        const toolbar = trail.locator('.kelvin-path-trail-bar');
        const buttons = toolbar.getByRole('button');
        assert.deepEqual(await buttons.evaluateAll(nodes=>nodes.map(el=>el.getAttribute('aria-label'))),
          ['Study options','Cycle, chart & gauges','Open Core trail index']);
        const measures = await buttons.evaluateAll(nodes=>nodes.map(el=>({ x:el.getBoundingClientRect().x, y:el.getBoundingClientRect().y, h:el.offsetHeight })));
        assert(measures.every((item,i)=>Math.abs(item.y-measures[0].y)<2 && item.h>=44 && (!i || item.x>measures[i-1].x)));
        const newHeight=await page.locator('.kelvin-path-hero-page').evaluate(el=>el.offsetHeight);
        if (!narrow) {
          await page.waitForTimeout(350);
          const heat=await page.locator('.kelvin-heat-preview').boundingBox(), x=heat.x+heat.width*.5, y=heat.y+heat.height*.68;
          await page.evaluate(()=>{
            const frames=[]; let id;
            const read=()=>{frames.push(scrollY);id=requestAnimationFrame(read);}; read();
            window.endPathTrace=()=>{cancelAnimationFrame(id);return frames;};
          });
          const touch=await context.newCDPSession(page);
          try {
            await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
            for(let i=1;i<=8;i++){
              await page.waitForTimeout(26);
              await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-i*9}]});
            }
            await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
            await page.waitForFunction(()=>{
              const line=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
              return Math.abs(document.querySelector('[data-path-stop]').getBoundingClientRect().top-line)<3;
            });
            const frames=await page.evaluate(()=>window.endPathTrace());
            assert(frames.every((value,i)=>!i || value>=frames[i-1]-2), 'short swipe must not tug backward');
          } finally { await touch.detach(); }
        }
        await page.evaluate(()=>{
          localStorage.setItem('kelvin_lens_v41',JSON.stringify('exam'));
          localStorage.setItem('kelvin_lesson_drafts_v41',JSON.stringify({ch5:{kind:'classic',step:1,updatedAt:Date.now()}}));
        });
        await page.reload();await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${narrow ? 'font-size:150% !important;' : ''}}`});
        const resume=page.locator('.kelvin-path-hero-stage[data-compact]');
        await button('Continue lesson',resume).waitFor();
        const chapterStep = resume.getByText('Chapter 5 · Step 2');
        await chapterStep.waitFor();
        const type = await resume.locator('.kelvin-block-heading').evaluate(el => {
          const root = parseFloat(getComputedStyle(document.documentElement).fontSize);
          const style = node => {
            const css = getComputedStyle(node);
            return { size: parseFloat(css.fontSize) / root, weight: css.fontWeight };
          };
          const [meta, step] = el.querySelectorAll('p');
          return { title: style(el.querySelector('h1')), step: style(step), meta: style(meta) };
        });
        assert.equal(type.title.weight, '700');
        assert(type.title.size >= (narrow ? 1.75 : 2.125) && type.title.size <= 2.5);
        assert.deepEqual(type.step, { size: .8125, weight: '400' });
        assert.deepEqual(type.meta, { size: .75, weight: '400' });
        await check(resume);
        if(!narrow){
          assert(await resume.locator('.kelvin-path-hero-page').evaluate(el=>el.offsetHeight) < newHeight*.8);
          const checkpoint=await trail.locator('[data-path-stop]').first().boundingBox();
          const dock=await page.getByRole('navigation',{name:'Kelvin tabs'}).boundingBox();
          assert(checkpoint.y+44<dock.y,'the first lesson has a readable preview above the dock');
        }
      },
      'Path resume hierarchy': async () => {
        await tab('Path');
        assert.equal(await page.locator('[data-resume-preview]').count(),0,'Never mute the first lesson for a new learner');
        await page.evaluate(()=>{
          localStorage.setItem('kelvin_lesson_drafts_v41',JSON.stringify({ch12:{kind:'course-mission',step:0,updatedAt:Date.now()}}));
          localStorage.setItem('kelvin_lens_v41',JSON.stringify('simple'));
        });
        await page.reload();
        await page.addStyleTag({content: `html:root{--safe-top:47px;--safe-bottom:34px;${narrow ? 'font-size:150% !important;' : ''}}`});
        const resume = page.getByRole('region',{name:'Next up'});
        const heading = resume.getByRole('heading',{level:1,name:'Keep moisture out of the oil'});
        const action = button('Continue mission',resume);
        await heading.waitFor();
        assert.deepEqual(await heading.locator('xpath=../..').locator('p').allTextContents(),['Chapter 12 · Step 1'],'The chapter and step appear once, immediately below the title');
        const preview = page.locator('[data-resume-preview][data-path-stop="ch2"]');
        await preview.getByRole('heading',{name:'Which machine?'}).waitFor();
        assert(await preview.locator('.kelvin-path-story-title').evaluate(el=>getComputedStyle(el).fontWeight==='400'));
        const trail = page.getByRole('region',{name:'Learning trail'});
        const trailTitle = preview.locator('.kelvin-path-story-title');
        const trailLook = () => trailTitle.evaluate(el => {
          const {color,fontWeight} = getComputedStyle(el);
          return {color,fontWeight};
        });
        const quietLook = await trailLook();
        const metrics = () => preview.evaluate(el => {
          const head = el.querySelector('.kelvin-path-story-top');
          return {head:head.offsetHeight, card:el.offsetHeight,
            title:getComputedStyle(head.querySelector('h3')).fontSize};
        });
        const quietMetrics = await metrics();
        await preview.evaluate(el => {
          window.pathPreviewTransitions = [];
          el.addEventListener('transitionrun', event => {
            if (event.target.matches('.kelvin-path-story-title, .kelvin-path-preview-orb__quiet, .kelvin-path-story-ribbon'))
              window.pathPreviewTransitions.push(event.propertyName);
          });
        });
        assert(await trail.evaluate(el=>el.hasAttribute('data-trail-peek')));
        await preview.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
        await page.waitForFunction(()=>!document.querySelector('.kelvin-path-sheet').hasAttribute('data-trail-peek'));
        if (!narrow) await page.waitForFunction(()=>['color','font-weight','scale','opacity'].every(name=>window.pathPreviewTransitions.includes(name)));
        await page.waitForFunction(()=>getComputedStyle(document.querySelector('[data-resume-preview] .kelvin-path-story-title')).fontWeight==='500');
        const restoredLook = await trailLook();
        assert.deepEqual(await metrics(),quietMetrics,'The preview heading and card retain the same layout while easing');
        await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-resume-preview] .kelvin-path-preview-orb__quiet')).opacity === '0');
        assert.equal(restoredLook.fontWeight,'500','The preview becomes a regular checkpoint when scrolled into view');
        assert.notEqual(restoredLook.color,quietLook.color,'The default ink returns in the trail');
        await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
        await page.waitForFunction(()=>document.querySelector('.kelvin-path-sheet').hasAttribute('data-trail-peek'));
        await page.waitForFunction(()=>getComputedStyle(document.querySelector('[data-resume-preview] .kelvin-path-story-title')).fontWeight==='400');
        assert.deepEqual(await trailLook(),quietLook,'Returning to the hero quiets the next chapter again');
        assert.deepEqual(await metrics(),quietMetrics);
        if(narrow) assert.deepEqual(await page.evaluate(()=>window.pathPreviewTransitions),[],'Reduce Motion skips the transition');
        const fits = await firstScreen(action);
        assert.equal(fits,true,'The resume action fits on the first screen: '+JSON.stringify(fits));
        await check(resume);
        await action.tap();
        await page.getByRole('dialog',{name:/^Chapter 12:/}).waitFor();
        await click('Save and close');
        await action.waitFor();
        await button(/^Chapter 2:/).tap();
        await all().last().getByRole('button',{name:/^(Open|Continue|Review) lesson$/}).waitFor();
        await close();
        await action.waitFor();
      },
      Search: async () => {
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
        const opener = button('Search Kelvin');
        await opener.focus();
        await opener.press('Enter');
        const search = dialog('Search Kelvin');
        const field = search.getByRole('searchbox', {name:'Search Kelvin'});
        await check(search);
        assert(await field.evaluate(el => el === document.activeElement), 'Search should focus its input');
        assert(await field.evaluate(el => parseFloat(getComputedStyle(el).fontSize) >= 16));
        await click('Gases', search);
        await field.fill('no-such-kelvin-topic');
        await search.getByText('No matches', {exact:true}).waitFor();
        await click('Start over', search);
        await page.waitForFunction(() => document.activeElement?.getAttribute('type') === 'search');
        assert.equal(await button('All',search).getAttribute('aria-pressed'),'true');
        assert.equal(await field.inputValue(), '');
        await click('Chapters',search);
        await field.fill('ozone');
        await click(new RegExp('^'+HUMAN_CHAPTERS[8]),search);
        const chapter = dialog(/^Chapter 9:/);
        await close(chapter,'Save and close');
        await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Search Kelvin').catch(() => assert.fail('Closing a search-opened chapter should return focus to Search'));
        await click('Search Kelvin');
        assert.equal(await field.inputValue(), 'ozone');
        assert.equal(await button('Chapters',search).getAttribute('aria-pressed'),'true');
        await click('Gases', search);
        await field.fill('CO2');
        await button(/^R-744(?:\s|$)/, search).waitFor();
        await field.fill('r22');
        await click(/^R-22(?:\s|$)/, search);
        const gas = dialog('R-22');
        await check(gas);
        await close(gas);
        await page.waitForFunction(() => document.activeElement?.id === 'chart-gas-R-22').catch(() => assert.fail('Closing a search-opened gas should focus its directory row'));
      },
      Guide: async () => {
        await click('Study menu');
        await click('Kelvin Guide', dialog('Study menu'));
        const guide = dialog('Kelvin Guide');
        await check(guide);
        const field = guide.getByRole('textbox',{name:'Ask Kelvin'});
        const form = button('Ask question', guide);
        assert.equal(await form.isDisabled(),true);
        const suggested = guide.getByRole('heading',{name:'Suggested questions'});
        assert(await suggested.evaluate((heading) => Boolean(
          heading.compareDocumentPosition(document.querySelector('dialog[open] input[placeholder="Ask about a lesson or tool"]')) & Node.DOCUMENT_POSITION_PRECEDING)),
          'Ask field comes before the suggestions in visual and keyboard order');
        const starter = button('Make sense of the chart',guide);
        await starter.tap();
        await click('Back to suggestions',guide);
        await starter.waitFor();
        await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Make sense of the chart');
        assert.equal(await button('More suggestions',guide).count(), 1, 'Returning to a starter keeps the short suggestions list');
        await field.fill('what is lab');
        await field.press('Enter');
        const answer = guide.getByRole('heading',{name:'Lab is where you try it'});
        await answer.waitFor();
        await page.waitForFunction(() => document.activeElement?.textContent === 'Lab is where you try it');
        await click('Back to suggestions',guide);
        await suggested.waitFor();
        await page.waitForFunction(() => document.activeElement?.closest('ul')?.closest('dialog') !== null && Boolean(document.activeElement?.closest('ul')));
        const offlineSuggestion = button('Can I study offline?',guide);
        await click('Can I study offline?',guide);
        await guide.getByRole('heading',{name:'Keep studying without a connection'}).waitFor();
        await click('Back to suggestions',guide);
        await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Can I study offline?');
        assert(await offlineSuggestion.evaluate(el => el === document.activeElement));
        await check(guide);
        await close(guide);
      },
      Settings: async () => {
        const launcher = button('Study menu');
        await launcher.tap();
        const menu = dialog('Study menu');
        await check(menu);
        const settingsRow = button('Settings',menu);
        await settingsRow.tap();
        const settings = dialog('Settings');
        await check(settings);
        await settings.getByRole('textbox',{name:/^Name/}).waitFor();
        const date = settings.locator('input[type=date]');
        assert.equal(await date.inputValue(), '');
        for (const [row, title] of [['Appearance','Appearance'], ['Reminders','Reminders'], ['Offline audio','Offline audio'], ['Study progress','Study progress']]) {
          await click(row,settings);
          const child = dialog(title);
          await check(child);
          if (row === 'Appearance') await child.getByRole('switch',{name:'Match device appearance'}).waitFor();
          if (row === 'Offline audio') await button('Download audio',child).waitFor();
          if (row === 'Study progress') {
            await child.getByRole('button',{name:/Reset study progress/}).tap();
            const confirm = dialog('Reset study progress?');
            await check(confirm);
            await button('Erase study progress',confirm).waitFor();
            await click('Keep my progress',confirm);
            await child.waitFor();
            assert(await child.getByRole('button',{name:/Reset study progress/}).evaluate(el=>el===document.activeElement),
              'cancelling reset returns to the row without erasing anything');
          }
          if (row === 'Reminders') await page.keyboard.press('Escape');
          else await click('Back to Settings',child);
          await settings.waitFor();
          assert(await button(row,settings).evaluate(el=>el===document.activeElement), 'Back should focus the '+row+' row');
        }
        await click('Back to Study menu',settings);
        assert(await settingsRow.evaluate(el=>el===document.activeElement));
        await click('My Study',menu);
        const study = dialog('My Study');
        await check(study);
        await study.getByRole('button',{name:/^Progress/}).tap();
        const progress = dialog('Progress');
        await check(progress);
        await click('Back to My Study',progress);
        assert(await study.getByRole('button',{name:/^Progress/}).evaluate(el=>el===document.activeElement));
        await close(study);
        assert(await launcher.evaluate(el=>el===document.activeElement), 'Closing from My Study returns to its original launcher');
      },
      'Chart chrome during reveal': async () => {
        await tab('Chart');
        const shell = page.locator('[data-kelvin-destination="chart"]');
        const header = shell.locator('.kelvin-mobile-header');
        const launcher = button('Study menu', header);
        await page.evaluate(() => scrollTo({top:0,behavior:'instant'}));
        await launcher.waitFor();
        const fixed = await launcher.evaluate(el => el.getBoundingClientRect().top);
        await header.evaluate(el => Promise.allSettled(el.getAnimations().map(animation=>animation.finished)));
        // The previous keyboard scenario may leave visible focus on the orb.
        // Start this pointer-scroll scenario without retained keyboard focus.
        await page.evaluate(() => document.activeElement?.blur());
        // The app deliberately keeps chrome open briefly after changing tabs.
        await page.waitForTimeout(300);
        await page.evaluate(() => scrollTo({top:200,behavior:'instant'}));
        await page.waitForFunction(() => document.querySelector('[data-kelvin-destination="chart"]')?.dataset.studyChrome==='compact');
        await page.evaluate(() => scrollTo({top:0,behavior:'instant'}));
        await page.waitForFunction(() => document.querySelector('[data-kelvin-destination="chart"]')?.dataset.studyChrome==='full');
        const frames = await launcher.evaluate(async el => {
          const bounds = [];
          for (let i=0; i<8; i++) {
            await new Promise(requestAnimationFrame);
            const r = el.getBoundingClientRect();
            bounds.push([r.top, el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))]);
          }
          return bounds;
        });
        assert(frames.every(([y,hit]) => Math.abs(y-fixed)<1 && hit),
          'Revealing the Chart toolbar must not move or cover its Study menu touch target: '+JSON.stringify({fixed,frames}));
        await launcher.tap();
        await close(dialog('Study menu'));
      },
      Chart: async () => {
        await tab('Chart');
        const chart = page.locator('main[data-kelvin-tab="chart"]');
        const find = page.getByRole('textbox', {name:'Find a cooling gas'});
        await check(chart);
        const title = chart.getByRole('heading',{name:'Chart',level:1});
        assert.equal(await title.evaluate(el=>getComputedStyle(el).fontWeight),'500');
        assert.equal(await title.evaluate(el=>Boolean(el.closest('.kelvin-block-heading'))),false,'Chart title has no decorative orb');
        const primary = button('Read the P/T chart', chart);
        assert.equal(await primary.locator('svg').count(),1,'Chart keeps the P/T action icon');
        const firstResult = chart.getByRole('listitem').first();
        const chartStart = await Promise.all([primary,find,firstResult].map(firstScreen));
        assert(chartStart.every(fits => fits === true), 'Chart opens with its primary action, search, and first result on screen: '+JSON.stringify(chartStart));
        assert(await primary.evaluate(el => el.getBoundingClientRect().top < document.querySelector('.kelvin-chart-lookup').getBoundingClientRect().top));
        await pick('Filter gases', /^2L:/);
        assert.equal(await button(/^Details for R-22,/).count(),0);
        await pick('Filter gases', 'All');
        await find.fill('not-a-refrigerant');
        assert.equal(await chart.getByRole('list',{name:'Refrigerant results'}).count(),0);
        await click('Reset search and filter');
        await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Find a cooling gas');
        await chart.getByRole('list', {name:'Refrigerant results'}).waitFor();
        const directory = chart.getByRole('list', {name:'Refrigerant results'});
        assert.equal(await directory.getByRole('listitem').count(),26);
        await find.fill('co2');
        await button(/^Details for R-744,/).waitFor();
        await find.fill('r22');
        await button(/^Details for R-22,/).waitFor();
        for (const [gas, fact] of [['R-422D', '65.1%'], ['R-441A', '54.8%']]) {
          await find.fill(gas);
          await click(new RegExp('^Details for '+gas+','));
          await click(/^What it’s made of/,dialog(gas));
          const composition = all().last();
          await composition.getByText(new RegExp(fact)).waitFor();
          if (gas === 'R-422D') {
            await composition.getByText(/puts the R-422B ratios on the R-422D row/).waitFor();
            await composition.getByRole('link',{name:'ASHRAE source'}).waitFor();
          } else await composition.getByText(/36.1%.*6.0%.*3.1%/).waitFor();
          await check(composition);
          await click('Back to '+gas+' overview',composition);
          await close(dialog(gas));
        }
        await find.fill('R-454B');
        const blendRow = button(/^Details for R-454B,/);
        // Simulate touch activation on a browser that leaves focus on the field.
        await blendRow.evaluate(el => el.click());

        await check(dialog('R-454B'));
        for (const name of ['Safety & pressure','Environmental impact','What it’s made of','Compare gases']) {
          await click(new RegExp('^'+name),dialog('R-454B'));
          await check(all().last());
          if (name === 'Safety & pressure') {
            const safety = dialog('Safety & pressure');
            const lookup = button(/^P\/T readings/,safety);
            await lookup.scrollIntoViewIfNeeded();
            const readSafetyOffset = () => safety.locator('[data-kelvin-sheet-scroll]').evaluate(el => el.scrollTop);
            const offset = await readSafetyOffset();
            await lookup.tap();
            const readings = dialog('P/T readings');
            await check(readings);
            assert.equal(await all().count(),1,'Gas lookup stays in the same sheet');
            const expected = ptReferenceRows('R-454B').find(({temp}) => temp === 45).readings
              .map(({reading}) => reading.label);
            const row = readings.getByRole('row').filter({has:button('45 degrees Fahrenheit')});
            await row.waitFor();
            assert.deepEqual(await row.getByRole('cell').allTextContents(),expected);
            assert.equal(await button(/^Refrigerant ·/,readings).count(),0,'No redundant gas picker inside gas details');
            await click('Curve',readings);
            await readings.getByRole('img',{name:/^R-454B saturation curve/}).waitFor();
            await click('Back to safety and pressure',readings);
            await page.waitForFunction(() => document.activeElement?.dataset.identityAction === 'pt');
            assert(Math.abs(await readSafetyOffset() - offset) <= 2,'Back restores the safety reading position');
            await page.keyboard.press('Escape');
            await dialog('R-454B').waitFor();
            assert(await button(/^Safety & pressure/,dialog('R-454B')).evaluate(el => el === document.activeElement));
          } else await click('Back to R-454B overview',all().last());
        }
        await close(dialog('R-454B'));
        await page.waitForFunction(() => document.activeElement?.id === 'chart-gas-R-454B');
        assert.equal(await find.inputValue(),'R-454B');
        await click('Compare Gases');
        const compare = dialog('Compare Gases');
        await click(/^Gas A:/,compare);
        const picker = dialog('Choose gas A');
        await check(picker);
        assert.equal(await all().count(), 1, 'Compare picker must use the same sheet');
        const compareInput = picker.getByRole('searchbox');
        await compareInput.fill('does-not-exist');
        await picker.getByText(/^No matches/).waitFor();
        await compareInput.fill('CO2');
        await button('R-744',picker).waitFor();
        await compareInput.fill('r32');
        await click('R-32',picker);
        const changed = button('Gas A: R-32',compare);
        await changed.waitFor();
        assert(await changed.evaluate(el=>el === document.activeElement),'Compare should return focus to Gas A');
        await close(compare);
        await click('Chart guide');
        const guide = dialog('How to read the chart');
        await check(guide);
        for (const name of ['Safety classes', 'Pressure groups', 'Environmental impact']) {
          await guide.getByRole('heading', {name, exact:true}).waitFor();
        }
        await click('Normal boiling points', guide);
        await check(dialog('Normal boiling points'));
        await click('Back to chart guide', dialog('Normal boiling points'));
        await check(guide);
        await close(guide);
        await click('Read the P/T chart');
        const reference = dialog('ESCO 2026 P/T reference');
        await check(reference);
        assert.equal(await all().count(),1,'One tap opens the full reference in one sheet');
        await page.waitForFunction(() => {
          const grid = document.querySelector('dialog[open] .kelvin-reference-grid');
          const selected = grid?.querySelector('button[aria-pressed="true"]');
          return selected && selected.getBoundingClientRect().top >= grid.querySelector('thead').getBoundingClientRect().bottom - 1 &&
            selected.getBoundingClientRect().bottom <= grid.getBoundingClientRect().bottom + 1;
        });
        await click(/^Refrigerant · /,all().last());
        const pt = all().last();
        await pt.getByRole('searchbox').fill('r454b');
        await click(/^R-454B/,pt);
        await check(all().last());
        await click('Curve',all().last());
        await check(all().last());
        assert.equal(await all().last().getByRole('slider').count(),1);
        await click('Table',all().last());
        await button('45 degrees Fahrenheit',all().last()).tap();
        assert.equal(await button('45 degrees Fahrenheit',all().last()).getAttribute('aria-pressed'),'true');
        const worked = button('Worked lookup example',reference);
        await worked.scrollIntoViewIfNeeded();
        const readOffset = () => reference.locator('.kelvin-choice-sheet-body').evaluate(el => el.scrollTop);
        const referenceOffset = await readOffset();
        await worked.tap();
        const example = dialog('P/T Chart');
        await button('Try a lookup',example).waitFor();
        assert(await example.getByRole('region',{name:'P/T Chart',exact:true}).evaluate(el=>el===document.activeElement),
          'Worked example receives focus when it replaces the full reference');
        await click('Back to reference',example);
        await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Worked lookup example');
        assert(Math.abs(await readOffset() - referenceOffset) < 2, 'Back restores the outer reading position');
        assert.equal(await button('45 degrees Fahrenheit',reference).getAttribute('aria-pressed'),'true');
        await button('Refrigerant · R-454B',reference).waitFor();
        const missing = PT_REFERENCE_GASES.find(ref=>!PT_REFERENCE[ref]);
        await click(/^Refrigerant · /,all().last());
        await all().last().getByRole('searchbox').fill(missing);
        await click(new RegExp('^'+missing.replace(/[.*+?^$${}()|[\]\\]/g, '\\$&')),all().last());
        await all().last().getByText(/has no pressure–temperature values/).waitFor();
        await close();
        assert.equal(await find.inputValue(),'R-454B','Reference should not reset directory search');
        await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Read the P/T chart');
      },
      Lab: async () => {
        await tab('Path');
        await click('Lab');
        const lab = page.locator('main[data-kelvin-tab=lab]');
        const tool = name => pick('Choose a lab',name);
        await check(lab);
        const plot = lab.getByRole('img',{name:/pressure–temperature practice curve/});
        const title = lab.getByRole('heading',{name:'Lab',level:1});
        assert.equal(await title.evaluate(el=>getComputedStyle(el).fontWeight),'500');
        assert.equal(await button('Choose a lab',lab).locator('svg').count(),1,'Lab keeps the experiment picker icon');
        const labStart = await Promise.all([button('Choose a lab',lab),button('Refrigerant',lab)].map(firstScreen));
        assert(labStart.every(fits => fits === true), 'Lab opens with experiment chooser and the first control visible: '+JSON.stringify(labStart));
        const plotStart = await plot.evaluate(el => {
          const dockTop = document.querySelector('nav[aria-label="Kelvin tabs"]')?.getBoundingClientRect().top ?? innerHeight - 75;
          return dockTop - el.getBoundingClientRect().top;
        });
        assert(plotStart >= 16, 'Lab curve starts above the dock: '+plotStart);
        const temperature = lab.getByRole('slider');
        const before = await temperature.inputValue();
        assert.match(await plot.evaluate(el=>getComputedStyle(el).touchAction),/pinch-zoom/);
        // The page can bleed below the dock, but raw touch input needs an unobstructed point.
        await plot.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        const rect = await plot.boundingBox();
        const x = rect.x + rect.width * .35, y = rect.y + rect.height * .55;
        const touch = await context.newCDPSession(page);
        const sendTouch = (type, tx, ty) => touch.send('Input.dispatchTouchEvent',{
          type, touchPoints:type === 'touchEnd' ? [] : [{x:tx,y:ty}],
        });
        try {
          await sendTouch('touchStart',x,y);
          await plot.locator('xpath=self::*[@data-pt-engaged]').waitFor();
          assert.equal(await temperature.inputValue(),before,'touch feedback precedes a committed reading');
          await sendTouch('touchMove',x+1,y-30);
          await sendTouch('touchMove',x+1,y-65);
          await sendTouch('touchEnd');
          assert.equal(await temperature.inputValue(),before,'vertical scroll never changes the reading');
          // Let native scroll finish before a separate horizontal gesture.
          await page.waitForTimeout(450);
          await plot.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
          const again = await plot.boundingBox(), cy = again.y+again.height*.48;
          const cx = f => again.x+again.width*f;
          await sendTouch('touchStart',cx(.3),cy);
          await plot.locator('xpath=self::*[@data-pt-engaged]').waitFor();
          for (const fraction of [.43,.56,.71,.82]) await sendTouch('touchMove',cx(fraction),cy);
          await sendTouch('touchEnd');
          await plot.locator('xpath=self::*[@data-pt-engaged]').waitFor({state:'detached'});
          assert.notEqual(await temperature.inputValue(),before,'horizontal drag updates and commits the reading');
          const dragged = await temperature.inputValue();
          await temperature.press('ArrowLeft');
          assert.notEqual(await temperature.inputValue(),dragged,'keyboard range input still updates the plot');
        } finally { await touch.detach(); }
        const gaugeBeforeMath = await temperature.getAttribute('aria-valuetext');
        const mathOpener = button('Try pipe temperature math',lab);
        await mathOpener.tap();
        const math = dialog('Try pipe temperature math');
        await check(math);
        const readings = math.locator('dl[aria-label="Current chart readings"]');
        assert.deepEqual(await readings.locator('dd').allTextContents(),
          [gaugeBeforeMath.split(' Fahrenheit, ')[1], gaugeBeforeMath.split(' degrees')[0] + '°F']);
        await click('Raise line temperature by one degree',math);
        assert.equal(await lab.locator('input[type=range][aria-valuetext]').getAttribute('aria-valuetext'),gaugeBeforeMath,'changing the pipe reading does not move the gauge');
        await close(math);
        assert.equal(await temperature.getAttribute('aria-valuetext'),gaugeBeforeMath,'closing the sheet retains the curve reading');
        await tool(/^How cooling works/);
        await click('Gauges',lab);
        await lab.getByRole('group',{name:/manifold/i}).first().waitFor();
        const dials = lab.getByRole('group',{name:/Illustrative manifold/});
        const firstNeedle = dials.locator('[data-cycle-needle="89"]');
        const originalAngle = await firstNeedle.evaluate(el => el.style.transform);
        await click(/Blue compound gauge/,dials);
        const dialCue = dials.locator('[data-gauge-feedback="dial"]');
        assert.equal(await dialCue.count(),1);
        assert.equal(await firstNeedle.evaluate(el => el.style.transform), originalAngle, 'selecting a readout never changes the measurement');
        await click(/Blue gauge: pressure/,lab);
        assert.notEqual(await firstNeedle.evaluate(el => el.style.transform), originalAngle, 'switching the gauge example moves the needle');
        // The two clip hit areas and their shared label are disjoint. Their
        // combined SVG group center falls on the separate service hose.
        const clips = button(/Clamp-on probes/,dials);
        await clips.locator('[data-manifold-tap-area]').last().tap();
        assert.equal(await clips.getAttribute('aria-pressed'),'true');
        assert.equal(await dials.locator('[data-gauge-feedback="clamps"] path').count(),2);
        assert.equal(await dialCue.count(),0);

        await tool(/^Moisture or leak/);
        const valve = button('Close isolation valve',lab);
        const sampler = lab.getByRole('region',{name:'Standing vacuum simulator'});
        const art = sampler.locator('[data-study-art-light]');
        assert.equal(await art.getByRole('img').count(),2,'The valve and trace share one illustration surface');
        assert(await valve.evaluate(el => {
          const box = el.getBoundingClientRect();
          const dock = document.querySelector('nav[aria-label="Kelvin tabs"]')?.getBoundingClientRect();
          return box.width >= 44 && box.height >= 44 && box.bottom <= (dock?.top || innerHeight);
        }), 'The valve is reachable on the first screen, including at larger text');
        const tracePoint = sampler.locator('[data-vacuum-trace-point]');
        const restingX = await tracePoint.getAttribute('cx');
        const dragValve = async (dx, dy) => {
          await valve.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
          const {x, y, width, height} = await valve.boundingBox();
          const start = { x: x + width / 2, y: y + height / 2 };
          const session = await context.newCDPSession(page);
          try {
            await session.send('Input.dispatchTouchEvent',{type:'touchStart', touchPoints:[start]});
            for (const fraction of [.25,.5,.75,1]) {
              await session.send('Input.dispatchTouchEvent',{type:'touchMove', touchPoints:[{
                x:start.x + dx*fraction, y:start.y + dy*fraction,
              }]});
            }
            await session.send('Input.dispatchTouchEvent',{type:'touchEnd', touchPoints:[]});
          } finally { await session.detach(); }
        };
        await dragValve(4,-72);
        assert.equal(await valve.getAttribute('aria-pressed'),'false','vertical swipe leaves the valve open');
        await page.waitForTimeout(450); // A separate gesture, after native scroll stops.
        await dragValve(34,0);
        const open = button('Open isolation valve and reset',lab);
        await open.waitFor();
        await sampler.getByRole('status').filter({hasText:'Valve closed · Watch the line'}).waitFor();
        const cue = sampler.locator('.kelvin-vacuum-trace-start');
        assert.equal(await cue.evaluate(el=>getComputedStyle(el).animationName),narrow?'none':'kelvin-vacuum-trace-start');
        await page.waitForFunction(x=>document.querySelector('[data-vacuum-trace-point]')?.getAttribute('cx') !== x,restingX);
        await open.tap();
        await valve.waitFor();
        await page.waitForFunction(x=>document.querySelector('[data-vacuum-trace-point]')?.getAttribute('cx') === x,restingX);
        assert.equal(await tracePoint.getAttribute('cx'),restingX,'reopening resets the plot');
        await click('Sample A',sampler);
        await valve.press('Enter');
        await sampler.getByText('What does the curve show?').waitFor({timeout:10500});
        await click('Sealed and dry',sampler);
        await sampler.getByRole('status').filter({hasText:/^Correct/}).waitFor();
        await check(lab);
        await tool(/^Earth’s shield/);
        await click('Read a safety label',lab);
        await click(/^A2L,/i,lab);
        await click('Why seals and oil matter',lab);
        await check(all().last());await close();
        await tool(/^Fill a tank/);
        await click('Single-use tank',lab);
        await click('Red stripe (A2L)',lab);
        await click('Watch it tighten left',lab);
        await check(lab);
        await tool(/^Which machine/);
        await click('Next machine',lab);
        await click('What score do I need?',lab);
        await check(all().last());await close();
        await tool(/^Compare gases/);
        await click(/^Gas B:/,lab);
        await check(dialog('Choose gas B'));await close();
        await tool(/^Study diagrams/);
        await pick('Choose a diagram',/manifold/i);
        await check(lab);
      },
      'Equipment sorter': async () => {
        await tab('Path');
        const sorter = page.getByRole('region', {name:'Appliance certification sorter'});
        const artWell = sorter.locator('[data-study-art-light]');
        const windowDrawing = artWell.getByRole('img',{name:/Window unit in one cabinet/});
        const guideButton = button(/Match machines to certification types/);
        await guideButton.tap();
        const guide = dialog('Match machines to certification types');
        await check(guide);
        await windowDrawing.waitFor();
        assert.equal(await artWell.evaluate(el=>el===el.parentElement.firstElementChild), true);
        await button('Next machine',sorter).press('Enter');
        await sorter.getByRole('heading',{name:'Type II · Follow the lines'}).waitFor();
        await close(guide);
        assert(await guideButton.evaluate(el=>document.activeElement===el),'Closing the Path guide restores its trigger');
        if (only === 'Equipment sorter') {
          await click(/^Chapter 3:/);
          await click(/^(Open|Continue|Review) lesson$/,all().last());
          await click('Explore the diagram');
          await check(dialog('Explore the diagram'));
          await windowDrawing.waitFor();
          await click('Next machine',sorter);
          await click('Type II',sorter);
          await sorter.getByText(/Correct: Type II/).waitFor();
          await close();
          await click('Save and close');
        }
        await click('Lab');
        await pick('Choose a lab',/^Which machine/);
        await windowDrawing.waitFor();
        await check(page.locator('main[data-kelvin-tab=lab]'));
        await page.waitForFunction(() => {
          const drawing = document.querySelector('.kelvin-rules-sorter [data-study-art-light]');
          const dock = document.querySelector('nav[aria-label="Kelvin tabs"]');
          return drawing && dock && drawing.getBoundingClientRect().bottom <= dock.getBoundingClientRect().top;
        });
        await click('Next machine',sorter);
        await click('Type I',sorter);
        await sorter.getByText(/Specific answer: Type II/).waitFor();
        await click('Universal',sorter);
        await sorter.getByText(/Universal covers this unit too/).waitFor();
        const allTypes = button('Cover all types',sorter);
        await allTypes.evaluate(el=>el.scrollIntoView({block:'center', behavior:'instant'}));
        assert.equal(await firstScreen(allTypes),true,'Scrolling clears the floating dock before tapping the action');
        await allTypes.tap();
        await sorter.getByRole('heading',{name:'One credential, three Types'}).waitFor();
        const scoreAction = button('What score do I need?',sorter);
        await scoreAction.evaluate(el=>el.scrollIntoView({block:'center', behavior:'instant'}));
        await scoreAction.tap();
        const scores = dialog('What score do I need?');
        await scores.getByText('Core + all three Types').waitFor();
        await close(scores);
        await click('Cover all types',sorter);
        await sorter.getByRole('heading',{name:'Mini-split', exact:true}).waitFor();
      },
      'Field diagrams': async () => {
        await tab('Path');
        const pt = button('P/T Chart');
        await pt.tap();
        const example = dialog('P/T Chart');
        await check(example);
        const practiceAction = button('Try a lookup',example);
        const toolsAction = button('Chart tools',example);
        assert.equal(await example.locator('footer').count(),0,'Example actions must follow the table');
        await click('50 degrees Fahrenheit',example);
        await example.getByRole('status').filter({hasText:'145.9 psig'}).waitFor();
        await practiceAction.scrollIntoViewIfNeeded();
        const scrollTop = () => example.locator('.kelvin-choice-sheet-body').evaluate(el=>el.scrollTop);
        const offset = await scrollTop();
        await practiceAction.tap();
        const practice = dialog('Practice lookup');
        await check(practice);
        await click('45 degrees Fahrenheit',practice);
        await practice.getByRole('status').filter({hasText:'Not quite'}).waitFor();
        await click('50 degrees Fahrenheit',practice);
        await practice.getByRole('status').filter({hasText:'That’s right'}).waitFor();
        await click('Back to example',practice);
        assert(await practiceAction.evaluate(el=>el===document.activeElement),'Back to the action after practice');
        assert(Math.abs(offset - await scrollTop()) < 2,'Back restores the example’s reading position');
        await example.getByRole('status').filter({hasText:'145.9 psig'}).waitFor();
        await toolsAction.tap();
        const tools = dialog('Chart tools');
        await check(tools);
        await click(/^Manual study table/,tools);
        const full = dialog('Manual study table');
        await check(full);
        await full.getByRole('button',{name:'75 degrees Fahrenheit',exact:true}).waitFor();
        await click('Back to chart tools',full);
        assert(await button(/^Manual study table/,tools).evaluate(el=>el===document.activeElement),'Back to the tool that opened the table');
        await click('Back to example',tools);
        assert(await toolsAction.evaluate(el=>el===document.activeElement),'Back to Chart tools trigger');
        await close(example);
        assert(await pt.evaluate(el=>el===document.activeElement),'Close returns to Path lookup');
        await click('Cooling Cycle');
        const cycle = dialog('Cooling Cycle');
        await check(cycle);
        await button(/Condenser/,cycle).press('Enter');
        await cycle.getByRole('heading',{name:'Dump heat outside',exact:true}).waitFor();
        await close(cycle);
        await click('Gauges');
        const gauges = dialog('Gauges');
        await check(gauges);
        await click('Blue gauge: pressure (psig)',gauges);
        await button('Blue gauge: vacuum (in. Hg)',gauges).waitFor();
        await close(gauges);
      },
      'Ozone and safety demos': async () => {
        await tab('Path');
        await click('Lab');
        await pick('Choose a lab',/^Earth’s shield/);
        const live = page.getByRole('region',{name:'Ozone and refrigerant safety'});
        const art = live.locator('[data-study-art-light]');
        const picture = await art.boundingBox();
        const dock = await page.getByRole('navigation',{name:'Kelvin tabs'}).boundingBox();
        assert(picture && dock && picture.y + picture.height <= dock.y,'The ozone drawing fits above the dock on entry');
        assert(await live.getByRole('button',{name:/^Step /}).evaluateAll(buttons=>buttons.every(el=>{
          const label = el.firstElementChild;
          return label.scrollWidth <= label.clientWidth + 1;
        })),'Reaction labels fit their own buttons at larger text');
        const free = button(/^Step 3:/,live);
        await free.press('Enter');
        await art.getByRole('img',{name:/same chlorine is free/}).waitFor();
        if (!narrow) await art.locator("animateMotion").waitFor({state:"attached"});
        assert.equal(await art.locator('animateMotion').count(),narrow ? 0 : 1);
        await click('See the chemical reaction',live);
        const reaction = dialog('See the chemical reaction');
        await reaction.getByText('ClO + O → Cl + O₂',{exact:true}).waitFor();
        await close(reaction);
        await click('Read a safety label',live);
        const matrix = live.getByRole('group',{name:'Eight refrigerant safety classifications'});
        assert.equal(await matrix.getByRole('button').count(),8);
        const ammonia = button(/^B2L,/,matrix);
        await ammonia.press('Enter');
        await live.getByText('R-717 (ammonia)',{exact:true}).waitFor();
        assert.equal(await ammonia.getAttribute('aria-pressed'),'true');
        await click('Why seals and oil matter',live);
        const seals = dialog('Why seals and oil matter');
        await check(seals);
        await close(seals);
        await click('Follow the leak',live);
        assert.equal(await free.getAttribute('aria-pressed'),'true','Returning to ozone keeps the reaction step');
        await click('Back to Path');
        for (const ch of [9,10]) {
          await click(new RegExp('^Chapter '+ch+':'));
          await click(/^(Open|Continue|Review) lesson$/,all().last());
          const opener = button('Explore the diagram');
          await opener.tap();
          const sheet = dialog('Explore the diagram');
          await check(sheet);
          if (ch === 9) {
            await click('Diagram',sheet);
            const reference = sheet.locator('svg[data-ozone-study-step]');
            await reference.waitFor();
            assert.ok(await reference.evaluate(el => el.getBoundingClientRect().bottom <= el.closest('dialog').getBoundingClientRect().bottom - 8), 'Complete reaction fits the first screen');
            const count = (side, atom) => reference.locator(`[data-ozone-side="${side}"] [data-ozone-atom="${atom}"]`).count();
            const balanced = async oxygen => {
              for (const side of ['before','after']) {
                assert.equal(await count(side,'Cl'),1);
                assert.equal(await count(side,'O'),oxygen);
              }
            };
            await balanced(3);
            const stages = await Promise.all(['Meet ozone','Break it apart','Repeat'].map(label=>button(label,sheet).boundingBox()));
            assert(stages.every(box=>box && Math.abs(box.y-stages[0].y)<2), 'All three actions are visible in one row');
            await reference.locator('[data-diagram-part="1"]').tap();
            assert.equal(await button('Break it apart',sheet).getAttribute('aria-pressed'),'true');
            await button('Repeat',sheet).press('Enter');
            assert.match(await reference.textContent(), /ClO \+ O → Cl \+ O₂/);
            await balanced(2);
            assert.equal(await reference.locator('[data-ozone-atom="Cl"][data-ozone-tracked]').count(),2,'Both views mark the same chlorine');
            if (narrow) assert.equal(await reference.locator('.kelvin-gauge-reading-feedback').evaluate(el=>getComputedStyle(el).animationName),'none');
            await click('Try it',sheet);
          } else {
            await click('Diagram',sheet);
            const study = sheet.getByRole('group',{name:'Refrigerant safety classes by flammability and toxicity'});
            await study.waitFor();
            assert.equal(await study.getByRole('button').count(),8);
            assert.equal(await study.getByRole('group',{name:'A · Lower toxicity'}).getByRole('button').count(),4);
            assert.equal(await study.getByRole('group',{name:'B · Higher toxicity'}).getByRole('button').count(),4);
            assert.deepEqual(await study.getByRole('button').allTextContents(),['A1','A2L','A2','A3','B1','B2L','B2','B3']);
            assert(await study.evaluate(el => el.getBoundingClientRect().bottom <= el.closest('dialog').getBoundingClientRect().bottom - 8),
              'The two axes and all eight choices fit the first screen');
            assert(await study.getByRole('button').evaluateAll(buttons=>buttons.every(el=>el.offsetHeight>=44 && el.offsetWidth>=44)),
              'Each class has a 44px touch target');
            await button('B2L',study).tap();
            await sheet.getByText('Higher toxicity and lower burning velocity within class 2.',{exact:true}).waitFor();
            assert.equal(await button('B2L',study).getAttribute('aria-pressed'),'true');
            await button('A3',study).press('Enter');
            assert.equal(await study.locator('button[aria-pressed="true"]').textContent(),'A3');
            assert.match(await study.locator('[data-safety-flame-cue]').textContent(),/3 · Higher flammability/);
            await click('Try it',sheet);
          }
          const stage = sheet.getByRole('region',{name:'Ozone and refrigerant safety'});
          const mode = button(ch === 9 ? 'Follow the leak' : 'Read a safety label',stage);
          assert.equal(await mode.getAttribute('aria-pressed'),'true','Starts with the chapter’s stage');
          assert.equal(await stage.locator('[data-study-art-light]').count(),1);
          const target = ch === 9 ? button(/^Step 2:/,stage) : button(/^B1,/,stage);
          await target.press('Enter');
          await click('Diagram',sheet);
          await click('Try it',sheet);
          assert.equal(await target.getAttribute('aria-pressed'),'true','Switching to the reference retains the live selection');
          await close(sheet);
          assert(await opener.evaluate(el=>el===document.activeElement),'Close restores the lesson opener');
          await click('Save and close');
        }
      },
      'Cylinder simulators': async () => {
        await tab('Path');
        await click('Lab');
        await pick('Choose a lab',/^Fill a tank/);
        const sim = page.getByRole('region',{name:'Cylinder simulator'});
        const well = sim.locator('[data-study-art-light]');
        const fill = sim.getByRole('slider');
        assert.equal(await well.count(),1);
        const tank = await well.getByRole('img').boundingBox();
        const dock = await page.getByRole('navigation',{name:'Kelvin tabs'}).boundingBox();
        assert(tank && dock && dock.y - tank.y >= tank.height * .55,'The cutaway is visible on entry');
        await fill.fill('80');
        assert.equal(await fill.getAttribute('aria-valuetext'),'80 percent, Flow stops');
        await sim.getByText('36.0 lb').waitFor();
        await fill.press('ArrowRight');
        await sim.getByText('Too full').waitFor();
        await click('Single-use tank',sim);
        await click('Red stripe (A2L)',sim);
        await click('Watch it tighten left',sim);
        await sim.getByRole('status').filter({hasText:'Counterclockwise'}).waitFor();
        assert.equal(await well.locator('animateTransform').count(),narrow ? 0 : 2,'Only animate the fitting when motion is allowed');
        await click('Refillable tank',sim);
        assert.equal(await fill.inputValue(),'81','Changing tanks keeps the fill reading');
        await click('Cylinder testing and reuse',sim);
        const rules = dialog('Cylinder testing and reuse');
        await check(rules);
        await click('700 · Reclaim',rules);
        await rules.getByText(/verify AHRI 700 purity/).waitFor();
        await close(rules);
        await click('Back to Path');
        for (const ch of [14,16]) {
          await click(new RegExp('^Chapter '+ch+':'));
          await click(/^(Open|Continue|Review) lesson$/,all().last());
          const trigger = button('Explore the diagram');
          await trigger.tap();
          const live = dialog('Explore the diagram');
          await check(live);
          const diagram = live.getByRole('region',{name:'Cylinder simulator'});
          await diagram.locator('[data-study-art-light]').getByRole('img',{
            name: ch === 14 ? /^Recovery cylinder cutaway/ : /^Typical A1 disposable cylinder/
          }).waitFor();
          const name = ch === 14 ? 'Single-use tank' : 'Refillable tank';
          await click(name,diagram);
          await click('Diagram',live);
          if (ch === 14) {
            const reference=live.locator('svg[data-recovery-study-step]');
            await reference.waitFor();
            assert(await reference.evaluate(el=>el.getBoundingClientRect().bottom < el.closest('dialog').getBoundingClientRect().bottom - 20),
              'The complete recovery illustration fits in the opening view');
            assert.deepEqual(await reference.locator('[data-recovery-cylinder]').evaluateAll(nodes=>nodes.map(n=>n.dataset.recoveryCylinder)),['1','2']);
            const controls=await Promise.all(['Machine','Certification label','Separate cylinders'].map(label=>button(label,live).boundingBox()));
            assert(controls.every(box=>box && Math.abs(box.y-controls[0].y)<2), 'All focus targets fit on one row');
            await reference.locator('[data-diagram-part="1"]').tap();
            assert.equal(await button('Certification label',live).getAttribute('aria-pressed'),'true');
            await reference.getByText('LABEL',{exact:true}).waitFor();
            await live.getByText(/This sample shows where to look/).waitFor();
            await button('Separate cylinders',live).press('Enter');
            assert.equal(await reference.getAttribute('data-recovery-study-step'),'2');
            assert.equal(await button('Separate cylinders',live).getAttribute('aria-pressed'),'true');
            await live.getByText(/Keep a known mixture separate too/).waitFor();
            if(narrow) assert.equal(await reference.locator('.kelvin-gauge-reading-feedback').evaluate(el=>getComputedStyle(el).animationName),'none');
          }
          if (ch === 16) {
            const reference=live.locator('svg[data-cylinder-study="cylinder"]');
            await reference.waitFor();
            assert(await reference.evaluate(el=>el.getBoundingClientRect().bottom < el.closest('dialog').getBoundingClientRect().bottom - 16),
              'The cylinder comparison fits in the opening view');
            const controls=live.getByRole('group',{name:'Explore recognize cylinder types'}).getByRole('button');
            const bounds=await controls.evaluateAll(nodes=>nodes.map(n=>({height:n.getBoundingClientRect().height, y:n.getBoundingClientRect().y})));
            assert.equal(bounds.length,3);
            assert(bounds.every(b=>b.height>=44 && Math.abs(b.y-bounds[0].y)<2));
            await reference.locator('[data-diagram-part="1"]').tap();
            await reference.getByText('Rupture disc',{exact:true}).waitFor();
            await button('A2L example',live).press('Enter');
            await reference.getByText('Spring-loaded relief',{exact:true}).waitFor();
            if(narrow) assert.equal(await reference.locator('.kelvin-gauge-reading-feedback').evaluate(el=>getComputedStyle(el).animationName),'none');
            const shipping=live.locator('svg[data-cylinder-study="shipping"]');
            await shipping.scrollIntoViewIfNeeded();
            await shipping.locator('[data-diagram-part="1"]').tap();
            assert.equal(await button('Contents label',live).getAttribute('aria-pressed'),'true');
            await button('DOT label',live).press('Enter');
            assert.equal(await shipping.getAttribute('data-cylinder-study-step'),'2');
            assert.deepEqual(await shipping.locator('[data-cylinder-mark]').evaluateAll(nodes=>nodes.map(n=>n.dataset.cylinderMark)),['stripe','contents','hazard']);
            await shipping.locator('[data-sample-only]').getByText('SAMPLE',{exact:true}).waitFor();
            if (process.env.KELVIN_CYLINDER_CAPTURE_DIR) {
              await reference.screenshot({path:`${process.env.KELVIN_CYLINDER_CAPTURE_DIR}/cylinders-${width}-${process.env.KELVIN_EXPLORE_CONTRAST ?? 'standard'}.png`});
              await shipping.screenshot({path:`${process.env.KELVIN_CYLINDER_CAPTURE_DIR}/shipping-${width}-${process.env.KELVIN_EXPLORE_CONTRAST ?? 'standard'}.png`});
            }
          }
          await click('Try it',live);
          assert.equal(await button(name,diagram).getAttribute('aria-pressed'),'true','Switching to the reference retains the live selection');
          await close(live);
          assert(await trigger.evaluate(el=>el===document.activeElement),'Close restores the diagram opener');
          await click('Save and close');
        }
      },
      'Lesson diagrams': async () => {
        await tab('Path');
        for (const [title,pick] of [['Ozone','Repeat'],['Safety classes','A2L'],['Bubble & dew','0 degrees Fahrenheit']]) {
          const trigger = button(title);
          await trigger.tap();
          const sheet = dialog(title);
          await check(sheet);
          const option = button(pick,sheet);
          await option.tap();
          assert.equal(await option.getAttribute('aria-pressed'),'true',title+' selection');
          assert.equal(await sheet.locator('.kelvin-reference-frame').count(),0);
          await close(sheet);
          assert(await trigger.evaluate(el=>el===document.activeElement),title+' returns focus');
        }
        await click(/^Chapter 5:/);
        await click(/^(Open|Continue|Review) lesson$/,all().last());
        const reading = page.locator('.kelvin-reading-lead');
        assert.equal(await reading.locator(':scope > :first-child').evaluate(el => el.tagName), 'H2', 'Lesson title leads the reading');
        assert(await reading.locator('.kelvin-reading-figure').evaluate(el =>
          Boolean(el.compareDocumentPosition(el.parentElement.querySelector('.kelvin-type-body')) & Node.DOCUMENT_POSITION_FOLLOWING)),
        'The opening illustration is shown before the supporting paragraph');
        const trigger = button('Explore the diagram');
        await trigger.tap();
        const sheet = dialog('Explore the diagram');
        await check(sheet);
        assert(await sheet.locator('[data-study-art-light]').first().evaluate(el => {
          const intro = el.parentElement.querySelector('.kelvin-cycle-intro');
          const drawing = el.querySelector('svg').getBoundingClientRect();
          return Boolean(el.compareDocumentPosition(intro) & Node.DOCUMENT_POSITION_FOLLOWING)
            && drawing.bottom <= el.closest('dialog').getBoundingClientRect().bottom - 8;
        }), 'The first screen fits the whole live loop before its supporting copy');
        assert.equal(await sheet.getAttribute('data-fade-edges'),'true');
        const condenser = button(/Condenser/,sheet);
        await condenser.press('Enter');
        assert.equal(await condenser.getAttribute('aria-pressed'),'true');
        await click('Diagram',sheet);
        await check(sheet);
        const drawing = sheet.locator('[data-figure-canvas] svg');
        assert.equal(await drawing.locator('[data-diagram-part]').count(), 4);
        await drawing.locator('[data-diagram-part="1"]').tap();
        assert.equal(await button('Reject heat',sheet).getAttribute('aria-pressed'),'true');
        await button('Absorb heat',sheet).press('Enter');
        assert.equal(await button('Absorb heat',sheet).getAttribute('aria-pressed'),'true');
        assert.equal(await drawing.locator('[data-study-cycle-active]').count(), 1);
        await click('Reject heat',sheet);
        await click('Try it',sheet);
        assert.equal(await condenser.getAttribute('aria-pressed'),'true','Returning to the live diagram retains the selected part');
        await close(sheet);
        assert(await trigger.evaluate(el=>el===document.activeElement),'Close returns to the lesson’s diagram button');
        await click('Save and close');
        await click(/^Chapter 15:/);
        await click(/^(Open|Continue|Review) lesson$/,all().last());
        await trigger.tap();
        await check(sheet);
        const sampler = sheet.getByRole('region',{name:'Standing vacuum simulator'});
        const art = sampler.locator('[data-study-art-light]');
        assert.equal(await art.getByRole('img').count(),2,'The lesson shares the Lab valve and trace surface');
        const valve = button('Close isolation valve',sampler);
        await valve.press('Enter');
        await click('Diagram',sheet);
        const vacuum=sheet.locator('svg[data-vacuum-study-step]');
        await vacuum.waitFor();
        assert(await vacuum.evaluate(el=>el.getBoundingClientRect().bottom < el.closest('dialog').getBoundingClientRect().bottom - 20),
          'The entire vacuum schematic fits on entry');
        const placements=await Promise.all(['pump','system','gauge'].map(name=>vacuum.locator('[data-vacuum-study-instrument="'+name+'"]').boundingBox()));
        assert(placements.every(Boolean) && placements[0].x+placements[0].width<placements[1].x && placements[1].x+placements[1].width<placements[2].x,
          'The system sits between the pump and the system-side gauge');
        const controls=await Promise.all(['System','Pump','Gauge'].map(label=>button(label,sheet).boundingBox()));
        assert(controls.every(box=>box && box.width>=44 && box.height>=44 && Math.abs(box.y-controls[0].y)<2),
          'Each labeled 44px control fits on one line');
        await vacuum.locator('[data-diagram-part="2"]').tap();
        assert.equal(await button('Gauge',sheet).getAttribute('aria-pressed'),'true');
        await sheet.getByText('Put the micron gauge away from the pump to read the system.',{exact:true}).waitFor();
        await button('Pump',sheet).press('Enter');
        assert.equal(await vacuum.getAttribute('data-vacuum-study-step'),'1');
        assert.equal(await button('Pump',sheet).getAttribute('aria-pressed'),'true');
        if(narrow) assert.equal(await vacuum.locator('.kelvin-gauge-reading-feedback').evaluate(el=>getComputedStyle(el).animationName),'none');
        const marking=sheet.locator('svg[data-service-mark-step]');
        await marking.scrollIntoViewIfNeeded();
        await marking.locator('[data-service-mark-nameplate]').waitFor();
        await marking.locator('[data-diagram-part="0"]').tap();
        assert.equal(await button('Service connection',sheet).getAttribute('aria-pressed'),'true');
        await sheet.getByText(/Read the equipment nameplate to identify the refrigerant/).waitFor();
        await button('Red marking',sheet).press('Enter');
        assert.equal(await marking.getAttribute('data-service-mark-step'),'1');
        assert.deepEqual(await marking.locator('[data-service-mark-limit]').allTextContents(),['≥1 in','≥1 in']);
        assert(await marking.evaluate(el=>{
          const x=Number(el.querySelector('[data-service-mark-red]').getAttribute('x'));
          const width=Number(el.querySelector('[data-service-mark-red]').getAttribute('width'));
          const labels=[...el.querySelectorAll('[data-service-mark-limit]')].map(label=>Number(label.getAttribute('x')));
          return labels[0]>x && labels[0]<x+width/2 && labels[1]>x+width/2 && labels[1]<x+width;
        }), 'The two length callouts bracket the same red band');
        await sheet.getByText(/Actual requirements depend on the equipment and refrigerant/).waitFor();
        if(narrow) assert.equal(await marking.locator('.kelvin-gauge-reading-feedback').evaluate(el=>getComputedStyle(el).animationName),'none');
        await click('Try it',sheet);
        await button('Open isolation valve and reset',sampler).waitFor();
        await close(sheet);
        assert(await trigger.evaluate(el=>el===document.activeElement),'Close restores focus after the live vacuum diagram');
      },
      'Reel end direction': async () => {
        await tab('Reels');
        const feed=page.getByRole('region',{name:'Reels',exact:true});
        await feed.locator('article').last().waitFor();
        const client=await context.newCDPSession(page);
        const read=()=>feed.evaluate(el=>{
          const last=el.querySelector('article:last-of-type');
          const cta=last.querySelector('.kelvin-reel-primary').getBoundingClientRect();
          const inset=el.getBoundingClientRect().top+parseFloat(getComputedStyle(el).scrollPaddingTop);
          const dock=document.querySelector('.kelvin-mobile-dock').getBoundingClientRect().top;
          return { y:el.scrollTop, max:el.scrollHeight-el.clientHeight, inset, dock,
            compact:el.closest('[data-study-chrome]').dataset.studyChrome==='compact',
            top:cta.top, bottom:cta.bottom };
        });
        const swipe=async(delta)=>{
          const start=await read(), x=Math.floor(width*.4), y=delta<0?start.dock-54:Math.max(80,start.inset+95);
          await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
          const frames=[start.y];
          for(let i=1;i<=8;i++){
            await page.waitForTimeout(21);
            await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+delta*i/8}]});
            frames.push((await read()).y);
          }
          await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
          await page.waitForTimeout(660);
          return {frames, result:await read()};
        };
        try {
          // Seed the penultimate card. All subsequent motion is touch input.
          await page.waitForTimeout(360);
          await feed.evaluate(el=>{
            const cards=el.querySelectorAll('article');
            el.scrollTo({top:el.scrollTop+cards[cards.length-2].getBoundingClientRect().top-el.getBoundingClientRect().top-
              parseFloat(getComputedStyle(el).scrollPaddingTop),behavior:'instant'});
          });
          await page.waitForTimeout(400);
          let end=await read();
          for (let i=0;i<6 && end.max-end.y>3;i++) {
            ({result:end}=await swipe(-270));
          }
          assert(end.max-end.y<=3 && end.compact,'Touch must reach the compact feed end');
          assert(end.top>=end.inset && end.bottom<end.dock-8,'The last Check yourself is fully above the dock');
          const {frames,result}=await swipe(124);
          assert(!result.compact,'The reverse swipe restores the toolbar');
          assert(result.y<end.y-40 && result.y>end.y-330,'A short reverse swipe cannot jump multiple Reels');
          assert(frames.every((y,i)=>i===0 || Math.abs(y-frames[i-1]) < 120),'The feed must not clamp to a shorter scroll range while the toolbar returns');
        } finally { await client.detach(); }
      },
      'Reels class link': async () => {
        await page.evaluate(() => localStorage.setItem('kelvin_tab_v41',JSON.stringify('chart')));
        await page.goto(origin+'/?reels=1&src=class');
        await page.locator('main[data-kelvin-tab="reel"]').waitFor();
        const feed = page.getByRole('region',{name:'Reels'});
        await feed.locator('article').first().waitFor();
        assert.equal(await feed.locator('article').count(), selectReelFeed('All', []).length);
        assert.equal(await feed.evaluate(el=>el.scrollTop),0,'Share entry starts at the first reel');
        assert.equal(new URL(page.url()).search,'?src=class');
        assert.equal(await all().count(),0);
        await check(feed);
        await tab('Path');
        await page.reload();
        await page.locator('main[data-kelvin-tab="path"]').waitFor();
        await page.goto(origin+'/?quick=1&reels=1');
        await dialog('Quick round').waitFor();
        await close(dialog('Quick round'),'Close Quick round');
        await page.locator('main[data-kelvin-tab="path"]').waitFor();
      },
      'System-side gauge reel': async () => {
        await page.goto(origin+'/?reels=1');
        if (narrow) await page.addStyleTag({content:'html:root{--safe-top:47px;--safe-bottom:34px;font-size:150% !important;}'});
        const feed=page.getByRole('region',{name:'Reels',exact:true});
        const heading=page.getByRole('heading',{name:'Which side are you reading?',exact:true});
        const card=feed.locator('article').filter({has:heading});
        await heading.waitFor();
        await card.scrollIntoViewIfNeeded();
        const art=card.locator('svg[data-vacuum-study-step="2"]');
        await art.getByText('Micron gauge',{exact:true}).waitFor();
        assert.equal(await art.locator('[data-diagram-part]').count(),0,'The static Reel art does not take gesture input');
        await card.getByText(/A gauge only reads the space/).waitFor();
        await check(feed);
        const open=button('Diagram',card);
        await open.tap();
        const details=dialog('Study diagram');
        await details.getByRole('heading',{name:'Read the vacuum',exact:true}).waitFor();
        await button('Gauge',details).press('Enter');
        await details.getByText(/away from the pump to read the system/).waitFor();
        await close(details);
        assert(await open.evaluate(el=>el===document.activeElement));
        const scores=()=>page.evaluate(()=>Object.keys(localStorage).filter(k=>/score|mastery/.test(k)).sort().map(k=>[k,localStorage.getItem(k)]));
        const before=await scores();
        await click('Check yourself',card);
        const quiz=feed.locator('article').filter({has:page.getByRole('heading',{name:/^A valve separates the pump from the appliance/})});
        await click('Only the pump and its hose',quiz);
        await quiz.getByRole('status').getByText(/Not quite.*two volumes/).waitFor();
        await click('The appliance side',quiz);
        await quiz.getByRole('status').getByText(/That’s right/).waitFor();
        assert.deepEqual(await scores(),before);
        await click('Back to reel',quiz);
        await button('Check yourself',card).waitFor();
        assert.equal(await card.getByRole('button',{name:'Read aloud'}).count(),0);
        await click('Save reel',card);
        await page.evaluate(()=>localStorage.setItem('kelvin_lens_v41',JSON.stringify('exam')));
        await page.reload();
        const examTitle=page.getByRole('heading',{name:'System-side vacuum measurement',exact:true});
        await examTitle.waitFor();
        await button('Unsave reel',feed.locator('article').filter({has:examTitle})).waitFor();
      },
      'Recovery certification reel': async () => {
        await page.goto(origin+'/?reels=1');
        if (narrow) await page.addStyleTag({content:'html:root{--safe-top:47px;--safe-bottom:34px;font-size:150% !important;}'});
        const feed = page.getByRole('region',{name:'Reels',exact:true});
        const heading = page.getByRole('heading',{name:'One label, one card',exact:true});
        const card = feed.locator('article').filter({has:heading});
        await heading.waitFor();
        await card.evaluate(el=>{
          const scroller=el.closest('.kelvin-reel-scroll');
          const top=el.getBoundingClientRect().top-scroller.getBoundingClientRect().top+scroller.scrollTop;
          scroller.scrollTo({top:top-(parseFloat(getComputedStyle(scroller).scrollPaddingTop)||0),behavior:'instant'});
        });
        const art=card.getByRole('img',{name:/Sample equipment label on the machine/});
        await art.waitFor();
        assert.equal(await art.locator('[data-diagram-part]').count(),0,'Reel art does not capture swipes');
        assert.equal(await art.locator('[data-recovery-cylinder]').count(),0,'Show the label without the unrelated cylinder pair');
        await card.getByText(/Your 608 card is for you/).waitFor();
        await check(feed);
        if (process.env.KELVIN_REEL_SCREENSHOT) {
          await page.waitForTimeout(280);
          await page.screenshot({path:'/tmp/k-reel-recovery-'+width+'.png'});
        }
        const opener=button('Diagram',card);
        await opener.tap();
        const detail=dialog('Study diagram');
        await detail.getByRole('heading',{name:'Recovery tools'}).waitFor();
        await button('Certification label',detail).press('Enter');
        await detail.getByText(/Check the machine’s actual certification label/).waitFor();
        await close(detail);
        assert(await opener.evaluate(el=>el===document.activeElement),'Closing the detailed diagram returns to its launcher');
        const scores=()=>page.evaluate(()=>Object.keys(localStorage).filter(k=>/score|mastery/.test(k)).sort().map(k=>[k,localStorage.getItem(k)]));
        const before=await scores();
        await click('Check yourself',card);
        const quiz=feed.locator('article').filter({has:page.getByRole('heading',{name:/worker has Type I only/})});
        await click('A different machine label',quiz);
        await quiz.getByRole('status').getByText(/requires Type III or Universal/).waitFor();
        await click('Technician certification that covers low-pressure chillers',quiz);
        await quiz.getByRole('status').getByText(/That’s right/).waitFor();
        assert.deepEqual(await scores(),before);
        await click('Back to reel',quiz);
        await button('Check yourself',card).waitFor();
        assert.equal(await card.getByRole('button',{name:'Read aloud'}).count(),0);
        await click('Save reel',card);
        await page.evaluate(() => localStorage.setItem('kelvin_lens_v41',JSON.stringify('exam')));
        await page.reload();
        const examTitle=page.getByRole('heading',{name:'Equipment vs. technician certification',exact:true});
        await examTitle.waitFor();
        await button('Unsave reel',feed.locator('article').filter({has:examTitle})).waitFor();
      },
      'Zero subcooling reel': async () => {
        await page.goto(origin+'/?reels=1');
        if (narrow) await page.addStyleTag({content:'html:root{--safe-top:47px;--safe-bottom:34px;font-size:150% !important;}'});
        const feed = page.getByRole('region', { name: 'Reels', exact:true });
        const heading = page.getByRole('heading', { name:'When the numbers match', exact:true });
        await heading.waitFor();
        const card = feed.locator('article').filter({ has:heading });
        await card.scrollIntoViewIfNeeded();
        await card.getByText(/the liquid has no measured cooling margin/).waitFor();
        const storage = await page.evaluate(() => Object.keys(localStorage).filter(k => /score|mastery/.test(k)).sort().map(k=>[k,localStorage.getItem(k)]));
        await click('Check yourself',card);
        const quiz = feed.locator('article').filter({ has:page.getByRole('heading',{ name:/^A blend’s bubble point is 94/ }) });
        await click('5°F of subcooling',quiz);
        await quiz.getByRole('status').getByText(/Use the liquid/).waitFor();
        await click('0°F of subcooling; charge is not proven',quiz);
        await quiz.getByRole('status').getByText(/That’s right/).waitFor();
        assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(k => /score|mastery/.test(k)).sort().map(k=>[k,localStorage.getItem(k)])),storage);
        await click('Back to reel',quiz);
        await button('Check yourself',card).waitFor();
        assert.equal(await card.getByRole('button',{name:'Read aloud'}).count(),0);
        if (process.env.KELVIN_REEL_SCREENSHOT) await page.screenshot({path:`/tmp/k-reel-zero-${width}.png`});
        await click('Save reel',card);
        await button('Unsave reel',card).waitFor();
        await page.evaluate(() => localStorage.setItem('kelvin_lens_v41',JSON.stringify('exam')));
        await page.reload();
        await feed.getByRole('heading',{name:'Interpret zero subcooling',exact:true}).waitFor();
      },
      'Reel library': async () => {
        await tab('Reels');
        const feed = page.getByRole('region',{name:'Reels'});
        const extra = feed.locator('article').filter({has:page.getByRole('heading',{name:'What goes in the compressor?',exact:true})});
        await extra.getByRole('heading',{name:'What goes in the compressor?'}).scrollIntoViewIfNeeded();
        await check(feed);
        assert.equal(await extra.getByRole('button',{name:'Read aloud'}).count(),0,'Unrecorded narration never renders an audio control');
        await click('Diagram',extra);
        await check(dialog('Live diagram'));
        await close(dialog('Live diagram'));
        await click('Save reel',extra);
        await button('Unsave reel',extra).waitFor();
        await click('Check yourself',extra);
        const quiz = feed.locator('article').filter({has:page.getByRole('heading',{name:'What should enter the compressor from the indoor coil?',exact:true})});
        await click('Low-pressure vapor',quiz);
        await quiz.getByRole('status').getByText(/That’s right/).waitFor();
        await click('Back to reel',quiz);
        await page.reload();
        await tab('Reels');
        await feed.getByRole('heading',{name:'What goes in the compressor?'}).waitFor();
        const saved = feed.locator('article').filter({has:page.getByRole('heading',{name:'What goes in the compressor?',exact:true})});
        await button('Unsave reel',saved).waitFor();
        await page.evaluate(() => localStorage.setItem('kelvin_lens_v41',JSON.stringify('exam')));
        await page.reload();
        await tab('Reels');
        await feed.getByRole('heading',{name:'Compressor suction',exact:true}).waitFor();
      },
      Reel: async () => {
        await tab('Reels');
        const reelHeader = page.locator('.kelvin-reel-layout > header');
        const filters = button('Filter reels',reelHeader);
        const nextControl = button('Next reel',reelHeader);
        await reelHeader.getByRole('heading',{name:'Reels',exact:true}).waitFor();
        await check(page.getByRole('region',{name:'Reels'}));
        const firstHeader = await reelHeader.evaluate(el => {
          const title = el.querySelector('h1').getBoundingClientRect();
          const filter = el.querySelector('[aria-label="Filter reels"]').getBoundingClientRect();
          const next = el.querySelector('[aria-label="Next reel"]');
          return { height:el.offsetHeight, width:filter.width, gap:filter.left-title.right,
            aligned: title.top >= filter.top && title.bottom <= filter.bottom,
            inside: filter.left >= 0 && filter.right <= innerWidth,
            nextHidden:getComputedStyle(next).clipPath === 'inset(50%)',
            hint:el.textContent.includes('Swipe up for more') };
        });
        assert(firstHeader.height <= 45 && firstHeader.width >= 44 && firstHeader.gap >= 0 &&
          firstHeader.aligned && firstHeader.inside && firstHeader.nextHidden && !firstHeader.hint,
          'Only a title and icon-only filter should compete for attention in the opening row: ' + JSON.stringify(firstHeader));
        assert.equal(await filters.evaluate(el => document.getElementById(el.getAttribute('aria-describedby'))?.textContent), 'All reels');
        await pick('Filter reels',/^Saved/);
        await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Filter reels');
        assert.match(await filters.evaluate(el => document.getElementById(el.getAttribute('aria-describedby'))?.textContent), /^Saved/);
        await page.getByRole('heading',{name:'No saved reels yet'}).waitFor();
        await click('Browse all reels');
        const feed = page.getByRole('region',{name:'Reels'});
        const first = feed.locator('article').first();
        const checkCenteredArtwork = async reel => {
          assert(await reel.locator('.kelvin-reel-visual').evaluate(plane => {
            const middle = ({left, right}) => (left + right) / 2;
            const center = middle(plane.getBoundingClientRect());
            const drawing = plane.querySelector('svg');
            return drawing && Math.abs(center - middle(drawing.getBoundingClientRect())) < 1 &&
              Math.abs(center - middle(plane.closest('article').getBoundingClientRect())) < 1;
          }), 'Illustrations must use the full card center, independently of the overlay rail');
        };
        await checkCenteredArtwork(first);
        if (!narrow) {
          // Measure the card in screen space, not just scrollTop. An older
          // layout jumped ~118px with no scroll when its controls collapsed.
          await page.waitForTimeout(400); // Let the restored-dock grace period finish.
          const frame = await feed.evaluate(el => {
            const read = () => {
              const [first, second] = el.querySelectorAll('article');
              return { y:first.getBoundingClientRect().top, scroll:el.scrollTop,
                compact:el.closest('[data-study-chrome]').dataset.studyChrome === 'compact',
                next:second.getBoundingClientRect().top,
                line:el.getBoundingClientRect().top + Math.max(parseFloat(getComputedStyle(el).scrollPaddingTop)||0,
                parseFloat(getComputedStyle(el).getPropertyValue('--kelvin-reel-content-inset'))||0) };
            };
            const frames = [];
            let id;
            function collect() { frames.push(read()); id = requestAnimationFrame(collect); }
            collect();
            window.finishReelTrace = () => { cancelAnimationFrame(id); return frames; };
            return frames[0];
          });
          const client = await context.newCDPSession(page);
          const x = width * .35, y = frame.y + 220;
          try {
            await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
            for (let i=1; i<=8; i++) {
              await page.waitForTimeout(24);
              await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-i*11.5}]});
            }
            await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
            await page.waitForFunction(() => {
              const el = document.querySelector('.kelvin-reel-scroll');
              const line = el.getBoundingClientRect().top + Math.max(parseFloat(getComputedStyle(el).scrollPaddingTop)||0,
                parseFloat(getComputedStyle(el).getPropertyValue('--kelvin-reel-content-inset'))||0);
              return Math.abs(el.querySelectorAll('article')[1].getBoundingClientRect().top-line) < 2;
            });
          } finally { await client.detach(); }
          const frames = await page.evaluate(() => window.finishReelTrace());
          assert(frames.some(row=>row.compact), 'test must fold away the Reel toolbar');
          assert(frames.every(row=>Math.abs(row.y + row.scroll - frame.y - frame.scroll) < 3),
            'changing the toolbar must not move the feed independently of the swipe');
          assert(frames.every((row,i)=>i === 0 || row.scroll >= frames[i-1].scroll - 2),
            'releasing a short swipe must not reverse the feed');
          assert(await filters.evaluate(el => {
            const style = getComputedStyle(el);
            return style.clipPath === 'inset(50%)' && style.pointerEvents === 'none';
          }), 'Filter must disappear and stop accepting taps during an upward swipe');
          assert.equal(await nextControl.evaluate(el => getComputedStyle(el).clipPath), 'inset(50%)', 'The compact toolbar does not invite a tap to scroll');
          await nextControl.focus();
          await page.keyboard.press('Shift+Tab');
          assert(await filters.evaluate(el => el === document.activeElement && getComputedStyle(el).clipPath === 'none'),
            'Filter remains discoverable by keyboard');
          await page.keyboard.press('Tab');
          assert(await nextControl.evaluate(el => el === document.activeElement && getComputedStyle(el).clipPath === 'none'));
          await nextControl.press('Enter');
          await page.waitForFunction(() => document.activeElement === document.querySelectorAll('.kelvin-reel-scroll > article')[2]);
          await page.waitForFunction(() => {
            const el = document.querySelector('.kelvin-reel-scroll');
            const line = el.getBoundingClientRect().top + Math.max(parseFloat(getComputedStyle(el).scrollPaddingTop)||0,
                parseFloat(getComputedStyle(el).getPropertyValue('--kelvin-reel-content-inset'))||0);
            return Math.abs(el.querySelectorAll('article')[2].getBoundingClientRect().top-line) < 3;
          });
          await feed.evaluate(el => el.scrollBy({top:-70,behavior:'instant'}));
          await page.waitForFunction(()=>document.querySelector('[data-kelvin-destination="reel"]').dataset.studyChrome === 'full');
          assert(await feed.evaluate(el=>el.scrollTop>24) && await filters.evaluate(el=>getComputedStyle(el).clipPath === 'none'),
            'Reversing toward earlier reels brings Filter back without returning to the top');
          await feed.evaluate(el=>el.scrollTo({top:0,behavior:'instant'}));
          await page.waitForFunction(()=>document.querySelector('[data-kelvin-destination="reel"]').dataset.studyChrome === 'full');
        }
        await click('Save reel',first);
        await button('Unsave reel',first).waitFor();
        await click('Manual notes',first);
        await check(dialog('Manual notes'));
        await close(dialog('Manual notes'));
        await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Manual notes');
        if (!narrow) {
          await click('Read aloud',first);
          await first.locator('audio').evaluate(el => {
            if (!el.paused) return;
            return new Promise((resolve,reject) => {
              el.addEventListener('playing',resolve,{once:true});
              setTimeout(()=>reject(new Error('No direct Reel playback')),4000);
            });
          });
          await click('Pause narration',first);
        }
        await click('Try a chapter question',first);
        await button('Back to reel',first).waitFor();
        const choices = first.locator('section.kelvin-view-enter button');
        assert(await choices.count() >= 2);
        await choices.first().click();
        await first.locator('[data-answer-outcome="correct"]').waitFor();
        const nextChoice = first.locator('section.kelvin-view-enter button:not([data-answer-outcome="correct"])').first();
        await nextChoice.click();
        await first.locator('[data-answer-outcome="incorrect"]').waitFor();
        assert.equal(await first.locator('[data-answer-outcome="incorrect"]').getAttribute('aria-describedby') !== null, true);

        await click('Back to reel',first);
        await pick('Filter reels',/^Saved/);
        assert.equal(await feed.locator('article').count(),1);
        await click('Unsave reel',first);
        await page.getByRole('heading',{name:'No saved reels yet'}).waitFor();
        assert(await button('Browse all reels').evaluate(el => el === document.activeElement), 'Removing the last saved reel should focus the empty-state action');
        await pick('Filter reels',/^All reels/);
        await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Filter reels');
        await page.keyboard.press('Tab');
        assert(await nextControl.evaluate(el => el === document.activeElement && getComputedStyle(el).clipPath === 'none'),
          'The keyboard can reveal Next without adding permanent header chrome');
        await page.keyboard.press('Enter');
        const next = feed.locator('article').nth(1);
        await next.locator('.kelvin-type-reading-title').waitFor();
        await checkCenteredArtwork(next);
        const reelType = await next.evaluate(el => {
          const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
          const read = selector => {
            const style = getComputedStyle(el.querySelector(selector));
            return [parseFloat(style.fontSize) / rem, Number(style.fontWeight)];
          };
          return {
            title: read('.kelvin-type-reading-title'), body: read('.kelvin-reel-copy > .kelvin-reel-takeaway'),
            meta: read('.kelvin-reel-context'), action: read('.kelvin-reel-primary'),
            actionHeight: el.querySelector('.kelvin-reel-primary').getBoundingClientRect().height,
          };
        });
        assert.deepEqual(reelType.title, [1.25, 500]);
        assert.deepEqual(reelType.body, [.9375, 400]);
        assert.deepEqual(reelType.meta, [.8125, 400]);
        assert.deepEqual(reelType.action, [.9375, 500]);
        assert(reelType.actionHeight >= 44);
        const canvas = await next.evaluate(card => {
          const art = card.querySelector('.kelvin-canvas-art');
          const action = card.querySelector('.kelvin-reel-primary');
          const title = card.querySelector('h2').getBoundingClientRect();
          const shortcuts = [...card.querySelectorAll('.kelvin-reel-card-actions button')];
          const actions = shortcuts.map(el => el.getBoundingClientRect());
          const bare = shortcuts.every(el=>{
            const style = getComputedStyle(el);
            return style.backgroundImage === 'none' && style.backgroundColor === 'rgba(0, 0, 0, 0)' &&
              style.boxShadow === 'none' && style.backdropFilter === 'none';
          });
          const dockIcon = document.querySelector('.kelvin-mobile-dock [data-nav-glyph="reel"]');
          const dockSizedIcons = dockIcon.getAttribute('width') === '24' && shortcuts.every(el => {
            const icon = el.querySelector('svg');
            const size = Number(icon.getAttribute('width'));
            return size === 24 && Number(icon.getAttribute('height')) === 24 && Number(icon.getAttribute('stroke-width')) === 2;
          });
          const area = art.getBoundingClientRect();
          return {
            backdrop: getComputedStyle(card).backgroundColor,
            art: getComputedStyle(art).backgroundColor,
            lowCopy: art.getBoundingClientRect().bottom <= title.top && Math.abs(action.getBoundingClientRect().left - title.left) < 2,
            measurements: [dockSizedIcons, area.toJSON(), actions.map(r=>[r.left,r.top,r.width,r.height])],
            rail: bare && dockSizedIcons && actions.length === 4 && actions.every(rect => rect.left >= area.right - 49 && rect.right <= area.right &&
              rect.top >= area.top && rect.bottom <= area.bottom && Math.abs(rect.width - 44) < 1 && Math.abs(rect.height - 44) < 1) &&
              actions.every((rect,i)=>Math.abs(rect.left-actions[0].left)<2 && (!i || rect.top-actions[i-1].bottom >= 7.5)),
          };
        });
        assert.equal(canvas.backdrop, 'rgba(0, 0, 0, 0)', 'Reel copy sits directly on the canvas, not on a full-height card');
        assert.notEqual(canvas.art, 'rgba(0, 0, 0, 0)', 'only artwork receives the matte plane');
        assert(canvas.lowCopy && canvas.rail, 'details follow the artwork; dock-sized icons overlay its right edge without shrinking their 44px targets: ' + JSON.stringify(canvas));
        await check(next);
        const diagram = button(/^(Diagram|Details)$/, next);
        if (narrow) {
          const compact = await next.evaluate(el => ({
            diagram: el.querySelector('.kelvin-reel-diagram').getBoundingClientRect().width,
            label: el.querySelector('.kelvin-reel-diagram').getAttribute('aria-label'),
            art: el.querySelector('.kelvin-study-vignette').getBoundingClientRect().height,
          }));
          assert.equal(compact.diagram, 44);
          assert.match(compact.label, /^(Diagram|Details)$/);
          assert(compact.art >= 100, `Compact art should have at least 100px, got ${compact.art}`);
        }
        await diagram.focus();
        await page.keyboard.press('Tab');
        assert(await button('Manual notes',next).evaluate(el => el === document.activeElement && getComputedStyle(el).outlineWidth === '2px'), 'Bare shortcuts retain an obvious keyboard focus ring');
        await diagram.tap();
        await check(all().last());
        if (!narrow) {
          const paint = await all().last().evaluate(el => ({
            fill: getComputedStyle(el).backgroundColor,
            blur: getComputedStyle(el, '::backdrop').backdropFilter,
          }));
          assert.equal(paint.fill, 'rgba(18, 18, 21, 0.76)');
          assert.match(paint.blur, /blur\(26px\)/);
        }
        await close();
        await tab('Path');
        await click('Study options');
        await click(/^Diagrams and stories/,all().last());
        await click('All stories',all().last());
        await all().last().getByRole('group',{name:'Choose a deck'}).getByRole('button').first().tap();
        const story = page.locator('.kelvin-story[open]');
        await check(story);
        await click('Next card',story);
        await story.getByLabel(/^Card 2 of /).waitFor();
        await close(story,'Close story');
      },
    };
    const classicFixtures = {
      'Ozone and safety demos': ['ch9','ch10'],
      'Cylinder simulators': ['ch14','ch16'],
      'Equipment sorter': ['ch3'],
      'Lesson diagrams': ['ch5','ch15'],
    };
    const layout = () => page.addStyleTag({content: `html:root{--safe-top:47px;--safe-bottom:34px;${narrow ? 'font-size:150% !important;' : ''}}`});
    for (const [name, body] of Object.entries(flows)) {
      if (!selected(name)) continue;
      // Each Reels scenario owns its Learn/Exam and saved-reel fixtures.
      // Keep in-scenario reloads real; clear those fixture effects only for the next scenario.
      const reelKeys = /reel/i.test(name) ? ['kelvin_lens_v41','kelvin_saved_v41'] : [];
      const reelFixture = reelKeys.length ? await page.evaluate(keys=>{
        const previous=keys.map(key=>[key,localStorage.getItem(key)]);
        for(const key of keys) localStorage.removeItem(key);
        return previous;
      },reelKeys) : [];
      if (reelKeys.length) { await page.goto(origin); await layout(); }
      const chapters = classicFixtures[name];
      const previous = chapters ? await page.evaluate(ids=>{
        const key='kelvin_lesson_drafts_v41';
        const saved=localStorage.getItem(key);
        const drafts=JSON.parse(saved ?? '{}');
        for (const id of ids) drafts[id]={kind:'classic',step:0};
        localStorage.setItem(key,JSON.stringify(drafts));
        return saved;
      },chapters) : null;
      if (chapters) { await page.reload(); await layout(); }
      try { await body(); console.log(`PASS ${width}px ${name}`); }
      catch (error) { problems.push(`${width}px ${name}: ${error.message}`); console.error(problems.at(-1)); }
      if (chapters) await page.evaluate(saved=>{
        const key='kelvin_lesson_drafts_v41';
        if (saved===null) localStorage.removeItem(key);
        else localStorage.setItem(key,saved);
      },previous);
      if (reelFixture.length) await page.evaluate(entries=>{
        for(const [key,value] of entries) {
          if(value===null) localStorage.removeItem(key);
          else localStorage.setItem(key,value);
        }
      },reelFixture);
      if (!only) {
        if (name === 'Path layout') {
          // Keep the resume/lens fixture from changing the labels in later scenarios.
          await page.evaluate(() => {
            localStorage.removeItem('kelvin_lens_v41');
            localStorage.removeItem('kelvin_lesson_drafts_v41');
          });
        }
        await page.reload();
        await layout();
      }
    }
    assert.deepEqual(errors,[]);
  } finally { await context.close(); }
}
assert.deepEqual(problems,[]);
} finally { await browser.close(); }
