import assert from 'node:assert/strict';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const exe=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(exe?{executablePath:exe,args:['--no-sandbox']}:{});
const origin=process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const button=(el,name)=>el.getByRole('button',{name,exact:typeof name==='string'});
try {
  for (const [width,zoom,lens] of [[320,200,'exam'],[390,100,'simple']]) {
    const ctx=await browser.newContext({viewport:{width,height:760},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    try {
      const p=await ctx.newPage();
      p.setDefaultTimeout(8000);
      if(lens==='simple') await p.addInitScript(()=>localStorage.setItem('kelvin_lens_v41',JSON.stringify('simple')));
      await p.goto(origin);
      await p.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      if(width===320){await ctx.setOffline(true);await p.reload();}
      await p.addStyleTag({content:`html:root{font-size:${zoom}% !important}`});
      async function open(ch){
        const title=new RegExp(`^Chapter ${ch}:`);
        await button(p,title).first().tap();
        await button(p.locator('dialog[open]').last(),/^(Open|Continue|Review) lesson$/).tap();
        return p.getByRole('dialog',{name:title});
      }
      async function readDialog(name,text){
        const panel=p.getByRole('dialog',{name,exact:true});
        await panel.getByText(text).waitFor();
        assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        await button(panel,/^Close/).tap();
      }
      const leak=await open(15);
      await button(leak,'Vacuum trends').tap();
      await button(leak,'Where to read the vacuum').tap();
      await readDialog('Where to read the vacuum',/system side, away from the pump/);
      await button(leak,'Locate the leak').tap();
      await button(leak,'Check safety before testing').tap();
      await readDialog('Check safety before testing',/A1 indicates lower toxicity/);
      await button(leak,'Find chemical safety information').tap();
      await readDialog('Find chemical safety information',/Section 8 of its Safety Data Sheet/);
      await button(leak,'Red marking').tap();
      await leak.getByText(/mark does not identify a safety class/).waitFor();
      console.log('PASS',width,zoom+'%',lens,'Chapter 15 vacuum, safety and red marking');
    }finally{await ctx.close();}
  }
}finally{await browser.close();}
