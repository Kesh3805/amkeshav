// Run against the static export after changing the homepage, then rebuild.
import { chromium } from "@playwright/test";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  await page.goto(process.argv[2] || "http://localhost:4310/", { waitUntil: "networkidle" });
  await page.addStyleTag({
    content: `
 body>header,#top~section,body>footer {display:none!important}
 .wrap {padding:80px!important;max-width:none!important}
 #top {max-width:none}
 #top h1,#top p {font-size:54px}
 `,
  });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "src/app/opengraph-image.png" });
} finally {
  await browser.close();
}
