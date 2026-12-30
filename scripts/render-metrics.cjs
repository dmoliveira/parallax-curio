// Run on a hosted runner against the checked-out site and a pinned Chromium.
const { chromium } = require("playwright");
const fs = require("node:fs");
(async () => {
  const browser = await chromium.launch({
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    const { examples } = await import("../site/workshop/examples.js");
    const { openingPose } = await import("../site/workshop/views.js");
    const { exhibits } = await import("../site/catalog.js");
    const base = process.env.CURIO_URL || "http://127.0.0.1:8090";
    const label = process.env.CURIO_VARIANT || "current";
    fs.mkdirSync("results/" + label, { recursive: true });
    const ids=(process.env.CURIO_DRAWERS || "").split(",").filter(Boolean).map(Number);
    for (const entry of exhibits.filter(e=>!ids.length||ids.includes(e.id))) {
      const context = await browser.newContext({
        viewport: { width: 1100, height: 740 },
        deviceScaleFactor: 1,
      });
      try {
        const page = await context.newPage();
        const begun = Date.now();
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.goto(base + "/#" + entry.id);
        await page.addStyleTag({
          content:
            ".viewport{height:480px!important;min-height:480px!important;width:640px!important;align-self:start}",
        });
        await page.evaluate(() => window.dispatchEvent(new Event("resize")));
        await page.waitForSelector('canvas[data-exhibit="' + entry.id + '"]');
        await page.locator("#metrics").evaluate((el) => (el.open = true));
        const samples = await page.evaluate(() => {
          const gl = document.querySelector("canvas").getContext("webgl2");
          const pixel = new Uint8Array(4),
            slider = document.querySelector("#time");
          const samples = [];
          for (const t of [450, 50, 250, 450, 650, 950]) {
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
            const start = performance.now();
            slider.value = t;
            slider.dispatchEvent(new Event("input"));
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
            const syncedMs = performance.now() - start;
            const info = document.querySelector("#reading").dataset;
            samples.push({
              t: t / 1000,
              syncedMs,
              submitMs: +info.submitMs,
              drawCalls: +info.calls,
              triangles: +info.triangles,
              geometries: +info.geometries,
            });
          }
          return samples.slice(1);
        });
        const cdp = await context.newCDPSession(page);
        const heap = await cdp.send("Runtime.getHeapUsage");
        if (label === "current") {
          for (const control of ["#value", "#edit-b", "#edit-c"])
            await page.locator(control).evaluate((slider) => {
              slider.value = 73;
              slider.dispatchEvent(new Event("input"));
            });
          await page.locator("#inspect").click();
          await page.locator("#wire").click();
          const text = await page.locator("#observation").textContent();
          if (!text || /NaN|Infinity/.test(text))
            throw Error(entry.title + " invalid observation");
          await page.locator("#wire").click();
          await page.locator("#inspect").click();
          await page.locator("#pin").click();
          if (!(await page.locator("#pinned").isVisible()))
            throw Error(entry.title + " pin failed");
          await page.locator("#dismiss").click();
          const example=examples[entry.id];
          await page.locator("#example").click();
          for (const [id,value] of [["value",example.k],["edit-b",example.b],["edit-c",example.c],["time",example.time]]) {
            if (Number(await page.locator("#"+id).inputValue())!==value) throw Error("Example control "+entry.id+" "+id);
          }
          if ((await page.locator("#inspect").getAttribute("aria-pressed"))!==String(example.mode)) throw Error("Example inspection "+entry.id);
          await page.locator("#closer").click();
          await page.locator("#farther").click();
          const result=await page.locator("#observation").textContent();
          if (!result || /NaN|Infinity/.test(result)) throw Error("Example result "+entry.id);
          await page.locator("#wire").click();
          await page.locator("#reset").click();
          if ((await page.locator("#wire").getAttribute("aria-pressed"))!=="false") throw Error("Reset wireframe "+entry.id);
          if ((await page.locator("#edit-b").inputValue()) !== "50")
            throw Error(entry.title + " reset failed");
        }
        const cover = await page.evaluate((initial) => {
          const slider = document.querySelector("#time");
          slider.value = Math.round(initial * 1000);
          slider.dispatchEvent(new Event("input"));
          const c = document.querySelector("canvas"),
            preview = document.createElement("canvas");
          preview.width = 480;
          preview.height = 360;
          preview.getContext("2d").drawImage(c, 0, 0, 480, 360);
          return preview.toDataURL("image/webp", 0.91).split(",")[1];
        }, openingPose[entry.id]);
        fs.writeFileSync(
          "results/" + label + "/" + entry.id + ".webp",
          Buffer.from(cover, "base64"),
        );
        if(label==="current" && entry.id===38) {
          await page.setViewportSize({width:390,height:844});
          const vp=page.locator(".viewport");
          await vp.evaluate(el=>el.style.setProperty("width","100%","important"));
          await page.evaluate(()=>window.dispatchEvent(new Event("resize")));
          await page.locator("#example").click();
          if(!await page.locator("#left").isDisabled())throw Error("Registration camera unlocked");
          if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error("Mobile overflow");
          await page.locator("#pin").click();
          if(await page.locator("#pin-note").textContent()!==await page.locator("#observation").textContent())throw Error("Pinned measurement changed");
          await page.locator("#dismiss").click();
          await vp.screenshot({path:"results/"+label+"/mobile-registration.png"});
          await page.locator("#reset").click();
          if(await page.locator("#left").isDisabled())throw Error("Orbit stayed locked");
          await page.setViewportSize({width:1100,height:740});
          await vp.evaluate(el=>el.style.setProperty("width","640px","important"));
          await page.evaluate(()=>window.dispatchEvent(new Event("resize")));
        }
        if (errors.length) throw Error(errors.join("; "));
        const canvas = await page
          .locator("canvas")
          .first()
          .evaluate((c) => [c.width, c.height]);
        fs.appendFileSync(
          "results/" + label + "/render.jsonl",
          JSON.stringify({
            id: entry.id,
            chromium: browser.version(),
            canvas,
            heap,
            samples,
            verificationMs: Date.now() - begun,
          }) + "\n",
        );
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
