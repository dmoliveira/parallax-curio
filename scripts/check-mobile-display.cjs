const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CURIO_BROWSER,
    args: ["--use-angle=metal"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 1,
    });
    await page.goto(process.env.CURIO_CURRENT + "/#2");
    await page.waitForSelector('canvas[data-exhibit="2"]');
    await page.click("#example");
    const obs = await page.textContent("#observation");
    await page.click("#quality-open");
    await page.selectOption("#probe", "64");
    await page.check("#large-type");
    await page.click("#quality-form [type=submit]");
    await page.click("#quality-open");
    await page.selectOption("#preset", "Low");
    await page.click("#quality-form [type=submit]");
    await page.reload();
    await page.waitForSelector('canvas[data-exhibit="2"]');
    await page.click("#quality-open");
    await page.selectOption("#preset", "Custom");
    if (
      (await page.inputValue("#probe")) !== "64" ||
      (await page.inputValue("#scale")) !== "1.7" ||
      !(await page.isChecked("#large-type"))
    )
      throw Error("Lost custom settings");
    await page.screenshot({
      path: process.env.CURIO_RESULTS + "/display-mobile.png",
    });
    await page.keyboard.press("Escape");
    if (
      !(await page
        .locator("#quality-open")
        .evaluate((el) => el === document.activeElement))
    )
      throw Error("Focus not restored");
    if (
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      )
    )
      throw Error("Page overflow");
    await page.click("#example");
    if (obs !== (await page.textContent("#observation")))
      throw Error("Lighthouse cue changed");
    await page.click("#play");
    await page.click("#quality-open");
    if ((await page.textContent("#play")) !== "Play")
      throw Error("Playing behind settings");
    await page.keyboard.press("Escape");
    for(const id of [2,36,38,40]){
      await page.evaluate(id=>location.hash=String(id),id);
      await page.waitForSelector('canvas[data-exhibit="'+id+'"]');
      await page.click("#example");
      for(const preset of ["Low","High"]){
        await page.click("#quality-open");await page.selectOption("#preset",preset);
        await page.click('#quality-form [type=submit]');
        await page.locator(".viewport").screenshot({path:process.env.CURIO_RESULTS+"/cue-"+id+"-"+preset+".png"});
      }
    }
    console.log(
      "390px viewport, saved custom effects across presets and reload, independent text size, Escape focus, paused settings, lighthouse outcome passed",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
