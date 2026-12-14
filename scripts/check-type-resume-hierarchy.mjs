import assert from 'node:assert/strict';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';

try {
  for (const width of [320,390]) {
    const small = width === 320;
    const context = await browser.newContext({viewport:{width,height:small?640:830}, isMobile:true, hasTouch:true,
      colorScheme:'dark', reducedMotion:small?'reduce':'no-preference'});
    const page = await context.newPage();
    page.setDefaultTimeout(6500);
    const drafts = Object.fromEntries(Object.entries(UNIVERSAL_LESSONS).map(([name,{lessons}])=>[name,
      {section:name,lessonId:lessons[1].id,stage:name==='Type I'?'learn':'check'}]));
    await page.addInitScript(({drafts,tint})=>{
      if(tint)localStorage.setItem('kelvin_theme_v41','"tinted"');
      if(!localStorage.getItem('kelvin_type_lesson_drafts_v41'))
        localStorage.setItem('kelvin_type_lesson_drafts_v41',JSON.stringify(drafts));
    },{drafts,tint:process.env.KELVIN_ACTUAL_CONTRAST==='1'});
    await page.goto(origin);
    await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${small?'font-size:150% !important;':''}}`});
    await page.evaluate(()=>document.fonts.ready);
    const button=(name,scope=page)=>scope.getByRole('button',{name,exact:true});
    const picker=page.getByRole('dialog',{name:'Study track',exact:true});
    for(const [name,{lessons}] of Object.entries(UNIVERSAL_LESSONS)){
      await button('Study track').tap();
      await button(name,picker).tap();
      await picker.waitFor({state:'hidden'});
      const hero=page.getByRole('region',{name:name+' study'});
      const title=hero.getByRole('heading',{level:1,name:lessons[1].title});
      await title.waitFor();
      const continueAction=button('Continue lesson',hero);
      const preview=page.locator(`[data-path-stop="${lessons[0].id}"]`);
      if(process.env.KELVIN_RESUME_SCREENS)await page.screenshot({path:`${process.env.KELVIN_RESUME_SCREENS}-${width}-${name.replace(' ','-')}.png`});
      if(!process.env.KELVIN_BASELINE_CAPTURE){
        const stage=drafts[name].stage;
        const meta=await title.locator('xpath=../..').locator('p').allTextContents();
        assert.deepEqual(meta,[`${name} · Lesson 2 · Step ${stage==='check'?2:1}`,stage==='check'?'Quick check':'Explanation']);
        assert.equal(await title.evaluate(el=>getComputedStyle(el).fontWeight),'700');
        assert.equal(await preview.getAttribute('data-resume-preview'),'true');
        const label=preview.locator('.kelvin-path-story-title');
        const color=()=>label.evaluate(el=>getComputedStyle(el).color);
        const quietInk=await color();
        const size=()=>label.evaluate(el=>[el.offsetHeight,el.closest('li').offsetHeight]);
        const start=await size();
        await label.evaluate(el=>{window.previewTransitions=[];el.addEventListener('transitionrun',event=>window.previewTransitions.push(event.propertyName));});
        await preview.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
        await page.waitForFunction(()=>!document.querySelector('.kelvin-path-sheet').hasAttribute('data-trail-peek'));
        if(!small)await page.waitForFunction(()=>window.previewTransitions.includes('color'));
        await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('[data-resume-preview] .kelvin-path-preview-orb__quiet')).opacity)===0);
        assert.notEqual(await color(),quietInk);
        assert.deepEqual(await size(),start,'Emphasis should not shift the checkpoint or title');
        assert.equal(await label.evaluate(()=>window.previewTransitions.includes('color')),!small);
        await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
        await page.waitForFunction(ink=>getComputedStyle(document.querySelector('[data-resume-preview] h3')).color===ink,quietInk);
        assert(await continueAction.evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('nav[aria-label="Kelvin tabs"]').getBoundingClientRect().top));
        assert(await hero.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        await continueAction.tap();
        const lesson=page.getByRole('dialog',{name:'Types I–III lessons'});
        await lesson.getByRole('heading',{name:stage==='check'?'Make the call':lessons[1].title,exact:true}).waitFor();
        await button('Close Universal lessons',lesson).tap();
        await lesson.waitFor({state:'hidden'});
        assert(await continueAction.evaluate(el=>el===document.activeElement));
      }
      console.log(`${width}px ${name}: ${process.env.KELVIN_BASELINE_CAPTURE?'captured baseline':'resume step, preview, return'}`);
    }
    await context.close();
  }
} finally { await browser.close(); }
