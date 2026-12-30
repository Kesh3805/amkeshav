// Run against the static export after changing the homepage, then rebuild.
import { chromium } from "@playwright/test";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  await page.goto(process.argv[2] || "http://localhost:4310/", { waitUntil: "networkidle" });
  await page.addStyleTag({
    content: `
 body>header,#top h1~div:has(button),#top h1~p,#top a {display:none!important}
 #top>.wrap {height:630px;padding:64px;display:flex;flex-direction:column;justify-content:space-between}
 #top h1 {font-size:330px}
 #top h1+div {align-self:auto;padding:0}
 #top h1+div p {font-size:36px;max-width:26em}
 `,
  });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "src/app/opengraph-image.png" });
} finally {
  await browser.close();
}
