// Capture desktop and phone layouts across the static export.
//   node scripts/page-shots.mjs <base> <outDir>
import { chromium } from "@playwright/test";
import fs from "node:fs";

const [base = "http://localhost:4310/", out = "artifacts/pages"] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });

const routes = [
  ["home", "/", 6],
  ["resume", "/resume/", 3],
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

const b = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});

for (const [size, viewport, mobile] of sizes) {
  for (const [name, path, screens] of routes) {
    const ctx = await b.newContext({ viewport, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(new URL(path, base).href, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const steps = Math.min(
      mobile ? screens + 4 : screens,
      Math.ceil((await page.evaluate(() => document.documentElement.scrollHeight)) / (viewport.height * 0.9)),
    );
    for (let i = 0; i < steps; i++) {
      if (i > 0) {
        await page.evaluate((h) => {
          const y = window.scrollY + h * 0.9;
          window.scrollTo(0, y);
        }, viewport.height);
        await page.waitForTimeout(550);
      }
      await page.screenshot({
        path: `${out}/${size}-${name}-${String(i).padStart(2, "0")}.jpg`,
        type: "jpeg",
        quality: 55,
      });
    }
    const m = await page.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      height: document.documentElement.scrollHeight,
    }));
    console.log(`${size} ${name}`, JSON.stringify(m), errors.length ? `ERRORS ${errors.join(" | ")}` : "");
    await ctx.close();
  }
}
await b.close();
