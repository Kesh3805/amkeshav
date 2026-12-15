// Frames of the homepage's opening, for review: desktop and phone, the intro as it plays, a mouse over the name,
// part way through the scroll chapter, and reduced motion. Also prints the measurements the masthead is meant to
// hold (the name filling its measure, no sideways overflow, the header leaving its own name out).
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
  page.evaluate(() => {
    const m = document.querySelector("[data-hero-masthead]");
    const letters = document.querySelector("[data-name-letters]");
    const inner = m?.parentElement;
    const cs = inner ? getComputedStyle(inner) : null;
    const content = inner ? inner.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) : 0;
    const lr = letters?.getBoundingClientRect();
    return {
      ratio: m?.style.getPropertyValue("--ratio"),
      nameFont: letters ? getComputedStyle(letters).fontSize : null,
      nameWidth: lr ? Math.round(lr.width) : null,
      nameLeft: lr ? Math.round(lr.left) : null,
      content: Math.round(content),
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      headerName: document.querySelector("header[data-header]")?.dataset.name ?? null,
      seamTop: document.querySelector("[data-hero-field]")?.style.getPropertyValue("--seam-top"),
    };
  });

const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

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

    if (!reduced && label === "desktop-1440x900") {
      // The intro, as it plays.
      await page.reload({ waitUntil: "domcontentloaded" });
      const t0 = Date.now();
      for (const t of [250, 700, 1200, 1700, 2300, 3200]) {
        await page.waitForTimeout(Math.max(0, t - (Date.now() - t0)));
        await page.screenshot({ path: `${out}/${tag}-intro-${String(t).padStart(4, "0")}ms.jpg`, type: "jpeg", quality: 80 });
      }
    }
    await page.waitForTimeout(reduced ? 800 : 4000);
    await page.screenshot({ path: `${out}/${tag}.jpg`, type: "jpeg", quality: 80 });
    console.log(tag, JSON.stringify(await measure(page)), errors.length ? `ERRORS ${errors.join(" | ")}` : "");

    if (!reduced && !mobile) {
      // A mouse over the third letter.
      const box = await page.locator("[data-ch]").nth(2).boundingBox();
      if (box) {
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 12 });
        await page.waitForTimeout(900);
        await page.screenshot({ path: `${out}/${tag}-hover.jpg`, type: "jpeg", quality: 80 });
      }
      await page.mouse.move(5, viewport.height - 5);
      // Part way through the scroll chapter, then past it.
      for (const f of [0.25, 1.1]) {
        await page.mouse.wheel(0, viewport.height * f);
        await page.waitForTimeout(1500);
        await page.screenshot({ path: `${out}/${tag}-scroll-${f}.jpg`, type: "jpeg", quality: 80 });
        console.log(`${tag} scroll ${f}`, JSON.stringify(await measure(page)));
      }
    }
    if (!reduced && mobile) {
      await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.9));
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${out}/${tag}-scrolled.jpg`, type: "jpeg", quality: 80 });
      console.log(`${tag} scrolled`, JSON.stringify(await measure(page)));
    }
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
