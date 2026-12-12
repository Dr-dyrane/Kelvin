import assert from 'node:assert/strict';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args:['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';

try {
for (const reduced of [false,true]) {
  const context = await browser.newContext({viewport:{width:390,height:830},isMobile:true,hasTouch:true,
    colorScheme:reduced?'light':'dark',reducedMotion:reduced?'reduce':'no-preference'});
  try {
    const page = await context.newPage();
    await page.addInitScript(()=>{
      window.launchTrace=[];
      function measure() {
        const host=document.getElementById('kelvin-boot');
        const root=document.getElementById('root');
        if (host) {
          const s=getComputedStyle(host), mark=host.querySelector('.kelvin-boot-mark');
          window.launchTrace.push({opacity:+s.opacity, handoff:host.hasAttribute('data-handoff'),
            ready:!document.documentElement.hasAttribute('data-kelvin-loading') && Boolean(root?.firstElementChild),
            pointers:s.pointerEvents, inert:host.inert, settle:getComputedStyle(mark).animationName,
            enter:getComputedStyle(mark).animationDuration, exit:s.animationDuration,
            settleState:mark.getAnimations().find(a=>a.animationName==='kelvin-boot-settle')?.playState});
        }
        requestAnimationFrame(measure);
      }
      requestAnimationFrame(measure);
    });
    let release;
    const pending=new Promise(resolve=>release=resolve);
    const css='**/assets/index-*.css';
    await page.route(css, async route=>{await pending;await route.continue();});
    await page.goto(origin,{waitUntil:'commit'});
    const boot=page.locator('#kelvin-boot');
    const menu=page.getByRole('button',{name:'Study menu',exact:true});
    await page.locator('.kelvin-boot-mark').waitFor();
    await page.locator('#kelvin-boot-wait').waitFor();
    assert.equal(await menu.count(),0,'the splash remains visible while styles are loading');
    release();
    await menu.waitFor();
    await boot.waitFor({state:'detached'});
    const frames=await page.evaluate(()=>window.launchTrace);
    assert(frames.some(f=>f.opacity===1&&!f.ready));
    if (reduced) {
      assert(frames.every(f=>!f.handoff&&f.settle==='none'),'Reduce Motion skips both animations');
    } else {
      assert(frames.some(f=>f.settle==='kelvin-boot-settle'&&f.enter==='0.15s'),'the startup mark settles for 150 ms');
      assert(frames.filter(f=>f.handoff).every(f=>f.exit==='0.15s'),'the exit fade lasts 150 ms');
      assert(frames.some(f=>f.handoff&&f.opacity>0&&f.opacity<1),'measure intermediate opacity, not a hard cut');
      assert(frames.filter(f=>f.handoff).every(f=>f.settleState==='finished'),'the K is fully settled throughout the fade');
      assert(frames.filter(f=>f.handoff).every(f=>f.ready&&f.inert&&f.pointers==='none'),
        'every fading frame already has the styled, usable app beneath it');
    }
    await page.unroute(css);
    await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
    await context.setOffline(true);
    await page.reload();
    await menu.waitFor();
    await boot.waitFor({state:'detached'});
    if (!reduced) {
      // A fast reopening can render before the mark has settled. Hold just
      // the CSS animation so the order remains deterministic even in CI.
      await page.addInitScript(()=>{
        const observer=new MutationObserver(()=>{
          const host=document.getElementById('kelvin-boot');
          const mark=host?.querySelector('.kelvin-boot-mark');
          const settle=mark?.getAnimations().find(a=>a.animationName==='kelvin-boot-settle');
          if (!settle) return;
          observer.disconnect();
          settle.pause();
          const ready=new MutationObserver(()=>{
            if (document.documentElement.hasAttribute('data-kelvin-loading')) return;
            ready.disconnect();
            setTimeout(()=>{
              window.heldAtReady=host.isConnected&&!host.hasAttribute('data-handoff')
                && getComputedStyle(host).opacity==='1' && host.inert;
              settle.finish();
            },25);
          });
          ready.observe(document.documentElement,{attributes:true,attributeFilter:['data-kelvin-loading']});
        });
        observer.observe(document,{subtree:true,childList:true});
      });
      await page.reload();
      await menu.waitFor();
      await boot.waitFor({state:'detached'});
      assert.equal(await page.evaluate(()=>window.heldAtReady),true,'a ready app waits for the unfinished entrance before fading');
    }
    console.log(`PASS ${reduced?'Reduce Motion':'animated'} launch, delayed styles and offline reopening`);
  } finally {await context.close();}
}
} finally {await browser.close();}
