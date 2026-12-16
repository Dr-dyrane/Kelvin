import assert from 'node:assert/strict';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';
const { chromium }=await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
const zoom = Number(process.env.KELVIN_OUTLINE_TEXT_ZOOM ?? 150);
assert(zoom >= 100 && zoom <= 200);
const sections=['Type I','Type II','Type III'];
const ids=['small-recover','type2-pt','type3-warm'];
try{
for (const width of [320,390]){
const context=await browser.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,colorScheme:'dark',reducedMotion:width===320?'reduce':'no-preference'});
const page=await context.newPage(); page.setDefaultTimeout(5500);
await page.addInitScript(d=>{
 if(!localStorage.getItem('kelvin_type_lesson_drafts_v41'))localStorage.setItem('kelvin_type_lesson_drafts_v41',JSON.stringify(d));
 if(!localStorage.getItem('kelvin_lesson_drafts_v41'))localStorage.setItem('kelvin_lesson_drafts_v41',JSON.stringify({ch5:{kind:'classic',step:0}}));
},Object.fromEntries(sections.map((section,i)=>[section,{section,lessonId:ids[i],stage:'check'}])));
if(process.env.TINT)await page.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
const btn=(name,scope=page)=>scope.getByRole('button',{name,exact:typeof name==='string'});
const save=async name=>{if(!process.env.TAG)return;await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(370);await page.screenshot({path:`/tmp/k-outline-${process.env.TAG}-${width}-${name.replaceAll(' ','-')}${process.env.TINT?'-contrast':''}.png`});}
await page.goto(process.env.KELVIN_TEST_URL ?? 'http://localhost:4173');
await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${width===320?`font-size:${zoom}% !important;`:''}}`});
await btn('Continue lesson').tap();
const core=page.getByRole('dialog',{name:/Chapter 5/});
await core.waitFor();
await save('core');
await btn('Topics in this unit',core).tap();
const topics=page.getByRole('list',{name:'Unit lessons'});
await topics.waitFor();
const active = topics.getByRole('button', { name: /How cooling works.*Reading now/ });
assert.equal(await active.getAttribute('aria-current'), 'step');
await page.evaluate(()=>document.fonts.ready);
assert.deepEqual(await active.evaluate(el=>{
 const title=el.querySelector('.kelvin-type-row-title');
 const reads=el.querySelector('.kelvin-identity-inline-detail');
 return [title.getBoundingClientRect().width>=140, title.offsetHeight/parseFloat(getComputedStyle(title).lineHeight)<=2.1,
   reads.textContent.includes('Chapter 5'), reads.textContent.includes('Reading now'), el.scrollWidth<=el.clientWidth+1];
}),[true,true,true,true,true],'Current feedback must sit under a readable Core title, without crowding it');
await save('core-outline');
await btn(/^Close/,page.locator('dialog[open]').last()).tap();await topics.waitFor({state:'hidden'});
await btn('Save and close',core).tap();await core.waitFor({state:'detached'});
const type=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
for(const name of sections){
await btn('Study track').tap();
await btn(name,page.getByRole('dialog',{name:'Study track',exact:true})).tap();
await btn('Continue lesson').tap();
await type.getByRole('progressbar',{name:'Lesson steps'}).waitFor();
assert.equal(await type.getByRole('progressbar',{name:'Lesson steps'}).getAttribute('aria-valuenow'),'2');
const current = UNIVERSAL_LESSONS[name].lessons.find(item => item.id === ids[sections.indexOf(name)]);
const checkHeading = type.getByRole('heading', { name: current.title, exact: true });
assert(await checkHeading.evaluate(el => el.scrollWidth <= el.clientWidth + 1 && document.activeElement === el),
  'The saved check should preserve the readable, focused lesson heading');
assert.match(await type.getByRole('progressbar', { name: 'Lesson steps' }).textContent(), new RegExp(name + ' · Step 2 of 2'));
await page.evaluate(() => document.fonts.ready);
await save(name+' check');
const question = type.getByRole('heading', {name: current.prompt, exact: true});
const geometry = await question.evaluate(el => {
 const port = el.closest('[data-kelvin-sheet-scroll]');
 const pane = port.getBoundingClientRect(), prompt = el.getBoundingClientRect();
 return { paneTop:pane.top, paneBottom:pane.bottom, promptTop:prompt.top, promptBottom:prompt.bottom,
   portHeight:port.clientHeight, font:parseFloat(getComputedStyle(el).fontSize) };
});
assert(geometry.promptTop >= geometry.paneTop - 1,'The prompt starts in the reading area');
if (width === 320 && zoom === 200) {
 assert(geometry.font >= 32 && geometry.portHeight >= 320, 'Keep large text and a useful scrollport');
 if (name === 'Type II') {
   const firstAnswer = type.getByRole('button',{name:current.options[0],exact:true});
   await firstAnswer.scrollIntoViewIfNeeded();
   assert(await firstAnswer.evaluate(el=>{
     const row=el.getBoundingClientRect(), pane=el.closest('[data-kelvin-sheet-scroll]').getBoundingClientRect();
     return row.top<pane.bottom && row.bottom>pane.top;
   }), 'The first answer is reachable by scrolling');
 } else assert(geometry.promptBottom <= geometry.paneBottom, 'Read the whole question before scrolling');
} else assert(geometry.promptBottom <= geometry.paneBottom, 'The full question must be visible on entry');
await btn('Back to the explanation',type).tap();
await btn('Back to section',type).tap();
const list=type.getByRole('list',{name:name+' lessons'});
await list.waitFor();await save(name+' outline');
const first = list.getByRole('button').first();
const saved = list.getByRole('button',{name:/Saved/});
await saved.waitFor();
assert.equal(await saved.locator('.kelvin-identity-inline-detail').textContent(),'Saved');
assert(await first.evaluate(el=>{
 const pane=el.closest('[data-kelvin-sheet-scroll]').getBoundingClientRect();
 const row=el.getBoundingClientRect();
 return row.top>=pane.top-1 && row.bottom<=pane.bottom;
}),'The Type outline should show its first row before scrolling');
await saved.press('Enter');
await type.getByRole('progressbar',{name:'Lesson steps'}).waitFor();
assert.equal(await type.getByRole('progressbar',{name:'Lesson steps'}).getAttribute('aria-valuenow'),'1',
  'Selecting a named row still opens its explanation');
console.log(`PASS ${width}px ${name}: first row and saved status readable, row opens explanation`);
await btn('Close Universal lessons',type).tap();await type.waitFor({state:'detached'});
}
await context.close();
}
}finally{await browser.close();}
