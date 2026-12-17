import assert from 'node:assert/strict';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath?{executablePath,args:['--no-sandbox']}:{});
const origin=process.env.KELVIN_TEST_URL??'http://localhost:4173';
try {
 for(const [width,height,zoom,theme,lens] of [[320,640,200,'tinted','simple'],[320,640,100,'light','exam'],[320,640,150,'dark','simple'],[390,830,150,'dark','simple'],[390,830,200,'dark','simple'],[390,830,100,'dark','simple']]){
  const c=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,colorScheme:theme==='light'?'light':'dark',reducedMotion:'reduce'});
  try{
   await c.addInitScript(({theme,lens})=>{localStorage.setItem('kelvin_theme_v41',JSON.stringify(theme));localStorage.setItem('kelvin_lens_v41',JSON.stringify(lens));},{theme,lens});
   const p=await c.newPage();p.setDefaultTimeout(7000);
   await p.goto(origin);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
   if(zoom===200){await c.setOffline(true);await p.reload();}
   await p.addStyleTag({content:`html:root{font-size:${zoom}% !important;--safe-top:47px;--safe-bottom:34px}`});
   await p.evaluate(()=>document.fonts.ready);
   const btn=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
   const sheet=p.getByRole('dialog',{name:'Types I–III lessons'});
   const open=()=>btn(p,/^Type II lesson \d+: Two tanks, two jobs/).tap();
   await btn(p,'Study track').tap();await btn(p.getByRole('dialog',{name:'Study track',exact:true}),'Type II').tap();
   await open();
   const pairs=sheet.getByRole('group',{name:'Two parts of the cooling loop'});
   const routes=['Condenser → metering device','Evaporator → compressor'];
   async function inspect(phase){
    const result=await pairs.evaluate(el=>{
     const sc=el.closest('[data-kelvin-sheet-scroll]');
     const rows=[...el.children].map(row=>{
      const a=row.getBoundingClientRect(),art=row.querySelector('svg').getBoundingClientRect();
      const copy=row.lastElementChild.getBoundingClientRect(),stacked=copy.top>=art.bottom+6;
      const words=[...row.querySelectorAll('span.block')].flatMap(node=>{
       const txt=node.firstChild;if(!txt||txt.nodeType!==Node.TEXT_NODE)return [];
       return [...txt.data.matchAll(/[\p{L}]{3,}/gu)].filter(m=>{
        const r=document.createRange();r.setStart(txt,m.index);r.setEnd(txt,m.index+m[0].length);
        return new Set([...r.getClientRects()].filter(q=>q.width>.4).map(q=>Math.round(q.top))).size>1;
       }).map(m=>m[0]);
      });
      return {hit:a.height>=44,contained:art.left>=a.left-.5&&art.right<=a.right+.5,
       stacked, aligned:stacked?Math.abs((art.left+art.right-a.left-a.right)/2)<1.5:copy.left>=art.right+6,
       artWidth:Math.round(art.width),words};
     });
     return {scroll:sc.scrollWidth-sc.clientWidth,rows};
    });
    if(process.env.KELVIN_TANKS_BASE){console.log('BASE',width,theme,phase,JSON.stringify(result));}
    else {
     assert(result.scroll<=1 && result.rows.length===2 && result.rows.every(r=>r.hit&&r.contained&&r.aligned&&r.stacked===(zoom===200)&&r.artWidth>=72&&!r.words.length), JSON.stringify({width,theme,phase,result}));
    }
    if(process.env.KELVIN_CAPTURE_TANKS){
     const shot=pairs.locator(':scope > *').first();await shot.scrollIntoViewIfNeeded();
     await shot.screenshot({path:`/tmp/${process.env.KELVIN_TANKS_BASE?'k587':'k588'}-tanks-${theme}-${phase}.png`});
    }
   }
   await inspect('closed');
   assert(await btn(sheet,'Try a quick check').isDisabled());
   await btn(pairs,routes[0]).tap();
   await pairs.getByText('Liquid receiver',{exact:true}).waitFor();
   assert.equal(await pairs.locator('[data-vessel-fill]').count(),2);
   await inspect('open');
   await btn(sheet,'Reset the diagram').focus();await p.keyboard.press('Enter');
   await p.waitForFunction(()=>document.activeElement?.textContent.startsWith('Follow the pipe.'));
   await btn(pairs,routes[1]).focus();await p.keyboard.press('Enter');
   await p.waitForFunction(()=>document.activeElement?.getAttribute('role')==='status'&&document.activeElement?.textContent.includes('returning from the evaporator'));
   await inspect('reset-reopened');
   await btn(sheet,'Close Universal lessons').tap();await sheet.waitFor({state:'hidden'});
   await open();await pairs.getByText('Suction accumulator',{exact:true}).waitFor();
   await btn(sheet,'Try a quick check').tap();
   await btn(sheet,'Suction accumulator').tap();
   await sheet.getByRole('status').filter({hasText:'That’s right'}).waitFor();
   console.log('PASS',width,zoom,theme,lens,'two clear drawings, touch, keyboard reset and focus, resume, check');
  } finally {await c.close();}
 }
} finally {await browser.close();}
