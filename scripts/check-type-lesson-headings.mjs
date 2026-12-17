import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const { UNIVERSAL_LESSONS }=await import(pathToFileURL(process.cwd()+'/src/universalLessons.js'));
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE??'playwright');
const b=await chromium.launch({executablePath:process.env.KELVIN_BROWSER_EXECUTABLE,args:['--no-sandbox']});
try{
for(const [width,zoom] of [[320,100],[390,100],[320,150],[390,200],[320,200]]){
 const c=await b.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,colorScheme:'dark',reducedMotion:'reduce'});
 if(zoom===200)await c.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
 const p=await c.newPage();p.setDefaultTimeout(5000);
 await p.goto(process.env.KELVIN_TEST_URL??'http://localhost:4173');await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
 if(zoom===200){await c.setOffline(true);await p.reload();}
 await p.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;font-size:${zoom}% !important}`});
 const out=process.env.ART_DIR;
 if(out)await mkdir(out,{recursive:true});
 let count=0;
 const btn=(root,name)=>root.getByRole('button',{name,exact:typeof name==='string'});
 const type=p.getByRole('dialog',{name:'Types I–III lessons',exact:true});
 for(const [track,{lessons}] of Object.entries(UNIVERSAL_LESSONS)){
  await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await btn(p,'Study track').tap();const dir=p.getByRole('dialog',{name:'Study track',exact:true});await btn(dir,track).tap();await dir.waitFor({state:'hidden'});
  for(const [i,lesson] of lessons.entries()) {
   await btn(p,new RegExp('^'+track+' lesson '+(i+1)+':')).tap();await type.waitFor();
   await p.evaluate(()=>document.fonts.ready);
   const data=await type.locator('.kelvin-type-lesson-header').evaluate(e=>{
    const title=e.querySelector('h2'), node=title.firstChild, box=title.getBoundingClientRect();
    const controls=[...e.querySelectorAll('button')].map(b=>b.getBoundingClientRect());
    const bad=[];
    for(const m of node.data.matchAll(/\p{L}{3,}/gu)){
     const range=document.createRange(); range.setStart(node,m.index); range.setEnd(node,m.index+m[0].length);
     const rects=[...range.getClientRects()];
     if(new Set(rects.map(r=>Math.round(r.top))).size>1||rects.some(r=>r.left<box.left-1||r.right>box.right+1||
       controls.some(c=>r.left<c.right&&r.right>c.left&&r.top<c.bottom&&r.bottom>c.top)))bad.push(m[0]);
    }
    return {bad, controls: controls.map(c=>[Math.round(c.width),Math.round(c.height)]),
     stacked:box.top>=Math.max(...controls.map(c=>c.bottom))-.5, focused:document.activeElement===title};
   });
   assert.deepEqual(data,{bad:[],controls:[[44,44],[44,44]],stacked:width===320&&zoom===200,focused:true},
    JSON.stringify({width,zoom,lesson:lesson.title,data}));
   count++;
   if(out&&lesson.id==='type2-pt')await p.screenshot({path:`${out}/${width}-${zoom}.png`});
   await btn(type,/^Close/).first().tap();await type.waitFor({state:'hidden'});
  }
 }
 assert.equal(count,19);
 console.log('PASS',width,zoom,count,'titles and navigation controls');await c.close();
}
}finally{await b.close();}
