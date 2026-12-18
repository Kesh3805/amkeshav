// Frames of every page for design review: desktop and phone, screen by screen down each page (the homepage's
// sideways work track included), plus a few measurements (sideways overflow, where the page head's hot line sits,
// counters that never reached their value, console errors).
//   node scripts/page-shots.mjs <base> <outDir>
import { chromium } from "@playwright/test";
import fs from "node:fs";

const [base = "http://localhost:4310/", out = "artifacts/pages"] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });

const routes = [
  ["home", "/", 11],
  ["work", "/work/", 4],
  ["case-gst", "/work/gst-platform/", 4],
  ["research", "/research/", 3],
  ["about", "/about/", 3],
  ["404", "/nothing-here/", 2],
];
const sizes = [
  ["desktop", { width: 1440, height: 900 }, false],
  ["phone", { width: 390, height: 844 }, true],
];

const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

for (const [size, viewport, mobile] of sizes) {
  for (const [name, path, screens] of routes) {
    const ctx = await b.newContext({ viewport, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(new URL(path, base).href, { waitUntil: "networkidle" });
    await page.waitForTimeout(2600);
    const steps = mobile ? screens + 2 : screens;
    for (let i = 0; i < steps; i++) {
      if (i > 0) {
        await page.evaluate((h) => {
          const y = window.scrollY + h * 0.9;
          if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true });
          else window.scrollTo(0, y);
        }, viewport.height);
        await page.waitForTimeout(1500);
      }
      const file = `${out}/${size}-${name}-${String(i).padStart(2, "0")}.jpg`;
      try {
        await page.screenshot({ path: file, type: "jpeg", quality: 55, timeout: 15000 });
      } catch (e) {
        // A frame that never settles is itself a finding: say where the page was and what was still running.
        const at = await page
          .evaluate(() => ({
            y: Math.round(window.scrollY),
            animations: document.getAnimations().length,
            curtain: document.querySelectorAll("[class*='curtain']").length,
            tone: document.querySelector("[data-header]")?.getAttribute("data-tone"),
          }))
          .catch(() => "unreachable");
        console.log(`STALL ${size} ${name} ${i}`, String(e).split("\n")[0], JSON.stringify(at));
        await page.screenshot({ path: file, type: "jpeg", quality: 55, timeout: 15000, animations: "disabled" }).catch(() => {});
      }
    }
    const m = await page.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      seamTop: document.querySelector("[data-variant='band']")?.style.getPropertyValue("--seam-top") ?? null,
      height: document.documentElement.scrollHeight,
    }));
    console.log(`${size} ${name}`, JSON.stringify(m), errors.length ? `ERRORS ${errors.join(" | ")}` : "");
    await ctx.close();
  }
}
// A page change: from the homepage to Work by the header link, caught while the curtain lifts and once it has gone.
for (const [size, viewport, mobile] of sizes) {
  const ctx = await b.newContext({ viewport, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);
  await page.locator('header[data-header] nav a[href$="/work/"]').click();
  for (const ms of [120, 360, 900]) {
    await page.waitForTimeout(ms - (ms === 120 ? 0 : ms === 360 ? 120 : 360));
    await page.screenshot({ path: `${out}/${size}-nav-${String(ms).padStart(4, "0")}ms.jpg`, type: "jpeg", quality: 55 });
  }
  console.log(`${size} nav`, page.url());
  await ctx.close();
}
await b.close();
