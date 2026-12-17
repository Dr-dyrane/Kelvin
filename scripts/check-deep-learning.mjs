import assert from 'node:assert/strict';
import { COURSE_MISSIONS } from '../src/courseMissions.js';
import { CHAPTERS } from '../src/syllabus.js';
import { EQUIPMENT_TRANSFERS } from '../src/lessonProgress.js';
import { HUMAN_MATCHES } from '../src/humanPractice.js';
import { ALL_TYPE_PRACTICE } from '../src/allTypePractice.js';
import { EXAM_BANK } from '../src/examBank.js';
import { UNIVERSAL_KEY, questionKey } from '../src/universalExam.js';
import { getUniversalReview } from '../src/universalReview.js';
import { NEXT_DAY_RECALL_KEY, recordRecallMiss } from '../src/nextDayRecall.js';
import { typeRecallId } from '../src/learningRecall.js';
import { SIGHT_GLASS_REVIEW } from '../src/sightGlassRecall.js';
import { TYPE_II_PT_EXAMPLE } from '../src/typeTwoPt.js';
import { CHILLER_CHART_REVIEW } from '../src/chillerChartRecall.js';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const only = process.env.KELVIN_DEEP_ONLY;
const issues=[];
const textZoom = Number(process.env.KELVIN_DEEP_TEXT_ZOOM ?? 150);
assert(Number.isFinite(textZoom) && textZoom > 0, 'Text zoom must be a positive percentage');

try {
for (const width of only ? [Number(process.env.KELVIN_DEEP_WIDTH ?? 320)] : [320,390]) {
  const narrow=width===320;
  const context=await browser.newContext({viewport:{width,height:narrow?640:830},isMobile:true,hasTouch:true,
    colorScheme:narrow?'light':'dark',reducedMotion:narrow?'reduce':'no-preference'});
  const page=await context.newPage();
  page.setDefaultTimeout(7500);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  try {
    if (process.env.KELVIN_DEEP_CONTRAST) await page.addInitScript(()=>{
      localStorage.setItem('kelvin_theme_v41','"tinted"');
    });
    await page.goto(origin);
    await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
    if(narrow){await context.setOffline(true);await page.reload();}
    const insets=()=>page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${narrow?`font-size:${textZoom}% !important;`:''}}`});
    await insets();
    if (process.env.KELVIN_DEEP_CONTRAST) await page.waitForFunction(()=>document.documentElement.dataset.kelvinAppearance==='contrast');
    const view=name=>page.getByRole('dialog',{name,exact:typeof name==='string'});
    const native=()=>page.locator('dialog[open]').last();
    const button=(name,scope=page)=>scope.getByRole('button',{name,exact:typeof name==='string'});
    const click=(name,scope=page)=>button(name,scope).tap();
    const close=async(sheet,name=/^Close/)=>{
      await button(name,sheet).first().tap();await sheet.waitFor({state:'hidden'});
    };
    const fit=async(sheet,id)=>{
      const result=await sheet.evaluate(e=>{
        const body=e.querySelector('.kelvin-lesson-scroll,.kelvin-choice-sheet-body,.kelvin-story-scroll');
        return [document.documentElement.scrollWidth-innerWidth,body?.scrollWidth-body?.clientWidth||0];
      });
      assert(result.every(n=>n<=1),id+' overflows: '+result.join(','));
    };
    const aboveLessonFold = element => element.evaluate(el => {
      const port = el.closest('.kelvin-lesson-scroll').getBoundingClientRect();
      return el.getBoundingClientRect().bottom <= port.bottom + 1;
    });
    async function chapter(n,entry=/^(Open|Continue|Review) lesson$/) {
      await click(new RegExp('^Chapter '+n+':'));
      await click(entry,native());
      const lesson=view(new RegExp('^Chapter '+n+':'));
      await button('Save and close',lesson).waitFor();
      return lesson;
    }
    async function launch(group,item) {
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      await click('Study options');await click(new RegExp('^'+group),view('Study options'));
      await click(item,view(group));
    }
    async function chapterOne(){
      const about=view('About the ESCO Exam & Certification');
      const read='Read Chapter 1 notes';
      const lesson=view(/^Chapter 1:/);
      const steps=lesson.getByRole('progressbar',{name:'Lesson steps'});
      await launch('Getting started','About the ESCO Exam & Certification');
      await click(read,about);
      await button('Save and close',lesson).waitFor();
      assert.equal(await steps.getAttribute('aria-valuetext'),'Step 1 of 4');
      await fit(lesson,'Chapter 1 reading');
      await click('Continue',lesson);
      assert.equal(await steps.getAttribute('aria-valuetext'),'Step 2 of 4');
      await fit(lesson,'Chapter 1 second reading');
      await close(lesson,'Save and close');
      await about.waitFor();
      await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Read Chapter 1 notes');
      await click(read,about);
      assert.equal(await steps.getAttribute('aria-valuetext'),'Step 2 of 4');
      await click('Previous step',lesson);
      assert.equal(await steps.getAttribute('aria-valuetext'),'Step 1 of 4');
      await close(lesson,'Save and close');
      await about.waitFor();
      await click('Back to getting started',about);
      await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'About the ESCO Exam & Certification');
      await close(view('Getting started'));
    }
    async function firstMissionLayout(lesson, step) {
      await page.evaluate(() => document.fonts.ready);
      await lesson.evaluate(e => Promise.allSettled(e.getAnimations().filter(a => Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a => a.finished)));
      const failures=await lesson.evaluate(e=>{
        const targets=[...e.querySelectorAll('.kelvin-first-mission-panel h2, .kelvin-first-mission-machines button > span, .kelvin-first-mission-panel [role="group"] button, .kelvin-first-mission-panel [role="status"], .kelvin-first-mission-trace > span, .kelvin-lesson-next')];
        const bad=[];
        for(const node of targets) {
          const walk=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
          for(let text=walk.nextNode();text;text=walk.nextNode()) {
            if(!text.parentElement.getClientRects().length || text.parentElement.closest('.sr-only')) continue;
            for(const match of text.data.matchAll(/[\p{L}\p{N}’']{2,}/gu)) {
              const r=document.createRange(); r.setStart(text,match.index);r.setEnd(text,match.index+match[0].length);
              if(new Set([...r.getClientRects()].filter(q=>q.width>.4).map(q=>Math.round(q.top))).size>1) bad.push(match[0]);
            }
          }
        }
        const arts=[...e.querySelectorAll('.kelvin-first-mission-trace > svg')];
        for(const art of arts){const a=art.getBoundingClientRect(),p=art.parentElement.getBoundingClientRect();if(Math.abs(a.left+a.width/2-p.left-p.width/2)>1)bad.push('off-center trace');}
        for(const n of e.querySelectorAll('.kelvin-lesson-next, .kelvin-lesson-footer-pair > button')) if(n.offsetHeight<44)bad.push('short action: '+n.textContent);
        return bad;
      });
      assert.deepEqual(failures,[],`Words or controls break in mission step ${step}`);
      if(process.env.KELVIN_CAPTURE_FIRST) await page.screenshot({path:`/tmp/k587-${width}-${step}.png`});
    }
    async function firstMission(){
      const lesson=await chapter(2);
      const transfer=EQUIPMENT_TRANSFERS[0];
      await fit(lesson,'Chapter 2 first prediction');
      await firstMissionLayout(lesson,1);
      await lesson.locator('.kelvin-lesson-scroll').getByRole('group').first().getByRole('button').first().tap();
      await click('Spot the clue',lesson);
      await click('Reveal where the pipes were connected',lesson);
      await firstMissionLayout(lesson,2);
      await click('Try a new machine',lesson);
      await click(transfer.options[transfer.answer][0],lesson);
      await lesson.getByRole('status').filter({hasText:'You spotted it on a new machine.'}).waitFor();
      await firstMissionLayout(lesson,3);
      await click('Can I work while I’m training?',lesson);
      await fit(native(),'Chapter 2 apprenticeship detail');await close(native());
      await click('Finish mission',lesson);await lesson.waitFor({state:'hidden'});
      const toast=page.locator('[data-path-notice]').filter({hasText:'You spotted the clue on a new machine.'});
      await toast.waitFor();
      await click('Dismiss Mission finished',toast);
      await toast.waitFor({state:'hidden'});
      assert.equal(await page.locator('dialog[open]').count(),0);
      assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('kelvin_mastery_v41') ?? '{}').ch2?.ts));

    }
    async function mission(id, data) {
      const n=Number(id.slice(2));
      let lesson=await chapter(n);
      if(n===3 || n===4){
        const steps=lesson.getByRole('progressbar',{name:'Lesson steps'});
        const resultText = n===3 ? 'Type II passes. Core doesn’t.' : 'The appointment isn’t proof of identity.';
        const result=lesson.getByText(resultText,{exact:true});
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 1 of 5');
        assert.equal(await result.count(),0);
        await click('See the example',lesson);
        await result.waitFor();
        assert(await aboveLessonFold(result),'The worked example result is visible before scrolling');
        await lesson.getByText(n===3 ? /needs to pass Core before earning Type II/ : /photo ID your proctor accepts/).waitFor();
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 2 of 5');
        await fit(lesson,id+' worked example');
        await close(lesson,'Save and close');
        lesson=await chapter(n,'Continue lesson');
        await result.waitFor();
        await click('Back to the explanation',lesson);
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 1 of 5');
        await click('See the example',lesson);
        await result.waitFor();
      }
      if(n===6){
        const lead=lesson.getByRole('heading',{name:'Boiling point',exact:true});
        const trend=lesson.getByText('Higher pressure raises it.',{exact:true});
        await trend.waitFor();
        assert(await aboveLessonFold(lead),'Boiling point is visible before scrolling');
        assert(await aboveLessonFold(trend),'The pressure relationship fits before scrolling');
        assert(await trend.evaluate(el=>{
          const graphic=el.closest('.kelvin-reading-lead').querySelector('.kelvin-reading-figure');
          return el.closest('.kelvin-lesson-scroll').scrollTop <= 1
            && Boolean(el.compareDocumentPosition(graphic) & Node.DOCUMENT_POSITION_FOLLOWING);
        }),'The concept precedes the illustration without a tap');
      }
      if(n===7){
        const lead=lesson.getByRole('heading',{name:'Manifold gauges',exact:true});
        const dials=lesson.getByText('Blue: low side. Red: high side.',{exact:true});
        await dials.waitFor();
        assert(await aboveLessonFold(lead),'The manifold heading fits before scrolling');
        assert(await aboveLessonFold(dials),'Both pressure sides are named before scrolling');
        assert(await dials.evaluate(el=>{
          const reading=el.closest('.kelvin-reading-lead');
          const graphic=reading.querySelector('.kelvin-reading-figure');
          return el.closest('.kelvin-lesson-scroll').scrollTop <= 1
            && Boolean(el.compareDocumentPosition(graphic) & Node.DOCUMENT_POSITION_FOLLOWING)
            && graphic.nextElementSibling?.textContent==='The center hose connects other tools.';
        }),'The gauge names precede the art; the hose explanation remains below it');
      }
      if(n===9){
        const lead=lesson.getByRole('heading',{name:'Ozone filters UV',exact:true});
        const clue=lesson.getByText('Chlorine can break it down.',{exact:true});
        await clue.waitFor();
        assert(await aboveLessonFold(lead),'Ozone’s role is visible before scrolling');
        assert(await aboveLessonFold(clue),'The chlorine clue fits before scrolling');
        assert(await clue.evaluate(el=>{
          const graphic=el.closest('.kelvin-reading-lead').querySelector('.kelvin-reading-figure');
          return el.closest('.kelvin-lesson-scroll').scrollTop <= 1
            && Boolean(el.compareDocumentPosition(graphic) & Node.DOCUMENT_POSITION_FOLLOWING);
        }),'The idea precedes the illustration without a tap');
        const steps=lesson.getByRole('progressbar',{name:'Lesson steps'});
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 1 of 6');
        assert.equal(await lesson.getByRole('list',{name:'Worked comparison'}).count(),0);
        await click('Compare two gases',lesson);
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 2 of 6');
        assert.equal(await lesson.getByRole('region',{name:'The same chlorine can react again'}).count(),0);
        const cta=button('Chlorine cycle',lesson);
        await cta.evaluate(el=>Promise.all(el.closest('.kelvin-lesson').getAnimations().map(a=>a.finished.catch(()=>{}))));
        assert(await cta.evaluate(el=>{
          const box=el.getBoundingClientRect();
          return box.height>=43.5&&box.top>=0&&box.bottom<=innerHeight+1
            && el.contains(document.elementFromPoint(box.left+box.width/2,box.top+box.height/2));
        }),'Comparison action is tappable without scrolling');
      }
      if(n===9){
        const comparison=lesson.getByRole('list',{name:'Worked comparison'});
        assert.equal(await comparison.getByRole('listitem').count(),2);
        const keyFact=comparison.getByText('Still traps heat',{exact:true});
        await keyFact.waitFor();
        const lead=lesson.getByRole('heading',{name:'Ozone loss isn’t warming',exact:true});
        assert(await aboveLessonFold(lead),'The distinction can be read before scrolling');
        if(textZoom<=150) assert(await aboveLessonFold(keyFact),'Both gases can be read before scrolling at 150%');
        await fit(lesson,id+' worked comparison');
      }
      if(n===10){
        const steps=lesson.getByRole('progressbar',{name:'Lesson steps'});
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 1 of 6');
        assert.equal(await lesson.getByRole('list',{name:'Worked comparison'}).count(),0);
        const lead=lesson.getByRole('heading',{name:'Read A2L',exact:true});
        const key=lesson.getByText('A: toxicity. 2L: flammability.',{exact:true});
        await key.waitFor();
        assert(await aboveLessonFold(lead),'The safety heading fits before scrolling');
        assert(await aboveLessonFold(key),'Both parts of the code are labeled before scrolling');
        assert(await key.evaluate(el=>{
          const graphic=el.closest('.kelvin-reading-lead').querySelector('.kelvin-reading-figure');
          return el.closest('.kelvin-lesson-scroll').scrollTop <= 1
            && Boolean(el.compareDocumentPosition(graphic) & Node.DOCUMENT_POSITION_FOLLOWING);
        }),'The distinction precedes the illustration without a tap');
        await click('Compare codes',lesson);
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 2 of 6');
        const comparison=lesson.getByRole('list',{name:'Worked comparison'});
        assert.equal(await comparison.getByRole('listitem').count(),2);
        const low=comparison.getByText('2L: flame can spread slowly',{exact:true});
        await low.waitFor();
        const flameLead=lesson.getByRole('heading',{name:'Same A, different flame spread',exact:true});
        assert(await aboveLessonFold(flameLead),'The flammability takeaway fits without scrolling');
        if(textZoom<=150) assert(await aboveLessonFold(low),'Both flammability rows fit without scrolling at 150%');
        await click('A vs. B',lesson);
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 3 of 6');
        const high=comparison.getByText('B: higher toxicity',{exact:true});
        await high.waitFor();
        const toxicityLead=lesson.getByRole('heading',{name:'Same 1, different toxicity',exact:true});
        assert(await aboveLessonFold(toxicityLead),'The toxicity takeaway fits without scrolling');
        if(textZoom<=150) assert(await aboveLessonFold(high),'Both toxicity rows fit without scrolling at 150%');
        await close(lesson,'Save and close');
        lesson=await chapter(n,'Continue lesson');
        await lesson.getByRole('heading',{name:'Same 1, different toxicity',exact:true}).waitFor();
        await click('Previous example',lesson);
        await lesson.getByRole('heading',{name:'Same A, different flame spread',exact:true}).waitFor();
        await click('A vs. B',lesson);
      }
      if(n===9){
        await click('Chlorine cycle',lesson);
        const steps=lesson.getByRole('progressbar',{name:'Lesson steps'});
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 3 of 6');
        assert.equal(await lesson.getByRole('list',{name:'Worked comparison'}).count(),0);
        await close(lesson,'Save and close');
        lesson=await chapter(n,'Continue lesson');
        await lesson.getByRole('heading',{name:'The same chlorine can react again'}).waitFor();
        await click('Previous example',lesson);
        await lesson.getByRole('heading',{name:'Ozone loss isn’t warming'}).waitFor();
        await click('Chlorine cycle',lesson);
        const worked=lesson.getByRole('region',{name:'The same chlorine can react again'});
        const repeated=worked.getByText(/frees the chlorine to react again/);
        await repeated.waitFor();
        const cycle=worked.getByRole('heading',{name:'The same chlorine can react again',exact:true});
        assert(await aboveLessonFold(cycle),'The repeat reaction takeaway fits before the practice action');
        if(textZoom<=150) assert(await aboveLessonFold(repeated),'Both reactions fit before the practice action at 150%');
        assert.equal(await lesson.getByRole('region',{name:'Recall the chlorine cycle'}).count(),0);
      }
      if(n===11){
        const steps=lesson.getByRole('progressbar',{name:'Lesson steps'});
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 1 of 7');
        assert.equal(await lesson.getByRole('region',{name:'Why the mix can change'}).count(),0);
        const blendLead=lesson.getByRole('heading',{name:'A blend can boil over a range',exact:true});
        const samePressure=lesson.getByText('Same pressure throughout.',{exact:true});
        await samePressure.waitFor();
        assert(await aboveLessonFold(blendLead),'The blend result is readable before scrolling');
        assert(await aboveLessonFold(samePressure),'The same-pressure distinction is readable before scrolling');
        assert(await samePressure.evaluate(el=>{
          const reading=el.closest('.kelvin-reading-lead');
          const graphic=reading.querySelector('.kelvin-reading-figure');
          return el.closest('.kelvin-lesson-scroll').scrollTop <= 1
            && Boolean(el.compareDocumentPosition(graphic) & Node.DOCUMENT_POSITION_FOLLOWING);
        }),'Required explanation precedes the illustration without a tap');
        await click('Why mixes change',lesson);
        const blend=lesson.getByRole('region',{name:'Why the mix can change'});
        await blend.getByText(/removing only vapor can change the mix left behind/i).waitFor();
        await blend.getByText(/normally drawn from the cylinder as liquid/).waitFor();
        assert.equal(await button('Check your blend answer',lesson).count(),0);
        await click('Bubble point',lesson);
        const liquid=lesson.getByRole('region',{name:'Bubble point',exact:true});
        const liquidMath=liquid.getByRole('heading',{name:'80°F − 73°F = 7°F of subcooling.'});
        await liquidMath.waitFor();
        assert(await aboveLessonFold(liquidMath),'Liquid example is readable before scrolling');
        await liquid.getByText('Use bubble point for liquid subcooling.',{exact:true}).waitFor();
        await liquid.getByText('225 psig',{exact:true}).waitFor();
        await click('Dew point',lesson);
        const vapor=lesson.getByRole('region',{name:'Dew point',exact:true});
        const vaporMath=vapor.getByRole('heading',{name:'70°F − 62°F = 8°F of superheat.'});
        await vaporMath.waitFor();
        assert(await aboveLessonFold(vaporMath),'Vapor example is readable before scrolling');
        await vapor.getByText('Use dew point for vapor superheat.',{exact:true}).waitFor();
        await vapor.getByText('160 psig',{exact:true}).waitFor();
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 4 of 7');
        await close(lesson,'Save and close');
        lesson=await chapter(n,'Continue lesson');
        await vaporMath.waitFor();
        await click('Previous example',lesson);
        await liquidMath.waitFor();
        await click('Dew point',lesson);
        await vaporMath.waitFor();
        await fit(lesson,'Blend worked example');
      }
      if(n===12){
        const steps=lesson.getByRole('progressbar',{name:'Lesson steps'});
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 1 of 6');
        assert.equal(await lesson.getByRole('region',{name:'Open POE can absorb moisture'}).count(),0);
        const lead=lesson.getByRole('heading',{name:'Same temperature',exact:true});
        const contrast=lesson.getByText('Pressure can differ.',{exact:true});
        await contrast.waitFor();
        assert(await aboveLessonFold(lead),'The comparison heading fits without scrolling');
        assert(await aboveLessonFold(contrast),'The pressure difference is explained before scrolling');
        await click('Oil and moisture',lesson);
        const oil=lesson.getByRole('region',{name:'Open POE can absorb moisture'});
        const openOil=oil.getByRole("heading",{name:"Open POE can absorb moisture"});
        await oil.getByText(/sealed bottle protects the oil/).waitFor();
        await openOil.waitFor();
        assert(await aboveLessonFold(openOil),'The moisture takeaway is visible before scrolling');
        await click('Pressure groups',lesson);
        const example=lesson.getByRole('region',{name:'44.9 psia is below 45'});
        const exact=example.getByRole('heading',{name:'44.9 psia is below 45'});
        await exact.waitFor();
        assert(await aboveLessonFold(exact),'The conversion result is readable before scrolling');
        await example.getByText('30.2 psig + 14.7 psi = 44.9 psia',{exact:true}).waitFor();
        await example.getByText(/absolute reading must be below 45 psia/).waitFor();
        assert.equal(await button('Check the pressure cutoff',lesson).count(),0);
        await close(lesson,'Save and close');
        lesson=await chapter(n,'Continue lesson');
        await exact.waitFor();
        await click('Previous example',lesson);
        await openOil.waitFor();
        await click('Pressure groups',lesson);
        await exact.waitFor();
      }
      if(n===13){
        const steps=lesson.getByRole('progressbar',{name:'Lesson steps'});
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 1 of 7');
        const lead=lesson.getByRole('heading',{name:'Disposal',exact:true});
        const rule=lesson.getByText('Confirm recovery first.',{exact:true});
        await rule.waitFor();
        assert(await aboveLessonFold(lead),'The disposal context fits without scrolling');
        assert(await aboveLessonFold(rule),'The recovery requirement fits before scrolling');
        await lesson.getByText(/the final handler must make sure its refrigerant was recovered/).waitFor();
        await click('Nitrogen mix',lesson);
        const mix=lesson.getByRole('heading',{name:'Adding nitrogen doesn’t remove the refrigerant.'});
        await mix.waitFor();
        assert(await aboveLessonFold(mix),'The mixture result is visible before scrolling');
        await click('Trace release',lesson);
        const trace=lesson.getByRole('heading',{name:'Incidental trace, not deliberate release.'});
        await trace.waitFor();
        assert(await aboveLessonFold(trace),'The trace distinction is visible before scrolling');
        await lesson.getByText(/during compliant, good-faith recovery/).waitFor();
        await click('Exempt uses',lesson);
        const exempt=lesson.getByRole('heading',{name:/R-600a: household fridge exemption/});
        await exempt.waitFor();
        assert(await aboveLessonFold(exempt),'The exemption example is visible before scrolling');
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 4 of 7');
        assert.equal(await button('Check your venting answer',lesson).count(),0);
        await close(lesson,'Save and close');
        lesson=await chapter(n,'Continue lesson');
        await exempt.waitFor();
        await click('Previous example',lesson);
        await trace.waitFor();
        await click('Exempt uses',lesson);
        await exempt.waitFor();
      }
      if(n===14){
        const steps=lesson.getByRole('progressbar',{name:'Lesson steps'});
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 1 of 7');
        const lead=lesson.getByRole('heading',{name:'Disposal records',exact:true});
        const takeaway=lesson.getByText('Log what you recovered.',{exact:true});
        await takeaway.waitFor();
        assert(await aboveLessonFold(lead),'The disposal context fits without scrolling');
        assert(await aboveLessonFold(takeaway),'The disposal-record takeaway fits before scrolling');
        await lesson.getByText('A disposal record is a receipt for what was collected, how much, and where it went.',{exact:true}).waitFor();
        assert.equal(await lesson.locator('.kelvin-reading-figure svg').count(),1);
        await button('Read aloud',lesson).waitFor();
        await click('Compare the jobs',lesson);
        const reuse=lesson.getByRole('heading',{name:'Same owner: recycle. Resale: reclaim.'});
        await reuse.waitFor();
        assert(await aboveLessonFold(reuse),'The reuse rule is visible before scrolling');
        await click('See the different-owner example',lesson);
        await native().getByText(/second owner without having it reclaimed/).waitFor();
        await fit(native(),'Chapter 14 different-owner case');
        await close(native());
        await click('Equipment label',lesson);
        const label=lesson.getByRole('heading',{name:'Check the appliance category.'});
        await label.waitFor();
        assert(await aboveLessonFold(label),'The label clue is visible before scrolling');
        await click('Disposal record',lesson);
        const rule=lesson.getByRole('heading',{name:/over 5 lb and under 50 lb/});
        await rule.waitFor();
        assert(await aboveLessonFold(rule),'The disposal rule is visible before scrolling');
        await lesson.getByText(/month’s R-22 total/).waitFor();
        await lesson.getByText('Keep the disposal record for 3 years.').waitFor();
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 4 of 7');
        assert.equal(await button('Check your equipment answer',lesson).count(),0);
        await close(lesson,'Save and close');
        lesson=await chapter(n,'Continue lesson');
        await rule.waitFor();
        await click('Previous example',lesson);
        await label.waitFor();
        await click('Disposal record',lesson);
        await rule.waitFor();
      }
      if(n===15){
        const steps=lesson.getByRole('progressbar',{name:'Lesson steps'});
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 1 of 7');
        const lead=lesson.getByRole('heading',{name:'Vacuum trends',exact:true});
        const firstRead=lesson.getByText('Rising microns are a clue, not proof.',{exact:true});
        await firstRead.waitFor();
        assert(await aboveLessonFold(lead),'The standing vacuum context fits before scrolling');
        assert(await aboveLessonFold(firstRead),'The opening distinguishes a clue from proof at enlarged text');
        await lesson.getByText(/trapped water can make the line rise and then settle/).waitFor();
        await button('Read aloud',lesson).waitFor();
        await click('Vacuum trends',lesson);
        const trend=lesson.getByRole('heading',{name:'A vacuum trend is a clue, not proof.'});
        await trend.waitFor();
        assert(await aboveLessonFold(trend),'The trend clue is visible before scrolling');
        const worked=lesson.getByRole('region',{name:'A vacuum trend is a clue, not proof.'});
        assert.equal(await worked.getByRole('img').count(),1);
        assert.equal(await worked.getByRole('listitem').count(),2);
        await worked.getByText('Check for a possible leak.',{exact:false}).waitFor();
        await click('Locate the leak',lesson);
        const locator=lesson.getByRole('heading',{name:'A rise doesn’t locate the leak'});
        await locator.waitFor();
        assert(await aboveLessonFold(locator),'The leak clue is visible before scrolling');
        await lesson.getByText(/bubbles at one fitting show the leak’s location/).waitFor();
        await click('Red marking',lesson);
        const marking=lesson.getByRole('region',{name:'Red warns of flammability'});
        const clue=marking.getByRole('heading',{name:'Red warns of flammability'});
        await clue.waitFor();
        assert(await aboveLessonFold(clue),'The marking clue is visible before scrolling');
        await marking.getByRole('img',{name:/one inch in each direction/}).waitFor();
        await marking.getByText(/Read the equipment nameplate/).waitFor();
        assert.equal(await marking.locator('[data-diagram-part]').count(),0);
        assert.equal(await button('Check your marking answer',lesson).count(),0);
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 4 of 7');
        await close(lesson,'Save and close');
        lesson=await chapter(n,'Continue lesson');
        await clue.waitFor();
        await click('Previous example',lesson);
        await locator.waitFor();
        await click('Red marking',lesson);
        await clue.waitFor();
      }
      if(n===16){
        const steps=lesson.getByRole('progressbar',{name:'Lesson steps'});
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 1 of 6');
        const lead=lesson.getByRole('heading',{name:'Cylinder fill',exact:true});
        const firstRead=lesson.getByText('Weigh it. Leave room to expand.',{exact:true});
        await firstRead.waitFor();
        assert(await aboveLessonFold(lead),'The cylinder context fits before scrolling');
        assert(await aboveLessonFold(firstRead),'The scale and expansion cues fit before scrolling');
        await lesson.getByText(/liquid to expand; trust the scale, not the sound/).waitFor();
        await button('Read aloud',lesson).waitFor();
        await click('Cylinder and scale',lesson);
        const limit=lesson.getByRole('heading',{name:'1 lb over the example limit'});
        await limit.waitFor();
        assert(await aboveLessonFold(limit),'The weight result is visible before scrolling');
        const worked=lesson.getByRole('region',{name:'1 lb over the example limit'});
        assert.equal(await worked.getByRole('img').count(),1);
        assert.equal(await worked.getByRole('listitem').count(),2);
        await worked.getByText('It is 1 lb over the limit',{exact:false}).waitFor();
        await fit(lesson,id+' worked visual');
        await click('Shipping label',lesson);
        const shipping=lesson.getByRole('region',{name:'Hazard isn’t contents'});
        const clue=shipping.getByRole('heading',{name:'Hazard isn’t contents'});
        await clue.waitFor();
        assert(await aboveLessonFold(clue),'The shipping clue is visible before scrolling');
        await shipping.getByRole('img',{name:/contents label, and a sample DOT hazard label/}).waitFor();
        assert.equal(await shipping.locator('[data-cylinder-mark]').count(),3);
        assert.equal(await shipping.locator('[data-diagram-part]').count(),0);
        await shipping.getByText(/Division 2.2 means nonflammable gas/).waitFor();
        assert.equal(await button('Check your cylinder answer',lesson).count(),0);
        assert.equal(await steps.getAttribute('aria-valuetext'),'Step 3 of 6');
        await close(lesson,'Save and close');
        lesson=await chapter(n,'Continue lesson');
        await clue.waitFor();
        await click('Previous example',lesson);
        await limit.waitFor();
        await click('Shipping label',lesson);
        await clue.waitFor();
      }
      if(n>=5&&n<=8) await click('See the example',lesson);
      await click(n===9?'Try a question':'Try it',lesson);
      await fit(lesson,id+' prediction');
      const phase=lesson.locator('.kelvin-lesson-scroll');
      if(n===6) await click('It goes up.',lesson);
      else await phase.getByRole('group').first().getByRole('button').first().tap();
      await click('Spot the clue',lesson);
      await fit(lesson,id+' clue');
      const reveal=phase.locator('button').first();
      assert(await reveal.isVisible(),id+' reveal control');
      await reveal.tap();
      const tools=phase.locator('button[aria-haspopup="dialog"]');
      if(await tools.count()){
        await tools.first().tap();
        const diagram = native();
        await fit(diagram,id+' interactive diagram');
        if(n===15) {
          const samples = diagram.getByRole('group',{name:'Choose a vacuum sample'});
          for(const label of ['Sample A','Sample B','Sample C']) {
            const option=button(label,samples);
            await option.tap();
            assert.equal(await option.getAttribute('aria-pressed'),'true');
            assert(await option.evaluate(el=>el.scrollWidth<=el.clientWidth+1 && el.getBoundingClientRect().height>=44),
              'The sample label fits without shrinking its touch target');
          }
        }
        await close(diagram);
      }
      await click('Try a new example',lesson);
      await fit(lesson,id+' transfer');
      const wrong=n===9||n===10;
      const choice=data.transfer.options[wrong ? 1-data.transfer.answer : data.transfer.answer];
      await click(choice,lesson);
      const finish=wrong?'Finish for now':'Finish mission';
      await button(finish,lesson).waitFor();
      if(n===9){
        const recall=lesson.getByRole('region',{name:'Recall the chlorine cycle'});
        await recall.getByText(/what has to happen/i).waitFor();
        assert.equal(await recall.getByText(/It has to be freed again/).count(),0);
        const opener=button('Check your chlorine answer',recall);
        await opener.focus();await opener.press('Enter');
        const solution=view('Check your chlorine answer');
        await solution.getByText(/releasing the same chlorine atom/).waitFor();
        await fit(solution,'Ozone recall explanation');
        await close(solution);
        await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Check your chlorine answer');
      }
      if(n===11){
        const recall=lesson.getByRole('region',{name:'Recall what changes in a blend'});
        const opener=button('Check your blend answer',recall);
        await opener.focus();await opener.press('Enter');
        const solution=view('Check your blend answer');
        await solution.getByText(/^Fractionation\. The ratio changed/).waitFor();
        await fit(solution,'Blend recall explanation');
        await close(solution);
        await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Check your blend answer');
      }
      if(n===12){
        const opener=button('Check the pressure cutoff',lesson);
        await opener.focus();await opener.press('Enter');
        const solution=view('Check the pressure cutoff');
        await solution.getByText(/Exactly 45 is not below the cutoff/).waitFor();
        await fit(solution,'Pressure cutoff recall');
        await close(solution);
        await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Check the pressure cutoff');
      }
      if(n===13){
        const opener=button('Check your venting answer',lesson);
        await opener.focus();await opener.press('Enter');
        const solution=view('Check your venting answer');
        await solution.getByText(/prohibition still applies after recovery/).waitFor();
        await fit(solution,'Venting recall');
        await close(solution);
        await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Check your venting answer');
      }
      if(n===14){
        const opener=button('Check your equipment answer',lesson);
        await opener.focus();await opener.press('Enter');
        const solution=view('Check your equipment answer');
        await solution.getByText(/alone doesn’t establish coverage/).waitFor();
        await fit(solution,'Recovery label recall');
        await close(solution);
        await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Check your equipment answer');
      }
      if(n===15){
        const opener=button('Check your leak answer',lesson);
        await opener.focus();await opener.press('Enter');
        const solution=view('Check your leak answer');
        await solution.getByText(/does not identify the leaking part/).waitFor();
        await fit(solution,'Leak location recall');
        await close(solution);
        await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Check your leak answer');
        const marking=button('Check your marking answer',lesson);
        await marking.focus();await marking.press('Enter');
        const markingAnswer=view('Check your marking answer');
        await markingAnswer.getByText(/R-454B is A2L and R-290 is A3/).waitFor();
        await fit(markingAnswer,'Service marking recall');
        await close(markingAnswer);
        await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Check your marking answer');
      }
      if(n===16){
        const opener=button('Check your cylinder answer',lesson);
        await opener.focus();await opener.press('Enter');
        const solution=view('Check your cylinder answer');
        await solution.getByText(/the refrigerant identity is still unknown/).waitFor();
        await fit(solution,'Cylinder label recall');
        await close(solution);
        await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Check your cylinder answer');
      }
      if(n===6||n===9||n===10||n===11||n===12||n===13||n===14||n===15||n===16){
        await close(lesson,'Save and close');
        lesson=await chapter(n,'Continue lesson');
        assert.equal(await button(choice,lesson).getAttribute('aria-pressed'),'true');
        await click('Previous step',lesson);
        await click('Try a new example',lesson);
        assert.equal(await button(choice,lesson).getAttribute('aria-pressed'),'true');
      }
      await click(finish,lesson);
      await lesson.waitFor({state:'hidden'});
    }
    async function classic(){
      const n=7;
      let lesson=await chapter(n);
      if(await button('See the example',lesson).count()) await click('See the example',lesson);
      if(await button('Read the full chapter instead',lesson).count()) await click('Read the full chapter instead',lesson);
      await click('Continue',lesson);await click('Continue',lesson);
      const pairs=HUMAN_MATCHES[n-1];
      await click(pairs[1][1],lesson);
      await lesson.getByRole('status').filter({hasText:/This one matches/}).waitFor();
      await click(pairs[0][1],lesson);
      await lesson.getByRole('status').filter({hasText:/That’s a match/}).waitFor();
      await close(lesson,'Save and close');
      lesson=await chapter(n,'Continue lesson');
      await lesson.getByRole('status').filter({hasText:/That’s a match/}).waitFor();
      await click('Next match',lesson);
      for(const [i,[,answer]] of pairs.entries()){
        if(!i)continue;
        await click(answer,lesson);await click(i===pairs.length-1?'Continue':'Next match',lesson);
      }
      await fit(lesson,'classic keypad');
      if (textZoom <= 150) assert(await aboveLessonFold(button('3',lesson)), 'the first keypad row is visible without scrolling');
      else {
        const prompt = lesson.getByRole('heading', {name: /top number|highest pressure|red dial/i}).last();
        assert(await aboveLessonFold(prompt), 'the keypad prompt stays fully readable above the footer at 200%');
        const keypad = button('3',lesson);
        await keypad.scrollIntoViewIfNeeded();
        assert(await keypad.evaluate(el => {
          const b = el.getBoundingClientRect();
          return b.width >= 44 && b.height >= 44 && el.contains(document.elementFromPoint(b.left + b.width/2, b.top + b.height/2));
        }), 'the keypad is reachable by scrolling without shrinking buttons');
      }
      await click('Hint',lesson);
      assert.equal(await button('Hide hint',lesson).getAttribute('aria-expanded'),'true');
      await click('Hide hint',lesson);
      assert.equal(await button('Hint',lesson).getAttribute('aria-expanded'),'false');
      const target=CHAPTERS[n-1].numGate[1];
      await button('Delete last digit',lesson).waitFor();
      await button('Check number',lesson).waitFor();
      await click('0',lesson);
      assert.equal(await lesson.getByLabel('Entered number').textContent(),'0');
      await click('Check number',lesson);
      await lesson.getByRole('status').filter({hasText:/Not quite/}).waitFor();
      await click('Delete last digit',lesson);
      for(const digit of target) await click(digit,lesson);
      await lesson.getByRole('status').filter({hasText:/That’s right/}).waitFor();
      await click('Continue to exam check',lesson);
      const choices=lesson.getByRole('group',{name:'Answer choices'});
      await choices.getByRole('button').first().waitFor();
      const firstChoice = choices.getByRole('button').first();
      if (textZoom <= 150) assert(await aboveLessonFold(firstChoice),'the first exam choice is visible without scrolling');
      else {
        await firstChoice.scrollIntoViewIfNeeded();
        assert(await firstChoice.evaluate(el => {
          const b = el.getBoundingClientRect();
          return b.height >= 44 && el.contains(document.elementFromPoint(b.left + b.width/2, b.top + b.height/2));
        }), 'the first exam choice remains reachable with a full touch target');
      }
      const confidence=lesson.getByRole('group',{name:'Answer confidence'});
      await click('Guessing',confidence);
      const answer=button(CHAPTERS[n-1].qOpts[0],lesson);
      assert.equal(await answer.getAttribute('aria-pressed'),'false');
      await answer.tap();
      assert.equal(await answer.getAttribute('aria-pressed'),'true');
      await lesson.getByRole('status').filter({hasText:/That’s right/}).waitFor();
      await close(lesson,'Save and close');
      lesson=await chapter(n,'Continue lesson');
      assert.equal(await button(CHAPTERS[n-1].qOpts[0],lesson).getAttribute('aria-pressed'),'true');
      assert.equal(await button('Guessing',lesson).getAttribute('aria-pressed'),'true');
      await fit(lesson,'classic exam check');
      await close(lesson,'Save and close');
    }
    async function typeOneRecovery(){
      const lesson=view('Types I–III lessons');
      await launch('Types I–III and Universal','Types I–III lessons');
      await click(/^Type I ·/,lesson);
      await click(/^Where does the gas go/,lesson);
      await button('Compare a working and stopped compressor',lesson).press('Enter');
      await page.waitForFunction(() => document.activeElement?.textContent === 'Compare targets');
      const pair=lesson.getByRole('region',{name:'Compressor comparison'}).locator('dl');
      assert.deepEqual(await pair.locator('dd').allTextContents(),['90%','80%']);
      assert.ok(await pair.evaluate(el => {
        const scroll=el.closest('[data-kelvin-sheet-scroll]');
        const results = Array.from(el.querySelectorAll('dd'));
        return results.every(result => result.getBoundingClientRect().top >= scroll.getBoundingClientRect().top && result.getBoundingClientRect().bottom <= scroll.getBoundingClientRect().bottom - 6);
      }), 'Both worked outcomes should appear above the lesson footer before scrolling');
      const worked=lesson.getByRole('region',{name:'Worked recovery equipment example'});
      await worked.getByText(/evacuating air and moisture after recovery/).waitFor();
      await fit(lesson,'Type I equipment lesson');
      const opener=button('Check which tool to use',lesson);
      await opener.focus();await opener.press('Enter');
      const transfer=view('Check which tool to use');
      await click('The vacuum pump to collect the refrigerant',transfer);
      await transfer.getByRole('status').filter({hasText:/Not quite/}).waitFor();
      await click('Certified refrigerant recovery equipment',transfer);
      await transfer.getByRole('status').filter({hasText:/Right/}).waitFor();
      await fit(transfer,'Type I equipment check');await close(transfer);
      await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Check which tool to use');
      const pressureOpener=button('When pressure doesn’t match',lesson);
      await pressureOpener.focus();await pressureOpener.press('Enter');
      const pressure=view('When pressure doesn’t match');
      const readings=pressure.locator('dl[aria-label="Stable cylinder readings"]');
      await readings.waitFor();
      assert.deepEqual(await readings.locator('dd').allTextContents(),['80°F','86.7 psig','101 psig']);
      assert.equal(await pressure.getAttribute('data-fade-edges'),'true');
      const check=pressure.getByRole('heading',{name:'Try a different cylinder'});
      assert(await check.evaluate(el=>Boolean(el.compareDocumentPosition(el.closest('dialog').querySelector('dl[aria-label="Stable cylinder readings"]') ) & Node.DOCUMENT_POSITION_PRECEDING)),
        'Show the settled comparison before the fresh check');
      await click('Yes. The pressure is already on the gauge.',pressure);
      await pressure.getByRole('status').filter({hasText:/Not quite/}).waitFor();
      await click('No. Wait for temperature and pressure to stabilize.',pressure);
      await pressure.getByRole('status').filter({hasText:/Right/}).waitFor();
      await fit(pressure,'Type I cylinder comparison');await close(pressure);
      await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'When pressure doesn’t match');
      await click('Recovery targets',lesson);
      const targets=view('Recovery targets');
      assert.deepEqual(await targets.locator('dd').allTextContents(),['80%','90%','80%','4 in Hg vacuum']);
      await fit(targets,'Type I recovery targets');await close(targets);
      await click('Back to section',lesson);
      await click(/^Where does the gas go/,lesson);
      await worked.waitFor();
      await close(lesson,'Close Universal lessons');
    }

    async function typeOneRecoveryPreview(){
      const track=view('Study track');
      await click('Study track');
      await click('Type I',track);
      const stop=page.locator('[data-path-stop="small-recover"]');
      const preview=stop.locator('svg[data-type-study-art="type1-recovery"]');
      await preview.waitFor();
      assert.equal(await preview.getAttribute('aria-hidden'),'true');
      assert.equal(await preview.locator('text,.kelvin-type-flow,.kelvin-type-fan').count(),0,'Preview is quiet and static');
      await button(/^Type I lesson 2:/,stop).tap();
      const lesson=view('Types I–III lessons');
      const reset=button('Reset diagram',lesson);
      if (await reset.isVisible()) await reset.tap();
      const figure=lesson.getByRole('img',{name:/Two ways out/});
      await figure.getByText('Cylinder',{exact:true}).waitFor();
      assert.equal(await figure.getAttribute('data-type-study-art'),'type1-recovery');
      await button('Compare a working and stopped compressor',lesson).press('Enter');
      await page.waitForFunction(() => document.activeElement?.textContent === 'Compare targets');
      const pair=lesson.getByRole('region',{name:'Compressor comparison'});
      assert.deepEqual(await pair.locator('dd').allTextContents(),['90%','80%']);
      await fit(lesson,'Type I recovery preview and comparison');
      await reset.tap();
      await close(lesson,'Close Universal lessons');
      await preview.waitFor();
    }

    async function typeOneFittingPreview(){
      const track=view('Study track');
      await click('Study track');
      await click('Type I',track);
      const stop=page.locator('[data-path-stop="small-access"]');
      const preview=stop.locator('svg[data-access-fitting="closed"]');
      await preview.getByText('Fitting closes at disconnect',{exact:true}).waitFor();
      assert.equal(await preview.locator('.kelvin-mission-reveal').count(),0,'Trail art remains static');
      await button(/^Type I lesson 4:/,stop).tap();
      const lesson=view('Types I–III lessons');
      const diagram=lesson.getByRole('img',{name:'Two parts of a disconnected hose fitting'});
      assert.equal(await diagram.getAttribute('data-access-fitting'),'open');
      await button('See what closes',lesson).press('Enter');
      assert.equal(await diagram.getAttribute('data-access-fitting'),'closed');
      await lesson.getByText('Fitting closes',{exact:true}).waitFor();
      await lesson.getByText(/this fitting closes, either on its own or manually/).waitFor();
      await fit(lesson,'Type I fitting and preview');
      await close(lesson,'Close Universal lessons');
      await preview.waitFor();
    }

    async function typeOneNameplate(){
      const lesson=view('Types I–III lessons');
      const track=view('Study track');
      await click('Study track');
      await click('Type I',track);
      const stop=page.locator('[data-path-stop="small-safety"]');
      const art=stop.locator('.kelvin-path-story-art svg:has([data-nameplate-preview])');
      await art.waitFor();
      assert.deepEqual(await art.locator('text').allTextContents(),['ID','Refrigerant','Appliance','Nameplate']);
      assert.equal(await art.locator('animate,animateMotion,a,[tabindex]').count(),0);
      assert(await art.evaluate(svg=>{
        const parts=svg.querySelector('[data-nameplate-preview]').getBBox();
        const field=svg.querySelector('[data-nameplate-field]').getBBox();
        const [a,b]=[...svg.querySelectorAll('text')].slice(-2).map(t=>t.getBBox());
        return Math.abs(parts.x+parts.width/2-svg.viewBox.baseVal.width/2)<=5 &&
          a.x+a.width<b.x && Math.min(a.y,b.y)>parts.y+parts.height &&
          field.x>=174 && field.x+field.width<=278;
      }), 'Nameplate field and appliance are centered with distinct readable labels');
      await button(/^Type I lesson [0-9]+: Read the label first/,stop).tap();
      await click('Compare the nameplates',lesson);
      const mark=lesson.getByRole('figure',{name:'Example A3 warning label'});
      await mark.getByText('A3 · Highly flammable').waitFor();
      await lesson.getByText(/That listing doesn’t allow a retrofit/).waitFor();
      await fit(lesson,'Type I warning label');
      const opener=button('Check a refrigerant swap',lesson);
      await opener.focus();await opener.press('Enter');
      const transfer=view('Check a refrigerant swap');
      await click('Yes, because a similar new freezer uses it.',transfer);
      await transfer.getByRole('status').filter({hasText:/Not quite/}).waitFor();
      await click('No. The older freezer was designed for a different refrigerant.',transfer);
      await transfer.getByRole('status').filter({hasText:/Right/}).waitFor();
      await fit(transfer,'Type I refrigerant swap');await close(transfer);
      await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Check a refrigerant swap');
      await click('Why heat still matters',lesson);
      const heat=view('Why heat still matters');
      await heat.getByRole('heading',{name:'Not flammable doesn’t mean safe to heat'}).waitFor();
      await fit(heat,'Type I heat example');await close(heat);
      await close(lesson,'Close Universal lessons');
    }

    async function typeTwoClassification(){
      const lesson=view('Types I–III lessons');
      await launch('Types I–III and Universal','Types I–III lessons');
      await click(/^Type II ·/,lesson);
      await click(/^A top-up isn’t a fix/,lesson);
      await click('Investigate for a leak',lesson);
      const opener=button('Which job sets the threshold?',lesson);
      await opener.focus();await opener.press('Enter');
      const mixed=view('Which job sets the threshold?');
      await mixed.getByText(/60% of its operating capacity/).waitFor();
      await click('10% · Comfort cooling',mixed);
      await mixed.getByRole('status').filter({hasText:/Not quite/}).waitFor();
      await click('30% · Industrial process refrigeration',mixed);
      await mixed.getByRole('status').filter({hasText:/Right/}).waitFor();
      await fit(mixed,'Type II mixed-use threshold');await close(mixed);
      await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Which job sets the threshold?');
      await click('Back to section',lesson);
      await click(/^Know what full means/,lesson);
      await click(/^Documented full charge/,lesson);
      await click('How full charge is determined',lesson);
      const charge=view('How full charge is determined');
      await charge.getByRole('figure',{name:'Example rooftop equipment nameplate'}).getByText('R-32').waitFor();
      await charge.getByText(/factory charge alone may not be the full charge/).waitFor();
      await fit(charge,'Type II equipment nameplate');await close(charge);
      await close(lesson,'Close Universal lessons');
    }

    async function typeTwoInspections(){
      const lesson=view('Types I–III lessons');
      await launch('Types I–III and Universal','Types I–III lessons');
      await click(/^Type II ·/,lesson);
      await click(/^Make the repair count/,lesson);
      await lesson.getByText(/Verification checks the repaired leak/).waitFor();
      const ticket=lesson.getByRole('region',{name:'Service ticket',exact:true});
      const choices=lesson.getByRole('group',{name:'Explore how to finish the job'});
      await ticket.getByRole('heading',{name:'Retail rack: first test passed',exact:true}).waitFor();
      const firstScreen=await choices.evaluate(el=>{
        const scroll=el.closest('[data-kelvin-sheet-scroll]').getBoundingClientRect();
        return [...el.querySelectorAll('button')].every(b=>{
          const box=b.getBoundingClientRect();
          return box.bottom<=scroll.bottom&&box.top>=scroll.top&&box.width>=44&&box.height>=44;
        });
      });
      assert.ok(firstScreen,'Both repair choices fit above the footer');
      await click('Close ticket after the first test',lesson);
      const nudge=lesson.getByRole('status').filter({hasText:/Keep the ticket open/});
      assert.ok(await nudge.getByText('Keep the ticket open.',{exact:true}).evaluate(el=>el.getBoundingClientRect().top < el.closest('[data-kelvin-sheet-scroll]').getBoundingClientRect().bottom), 'Touch reveal brings the answer cue into view');
      await button('Try the ticket again',lesson).press('Enter');
      await page.waitForFunction(()=>document.activeElement?.textContent==='Retail rack: first test passed');

      await button('Follow up and record the result',lesson).press('Enter');
      await page.waitForFunction(()=>document.activeElement?.getAttribute('role')==='status');
      const explanation=lesson.getByRole('status').filter({hasText:/Right. Follow up./});
      assert.ok(await explanation.evaluate(el=>Boolean(el.compareDocumentPosition(el.closest('[data-kelvin-sheet-scroll]').querySelector('[aria-label="Service ticket"]')) & Node.DOCUMENT_POSITION_FOLLOWING)));
      assert.equal(await ticket.getByText('Follow-up verification',{exact:true}).count(),1);
      const title='Put the next inspection on the calendar';
      const opener=button(title,lesson);
      await opener.focus();await opener.press('Enter');
      const sheet=view(title);
      await sheet.getByRole('heading',{name:'Every three months',exact:true}).waitFor();
      assert.equal(await sheet.locator('dl[aria-label="Inspection schedules by appliance"] > div').count(),3);
      assert.equal(await sheet.getAttribute('data-fade-edges'),'true');
      await sheet.getByText(/exactly 500 lb/).waitFor();
      await click('Every three months',sheet);
      await sheet.getByRole('status').filter({hasText:/Not quite/}).waitFor();
      await click('Once per calendar year',sheet);
      await sheet.getByRole('status').filter({hasText:/Right/}).waitFor();
      await fit(sheet,'Type II leak inspection calendar');await close(sheet);
      await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Put the next inspection on the calendar');
      await close(lesson,'Close Universal lessons');
    }

    async function typeTwoRecords(){
      const lesson=view('Types I–III lessons');
      await launch('Types I–III and Universal','Types I–III lessons');
      await click(/^Type II ·/,lesson);
      await click(/^Make the repair count/,lesson);
      const followUp=button('Follow up and record the result',lesson);
      const feedback=lesson.getByRole('status').filter({hasText:/keep both records for at least three years/});
      // The earlier verification scenario can leave the worked ticket open.
      await followUp.or(feedback).first().waitFor();
      if (await followUp.isVisible()) await followUp.tap();
      await feedback.waitFor();
      const title='Who keeps the repair records?';
      const opener=button(title,lesson);
      await opener.focus();await opener.press('Enter');
      const sheet=view(title);
      await sheet.getByRole('heading',{name:'The owner or operator keeps them'}).waitFor();
      assert.equal(await sheet.locator('dl[aria-label="Records to keep"] > div').count(),2);
      await sheet.getByRole('region',{name:'Worked leak records example'}).getByText(/when each service ends/).waitFor();
      await click('Yes. Three years have passed.',sheet);
      await sheet.getByRole('status').filter({hasText:/Not quite/}).waitFor();
      await click('No. Keep it until three years after retirement.',sheet);
      await sheet.getByRole('status').filter({hasText:/Right/}).waitFor();
      await fit(sheet,'Type II records');await close(sheet);
      await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Who keeps the repair records?');
      await click('Back to section',lesson);
      await click(/^Find the right row/,lesson);
      const row=button(/High pressure, Under 200 lb, 0 inches Hg vacuum/i,lesson);
      const rebound=button('When the needle moves back',lesson);
      await row.or(rebound).first().waitFor();
      if (await row.isVisible()) await row.tap();
      await rebound.tap();
      const recovery=view('When the needle moves back');
      const gaugeReadings=recovery.locator('dl[aria-label="Gauge readings before and after isolation"]');
      await gaugeReadings.waitFor();
      assert.deepEqual(await gaugeReadings.locator('dd').allTextContents(),['10 in. Hg','8 in. Hg']);
      await recovery.getByText(/correct cylinder has enough capacity left/).waitFor();
      await fit(recovery,'Type II recovery preparation');await close(recovery);
      await close(lesson,'Close Universal lessons');
    }

    async function typeTwoCompressor(){
      const lesson=view('Types I–III lessons');
      await launch('Types I–III and Universal','Types I–III lessons');
      await click(/^Type II ·/,lesson);
      await click(/^Find the right row/,lesson);
      const row=button(/High pressure, Under 200 lb, 0 inches Hg vacuum/i,lesson);
      const rebound=button('When the needle moves back',lesson);
      await row.or(rebound).first().waitFor();
      if (await row.isVisible()) await row.tap();
      await rebound.tap();
      const recovery=view('When the needle moves back');
      await recovery.getByText(/cooler receiving cylinder can have lower pressure/).waitFor();
      await fit(recovery,'Type II pressure difference');await close(recovery);
      const title='Why warm the oil?';
      const opener=button(title,lesson);
      await opener.focus();await opener.press('Enter');
      const sheet=view(title);
      await sheet.getByRole('region',{name:'Worked crankcase heater example'}).getByText(/called refrigerant migration/).waitFor();
      await click('The suction accumulator',sheet);
      await sheet.getByRole('status').filter({hasText:/Not quite/}).waitFor();
      await click('The crankcase heater',sheet);
      await sheet.getByRole('status').filter({hasText:/Right/}).waitFor();
      await fit(sheet,'Type II crankcase heater');await close(sheet);
      await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Why warm the oil?');
      await close(lesson,'Close Universal lessons');
    }

    async function typeTwoRecoveryLookupPreview(){
      const track=view('Study track');
      await click('Study track');
      await click('Type II',track);
      const stop=page.locator('[data-path-stop="type2-recover"]');
      const art=stop.locator('.kelvin-path-story-art svg');
      await art.waitFor();
      assert.deepEqual(await art.locator('text').allTextContents(),['Machine date','Pressure class','Full charge']);
      assert.equal(await art.locator('animateMotion,[tabindex],a').count(),0);
      assert(await art.evaluate(svg=>{
        const [date, pressure, charge]=[...svg.querySelectorAll('text')].map(t=>t.getBBox());
        return date.x>=133 && date.x+date.width<=223 && date.y+date.height<46
          && pressure.x>=47 && pressure.x+pressure.width<151
          && charge.x>151 && charge.x+charge.width<285;
      }), 'Preview labels stay in their own cells');
      await button(/^Type II lesson \d+: Find the right row/,stop).tap();
      const lesson=view('Types I–III lessons');
      await lesson.getByRole('heading',{name:'Follow the worked row'}).waitFor();
      await lesson.getByText(/modern-machine column because the equipment was made in 2020/).waitFor();
      await button(/High pressure, Under 200 lb, 0 inches Hg vacuum/i,lesson).press('Enter');
      const feedback=lesson.getByRole('status').filter({hasText:/does not mean skip recovery/});
      await feedback.waitFor();
      assert(await feedback.evaluate(el=>el===document.activeElement));
      await click('Compare recovery machine dates',lesson);
      const reference=view('Compare recovery machine dates');
      await reference.getByRole('table',{name:'Standard targets · inches Hg vacuum'}).waitFor();
      await click('Before cutoff',reference);
      await fit(reference,'Type II recovery machine date reference');await close(reference);
      await click('Try the table again',lesson);
      await fit(lesson,'Type II worked table');
      await close(lesson,'Close Universal lessons');
      await art.waitFor();
    }

    async function typeTwoSnapPreview(){
      const track=view('Study track');
      await click('Study track');
      await click('Type II',track);
      const stop=page.locator('[data-path-stop="type2-snap"]');
      const art=stop.locator('.kelvin-path-story-art > svg:has([data-snap-preview-orders])');
      await art.waitFor();
      assert.deepEqual(await art.locator('text').allTextContents(),['Same end use','New unit','Retrofit']);
      assert.deepEqual(await art.locator('[data-snap-order]').evaluateAll(els=>els.map(el=>el.dataset.snapOrder)),['new','retrofit']);
      assert.equal(await art.locator('animate,animateMotion,a,[tabindex]').count(),0);
      assert(await art.evaluate(svg=>{
        // Measure the SVG layout independently of the Path’s entry perspective.
        const objects=svg.querySelector('[data-snap-preview-orders]').getBBox();
        const {width}=svg.viewBox.baseVal;
        const [title,a,b]=[...svg.querySelectorAll('text')].map(t=>t.getBBox());
        return Math.abs(objects.x+objects.width/2-width/2)<=4 &&
          a.x>=0 && b.x+b.width<=width && a.x+a.width+1<=b.x &&
          title.y+title.height<objects.y && Math.min(a.y,b.y)>objects.y+objects.height;
      }), 'Both work orders are centered and the labels clear the drawings');
      await button(/^Type II lesson [0-9]+: New unit or retrofit/,stop).tap();
      const lesson=view('Types I–III lessons');
      const retrofit=button(/Existing R-410A AC, proposed conversion/,lesson);
      await retrofit.waitFor();
      await retrofit.press('Enter');
      const first=lesson.getByRole('status').filter({hasText:/Not covered by the listing/});
      await first.getByText(/Similar pressures don’t change that/).waitFor();
      assert(await first.evaluate(el=>el===document.activeElement));
      await button(/New AC designed for R-454B/,lesson).tap();
      await lesson.getByRole('status').getByText(/subject to use conditions/).waitFor();
      await fit(lesson,'Type II work orders');
      await close(lesson,'Close Universal lessons');
      await art.waitFor();
    }

    async function typeTwoLeakPreview(){
      const track=view('Study track');
      await click('Study track');
      await click('Type II',track);
      const stop=page.locator('[data-path-stop="type2-leak"]');
      const art=stop.locator('.kelvin-path-story-art svg:has([data-leak-history-plot])');
      await art.waitFor();
      assert.deepEqual(await art.locator('text').allTextContents(),[
        'Refrigerant remaining','Top-ups','Illustration, not a measured rate','Time →',
      ]);
      assert.equal(await art.locator('[data-leak-history-topups] circle').count(),2);
      assert.equal(await art.locator('[data-leak-history-repair],.kelvin-mission-reveal,animateMotion,a,[tabindex]').count(),0);
      assert(await art.evaluate(svg=>{
        const plot=svg.querySelector('[data-leak-history-plot]').getBoundingClientRect();
        const frame=svg.closest('.kelvin-path-story-art').getBoundingClientRect();
        const [a,b,c,d]=[...svg.querySelectorAll('text')].map(t=>t.getBoundingClientRect());
        return Math.abs(plot.left+plot.width/2-frame.left-frame.width/2)<=4 &&
          a.left>=frame.left && d.right<=frame.right && a.right+1<=b.left &&
          c.right+1<=d.left && Math.max(a.bottom,b.bottom)<plot.top &&
          Math.min(c.top,d.top)>plot.bottom;
      }), 'The chart is centered and its top/bottom labels clear the trace');
      await button(/^Type II lesson [0-9]+: A top-up isn.t a fix/,stop).tap();
      const lesson=view('Types I–III lessons');
      const pick=button('Investigate for a leak',lesson);
      await pick.waitFor();
      await lesson.getByText(/a clue to investigate for a leak, not proof/i).waitFor();
      assert.equal(await lesson.locator('[data-leak-history-repair]').count(),0);
      await pick.press('Enter');
      const result=lesson.getByRole('status').filter({hasText:/clue, not proof/});
      await result.waitFor();
      assert(await result.evaluate(el=>el===document.activeElement));
      assert.equal(await lesson.locator('[data-leak-history-repair]').count(),1);
      await button('Try the diagnosis again',lesson).press('Enter');
      await pick.waitFor();
      await fit(lesson,'Type II repeat top-ups');
      await close(lesson,'Close Universal lessons');
      await art.waitFor();
    }

    async function typeTwoChargePreview(){
      const track=view('Study track');
      await click('Study track');
      await click('Type II',track);
      const stop=page.locator('[data-path-stop="type2-charge"]');
      const art=stop.locator('.kelvin-path-story-art svg:has([data-charge-preview-objects])');
      await art.waitFor();
      assert.deepEqual(await art.locator('text').allTextContents(),['Full charge','Added today']);
      assert.deepEqual(await art.locator('[data-charge-kind]').evaluateAll(els=>els.map(el=>el.dataset.chargeKind)),['full','added']);
      assert.equal(await art.locator('animate,animateMotion,a,[tabindex]').count(),0);
      assert(await art.evaluate(svg=>{
        const objects=svg.querySelector('[data-charge-preview-objects]').getBoundingClientRect();
        const frame=svg.closest('.kelvin-path-story-art').getBoundingClientRect();
        const [a,b]=[...svg.querySelectorAll('text')].map(t=>t.getBoundingClientRect());
        return Math.abs(objects.left+objects.width/2-frame.left-frame.width/2)<=4 &&
          a.left>=frame.left && b.right<=frame.right && a.right+1<=b.left &&
          Math.min(a.top,b.top)>objects.bottom;
      }), 'Full-charge unit and refill ticket are centered with clear labels');
      await button(/^Type II lesson [0-9]+: Know what full means/,stop).tap();
      const lesson=view('Types I–III lessons');
      const pick=button(/^Documented full charge/,lesson);
      await pick.waitFor();
      await lesson.getByText(/normally holds 80 lb.*refill added 6 lb/).waitFor();
      await pick.press('Enter');
      await lesson.getByText('7.5%',{exact:true}).waitFor();
      const result=lesson.getByRole('status').filter({hasText:/not the annual leak rate/});
      await result.waitFor();
      assert(await result.evaluate(el=>el===document.activeElement));
      await button('Try the comparison again',lesson).press('Enter');
      await pick.waitFor();
      await fit(lesson,'Type II full charge and refill');
      await close(lesson,'Close Universal lessons');
      await art.waitFor();
    }

    async function typeTwoIsolationPreview(){
      const track=view('Study track');
      await click('Study track');
      await click('Type II',track);
      const stop=page.locator('[data-path-stop="type2-exceptions"]');
      const art=stop.locator('.kelvin-path-story-art svg:has([data-isolation-split])');
      await art.waitFor();
      assert.deepEqual(await art.locator('text').allTextContents(),['Leaking part','Nonleaking part']);
      assert.equal(await art.locator('.kelvin-mission-reveal,animateMotion,a,[tabindex]').count(),0);
      assert(await art.evaluate(svg=>{
        const box=svg.querySelector('[data-isolation-circuit]').getBoundingClientRect();
        const frame=svg.closest('.kelvin-path-story-art').getBoundingClientRect();
        const [a,b]=[...svg.querySelectorAll('text')].map(t=>t.getBoundingClientRect());
        return Math.abs(box.left+box.width/2-frame.left-frame.width/2)<=4 &&
          a.left>=frame.left && b.right<=frame.right && a.right+1<=b.left &&
          Math.min(a.top,b.top)>box.bottom;
      }), 'Circuit is centered and both labels clear the artwork');
      const opener=button(/^Type II lesson [0-9]+: Separate the leak/,stop);
      await opener.tap();
      const lesson=view('Types I–III lessons');
      await lesson.getByText(/a leak makes the normal recovery target unattainable/i).waitFor();
      const pick=button('Use it only for the leaking part',lesson);
      await pick.press('Enter');
      const result=lesson.getByRole('status').filter({hasText:/nonleaking part still has to meet its normal target/});
      await result.waitFor();
      assert(await result.evaluate(el=>el===document.activeElement));
      await button('Reset the diagram',lesson).press('Enter');
      await pick.waitFor();
      await fit(lesson,'Type II leak-isolation lesson');
      await close(lesson,'Close Universal lessons');
      await art.waitFor();
    }

    async function typeTwoPtPreview(){
      const track=view('Study track');
      await click('Study track');
      await click('Type II',track);
      const stop=page.locator('[data-path-stop="type2-pt"]');
      const art=stop.locator('.kelvin-path-story-art svg:has([data-gauge-chart-clamp-preview])');
      await art.waitFor();
      assert.deepEqual(await art.locator('text').allTextContents(),[
        'Gauge','P/T chart','Pipe clamp','Pressure','Saturation temp.','Pipe temp.',
      ]);
      assert.equal(await art.locator('animateMotion,a,[tabindex]').count(),0);
      assert(await art.evaluate(svg=>{
        const object=svg.querySelector('[data-lookup-objects]').getBoundingClientRect();
        const frame=svg.closest('.kelvin-path-story-art').getBoundingClientRect();
        const labels=[...svg.querySelectorAll('text')].map(t=>t.getBoundingClientRect());
        return Math.abs((object.left+object.width/2)-(frame.left+frame.width/2))<=4
          && object.width/frame.width>=.6
          && labels.every((a,i)=>labels.slice(i+1).every(b=>a.right+1<=b.left||b.right+1<=a.left||a.bottom<=b.top||b.bottom<=a.top));
      }), 'The instruments occupy the centered stage and their labels do not overlap');
      await button(/^Type II lesson \d+: Gauge, chart, or thermometer/,stop).tap();
      const lesson=view('Types I–III lessons');
      await lesson.getByRole('heading',{name:'Read the gauge, then the chart'}).waitFor();
      const table=lesson.getByRole('table',{name:'ESCO 2026 P/T chart · selected rows'});
      const chartKey=button(`${TYPE_II_PT_EXAMPLE.pressure} psig`,table);
      await chartKey.press('Enter');
      const result=lesson.getByRole('heading',{name:'The pipe is 12°F warmer'});
      await result.waitFor();
      assert(await result.evaluate(el=>el===document.activeElement));
      await lesson.getByText(/Use pressure and pipe temperature from the same spot.*not whether it needs more refrigerant/).waitFor();
      await fit(lesson,'Type II gauge, chart, and clamp');
      await close(lesson,'Close Universal lessons');
      await art.waitFor();
    }

    async function typeTwoVesselPreview(){
      const track=view('Study track');
      await click('Study track');
      await click('Type II',track);
      const stop=page.locator('[data-path-stop="type2-components"]');
      const art=stop.locator('.kelvin-path-story-art svg');
      await art.waitFor();
      assert.deepEqual(await art.locator('[data-vessel-kind]').evaluateAll(els=>els.map(el=>el.dataset.vesselKind)),['receiver','accumulator']);
      assert.deepEqual(await art.locator('text').allTextContents(),['Receiver','Accumulator','Liquid line','Suction line']);
      await button(/^Type II lesson 6:/,stop).tap();
      const lesson=view('Types I–III lessons');
      const line=button('Evaporator → compressor',lesson);
      await line.waitFor();
      assert.equal(await line.locator('[data-vessel-kind="accumulator"]').count(),1);
      await line.press('Enter');
      await lesson.getByRole('status').getByText(/look for the accumulator/).waitFor();
      await lesson.getByText('Suction accumulator',{exact:true}).waitFor();
      await click('Reset the diagram',lesson);
      await line.waitFor();
      await close(lesson,'Close Universal lessons');
      await art.waitFor();
    }

    async function typeTwoSightGlass(){
      const lesson=view('Types I–III lessons');
      const id=typeRecallId(SIGHT_GLASS_REVIEW.id);
      const recall=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}'),NEXT_DAY_RECALL_KEY);
      const scores=()=>page.evaluate(()=>Object.keys(localStorage).filter(k=>/score|mastery/.test(k)).sort().map(k=>[k,localStorage.getItem(k)]));
      const startScores=await scores();
      await launch('Types I–III and Universal','Types I–III lessons');
      await click(/^Type II ·/,lesson);
      await click(/^Two tanks, two jobs/,lesson);
      await click(/Condenser → metering device/,lesson);
      const title='What do the bubbles mean?';
      const opener=button(title,lesson);
      await opener.focus();await opener.press('Enter');
      const sheet=view(title);
      await sheet.getByRole('region',{name:'Worked sight glass example'}).getByText(/amount of refrigerant hasn’t changed/).waitFor();
      assert.equal((await recall())[id],undefined);
      await click('No. Find what is causing the bubbles.',sheet);
      assert.equal((await recall())[id],undefined,'A correct example does not queue a miss');
      await click('Yes. Dry bubbles mean a low charge.',sheet);
      await page.waitForFunction(({ key, id }) => Boolean(JSON.parse(localStorage.getItem(key)||'{}')[id]),{key:NEXT_DAY_RECALL_KEY,id});
      const record=(await recall())[id];
      assert.equal(record.used,0);
      await sheet.getByRole('status').filter({hasText:/Not quite/}).waitFor();
      await click('No. Find what is causing the bubbles.',sheet);
      await sheet.getByRole('status').filter({hasText:/Right/}).waitFor();
      await fit(sheet,'Type II sight glass');await close(sheet);
      await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='What do the bubbles mean?');
      await close(lesson,'Close Universal lessons');

      const openStudy=async()=>{await click('Study menu');await click(/^My Study/,view('Study menu'));await view('My Study').waitFor();};
      await openStudy();
      const study=view('My Study');
      assert.equal(await button(/^Memory checks/,study).count(),0,'The new review is not due on the same day');
      await close(study);
      const simulatedOlder=recordRecallMiss({},id,record.at-2*86400000)[id];
      await page.evaluate(({ key, id, earlier })=>{
        const data=JSON.parse(localStorage.getItem(key)); data[id]=earlier; localStorage.setItem(key,JSON.stringify(data));
      },{key:NEXT_DAY_RECALL_KEY,id,earlier:simulatedOlder});
      await page.reload();
      await insets();
      await openStudy();
      await click(/^Memory checks/,study);
      const list=view('Memory checks');
      await click('Read both sight-glass clues · Type II',list);
      const review=view('Memory check');
      await review.getByRole('heading',{name:SIGHT_GLASS_REVIEW.check.prompt,exact:true}).waitFor();
      await click(SIGHT_GLASS_REVIEW.check.wrong,review);
      await review.getByRole('status').getByText(/bubble-free view/).waitFor();
      await click('Review this topic',review);
      const teaching=view('Review topic');
      await teaching.getByRole('heading',{name:'Read both sight-glass clues',exact:true}).waitFor();
      await teaching.getByText(/indicator against its own wet/).waitFor();
      await fit(teaching,'Sight-glass targeted memory lesson');
      await click('Back to memory check result',teaching);
      await click('Done',review);
      await study.waitFor();
      assert.equal((await recall())[id].used,1,'The unseen item was consumed');
      assert.deepEqual(await scores(),startScores,'Unscored review leaves mastery and assessment scores untouched');
    }

    async function typeThreePurge(){
      const track=view('Study track');
      await click('Study track');
      await click('Type III',track);
      const stop=page.locator('[data-path-stop="type3-purge"]');
      const preview=stop.locator('.kelvin-path-story-art svg');
      await preview.waitFor();
      assert.deepEqual(await preview.locator('text').allTextContents(),['Room air','Lower pressure','Purge']);
      assert.equal(await preview.locator('path[marker-end]').count(),2);
      assert.equal(await preview.locator('animateMotion,.kelvin-mission-reveal').count(),0);
      assert(await preview.evaluate(svg => {
        const b=svg.viewBox.baseVal;
        const boxes=[...svg.querySelectorAll('text')].map(el=>el.getBBox());
        return boxes.every((v,i)=>v.x>=b.x && v.y>=b.y && v.x+v.width<=b.x+b.width && v.y+v.height<=b.y+b.height
          && boxes.slice(i+1).every(w=>v.x+v.width < w.x || w.x+w.width < v.x || v.y+v.height < w.y || w.y+w.height < v.y));
      }),'Preview labels stay within the diagram and do not overlap');
      await click(/^Type III lesson 1:/);
      const lesson=view('Types I–III lessons');
      const example=lesson.getByRole('region',{name:'When the room pushes in'});
      await example.locator('[data-study-art-light]').waitFor();
      assert(await example.locator('[data-study-art-light]').evaluate(el=>el.previousElementSibling?.tagName==='H3'),'Chiller art follows the lead directly');
      assert.deepEqual(await example.locator('[data-study-art-light] svg text').allTextContents(),['Room air','Lower pressure','Purge']);
      assert.equal(await example.locator('[data-study-art-light] svg path[marker-end]').count(),2);
      assert.equal(await example.locator('[data-study-art-light] svg animateMotion').count(),2);
      await example.getByText(/refrigerant turns back into liquid, while air stays a gas/).waitFor();
      await example.getByText(/sends the separated liquid back into the chiller/).waitFor();
      assert(await button('Try a quick check',lesson).isDisabled());
      await button('From the room into the chiller',lesson).press('Enter');
      await lesson.getByRole('status').filter({hasText:/Air moves toward the lower pressure inside/}).waitFor();
      await fit(lesson,'Type III purge');
      const title='Plan to retrofit or retire';
      await click(title,lesson);
      const exampleSheet=view(title);
      await exampleSheet.getByRole('region',{name:'Worked chiller retirement example'}).getByText(/written plan within 30 days/).waitFor();
      await click('Yes, any exempt refrigerant qualifies',exampleSheet);
      await exampleSheet.getByRole('status').filter({hasText:/Not quite/}).waitFor();
      await click('No, this automatic extension is for retirement',exampleSheet);
      await exampleSheet.getByRole('status').filter({hasText:/Right/}).waitFor();
      await fit(exampleSheet,'Type III retirement');
      await close(exampleSheet);
      await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Plan to retrofit or retire');
      const alarmTitle='What the room alarm means';
      await click(alarmTitle,lesson);
      const alarm=view(alarmTitle);
      await alarm.getByRole('heading',{name:'The room alarm takes priority'}).waitFor();
      await alarm.getByRole('region',{name:'Worked chiller alarm example'}).getByText(/A1; R-123 is B1/).waitFor();
      await click('Enter because the purge log is normal',alarm);
      await alarm.getByRole('status').filter({hasText:/Not quite/}).waitFor();
      await click('Stay out and follow the alarm procedure',alarm);
      await alarm.getByRole('status').filter({hasText:/Right/}).waitFor();
      await fit(alarm,'Type III room alarm');
      await close(alarm);
      await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='What the room alarm means');
      await close(lesson,'Close Universal lessons');
    }

    async function typeThreeChartRecall(){
      const lesson=view('Types I–III lessons');
      const {id: topic, title, check}=CHILLER_CHART_REVIEW;
      const id=typeRecallId(topic), legacy=typeRecallId('type3-recover');
      const recall=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}'),NEXT_DAY_RECALL_KEY);
      const scores=()=>page.evaluate(()=>Object.keys(localStorage).filter(k=>/score|mastery/.test(k)).sort().map(k=>[k,localStorage.getItem(k)]));
      const startScores=await scores();
      await launch('Types I–III and Universal','Types I–III lessons');
      await click(/^Type III ·/,lesson);
      await click(/^Twenty-five on which scale/,lesson);
      await click('Recover the remaining vapor to the target',lesson);
      const chartTitle='Read the R-123 chart';
      await button(chartTitle,lesson).press('Enter');
      const sheet=view(chartTitle);
      const chart=sheet.getByRole('table');
      await chart.getByRole('columnheader',{name:'Temperature',exact:true}).waitFor();
      for (const text of ['80°F','85°F','1.2 Hg','0.9']) await chart.getByText(text,{exact:true}).waitFor();
      await page.evaluate(()=>document.fonts.ready);
      assert(await chart.evaluate(el=>{
        const reading=el.closest('.kelvin-choice-sheet-body').getBoundingClientRect();
        const box=el.getBoundingClientRect();
        return box.left>=reading.left && box.right<=reading.right+1 &&
          [...el.querySelectorAll('th,td')].every(cell=>cell.scrollWidth<=cell.clientWidth+1);
      }), 'R-123 table headings and readings fit the sheet at the current text size');
      await fit(sheet,'Type III chart before selection');
      await click('0.9 psig',sheet);
      await sheet.getByRole('status').filter({hasText:/Right/}).waitFor();
      assert.equal((await recall())[id],undefined);
      await click('0.9 in Hg vacuum',sheet);
      await page.waitForFunction(({key,id})=>Boolean(JSON.parse(localStorage.getItem(key)||'{}')[id]),{key:NEXT_DAY_RECALL_KEY,id});
      const record=(await recall())[id];
      assert.equal(record.used,0);
      assert.equal((await recall())[legacy],undefined,'The chart miss does not replace the units review');
      await sheet.getByRole('status').filter({hasText:/Not quite/}).waitFor();
      await fit(sheet,'Type III chart interpretation');
      await close(sheet);
      await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Read the R-123 chart');
      await close(lesson,'Close Universal lessons');
      const study=view('My Study');
      const openStudy=async()=>{
        await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
        await click('Study menu');await click(/^My Study/,view('Study menu'));await study.waitFor();
      };
      await openStudy();
      assert.equal(await button(/^Memory checks/,study).count(),0,'The new review is not due the same day');
      await close(study);
      await page.evaluate(({key,id,earlier})=>{
        const data=JSON.parse(localStorage.getItem(key));data[id]=earlier;localStorage.setItem(key,JSON.stringify(data));
      },{key:NEXT_DAY_RECALL_KEY,id,earlier:recordRecallMiss({},id,record.at-2*86400000)[id]});
      await page.reload();await insets();
      await openStudy();
      await click(/^Memory checks/,study);
      await click(title+' · Type III',view('Memory checks'));
      const review=view('Memory check');
      await review.getByRole('heading',{name:check.prompt,exact:true}).waitFor();
      await click(check.wrong,review);
      await review.getByRole('status').getByText(/25 mm Hg absolute/).waitFor();
      await click('Review this topic',review);
      const teaching=view('Review topic');
      await teaching.getByRole('heading',{name:title,exact:true}).waitFor();
      await teaching.getByText(/EPA evacuation table answers a different question/).waitFor();
      await fit(teaching,'Chart or recovery rule teaching');
      await click('Back to memory check result',teaching);
      await click('Done',review);
      await study.waitFor();
      assert.equal((await recall())[id].used,1);
      assert.deepEqual(await scores(),startScores,'This recall leaves mastery and scores unchanged');
    }

    async function typeThreeOilPreview(){
      const track=view('Study track');
      await click('Study track');
      await click('Type III',track);
      const stop=page.locator('[data-path-stop="type3-oil"]');
      const art=stop.locator('.kelvin-path-story-art svg');
      await art.waitFor();
      assert.deepEqual(await art.locator('text').allTextContents(),['Oil','Vapor']);
      assert.equal(await art.locator('animateMotion').count(),0,'Trail previews are static');
      const entry=button(/^Type III lesson 5:/,stop);
      await entry.tap();
      const lesson=view('Types I–III lessons');
      await lesson.getByRole('heading',{name:'The reading can climb again'}).waitFor();
      const example=lesson.locator('[data-study-art-light] svg').first();
      assert.deepEqual(await example.locator('text').allTextContents(),['Oil','Vapor']);
      await close(lesson,'Close Universal lessons');
      await art.waitFor();
    }

    async function typeThreeOilFeedback(){
      const lesson=view('Types I–III lessons');
      await launch('Types I–III and Universal','Types I–III lessons');
      await click(/^Type III ·/,lesson);
      await click(/^Gas hides in oil/,lesson);
      const heading=lesson.getByRole('heading',{name:'The reading can climb again'});
      await heading.waitFor();
      await heading.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
      const withinSheet=node=>node.evaluate(el=>{
        const scroller=el.closest('[data-kelvin-sheet-scroll]');
        const r=el.getBoundingClientRect(), s=scroller.getBoundingClientRect();
        return r.top>=s.top+8 && r.bottom<s.bottom-12;
      });
      const status=lesson.getByRole('status');
      await click('Water flowing through the separate tubes',lesson);
      const outcome=status.getByText('Not quite. Oil can release refrigerant.',{exact:true});
      await outcome.waitFor();
      assert(await withinSheet(outcome),'Touch answer puts the whole result cue above the footer');
      assert.equal(await status.evaluate(el=>el.closest('[data-kelvin-sheet-scroll]').scrollTop),0);
      assert(await status.evaluate(el=>{
        const art=el.parentElement.querySelector('[data-study-art-light]');
        return Boolean(el.compareDocumentPosition(art)&Node.DOCUMENT_POSITION_FOLLOWING);
      }),'The same artwork follows the immediate feedback');
      await status.getByText(/Recheck the endpoint before opening/).waitFor();
      await lesson.getByText(/separate ceiling of 5 psig/).waitFor();
      await button('Predict again',lesson).press('Enter');
      const question=lesson.getByText('Where could that extra vapor be coming from?',{exact:true});
      await question.waitFor();
      assert(await question.evaluate(el=>el===document.activeElement),'Keyboard retry focuses the prompt');
      assert(await withinSheet(question),'The retry prompt stays above the footer');
      await button('Refrigerant that was dissolved in the oil',lesson).press('Enter');
      const right=status.getByText('Right. Oil can release refrigerant.',{exact:true});
      await right.waitFor();
      assert(await status.evaluate(el=>el===document.activeElement),'The reveal hands off keyboard focus to the result');
      assert(await withinSheet(right));
      await fit(lesson,'Type III oil prediction feedback');
      await click('Back to section',lesson);
      await click(/^Cold enough to freeze/,lesson);
      await click('From the tube water into the boiling refrigerant',lesson);
      const freeze=status.getByText('Right. Heat leaves the water.',{exact:true});
      await freeze.waitFor();
      assert(await withinSheet(freeze),'The adjacent freeze lesson uses the same result position');
      await close(lesson,'Close Universal lessons');
    }

    async function checkRecoveryAxis(art){
      const tick=art.locator('[data-recovery-tick][data-standard]');
      await tick.waitFor();
      assert.equal(await tick.getAttribute('data-recovery-tick'),'25');
      assert.equal(await tick.locator('text').textContent(),'25 standard');
      assert(await tick.evaluate(el=>el.querySelector('path').getAttribute('d').startsWith('M'+el.querySelector('text').getAttribute('x')+' ')),
        'The emphasized mark and label share the same x-coordinate');
    }
    async function typeThreeFreezePreview(){
      const track=view('Study track');
      await click('Study track');
      await click('Type III',track);
      const stop=page.locator('[data-path-stop="type3-freeze"]');
      const art=stop.locator('.kelvin-path-story-art svg');
      const labels=['Boiling refrigerant','Water in tube','Heat leaves water'];
      await art.waitFor();
      assert.deepEqual(await art.locator('text').allTextContents(),labels);
      const heat=art.locator('path[marker-end]');
      assert.deepEqual(await heat.evaluateAll(paths=>paths.map(p=>p.getAttribute('d'))),['M75 87V57','M237 87V57']);
      assert.equal(await art.locator('animateMotion,.kelvin-mission-reveal').count(),0);
      assert(await art.evaluate(svg=>{
        const box=svg.viewBox.baseVal;
        const labels=[...svg.querySelectorAll('text')].map(el=>el.getBBox());
        return labels.every((r,i)=>r.x>=box.x && r.y>=box.y && r.x+r.width<=box.x+box.width && r.y+r.height<=box.y+box.height
          && labels.slice(i+1).every(s=>r.x+r.width<s.x || s.x+s.width<r.x || r.y+r.height<s.y || s.y+s.height<r.y));
      }));
      await button(/^Type III lesson 3:/,stop).tap();
      const lesson=view('Types I–III lessons');
      const cutaway=lesson.getByRole('region',{name:'Where the cold comes from'}).locator('[data-study-art-light] svg');
      await cutaway.waitFor();
      assert.deepEqual(await cutaway.locator('text').allTextContents(),labels);
      assert.equal(await cutaway.locator('animateMotion').count(),2);
      await button('From the tube water into the boiling refrigerant',lesson).press('Enter');
      await lesson.getByRole('status').getByText('Right. Heat leaves the water.',{exact:true}).waitFor();
      assert(await lesson.getByRole('status').evaluate(el=>el===document.activeElement));
      await button('Predict again',lesson).tap();
      await fit(lesson,'Type III freeze cutaway');
      await close(lesson,'Close Universal lessons');
      await art.waitFor();
    }

    async function typeThreeWarmPreview(){
      const track=view('Study track');
      await click('Study track');
      await click('Type III',track);
      const stop=page.locator('[data-path-stop="type3-warm"]');
      const art=stop.locator('.kelvin-path-story-art svg');
      await art.waitFor();
      assert.deepEqual(await art.locator('text').allTextContents(),['Chiller shell','Pressure can rise']);
      assert.equal(await art.locator('animateMotion,.kelvin-mission-reveal,path[marker-end]').count(),0);
      assert.equal(await art.locator('path[stroke-dasharray]').count(),1);
      assert(await art.evaluate(svg=>{
        const label=[...svg.querySelectorAll('text')].find(el=>el.textContent==='Pressure can rise').getBBox();
        const gauge=svg.querySelector('circle').getBBox();
        return label.x>=0 && label.y>=0 && label.x+label.width<gauge.x;
      }));
      await button(/^Type III lesson \d+: A test can make things worse/,stop).tap();
      const lesson=view('Types I–III lessons');
      const example=lesson.getByRole('region',{name:'Use the chiller’s own limit'});
      await example.getByText(/method and limit for this exact model/).waitFor();
      await example.getByText(/Never use this drawing as a test setup/).waitFor();
      assert.equal(await example.locator('svg animateMotion').count(),3);
      await button('The maker’s approved controlled heating method',lesson).press('Enter');
      await lesson.getByRole('status').getByText('Right. Use the maker’s approved method.',{exact:true}).waitFor();
      assert(await lesson.getByRole('status').evaluate(el=>el===document.activeElement));
      await button('Predict again',lesson).tap();
      await fit(lesson,'Type III leak-test preview and lesson');
      await close(lesson,'Close Universal lessons');
      await art.waitFor();
    }

    async function typeThreeRecoveryPreview(){
      const track=view('Study track');
      await click('Study track');
      await click('Type III',track);
      const stop=page.locator('[data-path-stop="type3-recover"]');
      const art=stop.locator('.kelvin-path-story-art svg');
      await art.waitFor();
      await checkRecoveryAxis(art);
      assert.equal(await art.getByText('mm Hg absolute',{exact:true}).count(),1);
      assert.equal(await art.getByText('30 example',{exact:true}).count(),1);
      assert.equal(await art.locator('animateMotion').count(),0);
      await button(/^Type III lesson 2:/,stop).tap();
      const lesson=view('Types I–III lessons');
      const example=lesson.getByRole('region',{name:'Read the absolute scale'});
      await checkRecoveryAxis(example.locator('[data-study-art-light] svg'));
      await example.getByText(/35 is above the 25 mm Hg absolute target/).waitFor();
      await close(lesson,'Close Universal lessons');
      await art.waitFor();
    }

    async function typeThreeRecovery(){
      const lesson=view('Types I–III lessons');
      await launch('Types I–III and Universal','Types I–III lessons');
      await click(/^Type III ·/,lesson);
      await click(/^Twenty-five on which scale/,lesson);
      const example=lesson.getByRole('region',{name:'Read the absolute scale'});
      await example.locator('[data-study-art-light]').waitFor();
      await example.getByText(/35 is above the 25 mm Hg absolute target/).waitFor();
      await click('Recover the remaining vapor to the target',lesson);
      const openRecovery=button('Which rule fits this job?',lesson);
      await openRecovery.press('Enter');
      const recovery=view('Which rule fits this job?');
      const meters=recovery.locator('dl[aria-label="Readings for the two chiller jobs"]');
      assert.deepEqual(await meters.locator('dd .tabular-nums').allTextContents(),['25 mm Hg absolute','0 psig ceiling']);
      await click('0 psig',recovery);
      await recovery.getByRole('status').filter({hasText:/Not quite/}).waitFor();
      await click('25 mm Hg absolute',recovery);
      await recovery.getByRole('status').filter({hasText:/Right/}).waitFor();
      await fit(recovery,'Type III recovery target distinction');await close(recovery);
      await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Which rule fits this job?');
      await click('Back to section',lesson);
      await click(/^Cold enough to freeze/,lesson);
      const freeze=lesson.getByRole('region',{name:'Where the cold comes from'});
      await freeze.locator('[data-study-art-light]').waitFor();
      await click('From the tube water into the boiling refrigerant',lesson);
      await click('Where the charge goes',lesson);
      const charge=view('Where the charge goes');
      const cues=charge.locator('dl[aria-label="Charging point and order"]');
      await cues.waitFor();
      assert.deepEqual(await cues.locator('dd').allTextContents(),['Evaporator charging valve','Vapor first']);
      await charge.getByRole('heading',{name:'Why the order matters',exact:true}).waitFor();
      assert(await cues.evaluate(el => {
        const bottom=el.closest('dialog').getBoundingClientRect().bottom;
        return Array.from(el.querySelectorAll('dd')).every(dd=>dd.getBoundingClientRect().bottom<bottom-20);
      }), 'Both charging cues appear on the first screen');
      await fit(charge,'Type III charging example');
      await close(charge);
      await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Where the charge goes');
      await close(lesson,'Close Universal lessons');
    }

    async function review(){
      const pools=[EXAM_BANK,...Object.values(ALL_TYPE_PRACTICE)].map((bank,i)=>{
        const priority=i===3 ? bank.filter(q=>q.dom.includes('Purge')&&!q.dom.includes('records')) : [];
        return [...priority,...bank.filter(q=>!priority.includes(q))].slice(0,25);
      });
      const attempt={seed:'release-purge',position:99,ids:pools.map(p=>p.map(q=>q.id)),answers:{},flags:{},submitted:false};
      pools.forEach((p,s)=>p.forEach((q,i)=>{attempt.answers[questionKey(s,q.id)]=s===3&&i<8?q.opts[1]:q.opts[0];}));
      const correction=getUniversalReview(pools,{...attempt,submitted:true});
      assert.equal(correction.topic,'Purge units');
      await page.evaluate(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),{key:UNIVERSAL_KEY,value:attempt});
      await page.reload();await insets();
      await launch('Types I–III and Universal','Universal practice exam');
      const exam=view('Universal practice exam');
      await click('Review and submit',exam);await click('Submit exam',view('Ready to submit?'));
      await exam.getByText('17/25 · Below pass mark',{exact:true}).waitFor();
      await click('Review purge units',exam);
      await click('See where the air goes',view('Review purge units'));
      await click('Try one question',view('Review purge units'));
      await click(correction.opts[0],view('Try one question'));
      await view('Review purge units').getByRole('heading',{name:'You got it this time'}).waitFor();
      await click('Back to results',view('Review purge units'));
      await exam.getByText('17/25 · Below pass mark',{exact:true}).waitFor();
      await click(/^Badges/,exam);
      await view('Practice badges').getByText('Corrected a miss',{exact:true}).waitFor();
      await click('Back to results',view('Practice badges'));
      await close(exam,'Close Universal practice');
    }

    for (const [name,flow] of [
      ['Type II recovery lookup preview',typeTwoRecoveryLookupPreview],
      ['Chapter 1 orientation',chapterOne],
      ['First mission',firstMission],
      ...Object.entries(COURSE_MISSIONS).map(([id,data])=>[id,()=>mission(id,data)]),
      ['Classic match and keypad',classic],
      ['Universal correction',review],
      ['Type I equipment',typeOneRecovery],
      ['Type I recovery preview',typeOneRecoveryPreview],
      ['Type I fitting preview',typeOneFittingPreview],
      ['Type I warning label',typeOneNameplate],
      ['Type II classification',typeTwoClassification],
      ['Type II leak inspections',typeTwoInspections],
      ['Type II records',typeTwoRecords],
      ['Type II compressor',typeTwoCompressor],
      ['Type II vessel preview',typeTwoVesselPreview],
      ['Type II work-order preview',typeTwoSnapPreview],
      ['Type II top-up history preview',typeTwoLeakPreview],
      ['Type II full-charge preview',typeTwoChargePreview],
      ['Type II leak-isolation preview',typeTwoIsolationPreview],
      ['Type II P/T tool preview',typeTwoPtPreview],
      ['Type II sight glass',typeTwoSightGlass],
      ['Type III purge',typeThreePurge],
      ['Type III freeze preview',typeThreeFreezePreview],
      ['Type III warming preview',typeThreeWarmPreview],
      ['Type III recovery preview',typeThreeRecoveryPreview],
      ['Type III recovery',typeThreeRecovery],
      ['Type III oil preview',typeThreeOilPreview],
      ['Type III oil feedback',typeThreeOilFeedback],
      ['Type III chart recall',typeThreeChartRecall],
    ]){
      if (only && !name.startsWith(only)) continue;
      // Maintain isolated route state across failures while keeping real saves.
      try{await flow();console.log(`PASS ${width}px ${name}`);}
      catch(error){issues.push(`${width}px ${name}: ${error.stack}`);console.error(issues.at(-1));await page.goto(origin);await insets();}
    }
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
}
assert.deepEqual(issues,[]);
}finally{await browser.close();}
