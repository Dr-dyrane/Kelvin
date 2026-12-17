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
      const safety=await open(10);
      for(const name of ['Compare codes','A vs. B','Compare refrigerant families']) await button(safety,name).tap();
      await readDialog('Compare refrigerant families',/HCFO.*small, nonzero ODP/);
      await button(safety,'Save and close').tap();
      await safety.waitFor({state:'hidden'});
      const blend=await open(11);
      await button(blend,'Why mixes change').tap();
      await button(blend,'Compare 400 and 500 series').tap();
      await readDialog('Compare 400 and 500 series',/does not mean sending unmetered liquid/);
      await button(blend,'Bubble point').tap();
      await blend.getByText(/Use bubble point for liquid subcooling/).waitFor();
      await button(blend,'Dew point').tap();
      await blend.getByText(/Use dew point for vapor superheat/).waitFor();
      await button(blend,'Manual notes').tap();
      const notes=p.getByRole('dialog',{name:'Manual notes',exact:true});
      await notes.getByText(/Figure 6/).first().waitFor();
      console.log('PASS',width,zoom+'%',lens,'family notes, blend comparison, bubble/dew and Figure 6 entry');
    }finally{await ctx.close();}
  }
}finally{await browser.close();}
