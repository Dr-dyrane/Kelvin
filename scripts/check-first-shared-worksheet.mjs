import assert from 'node:assert/strict';
import { SCORES_KEY } from '../src/studyHubData.js';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE);
const browser=await chromium.launch({executablePath:process.env.KELVIN_BROWSER_EXECUTABLE,args:['--no-sandbox']});
const origin=process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  for(const [width,offline,zoom] of [[320,false,200],[320,true,200],[390,false,100]]) {
    const context=await browser.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,reducedMotion:'reduce',colorScheme:width===320?'light':'dark'});
    try {
      const page=await context.newPage(); page.setDefaultTimeout(4500);
      await context.addInitScript(({zoom})=>{const size=()=>{if(!document.documentElement)return false;document.documentElement.style.setProperty("font-size",zoom+"%","important");document.documentElement.style.setProperty("--safe-top","47px");document.documentElement.style.setProperty("--safe-bottom","34px");return true;};if(!size()){const observer=new MutationObserver(()=>{if(size())observer.disconnect();});observer.observe(document,{childList:true});}}, {zoom});
      const id='reel-worksheet-r22-class-estimate';
      if(offline){await page.goto(origin);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await context.setOffline(true);}
      await page.goto(origin+'/?reel='+id);
      const feed=page.getByRole('region',{name:'Class worksheet reels',exact:true});
      await feed.waitFor();
      await page.waitForFunction(id=>document.activeElement?.dataset.reelId===id,id);
      const card=feed.locator('article[data-reel-id="'+id+'"]');
      const heading=card.getByRole('heading',{name:'R-22: a classroom estimate',exact:true});
      await heading.waitFor();
      await page.evaluate(()=>document.fonts.ready);
      const bounds=await heading.evaluate(e=>{
        const rect=e.getBoundingClientRect(), dock=document.querySelector('nav[aria-label="Kelvin tabs"]').getBoundingClientRect();
        const scroller=e.closest('.kelvin-reel-scroll').getBoundingClientRect();
        const header=e.closest('.kelvin-reel-layout').querySelector('.kelvin-study-page-header').getBoundingClientRect();
        return {top:rect.top,bottom:rect.bottom,start:Math.max(scroller.top,header.bottom),end:Math.min(dock.top,scroller.bottom)};
      });
      assert(bounds.top >= bounds.start - 1 && bounds.bottom <= bounds.end + 1,JSON.stringify(bounds));
      assert(!new URL(page.url()).searchParams.has('reel'),'One-shot entry is consumed');
      const scores=await page.evaluate(key=>localStorage.getItem(key),SCORES_KEY);
      await card.getByRole('button',{name:'Check yourself'}).tap();
      await card.getByRole('button',{name:'No; use the model procedure and take measurements'}).tap();
      await card.getByRole('status').filter({hasText:'That’s right.'}).waitFor();
      assert.equal(await page.evaluate(key=>localStorage.getItem(key),SCORES_KEY),scores);
      console.log('PASS',width,zoom+'%',offline?'offline from Path':'fresh online', bounds);
    }finally {await context.close();}
  }
}finally {await browser.close();}
