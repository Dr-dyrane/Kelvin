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
      const oil=await open(12);
      await button(oil,'Oil and moisture').tap();
      await button(oil,'Choose the specified oil').tap();
      await readDialog('Choose the specified oil',/After a compressor burnout, check for acid/);
      await button(oil,'Pressure groups').tap();
      await button(oil,'Compare all four pressure groups').tap();
      await readDialog('Compare all four pressure groups',/R-744 meets the critical-temperature criterion/);
      await button(oil,'Save and close').tap();
      await oil.waitFor({state:'hidden'});
      const law=await open(13);
      await button(law,'Nitrogen mix').tap();
      await button(law,'When Section 608 applies').tap();
      await readDialog('When Section 608 applies',/keeping a copy at your place of business/);
      await button(law,'Trace release').tap();
      await law.getByText(/does not create an exemption/).waitFor();
      await button(law,'Exempt uses').tap();
      await law.getByRole('link',{name:'EPA venting rule and exceptions'}).waitFor();
      await button(law,'Manual notes').tap();
      await p.getByRole('dialog',{name:'Manual notes',exact:true}).getByText(/Certification/).first().waitFor();
      console.log('PASS',width,zoom+'%',lens,'specified oil, absolute pressure, credential and release rules');
    }finally{await ctx.close();}
  }
}finally{await browser.close();}
