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
      const recover=await open(14);
      await button(recover,'Compare the jobs').tap();
      await button(recover,'What each process proves').tap();
      await readDialog('What each process proves',/narrow hoses increase pressure drop/);
      await button(recover,'Equipment label').tap();
      await recover.getByRole('link',{name:'EPA recovery equipment labels'}).waitFor();
      await button(recover,'Disposal record').tap();
      await recover.getByText(/Full charge: over 5 lb and under 50 lb/).waitFor();
      await button(recover,'Disposal records or leak records?').tap();
      await readDialog('Disposal records or leak records?',/AIM Act is separate from Section 608/);
      await button(recover,'Save and close').tap();
      await recover.waitFor({state:'hidden'});
      const leak=await open(15);
      await button(leak,'Vacuum trends').tap();
      await button(leak,'Locate the leak').tap();
      await button(leak,'Test before evacuation').tap();
      await readDialog('Test before evacuation',/not a universal 500-micron rule/);
      console.log('PASS',width,zoom+'%',lens,'Chapter 14 recovery and disposal, Chapter 15 leak verification');

    }finally{await ctx.close();}
  }
}finally{await browser.close();}
