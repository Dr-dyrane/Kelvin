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
      const cyl=await open(16);
      await button(cyl,'Cylinder and scale').tap();
      await button(cyl,'Before filling a recovery cylinder').tap();
      await readDialog('Before filling a recovery cylinder',/not 80% of an arbitrary weight/);
      await button(cyl,'Why trapped liquid pressure rises').tap();
      await readDialog('Why trapped liquid pressure rises',/almost nowhere to go/);
      await button(cyl,'Shipping label').tap();
      await cyl.getByText(/records the number of cylinders/).waitFor();
      await button(cyl,'Save and close').tap();
      await cyl.waitFor({state:'hidden'});
      await button(p,'Chart').tap();
      const lookup=p.getByRole('textbox',{name:'Find a cooling gas'});
      const refs='11 12 22 123 502 32 134a 404A 407C 410A 422B 454A 454B 454C 441A 170 290 600 600a 744 717 1234yf 1234ze(E) 1233zd(E) 1336mzz(Z) 1224yd(Z)'.split(' ');
      for(const ref of refs) {
        await lookup.fill('R-'+ref);
        await p.getByRole('button',{name:new RegExp('^Details for R-'+ref.replace(/[()]/g,'\\$&')+',')}).waitFor();
      }
      await button(p,'Chart guide').tap();
      const guide=p.getByRole('dialog',{name:'How to read the chart',exact:true});
      await guide.getByText(/EPA’s Technology Transitions table lists 465/).waitFor();
      assert(await guide.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      console.log('PASS',width,zoom+'%',lens,'cylinder and shipping plus all 26 directory rows');
    }finally{await ctx.close();}
  }
}finally{await browser.close();}
