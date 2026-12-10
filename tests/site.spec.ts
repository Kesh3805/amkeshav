import fs from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Every case study (and essay, once there are any), straight from content/, so a new one is tested without editing this list. */
const slugs = (dir: string) =>
  !fs.existsSync(path.join("content", dir))
    ? []
    : fs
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
    // The chamber streams 12 MB and its axe pass alone runs close to 40 s; give it the room the long pages get.
    if (route.startsWith("/prototype/unwritten/")) test.setTimeout(90_000);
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

// One standard header and exit wall on every page, the homepage included.
test("every page shares the header and the exit wall", async ({ page }) => {
  for (const route of ["/", "/work/", "/work/loams/", "/research/", "/writing/", "/about/"]) {
    await page.goto(route, { waitUntil: "networkidle" });
    await expect(page.locator("header[data-header]"), route).toBeVisible();
    await expect(page.locator('header[data-header] nav[aria-label="Primary"] a'), route).toHaveCount(4);
    await expect(page.locator("body > footer a[href^='mailto:']").first(), route).toBeVisible();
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

const showTitle = /Has to be right\. Allowed to be\swrong\./;

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("homepage is complete with motion off", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: showTitle, level: 1 })).toBeVisible();
    await expect(page.locator("#entrance")).toContainText("by Keshav");
    for (const name of ["Production", "Open source", "Research", "Independent"]) {
      await expect(page.getByRole("heading", { name, exact: true, level: 2 })).toBeVisible();
    }
    await expect(page.locator("a[href^='mailto:']").first()).toBeVisible();
  });
});

// The first screen is the entrance wall: the show's title, who it is by, the floor plan, and a way to write.
for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`the first screen is the entrance wall at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "networkidle" });
    const wall = page.locator("#entrance");
    await expect(wall.getByRole("heading", { name: showTitle, level: 1 })).toBeVisible();
    await expect(wall).toContainText("by Keshav");
    await expect(wall).not.toContainText(/\d\s?ms\b/);
    await expect(page.getByRole("navigation", { name: "Floor plan" }).getByRole("link")).toHaveCount(4);
    const mail = page.locator("a[href^='mailto:']").first();
    const bottom = await mail.evaluate((a) => a.getBoundingClientRect().bottom);
    expect(bottom).toBeLessThanOrEqual(height);
  });
}

test("the floor plan's rooms lead to the rooms, and every project hangs in its room", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const plan = page.getByRole("navigation", { name: "Floor plan" });
  for (const id of ["production", "open-source", "research", "independent"]) {
    await expect(plan.locator(`a[href="#${id}"]`)).toHaveCount(1);
    await expect(page.locator(`section#${id}`)).toHaveCount(1);
  }
  for (const route of slugs("work")) {
    await expect(page.locator(`main a[href$="${route}"]`).first(), route).toBeAttached();
  }
  const production = page.locator("section#production");
  await expect(production.locator('a[href$="/work/gst-platform/"]').first()).toBeAttached();
  await expect(production.locator('a[href$="/work/cognitive-substrate/"]')).toHaveCount(0);
  // The exit wall repeats the plan as a directory.
  const directory = page.locator("body > footer").getByRole("navigation", { name: "Directory" });
  for (const id of ["production", "open-source", "research", "independent"]) {
    await expect(directory.locator(`a[href="/#${id}"]`)).toHaveCount(1);
  }
});

test("the writing room says it is empty and points to the research log", async ({ page }) => {
  await page.goto("/writing/", { waitUntil: "networkidle" });
  await expect(page.locator("main")).toContainText("Nothing published yet");
  await expect(page.locator("main a[href='/research/']")).toBeVisible();
  await expect(page.locator("a[href^='/writing/']:not([href='/writing/'])")).toHaveCount(0);
});

test("the exit wall copies the address", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "clipboard permissions are Chromium-only in Playwright");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/about/", { waitUntil: "networkidle" });
  const copy = page.locator("body > footer button");
  await expect(copy).toHaveText("Copy address");
  // Click again until the page has hydrated and the button answers.
  await expect(async () => {
    await copy.click();
    await expect(copy).toHaveText("Copied", { timeout: 1000 });
  }).toPass();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/@/);
});

test("the header lights the room in view", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.locator("section#research h2").scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 200);
  await expect(page.locator("header[data-header]")).toContainText("Research");
  await expect(page.locator('header[data-header] a[href="#research"]')).toBeVisible();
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

test("experiment anchors resolve on the research page, with the record open", async ({ page }) => {
  await page.goto("/research/#frontier-exp-009", { waitUntil: "networkidle" });
  const record = page.locator("#frontier-exp-009");
  await expect(record).toContainText("Is the modelled saving real?");
  await expect(record.locator("details")).toHaveAttribute("open", "");
  await expect(record.getByText("Question", { exact: true })).toBeVisible();
});

test("the work index lists every project", async ({ page }) => {
  await page.goto("/work/", { waitUntil: "networkidle" });
  for (const route of slugs("work")) {
    await expect(page.locator(`a[href$="${route}"]`).first(), route).toBeAttached();
  }
});

test("every registered experiment is on the homepage", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("#research a[href^='/research/#']")).toHaveCount(25);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the homepage is complete: the entrance, every room, the exit wall", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: showTitle, level: 1 })).toBeVisible();
    for (const id of ["production", "open-source", "research", "independent"]) {
      await expect(page.locator(`section#${id} a[href^='/work/']`).first(), id).toBeVisible();
    }
    await expect(page.locator("body > footer a[href^='mailto:']").first()).toBeVisible();
    // The copy button needs script, so without it the wall shows only the address.
    await expect(page.locator("body > footer button")).toBeHidden();
  });
});
