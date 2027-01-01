// A short, serial real-time playback pass, with cooling intervals between drawers.
const { chromium } = require("playwright");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CURIO_BROWSER,
    args: ["--use-angle=metal"],
  });
  try {
    const desktop = process.env.CURIO_LAYOUT === "desktop";
    const page = await browser.newPage({
      viewport: desktop
        ? { width: 1440, height: 900 }
        : { width: 1000, height: 720 },
      deviceScaleFactor: desktop ? 2 : 1,
    });
    const cdp = await page.context().newCDPSession(page);
    const closeUp = process.env.CURIO_VIEW === "detail";
    const output =
      process.env.CURIO_RESULTS + (closeUp ? "/detail-playback.jsonl" : desktop ? "/desktop.jsonl" : "/sweep.jsonl");
    const seen = new Set(
      fs.existsSync(output)
        ? fs
            .readFileSync(output, "utf8")
            .trim()
            .split("\n")
            .filter(Boolean)
            .map((l) => {
              const r = JSON.parse(l);
              return r.id + "/" + (r.preset || "High");
            })
        : [],
    );
    const ids = process.env.CURIO_DRAWERS
      ? process.env.CURIO_DRAWERS.split(",").map(Number)
      : Array.from({ length: 50 }, (_, i) => i + 1);
    for (const id of ids)
      for (const preset of desktop ? ["High", "Low"] : ["High"]) {
        const key = id + "/" + preset;
        if (seen.has(key)) continue;
        const thermal = execFileSync(
          "osascript",
          [
            "-l",
            "JavaScript",
            "-e",
            "ObjC.import('Foundation'); Number($.NSProcessInfo.processInfo.thermalState)",
          ],
          { encoding: "utf8" },
        ).trim();
        if (!["0", "1"].includes(thermal))
          throw Error("Thermal pause at drawer " + id);
        await new Promise((resolve) =>
          setTimeout(resolve, thermal === "0" ? 1500 : 4000),
        );
        if (seen.size === 0 || page.url() === "about:blank") {
          await page.goto(process.env.CURIO_CURRENT + "/#" + id);
          if (!desktop)
            await page.addStyleTag({
              content:
                ".viewport{width:480px!important;height:360px!important;min-height:360px!important}",
            });
        } else await page.evaluate((id) => (location.hash = String(id)), id);
        await page.waitForSelector('canvas[data-exhibit="' + id + '"]');
        if (desktop) {
          await page.click("#quality-open");
          await page.selectOption("#preset", preset);
          await page.click("#quality-form [type=submit]");
          await page.click("#reset");
        }
        if (closeUp) {
          await page.click("#detail-view");
          if (await page.getAttribute("#detail-view","aria-pressed") !== "true")
            throw Error("Close-up unavailable for drawer " + id);
        }
        await page.evaluate(() => dispatchEvent(new Event("resize")));
        const data = await page.evaluate(async (desktop) => {
          const canvas = document.querySelector("canvas"),
            gl = canvas.getContext("webgl2"),
            ext = gl.getExtension("WEBGL_debug_renderer_info");
          const device = ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
          if (
            !device ||
            !device.includes("Metal") ||
            (!desktop && (canvas.width !== 480 || canvas.height !== 360))
          )
            throw Error("Unexpected display");
          const slider = document.querySelector("#time"),
            play = document.querySelector("#play");
          let previous = slider.value,
            prior,
            warm = 6;
          const frames = [];
          const start = performance.now();
          play.click();
          while (frames.length < 60 && performance.now() - start < 6000) {
            const now = await new Promise(requestAnimationFrame);
            if (previous === slider.value) continue;
            if (prior !== undefined && warm-- <= 0) frames.push(now - prior);
            prior = now;
            previous = slider.value;
          }
          play.click();
          if (!frames.length) throw Error("No visible playback change");
          return { device, frames, width: canvas.width, height: canvas.height };
        }, desktop);
        const heap = await cdp.send("Runtime.getHeapUsage");
        seen.add(key);
        fs.appendFileSync(
          output,
          JSON.stringify({ id, preset, thermal, heap, ...(closeUp && {view:"detail"}), ...data }) + "\n",
        );
      }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
