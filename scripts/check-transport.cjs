// Test the timeline at phone width with an explicit clock to make reversals repeatable.
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CURIO_BROWSER,args:["--use-angle=metal","--mute-audio"]});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844}});
    await page.goto(process.env.CURIO_CURRENT+"/#14/detail");
    await page.waitForSelector('canvas[data-exhibit="14"]');
    const phases=await page.evaluate(()=>{
      const play=document.querySelector("#play"),rate=document.querySelector("#play-rate"),slider=document.querySelector("#time");
      let now=10000,callback;
      performance.now=()=>now;
      window.requestAnimationFrame=fn=>{callback=fn;return 1};
      window.cancelAnimationFrame=()=>{callback=undefined};
      const advance=ms=>{now+=ms;callback(now);return Number(slider.value)};
      const speed=value=>{rate.value=value;rate.dispatchEvent(new Event("change"))};
      slider.value=25;slider.dispatchEvent(new Event("input"));
      play.click();const fast=advance(800);
      speed("-1");const reverse=advance(1600);
      speed("-0.25");const slowBack=advance(800);
      speed("0.25");const slow=advance(800);
      speed("0.5");const half=advance(800);
      play.click();return [fast,reverse,slowBack,slow,half,play.textContent];
    });
    assert.deepEqual(phases,[125,925,900,925,975,"Play"]);
    assert.equal(await page.locator("#detail-view").getAttribute("aria-pressed"),"true");
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    console.log("Phone-width playback passed all five speeds, reversal through zero, pause and close-up retention.");
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
