import assert from 'node:assert/strict';
import {RECOVERY_COLUMNS, RECOVERY_ROWS, RECOVERY_WORKED_CELL} from '../src/typeTwoRecovery.js';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE??'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath?{executablePath,args:['--no-sandbox']}:{});
const origin=process.env.KELVIN_TEST_URL??'http://localhost:4173';
try {
 for(const [width,zoom] of [[320,100],[390,100],[320,200]]){
  const c=await browser.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,reducedMotion:'reduce',colorScheme:'dark'});
  try{
   if(zoom===200)await c.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
   const p=await c.newPage();p.setDefaultTimeout(8000);
   await p.goto(origin);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
   if(zoom===200){await c.setOffline(true);await p.reload();}
   await p.addStyleTag({content:`html:root{font-size:${zoom}% !important;--safe-top:47px;--safe-bottom:34px}`});
   const btn=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
   const dialog=name=>p.getByRole('dialog',{name,exact:true});
   await btn(p,'Study track').tap();await btn(dialog('Study track'),'Type II').tap();
   await btn(p,/^Type II lesson \d+: Find the right row/).tap();
   const lesson=dialog('Types I–III lessons');
   const grid=lesson.getByRole('table',{name:'Standard targets · in. Hg vacuum'});
   await grid.waitFor();
   await p.evaluate(()=>document.fonts.ready);
   const layout=await grid.evaluate(t=>{
    const cells=[...t.querySelectorAll('td button')], box=t.getBoundingClientRect(), pane=t.closest('[data-kelvin-sheet-scroll]');
    const bounds=e=>e.getBoundingClientRect();
    const bad=[];
    for(const cell of [...t.querySelectorAll('tbody th,td button'),...(getComputedStyle(t).display==='table'?[...t.querySelectorAll('thead th')]:[])]){
     const b=bounds(cell),walker=document.createTreeWalker(cell,NodeFilter.SHOW_TEXT);
     for(let node=walker.nextNode();node;node=walker.nextNode()){
      if(!node.parentElement.getClientRects().length)continue;
      const r=document.createRange();r.selectNodeContents(node);
      if([...r.getClientRects()].some(q=>q.left<b.left-1||q.right>b.right+1))bad.push(node.textContent);
     }
    }
    return {compact:getComputedStyle(t).display==='block',bad,visibleCharges:cells.filter(c=>c.firstElementChild.getBoundingClientRect().width>0).length,
     hit:cells.every(e=>bounds(e).height>=44&&bounds(e).right<=box.right+1),overflow:pane.scrollWidth-pane.clientWidth};
   });
   assert.deepEqual(layout,{compact:zoom===200,bad:[],visibleCharges:zoom===200?4:0,hit:true,overflow:0},JSON.stringify({width,zoom,layout}));
   assert.equal(await grid.getByRole('columnheader').count(),3);
   assert.equal(await grid.getByRole('rowheader').count(),2);
   assert.equal(await grid.getByRole('button').count(),4);
   let worked;
   for(const {pressure,cells} of RECOVERY_ROWS)for(const [i,{id,vacuum}] of cells.entries()){
    const cell=btn(grid,`${pressure}, ${RECOVERY_COLUMNS[i]}, ${vacuum} inches Hg vacuum`);
    await cell.waitFor();if(id===RECOVERY_WORKED_CELL)worked=cell;
   }
   if(process.env.ART_DIR){
    await grid.scrollIntoViewIfNeeded();
    await grid.screenshot({path:process.env.ART_DIR+'/'+width+'-'+zoom+'.png'});
   }
   if(zoom===200)await worked.press('Enter');else await worked.tap();
   const feedback=lesson.getByRole('status').filter({hasText:'does not mean skip recovery'});
   await feedback.waitFor();
   if(zoom===200)assert(await feedback.evaluate(el=>el===document.activeElement));
   await btn(lesson,'Try the table again').tap();await grid.waitFor();
   await btn(lesson,'Close Universal lessons').tap();await lesson.waitFor({state:'hidden'});
   console.log('PASS',width,zoom,'four unchanged readings, whole text and reachable targets, reveal and return');
  }finally{await c.close();}
 }
}finally{await browser.close();}
