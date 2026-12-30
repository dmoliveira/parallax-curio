// Run on a hosted runner against the checked-out site and a pinned Chromium.
const {chromium}=require('playwright')
const fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 try{
  const {exhibits}=await import('../site/catalog.js')
  for(const entry of exhibits){
   const context=await browser.newContext({viewport:{width:1100,height:740},deviceScaleFactor:1})
   try{
    const page=await context.newPage()
    await page.goto('http://127.0.0.1:8090/#'+entry.id)
    await page.waitForSelector('canvas[data-exhibit="'+entry.id+'"]')
    await page.locator('#metrics').evaluate(el=>el.open=true)
    const samples=await page.evaluate(()=>{
     const gl=document.querySelector('canvas').getContext('webgl2')
     const pixel=new Uint8Array(4), slider=document.querySelector('#time')
     const samples=[]
     for(const t of [450,50,250,450,650,950]){
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      const start=performance.now()
      slider.value=t
      slider.dispatchEvent(new Event('input'))
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      const syncedMs=performance.now()-start
      const info=document.querySelector('#reading').dataset
      samples.push({t:t/1000,syncedMs,submitMs:+info.submitMs,drawCalls:+info.calls,triangles:+info.triangles,geometries:+info.geometries})
     }
     return samples.slice(1)
    })
    const cdp=await context.newCDPSession(page)
    const heap=await cdp.send('Runtime.getHeapUsage')
    const canvas=await page.locator('canvas').first().evaluate(c=>[c.width,c.height])
    fs.appendFileSync('results/render.jsonl',JSON.stringify({id:entry.id,chromium:browser.version(),canvas,heap,samples})+'\n')
   }finally{await context.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
