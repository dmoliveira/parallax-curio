// Hosted visual and input replay of every detail camera against the previous release.
const fs = require("node:fs");
const assert = require("node:assert/strict");
const {chromium} = require("playwright");
(async () => {
  const {openingPose} = await import("../site/workshop/views.js");
  const ids = process.env.CURIO_DRAWERS ? process.env.CURIO_DRAWERS.split(",").map(Number) : Array.from({length:50},(_,i)=>i+1);
  const browser=await chromium.launch({args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  const dir="results/details";fs.mkdirSync(dir,{recursive:true});
  try {
    for(const edition of ["reference","current"]){
      const page=await browser.newPage({viewport:{width:1100,height:740}});
      const errors=[];page.on("pageerror",e=>errors.push(e.message));
      const cdp=await page.context().newCDPSession(page);
      const capture=()=>page.locator("canvas").first().evaluate(c=>c.toDataURL("image/webp",.92).split(",")[1]);
      const measure=()=>page.evaluate(()=>{
        const c=document.querySelector("canvas"),gl=c.getContext("webgl2"),pixel=new Uint8Array(4),slider=document.querySelector("#time");
        const times=[];
        for(const t of [450,50,250,450,650,950]){
          gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);const start=performance.now();
          slider.value=t;slider.dispatchEvent(new Event("input"));gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
          times.push(performance.now()-start);
        }
        return times.slice(1);
      });
      for(const id of ids){
        const start=Date.now();
        if(page.url()==="about:blank"){
          await page.goto("http://localhost:"+(edition==="current"?8090:8091)+"/#"+id);
          await page.addStyleTag({content:".viewport{width:480px!important;height:360px!important;min-height:360px!important;align-self:start}"});
          await page.evaluate(()=>dispatchEvent(new Event("resize")));
        }else await page.evaluate(id=>location.hash=String(id),id);
        await page.waitForSelector('canvas[data-exhibit="'+id+'"]');
        const setOpening=()=>page.locator("#time").evaluate((el,time)=>{el.value=time;el.dispatchEvent(new Event("input"))},Math.round(openingPose[id]*1000));
        const wideMs=await measure();await setOpening();
        const wide=await capture();fs.writeFileSync(dir+"/"+edition+"-"+id+".webp",Buffer.from(wide,"base64"));
        let detailMs;
        if(edition==="current"){
          const result=await page.textContent("#observation");
          await page.click("#detail-view");
          assert.equal(await page.getAttribute("#detail-view","aria-pressed"),"true");
          assert.equal(await page.textContent("#observation"),result);
          const close=await capture();assert.notEqual(close,wide);
          fs.writeFileSync(dir+"/detail-"+id+".webp",Buffer.from(close,"base64"));
          detailMs=await measure();await setOpening();await page.click("#detail-view");
          assert.equal(await capture(),wide,"Camera return "+id);
          await page.click("#detail-view");await page.click("#example");
          assert.equal(await page.getAttribute("#detail-view","aria-pressed"),"false");
          assert.equal(await page.isDisabled("#detail-view"),await page.isDisabled("#left"));
          if(id===32 || id===14){
            await page.click("#reset");
            await page.click("#inspect");
            await setOpening();
            fs.writeFileSync(dir+"/inspection-"+id+".webp",Buffer.from(await capture(),"base64"));
          }
          await page.click("#reset");
        }
        assert.deepEqual(errors,[]);
        fs.appendFileSync(dir+"/samples.jsonl",JSON.stringify({id,edition,browser:browser.version(),wideMs,detailMs,heap:await cdp.send("Runtime.getHeapUsage"),checkMs:Date.now()-start})+"\n");
      }
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
