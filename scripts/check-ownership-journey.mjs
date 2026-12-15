import assert from 'node:assert/strict';
import { PROFILE_KEY } from '../src/studyHubData.js';
import { AUDIO_CACHE, AUDIO_PACK } from '../src/offlineAudioPack.js';
import { BASICS_PROGRESS_KEY } from '../src/refrigerationBasics.js';

const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
const host=process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const only=process.env.KELVIN_SETTINGS_ONLY;
const fixture={ch2:{ts:Date.now(),mastery:1}};
const issues=[];
try {
for (const width of only ? [320] : [320,390]) {
 const narrow=width===320;
 const context=await browser.newContext({viewport:{width,height:narrow?640:830},isMobile:true,hasTouch:true,
  colorScheme:narrow?'light':'dark',reducedMotion:narrow?'reduce':'no-preference'});
 const page=await context.newPage();
 page.setDefaultTimeout(6500);
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 try {
  await page.goto(host);
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  await page.evaluate(data=>{
   localStorage.setItem('kelvin_mastery_v41',JSON.stringify(data));
   localStorage.setItem('kelvin_saved_v41','["c5_1"]');
  },fixture);
  await page.reload();
  const insets=()=>page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${narrow?'font-size:150% !important;':''}}`});
  await insets();
  const button=(name,scope=page)=>scope.getByRole('button',{name,exact:typeof name==='string'});
  const tap=(name,scope=page)=>button(name,scope).tap();
  const d=name=>page.getByRole('dialog',{name,exact:true});
  const menu=async item=>{
    await tap('Study menu'); await tap(item,d('Study menu'));
  };
  const close=async name=>{
    await button(/^Close/,d(name)).first().tap();await d(name).waitFor({state:'hidden'});
  };
  const fit=async name=>{
    const sheet=d(name);await sheet.waitFor();
    const proof=await sheet.evaluate(el=>{
      const body=el.querySelector('.kelvin-choice-sheet-body');
      return [document.documentElement.scrollWidth-innerWidth,body.scrollWidth-body.clientWidth,el.scrollWidth-el.clientWidth];
    });
    assert(proof.every(n=>n<=1),name+' overflows: '+proof.join(', '));
  };
  const read=key=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const flows={
   Profile: async()=>{
    await menu('Settings');const settings=d('Settings');
    await fit('Settings');
    await settings.getByRole('textbox',{name:/Name/}).fill('Kelvin test learner');
    const date=settings.getByLabel('Exam date (optional)');
    await date.fill('2027-01-12');
    assert.equal((await read(PROFILE_KEY)).examDate,'2027-01-12');
    assert(await date.evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=16),'Date input should remain keyboard-safe');
    await tap('Clear exam date',settings);
    assert.equal((await read(PROFILE_KEY)).examDate,'');
    assert(await date.evaluate(el=>el === document.activeElement),'Clearing the date returns focus to the field');
    await tap('Appearance',settings);
    await fit('Appearance');
    await tap('Dark',d('Appearance'));
    const contrast=d('Appearance').getByRole('switch',{name:'High contrast'});
    await contrast.tap();
    await page.waitForFunction(()=>document.documentElement.dataset.kelvinAppearance==='contrast');
    await contrast.tap();
    await page.waitForFunction(()=>document.documentElement.dataset.kelvinAppearance==='dark');
    await page.keyboard.press('Escape');
    await d('Settings').waitFor();
    await close('Settings');
    await menu('My Study');
    const study=d('My Study');
    await study.getByText('Study plan for Kelvin test learner',{exact:true}).waitFor();
    await fit('My Study');
    assert.deepEqual(await study.evaluate(el=>{
      const next=el.querySelector('[aria-label="Next study session"]');
      const shortcuts=el.querySelector('[aria-label="Study shortcuts"]');
      const gap=shortcuts.getBoundingClientRect().top-next.getBoundingClientRect().bottom;
      return [gap>=23,getComputedStyle(next).backgroundColor,getComputedStyle(shortcuts).backgroundColor];
    }),[true,'rgba(0, 0, 0, 0)','rgba(0, 0, 0, 0)'],'Study groups need a visible section break without stacked cards');
    await tap(/^Progress/,study);await fit('Progress');
    const progress=d('Progress');
    await progress.getByRole('region',{name:'Progress by section'}).getByRole('progressbar',{name:'Core progress'}).waitFor();
    await progress.getByRole('region',{name:'Practice goal'}).getByRole('progressbar',{name:'Three-day practice goal'}).waitFor();
    assert.equal(await d('Progress').getByRole('progressbar',{name:'Core progress'}).getAttribute('aria-valuenow'),'1');
    await close('Progress');
   },
   Reset: async()=>{
    const master='kelvin_mastery_v41';
    const initial=await read(BASICS_PROGRESS_KEY);
    await menu('Settings');
    await tap('Study progress',d('Settings'));
    await tap(/^Replay first visit/,d('Study progress'));
    await tap('Start learning',d('Refrigeration basics'));
    for (const label of ['Next: What heat changes', 'Next: Work out the heat', 'Next: Cooling capacity', 'Try one question']) {
      await tap(label, d('Refrigeration basics'));
    }
    await close('Refrigeration basics');
    assert.deepEqual(await read(BASICS_PROGRESS_KEY),initial,'Replay must not change real Basics progress');
    assert.deepEqual(await read(master),fixture);
    await menu('Settings');await tap('Study progress',d('Settings'));
    await tap(/^Reset study progress/,d('Study progress'));
    await fit('Reset study progress?');
    await tap('Keep my progress',d('Reset study progress?'));
    assert.deepEqual(await read(master),fixture);
    await tap(/^Reset study progress/,d('Study progress'));
    await tap('Back up progress first',d('Reset study progress?'));
    await fit('Study backup');
    const input=d('Study backup').locator('input[type=file]');
    await input.setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{')});
    await d('Study backup').getByRole('status').getByText(/isn’t a Kelvin backup/).waitFor();
    const envelope=JSON.stringify({format:'kelvin-study',version:1,records:{[master]:{ch4:{ts:Date.now()}}}});
    await input.setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(envelope)});
    await d('Study backup').getByRole('heading',{name:'Restore this backup?'}).waitFor();
    assert.deepEqual(await read(master),fixture,'Preview must not import data');
    await tap('Back to backup options',d('Study backup'));
    await tap('Back to Reset study progress',d('Study backup'));
    const reloaded=page.waitForEvent('load');
    await tap('Erase study progress',d('Reset study progress?'));
    await reloaded;await insets();
    assert.deepEqual(await read(master) ?? {},{});
    assert.deepEqual(await read('kelvin_saved_v41'),['c5_1']);
    if (!only) assert.equal((await read(PROFILE_KEY))?.name,'Kelvin test learner');
    await button('Start basics').waitFor();
   },
   Audio: async()=>{
    await context.setOffline(true);await page.reload();await insets();
    await menu('Settings');await tap('Offline audio',d('Settings'));
    await fit('Offline audio');
    const audio=d('Offline audio');
    await audio.getByRole('status').getByText(/Connect to the internet/).waitFor();
    assert(await button('Download audio',audio).isDisabled());
    await context.setOffline(false);
    await page.waitForFunction(()=>navigator.onLine);
    await tap('Download audio',audio);
    await audio.getByRole('status').getByText('All narration is saved on this device.',{exact:true}).waitFor({timeout:20000});
    assert.equal(await page.evaluate(async({cache,paths})=>{
      const storage=await caches.open(cache);return (await Promise.all(paths.map(p=>storage.match(p)))).filter(Boolean).length;
    },{cache:AUDIO_CACHE,paths:AUDIO_PACK}),AUDIO_PACK.length);
    await context.setOffline(true);await page.reload();await insets();
    await menu('Settings');await tap('Offline audio',d('Settings'));
    await audio.getByRole('status').getByText('All narration is saved on this device.',{exact:true}).waitFor();
    const clip=await page.evaluate(async()=>{const response=await fetch('/lesson-audio/core-c5_1-exam.mp3',{headers:{Range:'bytes=0-511'}});
      return [response.status,(await response.arrayBuffer()).byteLength];});
    assert.deepEqual(clip,[206,512]);
    await close('Offline audio');
    await menu('Settings');await tap('Study progress',d('Settings'));
    await tap(/^Replay first visit/,d('Study progress'));
    const basics=d('Refrigeration basics');
    await tap(/^Listen/,basics);
    await page.waitForFunction(()=>[...document.querySelectorAll('dialog[open] audio')].some(el=>el.currentTime>0));
    await close('Refrigeration basics');
   },
   Recovery: async()=>{
    await menu('Settings');await tap('Reminders',d('Settings'));await fit('Reminders');
    await d('Reminders').getByRole('heading',{name:/Scheduled reminders are off|Notifications are off|Open from your Home Screen|Can’t check reminders/}).waitFor();
    assert.equal(await button('Send test notification',d('Reminders')).count(),0,'No real push test requested');
    await close('Reminders');
    await context.setOffline(true);
    const response=await page.goto(host+'/kelvin-local-missing-path');
    assert.equal(response.status(),404);
    await page.getByRole('heading',{name:'Page not found'}).waitFor();
    await page.getByRole('link',{name:'Open Kelvin'}).tap();
    await button('Study menu').waitFor();
    assert.deepEqual(await read('kelvin_saved_v41'),['c5_1']);
    await context.setOffline(false);
   },
  };
  for(const [name,flow] of Object.entries(flows)){
   if(only&&only!==name)continue;
   try{await flow();console.log(`PASS ${width}px ${name}`);}
   catch(error){issues.push(`${width}px ${name}: ${error.stack}`);console.error(issues.at(-1));}
   if(!only) { await context.setOffline(false); await page.goto(host); await insets(); }
  }
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
}
if (!only) {
 const context=await browser.newContext({viewport:{width:320,height:640}, isMobile:true, hasTouch:true,
   serviceWorkers:'block', reducedMotion:'reduce'});
 try {
   const page=await context.newPage();
   await page.route('**/assets/index-*.js',route=>route.abort());
   await page.goto(host);
   await page.getByRole('button',{name:'Try again',exact:true}).waitFor();
   await page.getByRole('status').getByText('Kelvin couldn’t open yet.',{exact:true}).waitFor();
   await page.unroute('**/assets/index-*.js');
   await page.getByRole('button',{name:'Try again',exact:true}).tap();
   await page.getByRole('button',{name:'Study menu',exact:true}).waitFor();
   console.log('PASS startup failure and retry');
 } finally {await context.close();}
}
assert.deepEqual(issues,[]);
}finally{await browser.close();}
