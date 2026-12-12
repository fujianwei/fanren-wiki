/* eslint-disable @typescript-eslint/no-require-imports */
// Optional Playwright check. Uses only an isolated browser context.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const output = process.env.QA_OUTPUT || "artifacts/title";
const base = process.env.BASE_URL || "http://127.0.0.1:3000";
const sizes = [[2555,1218],[2044,974],[1440,900],[1024,768],[844,390],[768,1024],[568,320],[390,844],[375,667],[320,568]];

function measureTitle() {
  const el = selector => document.querySelector(selector);
  const box = selector => el(selector).getBoundingClientRect();
  const center = rect => rect.left + rect.width / 2;
  const heading = box(".title-mark h1");
  const seal = box(".title-mark h1 span");
  const targets = [".title-mark p span", ".incense-mark", ".title-actions .imperial", ".title-actions .sub-action"];
  const positions = (node, count) => Array.from({length:count}, (_,i) => {
    const r = document.createRange();
    r.setStart(node, i);
    r.setEnd(node, i+1);
    return r.getBoundingClientRect();
  });
  const chars = positions(el(".title-mark h1").firstChild, 4);
  const stamp = positions(el(".title-mark h1 span").firstChild, 2);
  const tilted = [...document.querySelectorAll(".title-screen *")].filter(node => {
    if (!node.textContent.trim()) return false;
    const css = getComputedStyle(node);
    const m = new DOMMatrixReadOnly(css.transform === "none" ? undefined : css.transform);
    return m.b || m.c || css.rotate !== "none";
  });
  return {
    tilted: tilted.map(n => n.tagName),
    heightDelta: Math.max(...chars.map(c => c.y)) - Math.min(...chars.map(c => c.y)),
    sealDelta: Math.abs(center(stamp[0]) - center(stamp[1])),
    axisError: Math.max(...targets.map(box).filter(b => b.width).map(b => Math.abs(center(b) - center(heading)))),
    sealCentered: Math.abs(seal.y + seal.height / 2 - heading.y - heading.height / 2) < 1,
    fits: heading.left >= 0 && heading.right <= seal.left && seal.right <= innerWidth &&
      box(".title-mark").bottom <= box(".title-actions").top && document.documentElement.scrollWidth <= innerWidth
  };
}

(async () => {
  const browser = await chromium.launch({headless:true, executablePath:process.env.BROWSER_EXE, args:["--mute-audio","--no-proxy-server"]});
  try {
    fs.mkdirSync(output, {recursive:true});
    const page = await browser.newPage({reducedMotion:"reduce"});
    await page.goto(base + "/game");
    if (process.env.EXPECT_COMMIT) {
      assert.equal(await page.evaluate(async () => (await (await fetch("/version.json", {cache:"no-store"})).json()).commit), process.env.EXPECT_COMMIT);
    }
    const report = [];
    for (const saved of [false,true]) {
      if (saved) {
        await page.getByRole("button",{name:"今日同命",exact:true}).click();
        await page.getByRole("button",{name:"进入同命",exact:true}).click();
        await page.getByRole("link",{name:"返回主菜单"}).click();
      }
      await page.locator(".title-actions .imperial").waitFor();
      await page.evaluate(() => document.fonts.ready);
      for (const [width,height] of sizes) {
        await page.setViewportSize({width,height});
        // Wait for media queries and viewport-relative sizes after each resize.
        await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
        const result = await page.evaluate(measureTitle);
        report.push({width,height,saved,...result});
        const info = JSON.stringify(report.at(-1));
        assert(result.tilted.length === 0 && result.heightDelta < 1 && result.sealDelta < 1 &&
          result.axisError < 1 && result.sealCentered && result.fits, info);
        if (saved && [2555,1440,390,320,568].includes(width)) {
          await page.locator(".vista img").evaluate(img => img.decode());
          await page.screenshot({path:output + "/menu-" + width + ".png"});
        }
      }
    }
    fs.writeFileSync(output+"/layout.json",JSON.stringify(report,null,2));
    console.log("PASS", report.length, "layouts, maximum axis error", Math.max(...report.map(r => r.axisError)), "px");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
