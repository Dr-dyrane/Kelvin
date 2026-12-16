import assert from 'node:assert/strict';
import { WORKSHEET_REEL_IDS } from '../src/worksheetReelIds.js';
import { SCORES_KEY } from '../src/studyHubData.js';
const { chromium }=await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
const origin=process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const b=(scope,name)=>scope.getByRole('button',{name,exact:true});
try{
  for(const width of [320,390]) {
    const narrow=width===320;
    const context=await browser.newContext({viewport:{width,height:narrow?640:830},isMobile:true,hasTouch:true,reducedMotion:'reduce',colorScheme:'dark'});
    try{
      await context.addInitScript(({narrow,scoresKey})=>{
        localStorage.setItem('kelvin_tab_v41',JSON.stringify(narrow ? 'path' : 'chart'));
        if(!localStorage.getItem(scoresKey)) localStorage.setItem(scoresKey,JSON.stringify([{kind:'quick',id:'fixture',score:2,at:1}]));
        function style() {
          if(!document.documentElement) return false;
          for(const [key,value] of [['--safe-top','47px'],['--safe-bottom','34px'],['font-size',narrow?'200%':'100%']])
            document.documentElement.style.setProperty(key,value,'important');
          return true;
        }
        if(!style()) {const o=new MutationObserver(()=>{if(style())o.disconnect();});o.observe(document,{childList:true});}
      },{narrow,scoresKey:SCORES_KEY});
      const page=await context.newPage();
      page.setDefaultTimeout(7500);
      if(narrow) {await page.goto(origin);await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:20000});await context.setOffline(true);}
      await page.goto(origin+'/?reel=reel-worksheet-retired&utm_source=class');
      const feed=page.getByRole('region',{name:'Class worksheet reels',exact:true});
      const cards=feed.locator('article[data-reel-id]');
      const notice=feed.getByText('Reel unavailable. Class worksheets are below.',{exact:true});
      await notice.waitFor();
      const first=WORKSHEET_REEL_IDS[0], card=cards.first();
      await page.waitForFunction(id=>document.activeElement?.dataset.reelId===id,first);
      const query=new URL(page.url()).searchParams;
      assert.deepEqual([...query],[['utm_source','class']]);
      assert.deepEqual(await cards.evaluateAll(list=>list.map(e=>e.dataset.reelId)),WORKSHEET_REEL_IDS);
      const dismiss=b(card,'Dismiss unavailable Reel notice');
      const landing=await dismiss.evaluate(e=>{ const r=e.getBoundingClientRect();const dock=document.querySelector('nav[aria-label="Kelvin tabs"]').getBoundingClientRect();return r.width>=44&&r.height>=44&&r.y>=47&&r.bottom<=dock.top;});
      assert(landing,'Recovery notice and its close control are reachable on arrival');
      if(narrow) await dismiss.press('Enter');else await dismiss.tap();
      assert.equal(await notice.count(),0);
      assert(await card.evaluate(e=>e===document.activeElement));
      await b(card,'Check yourself').tap();
      assert.equal(await card.getByRole('button',{pressed:false}).count()>=1,true);
      assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key))[0].score,SCORES_KEY),2);
      await page.reload();
      await page.getByRole('main').waitFor();
      assert.equal(await page.getByText('Reel unavailable. Class worksheets are below.',{exact:true}).count(),0);
      console.log('PASS',width,'unavailable class link, all 15 cards, notice dismissal, preserved score and no repeat on reload',narrow?'offline':'fresh');
    }finally{await context.close();}
  }
}finally{await browser.close();}
