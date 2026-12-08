import fs from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Every case study and essay, straight from content/, so a new one is tested without editing this list. */
const slugs = (dir: string) =>
  fs
    .readdirSync(path.join("content", dir))
    .filter((f) => /\.mdx?$/.test(f))
    .map((f) => `/${dir}/${f.replace(/\.mdx?$/, "")}/`);

const routes = [
  "/",
  "/work/",
  ...slugs("work"),
  "/research/",
  "/writing/",
  ...slugs("writing"),
  "/about/",
  "/prototype/unwritten/",
  "/prototype/unwritten/frontier/",
];

/** The chamber streams 12 MB and keeps rendering, so it never goes network-idle: wait for load there. */
const settled = (route: string) => (route.startsWith("/prototype/unwritten/") ? "load" : "networkidle");

for (const route of routes) {
  test(`${route} renders one h1, no console errors, no axe violations`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(route, { waitUntil: settled(route) });
    await expect(page.locator("h1")).toHaveCount(1);
    expect(errors).toEqual([]);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}

// The folio's dark theme must hold WCAG AA too: one page of every template.
test.describe("dark theme", () => {
  test.use({ colorScheme: "dark" });
  // /research/ is the longest page; axe on it can pass 30 s when the whole suite runs in parallel.
  test.describe.configure({ timeout: 90_000 });
  for (const route of ["/", "/work/", "/work/frontier/", "/research/", "/writing/", "/writing/gst-returns-read-model/", "/about/"]) {
    test(`${route} has no axe violations in the dark theme`, async ({ page }) => {
      await page.goto(route, { waitUntil: "networkidle" });
      expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("dark");
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });
  }
});

// docs/homepage/BRIEF.md §G: one standard header and footer on every page, the homepage included.
test("every page shares the folio header and footer", async ({ page }) => {
  for (const route of ["/", "/work/", "/work/loams/", "/research/", "/writing/", "/about/"]) {
    await page.goto(route, { waitUntil: "networkidle" });
    await expect(page.locator("header[data-header]"), route).toBeVisible();
    await expect(page.locator('header[data-header] nav[aria-label="Primary"] a'), route).toHaveCount(4);
    await expect(page.locator("body > footer a[href^='mailto:']"), route).toBeVisible();
  }
  await page.goto("/research/", { waitUntil: "networkidle" });
  await expect(page.locator('header[data-header] a[aria-current="page"]')).toHaveText("Research");
});

test("no page scrolls sideways", async ({ page }) => {
  test.setTimeout(240_000);
  for (const route of routes) {
    await page.goto(route, { waitUntil: settled(route) });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, route).toBeLessThanOrEqual(0);
  }
});

// Release gate 4 (ChatGPT, 12 Nov 2026): no route scrolls sideways at any of the target viewports.
for (const [width, height] of [[320, 720], [375, 812], [390, 844], [768, 1024], [1440, 900], [1920, 1080]]) {
  test(`no page scrolls sideways at ${width}×${height}`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width, height });
    const wide: string[] = [];
    for (const route of routes) {
      await page.goto(route, { waitUntil: settled(route) });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 0) wide.push(`${route} +${overflow}px`);
    }
    expect(wide).toEqual([]);
  });
}

// Release ruling (a), 12 Nov 2026: the superseded Threshold/Vault/Field prototype is retired from the site.
test("the retired art-direction prototype is gone", async ({ page }) => {
  const res = await page.goto("/prototype/");
  expect(res?.status()).toBe(404);
});

test("unknown routes get the 404 page", async ({ page }) => {
  const res = await page.goto("/nothing-here/");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toContainText("Not here");
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("homepage is complete with motion off", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Keshav", level: 1 })).toBeVisible();
    await expect(page.locator("section").first()).toContainText("backend engineer at C1X");
    for (const name of ["Work", "Writing"]) {
      await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    }
    await expect(page.locator("a[href^='mailto:']").first()).toBeVisible();
  });
});

// The first screen is about the person: the statement and how to reach him, with no metrics in it.
for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`the first screen is the statement and contact links at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "networkidle" });
    const hero = page.locator("section").first();
    await expect(hero.getByRole("heading", { name: "Keshav", level: 1 })).toBeVisible();
    await expect(hero).toContainText("research systems in Rust");
    await expect(hero).not.toContainText(/\d\s?ms\b/);
    const mail = hero.locator("a[href^='mailto:']");
    const bottom = await mail.evaluate((a) => a.getBoundingClientRect().bottom);
    expect(bottom).toBeLessThanOrEqual(height);
  });
}

test("the homepage lists every project, own work first and C1X work in its own group", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  for (const route of slugs("work")) {
    await expect(page.locator(`#work a[href$="${route}"]`).first(), route).toBeAttached();
  }
  const c1x = page.getByRole("list", { name: "At C1X" });
  await expect(c1x.locator('a[href$="/work/gst-platform/"]')).toBeAttached();
  await expect(c1x.locator('a[href$="/work/cognitive-substrate/"]')).toHaveCount(0);
  await expect(page.locator("#writing a[href^='/writing/']").first()).toBeAttached();
});

test("the exp-009 instrument works from the keyboard", async ({ page }) => {
  await page.goto("/work/frontier/", { waitUntil: "networkidle" });
  const slider = page.getByRole("slider", { name: /Cases run before the first failure/ }).first();
  await slider.focus();
  await page.keyboard.press("Home");
  await expect(slider).toHaveAttribute("aria-valuetext", /k = 1 of 199/);
  await page.keyboard.press("End");
  await expect(slider).toHaveAttribute("aria-valuetext", /k = 199 of 199: the model promised 0.0%/);
});

test("experiment anchors resolve on the research page", async ({ page }) => {
  await page.goto("/research/#frontier-exp-009", { waitUntil: "networkidle" });
  await expect(page.locator("#frontier-exp-009")).toContainText("Is the modelled saving real?");
});

test("the work index lists every project", async ({ page }) => {
  await page.goto("/work/", { waitUntil: "networkidle" });
  for (const route of slugs("work")) {
    await expect(page.locator(`a[href$="${route}"]`).first(), route).toBeAttached();
  }
});

test("theme toggle switches and persists", async ({ page }) => {
  await page.goto("/about/", { waitUntil: "networkidle" });
  const before = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.getByRole("button", { name: /Switch to/ }).click();
  const after = await page.evaluate(() => document.documentElement.dataset.theme);
  expect(after).not.toBe(before);
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(after);
});

// Figure 1 is drawn from the Cognitive Substrate trace, and its numbers are the trace's.
test("Figure 1 replays the flagship trace, and both replays decide what the trace says", async ({ page }) => {
  const trace = JSON.parse(fs.readFileSync("content/research/data/cs-flagship-trace.json", "utf8"));
  await page.goto("/", { waitUntil: "networkidle" });
  const fig = page.locator("figure", { has: page.locator("#fig1-caption") });
  await expect(fig.getByRole("heading", { name: /One belief, recorded, refuted and replayed/ })).toBeVisible();
  await expect(fig.getByRole("img", { name: new RegExp(`belief ${trace.beliefs[0].id}`) })).toBeAttached();
  const log = fig.locator("ol").filter({ hasText: "Recorded at" });
  await expect(log).toContainText(`Recorded at ${trace.revisions[0].confidence.toFixed(2)}`);
  await expect(log).toContainText(`Revision 2, disputed, ${trace.revisions[1].confidence.toFixed(2)}`);
  const decisions = fig.locator("table tfoot tr");
  await expect(decisions).toContainText(trace.replays.exact.decision);
  await expect(decisions).toContainText(trace.replays.counterfactual.decision);
  await expect(fig.locator("#fig1-caption")).toContainText(trace.traceId.slice(0, 8));
});

test("the trace can be scrubbed from the keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  const scrub = page.getByRole("slider", { name: "Time in the trace" });
  await scrub.focus();
  await page.keyboard.press("Home");
  await expect(scrub).toHaveAttribute("aria-valuetext", /Mon 1 Jun/);
  await page.keyboard.press("End");
  await expect(scrub).toHaveAttribute("aria-valuetext", /retracted/i);
});

test("every registered experiment is on the homepage", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("#research a[href^='/research/#']")).toHaveCount(25);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the homepage is complete: the name, Figure 1, the work and the writing", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Keshav", level: 1 })).toBeVisible();
    await expect(page.locator("#fig1-caption")).toBeVisible();
    await expect(page.getByRole("button", { name: /Replay|Play|Pause/ })).toBeHidden();
    await expect(page.locator("#work a[href^='/work/']").first()).toBeVisible();
    await expect(page.locator("#writing a[href^='/writing/']").first()).toBeVisible();
  });
});
