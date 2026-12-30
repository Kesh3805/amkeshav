// Run against the static export after changing the homepage, then rebuild.
import { chromium } from "@playwright/test";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  await page.goto(process.argv[2] || "http://localhost:4310/", { waitUntil: "networkidle" });
  await page.addStyleTag({
    content: `
 body>header,#top figcaption,#top p+p,#top p+div {display:none}
 #top>.wrap {height:630px;padding:0 64px;gap:3%}
 #top h1 {font-size:130px;margin-bottom:40px}
 #top p {font-size:40px}
 #top h1 + p::after {content:"amkeshav.me";display:block;margin-top:54px;letter-spacing:0;font:500 19px var(--mono);color:var(--hot)}
 `,
  });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "src/app/opengraph-image.png" });
} finally {
  await browser.close();
}
