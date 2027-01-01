// Replay on the two served releases in fresh Chromium contexts, using identical input poses.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
(async () => {
  const hardware = process.env.CURIO_DEVICE === "metal";
  const browser = await chromium.launch({
    executablePath: process.env.CURIO_BROWSER || undefined,
    args: hardware
      ? ["--use-angle=metal"]
      : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  const dest = process.env.CURIO_RESULTS || "results/display";
  fs.mkdirSync(dest, { recursive: true });
  try {
    for (const variant of ["reference", "current"]) {
      const base =
        process.env[
          variant === "reference" ? "CURIO_REFERENCE" : "CURIO_CURRENT"
        ] ||
        (variant === "reference"
          ? "http://localhost:8091"
          : "http://localhost:8090");
      const ids = process.env.CURIO_DRAWERS
        ? process.env.CURIO_DRAWERS.split(",").map(Number)
        : hardware
          ? [3, 36, 40]
          : Array.from({ length: 50 }, (_, i) => i + 1);
      for (const id of ids) {
        if (hardware) {
          const state = require("node:child_process")
            .execFileSync(
              "osascript",
              [
                "-l",
                "JavaScript",
                "-e",
                "ObjC.import('Foundation'); Number($.NSProcessInfo.processInfo.thermalState)",
              ],
              { encoding: "utf8" },
            )
            .trim();
          if (!["0", "1"].includes(state))
            throw Error("Paused for thermal pressure " + state);
          await new Promise((resolve) =>
            setTimeout(resolve, state === "0" ? 1200 : 3200),
          );
        }
        const context = await browser.newContext({
          viewport: { width: 1000, height: 720 },
          deviceScaleFactor: 1,
        });
        try {
          const page = await context.newPage(),
            errors = [];
          page.on("pageerror", (e) => errors.push(e.message));
          const start = Date.now();
          await page.goto(base + "/#" + id);
          await page.waitForSelector('canvas[data-exhibit="' + id + '"]');
          await page.addStyleTag({
            content:
              ".viewport{width:480px!important;height:360px!important;min-height:360px!important}",
          });
          await page.evaluate(() => dispatchEvent(new Event("resize")));
          const coldMs = Date.now() - start;
          const preset = async (name) => {
            await page.click("#quality-open");
            await page.selectOption("#preset", name);
            await page.click("#quality-form [type=submit]");
          };
          const observe = () => page.locator("#observation").innerText();
          await page.click("#example");
          const expected = await observe();
          const dimensions = {};
          if (variant === "current") {
            for (const name of ["Low", "Medium", "Ultra", "High"]) {
              await preset(name);
              if ((await observe()) !== expected)
                throw Error("Changed example result in " + id + " / " + name);
              dimensions[name] = await page
                .locator("canvas")
                .first()
                .evaluate((c) => [c.width, c.height]);
            }
            if (dimensions.Low[0] >= dimensions.High[0])
              throw Error("Resolution did not change");
            if (id === 3) {
              await page.click("#quality-open");
              await page.selectOption("#probe", "64");
              await page.check("#large-type");
              await page.click("#quality-form [type=submit]");
              await page.reload();
              await page.waitForSelector('canvas[data-exhibit="3"]');
              await page.click("#quality-open");
              if (
                (await page.inputValue("#preset")) !== "Custom" ||
                (await page.inputValue("#probe")) !== "64" ||
                !(await page.isChecked("#large-type"))
              )
                throw Error("Custom preferences lost");
              await page.selectOption("#preset", "Ultra");
              await page.click("#quality-cancel");
              await page.click("#quality-open");
              if ((await page.inputValue("#preset")) !== "Custom")
                throw Error("Cancel committed");
              await page.click("#quality-default");
              if (!(await page.isChecked("#large-type")))
                throw Error("Graphics reset text size");
              await page.uncheck("#large-type");
              await page.click("#quality-form [type=submit]");
            }
          }
          await page.addStyleTag({
            content:
              ".viewport{width:480px!important;height:360px!important;min-height:360px!important}",
          });
          await page.evaluate(() => dispatchEvent(new Event("resize")));
          await page.click("#reset");
          if (id === 2 || id === 3)
            await page
              .locator("canvas")
              .first()
              .screenshot({
                path: path.join(dest, variant + "-" + id + ".png"),
              });
          const stress = [3, 36, 40].includes(id),
            presets =
              variant === "current" && stress ? ["High", "Low"] : ["High"];
          for (const name of presets) {
            if (variant === "current" && name === "Low") await preset(name);
            const record = await page.evaluate(
              async ({ stress }) => {
                const canvas = document.querySelector("canvas"),
                  gl = canvas.getContext("webgl2"),
                  px = new Uint8Array(4);
                const ext = gl.getExtension("WEBGL_debug_renderer_info");
                const device = ext
                  ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
                  : gl.getParameter(gl.RENDERER);
                const time = document.querySelector("#time"),
                  samples = [],
                  intervals = [];
                const count = stress ? 90 : 5,
                  warm = stress ? 8 : 1;
                let last;
                for (let i = -warm; i < count; i++) {
                  const stamp = await new Promise(requestAnimationFrame);
                  const start = performance.now();
                  time.value = stress
                    ? Math.round(((i + warm) * 1000) / (count + warm))
                    : Math.max(0, i) * 200 + 50;
                  time.dispatchEvent(new Event("input"));
                  const submitted = performance.now();
                  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
                  if (i >= 0) {
                    samples.push([
                      submitted - start,
                      performance.now() - start,
                    ]);
                    intervals.push(stamp - last);
                  }
                  last = stamp;
                }
                return {
                  device,
                  width: canvas.width,
                  height: canvas.height,
                  samples,
                  intervals,
                };
              },
              { stress },
            );
            if (
              record.width !== Math.floor(480 * (name === "Low" ? 0.7 : 1)) ||
              record.height !== Math.floor(360 * (name === "Low" ? 0.7 : 1))
            )
              throw Error(
                "Unexpected canvas " +
                  record.width +
                  "x" +
                  record.height +
                  " " +
                  name,
              );
            if (hardware) {
              record.playback = await page.evaluate(async () => {
                const slider = document.querySelector("#time"),
                  play = document.querySelector("#play");
                const frames = [];
                let previous = slider.value,
                  prior,
                  first;
                play.click();
                const start = performance.now();
                for (let i = 0; i < 540 && frames.length < 90; i++) {
                  const now = await new Promise(requestAnimationFrame);
                  if (previous !== slider.value) {
                    if (prior !== undefined) frames.push(now - prior);
                    else first = now - start;
                    prior = now;
                    previous = slider.value;
                  }
                  if (now - start > 7000) break;
                }
                play.click();
                return { firstResponseMs: first, frames };
              });
              if (id === 3 && name === "High") {
                record.clockReplay = await page.evaluate(() => {
                  const native = requestAnimationFrame,
                    cancel = cancelAnimationFrame,
                    play = document.querySelector("#play"),
                    slider = document.querySelector("#time");
                  let next;
                  try {
                    window.requestAnimationFrame = (cb) => {
                      next = cb;
                      return 1;
                    };
                    window.cancelAnimationFrame = () => {
                      next = undefined;
                    };
                    slider.value = 0;
                    slider.dispatchEvent(new Event("input"));
                    play.click();
                    const start = performance.now(),
                      trace = [];
                    for (let n = 1; n <= 40; n++) {
                      next(start + n * 200);
                      trace.push(+slider.value);
                    }
                    play.click();
                    return trace;
                  } finally {
                    window.requestAnimationFrame = native;
                    window.cancelAnimationFrame = cancel;
                  }
                });
              }
            }
            if (hardware && /swiftshader|llvmpipe/i.test(record.device))
              throw Error("Software fallback: " + record.device);
            if (errors.length) throw Error(errors.join(", "));
            fs.appendFileSync(
              path.join(dest, "samples.jsonl"),
              JSON.stringify({
                id,
                variant,
                preset: name,
                coldMs,
                dimensions,
                expected,
                browser: browser.version(),
                ...record,
              }) + "\n",
            );
          }
        } finally {
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
