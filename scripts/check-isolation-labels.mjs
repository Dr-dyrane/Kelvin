import assert from 'node:assert/strict';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE??'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath?{executablePath,args:['--no-sandbox']}:{});
const origin=process.env.KELVIN_TEST_URL??'http://localhost:4173';
try{
 for(const [width,zoom,compact] of [[320,100,false],[390,100,false],[320,150,false],[320,175,true],[320,200,true],[390,200,false]]){
  const c=await browser.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,reducedMotion:'reduce',colorScheme:'dark'});
  try{
   const p=await c.newPage();p.setDefaultTimeout(8000);
   if(zoom===200)await c.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
   await p.goto(origin);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
   if(zoom===200){await c.setOffline(true);await p.reload();}
   await p.addStyleTag({content:`html:root{font-size:${zoom}% !important;--safe-top:47px;--safe-bottom:34px}`});
   const btn=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
   await btn(p,'Study track').tap();await btn(p.getByRole('dialog',{name:'Study track',exact:true}),'Type II').tap();
   const opener=btn(p,/^Type II lesson \d+: Separate the leak/);
   await opener.tap();
   const lesson=p.getByRole('dialog',{name:'Types I–III lessons',exact:true});
   const art=lesson.locator('.kelvin-isolation-art');
   const select=btn(lesson,'Use it only for the leaking part');
   await art.waitFor();
   await p.evaluate(()=>document.fonts.ready);
   for(const revealed of [false,true]){
    if(revealed){
     if(zoom>=175)await select.press('Enter');else await select.tap();
     const status=lesson.getByRole('status').filter({hasText:/nonleaking part still has to meet its normal target/});
     await status.waitFor();
     if(zoom>=175)assert(await status.evaluate(e=>e===document.activeElement));
    }
    assert.equal(await art.locator('[data-isolation-split]').count(),Number(revealed));
    assert.equal(await art.getByText('Exception applies',{exact:true}).count(),Number(revealed));
    assert.equal(await art.getByText('Normal target',{exact:true}).count(),Number(revealed));
    const measured=await art.evaluate(el=>{
     const caption=el.querySelector('figcaption'), kids=[...caption.children], [a,b]=kids.map(e=>e.getBoundingClientRect());
     const pane=el.closest('[data-kelvin-sheet-scroll]'),r=el.getBoundingClientRect(),svg=el.querySelector('svg').getBoundingClientRect();
     const bad=[];
     for(const part of kids){
      const box=part.getBoundingClientRect(), walker=document.createTreeWalker(part,NodeFilter.SHOW_TEXT);
      for(let node=walker.nextNode();node;node=walker.nextNode()){
       if(!node.parentElement.getClientRects().length)continue;
       for(const m of node.data.matchAll(/\p{L}{3,}/gu)){
        const rng=document.createRange();rng.setStart(node,m.index);rng.setEnd(node,m.index+m[0].length);
        const rects=[...rng.getClientRects()];
        if(rects.some(z=>z.left<box.left-1||z.right>box.right+1)||new Set(rects.map(z=>Math.round(z.top))).size>1)bad.push(m[0]);
       }
      }
     }
     return {stacked:b.top>=a.bottom,visibleSides:[...el.querySelectorAll('.kelvin-isolation-side')].filter(e=>e.getClientRects().length).length,bad,
      overflow:pane.scrollWidth-pane.clientWidth,centered:Math.abs((r.left+r.right-svg.left-svg.right)/2)<1.5};
    });
    assert.deepEqual(measured,{stacked:compact,visibleSides:compact?2:0,bad:[],overflow:0,centered:true},JSON.stringify({width,zoom,revealed,measured}));
    if(process.env.ART_DIR&&revealed){
     await art.scrollIntoViewIfNeeded();
     await art.screenshot({path:process.env.ART_DIR+'/'+width+'-'+zoom+'.png'});
    }
   }
   await btn(lesson,'Reset the diagram').press('Enter');await select.waitFor();
   assert.equal(await art.locator('[data-isolation-split]').count(),0);
   await btn(lesson,'Close Universal lessons').tap();await lesson.waitFor({state:'hidden'});await opener.waitFor();
   console.log('PASS',width,zoom,'labels intact, split and reset, return to trail');
  }finally{await c.close();}
 }
}finally{await browser.close();}
