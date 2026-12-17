import assert from 'node:assert/strict';
import { TYPE_ONE_PATH } from '../src/typeOnePath.js';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE??'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath?{executablePath,args:['--no-sandbox']}:{});
const origin=process.env.KELVIN_TEST_URL??'http://localhost:4173';
try{
 for(const [width,zoom] of [[320,100],[390,100],[320,200]]){
  const c=await browser.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,reducedMotion:'reduce',colorScheme:'dark'});
  try{
   const p=await c.newPage();p.setDefaultTimeout(8000);
   if(zoom===200)await c.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
   await p.goto(origin);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
   if(zoom===200){await c.setOffline(true);await p.reload();}
   await p.addStyleTag({content:`html:root{font-size:${zoom}% !important;--safe-top:47px;--safe-bottom:34px}`});
   const button=(root,name)=>root.getByRole('button',{name,exact:typeof name==='string'});
   const choose=async(name)=>{await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await button(p,'Study track').tap();await button(p.getByRole('dialog',{name:'Study track',exact:true}),name).tap();};
   const sheet=p.getByRole('dialog',{name:'Types I–III lessons',exact:true});
   const close=async()=>{await button(sheet,'Close Universal lessons').tap();await sheet.waitFor({state:'hidden'});};
   await choose('Type I');
   for(const [index,id] of [[1,'small'],[3,'small-disposal'],[4,'small-access']]){
    await button(p,new RegExp('^Type I lesson '+index+':')).tap();
    const labels=sheet.locator('.kelvin-type-pair-art figcaption');
    await labels.waitFor();
    for(const stage of ['before','after']){
     if(stage==='after')await button(sheet,TYPE_ONE_PATH[id].reveal).press('Enter');
     await p.evaluate(()=>document.fonts.ready);
     const result=await labels.evaluate(el=>{
      const port=el.closest('[data-kelvin-sheet-scroll]'),frame=el.getBoundingClientRect();
      const nodes=[...el.children];const [a,b]=nodes.map(node=>node.getBoundingClientRect());
      const split=nodes.flatMap(node=>{
       const t=node.firstChild;
       return [...t.data.matchAll(/[\p{L}]{3,}/gu)].filter(match=>{
        const r=document.createRange();r.setStart(t,match.index);r.setEnd(t,match.index+match[0].length);
        return new Set([...r.getClientRects()].filter(x=>x.width>0).map(x=>Math.round(x.top))).size>1;
       }).map(match=>match[0]);
      });
      return {split,within:a.left>=frame.left-1&&b.right<=frame.right+1,overflow:port.scrollWidth-port.clientWidth,
       aligned:b.top===a.top,size:parseFloat(getComputedStyle(el).fontSize)/parseFloat(getComputedStyle(document.documentElement).fontSize)};
     });
     assert(!result.split.length&&result.within&&result.overflow<=1&&result.aligned&&result.size>=.75, JSON.stringify({width,zoom,id,stage,result}));
     if(process.env.ART_DIR&&id==='small-access'&&stage==='after')await labels.locator('..').screenshot({path:process.env.ART_DIR+'/'+width+'-'+zoom+'-fitting.png'});
    }
    await close();
   }
   await choose('Type II');
   await button(p,/^Type II lesson 3:/).tap();
   const graph=sheet.locator('figure:has([data-leak-history-plot])');
   const time=graph.getByText('Time →',{exact:true});
   for(const revealed of [false,true]){
    if(revealed)await button(sheet,'Investigate for a leak').press('Enter');
    assert.equal(await graph.locator('[data-leak-history-repair]').count(),Number(revealed));
    assert.equal(await time.evaluate(e=>e.namespaceURI),'http://www.w3.org/1999/xhtml');
    assert(await time.evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=parseFloat(getComputedStyle(document.documentElement).fontSize)*.75&&e.scrollWidth<=e.clientWidth+1));
   }
   await close();
   console.log('PASS',width,zoom,'three Type I figures before/after; scalable Type II time axis');
  } finally{await c.close();}
 }
}finally{await browser.close();}
