// Compare the GST interaction across viewports and motion preferences.
//   node scripts/hero-shots.mjs <base> <outDir>
import { chromium } from "@playwright/test";
import fs from "node:fs";

const [base = "http://localhost:4310/", out = "artifacts/hero"] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });

const sizes = [
  ["desktop-1440x900", { width: 1440, height: 900 }],
  ["laptop-1280x720", { width: 1280, height: 720 }],
  ["wide-1920x1080", { width: 1920, height: 1080 }],
  ["tablet-834x1112", { width: 834, height: 1112 }],
  ["phone-390x844", { width: 390, height: 844 }, true],
  ["phone-360x740", { width: 360, height: 740 }, true],
];

const measure = (page) =>
  page.evaluate(() => ({
    nameWidth: document.querySelector("[data-hero-name]")?.getBoundingClientRect().width,
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    headerName: document.querySelector("header[data-header]")?.dataset.name,
  }));

const b = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});

for (const [label, viewport, mobile] of sizes) {
  for (const reduced of [false, true]) {
    const ctx = await b.newContext({
      viewport,
      deviceScaleFactor: mobile ? 2 : 1,
      isMobile: !!mobile,
      hasTouch: !!mobile,
      reducedMotion: reduced ? "reduce" : "no-preference",
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(base, { waitUntil: "networkidle" });
    const tag = `${label}${reduced ? "-reduced" : ""}`;

    await page.screenshot({ path: `${out}/${tag}.jpg`, type: "jpeg", quality: 80 });
    console.log(tag, JSON.stringify(await measure(page)), errors);
    await page.getByRole("button", { name: "Before" }).click();
    await page.locator("#top figure").screenshot({ path: `${out}/${tag}-before.jpg`, type: "jpeg", quality: 80 });
    await page.locator("#work").scrollIntoViewIfNeeded();
    await page.getByRole("checkbox", { name: /June/ }).uncheck();
    await page.locator("#work").screenshot({ path: `${out}/${tag}-parergon.jpg`, type: "jpeg", quality: 80 });
    await ctx.close();
  }
}

// Without scripts: everything finished in the markup.
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${out}/desktop-1440x900-no-js.jpg`, type: "jpeg", quality: 80 });
  await ctx.close();
}

await b.close();
