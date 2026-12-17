import assert from 'node:assert/strict';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath?{executablePath,args:['--no-sandbox']}:{});
const origin=process.env.KELVIN_TEST_URL??'http://localhost:4173';
try {
 for(const [width,zoom,theme] of [[320,100,'light'],[390,100,'dark'],[320,200,'tinted']]){
  const c=await browser.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,colorScheme:theme==='light'?'light':'dark',reducedMotion:'reduce'});
  try{
   await c.addInitScript(theme=>localStorage.setItem('kelvin_theme_v41',JSON.stringify(theme)),theme);
   const p=await c.newPage();p.setDefaultTimeout(8000);
   await p.goto(origin);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
   if(zoom===200){await c.setOffline(true);await p.reload();}
   await p.addStyleTag({content:`html:root{font-size:${zoom}% !important;--safe-top:47px;--safe-bottom:34px}`});
   const btn=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
   const dialog=name=>p.getByRole('dialog',{name,exact:true});
   await btn(p,'Study track').tap();await btn(dialog('Study track'),'Type II').tap();
   const lesson=dialog('Types I–III lessons');
   await btn(p,/^Type II lesson \d+: Two tanks, two jobs/).tap();
   await btn(lesson,'Condenser → metering device').tap();
   const name='What do the bubbles mean?';
   const opener=btn(lesson,name);
   await opener.press('Enter');
   const sheet=dialog(name),art=sheet.locator('[data-sight-glass]'),legend=sheet.locator('.kelvin-sight-glass-legend');
   await legend.getByText('Bubbles visible',{exact:true}).waitFor();
   await legend.getByText('Moisture: dry',{exact:true}).waitFor();
   async function fit(){
    const layout=await legend.evaluate(e=>{
     const [a,b]=[...e.children].map(el=>el.getBoundingClientRect());
     const box=e.parentElement.getBoundingClientRect();
     const port=e.closest('[data-kelvin-sheet-scroll]');
     const size=parseFloat(getComputedStyle(e).fontSize),root=parseFloat(getComputedStyle(document.documentElement).fontSize);
     return {size,root,stacked:b.top>=a.bottom,overflow:port.scrollWidth-port.clientWidth,
      clipped:[a,b].some(r=>r.left<box.left||r.right>box.right)||e.scrollWidth>e.clientWidth+1};
    });
    assert(layout.overflow<=1&&!layout.clipped&&layout.size>=layout.root*.75,JSON.stringify(layout));
    assert.equal(layout.stacked,zoom===200,JSON.stringify(layout));
   }
   await fit();
   await btn(sheet,'Show bubbles').tap();
   await legend.getByText('Clear liquid',{exact:true}).waitFor();
   assert.equal(await art.getAttribute('data-wet'),'false','The clues change independently');
   await btn(sheet,'Set indicator to wet').press('Enter');
   await legend.getByText('Moisture: wet',{exact:true}).waitFor();
   assert.equal(await art.getAttribute('data-bubbles'),'false');
   await fit();
   if(process.env.ART_DIR){
    await art.scrollIntoViewIfNeeded();
    await art.locator('..').screenshot({path:process.env.ART_DIR+'/'+width+'-'+zoom+'.png'});
   }
   await btn(sheet,/^Close/).first().tap();
   await sheet.waitFor({state:'hidden'});
   await p.waitForFunction(()=>document.activeElement?.textContent.trim()==='What do the bubbles mean?');
   await opener.press('Enter');
   await legend.getByText('Clear liquid',{exact:true}).waitFor();
   await legend.getByText('Moisture: wet',{exact:true}).waitFor();
   await btn(sheet,/^Close/).first().tap();
   await sheet.waitFor({state:'hidden'});
   console.log('PASS',width,zoom,theme,'readable live labels, independent controls, return focus');
  } finally{await c.close();}
 }
}finally{await browser.close();}
