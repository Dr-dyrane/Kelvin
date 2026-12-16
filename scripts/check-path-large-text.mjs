import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
const origin=process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  for(const [width,zoom] of [[320,200],[390,200],[320,100],[390,100]]) {
    const narrow=width===320;
    const context=await browser.newContext({viewport:{width,height:narrow?640:830},isMobile:true,hasTouch:true,
      colorScheme:narrow?'light':'dark',reducedMotion:narrow?'reduce':'no-preference'});
    const page=await context.newPage();
    page.setDefaultTimeout(8500);
    if(narrow) await page.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
    await page.goto(origin);
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    if(narrow){await context.setOffline(true);await page.reload();}
    await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;font-size:${zoom}% !important;}`});
    await page.evaluate(()=>document.fonts.ready);
    const audit=async(expectedId)=>{
      await page.locator(`[data-path-stop="${expectedId}"]`).waitFor();
      const rows=await page.locator('.kelvin-path-story-top').evaluateAll(headers=>headers.map(header=>{
        const title=header.querySelector('h3');
        const b=title.getBoundingClientRect();
        const cols=getComputedStyle(header).gridTemplateColumns.split(' ').length;
        const tokens=[];
        const walker=document.createTreeWalker(title,NodeFilter.SHOW_TEXT);
        for(let n=walker.nextNode();n;n=walker.nextNode()){
          for(const token of n.data.matchAll(/[A-Za-z0-9]{3,}/g)){
            const range=document.createRange();
            range.setStart(n,token.index);
            range.setEnd(n,token.index+token[0].length);
            const ys=new Set([...range.getClientRects()].map(r=>Math.round(r.top)));
            if(ys.size>1) tokens.push(token[0]);
          }
        }
        return {id:header.closest('[data-path-stop]').dataset.pathStop, cols, tokens,
          width:Math.round(b.width), height:Math.round(b.height), font:parseFloat(getComputedStyle(title).fontSize),
          overflow:document.documentElement.scrollWidth-innerWidth};
      }));
      assert(rows.length>0);
      for(const row of rows){
        assert.equal(row.cols,zoom>100?1:3,JSON.stringify(row));
        assert(row.overflow<=1,JSON.stringify(row));
        if(zoom>100){
          assert(row.width>=180 && row.font>=40,JSON.stringify(row));
          assert.deepEqual(row.tokens,[],JSON.stringify(row));
        }
      }
      return rows.length;
    };
    let count=await audit('ch2');
    const track=page.getByRole('dialog',{name:'Study track',exact:true});
    for(const [label,id] of [['Type I','small-safety'],['Type II','type2-snap'],['Type III','type3-purge']]){
      await page.getByRole('button',{name:'Study track',exact:true}).tap();
      await track.getByRole('button',{name:label,exact:true}).tap();
      count+=await audit(id);
    }
    await page.getByRole('button',{name:'Study track',exact:true}).tap();
    await track.getByRole('button',{name:'Type I',exact:true}).tap();
    const checkpoint=page.locator('[data-path-stop="small-safety"]');
    await checkpoint.getByRole('button',{name:/Read the label first/}).tap();
    const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
    await lesson.getByRole('button',{name:'Compare the nameplates',exact:true}).waitFor();
    await lesson.getByRole('button',{name:'Close Universal lessons',exact:true}).tap();
    await checkpoint.waitFor();
    console.log('PASS',width,zoom+'%',count,'Core/Type checkpoints and lesson entry');
    await context.close();
  }
} finally {await browser.close();}
