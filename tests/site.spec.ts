import fs from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Every case study, straight from content/, so a new one is tested without editing this list. */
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
  "/about/",
  "/prototype/unwritten/",
  "/prototype/unwritten/frontier/",
];

/** The chamber streams 12 MB and keeps rendering, so it never goes network-idle: wait for load there. */
const settled = (route: string) =>
  route.startsWith("/prototype/unwritten/") ? "load" : "networkidle";

for (const route of routes) {
  test(`${route} renders one h1, no console errors, no axe violations`, async ({
    page,
  }) => {
    // The chamber streams 12 MB and its axe pass alone runs close to 40 s; give it the room the long pages get.
    if (route.startsWith("/prototype/unwritten/")) test.setTimeout(90_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(route, { waitUntil: settled(route) });
    await expect(page.locator("h1")).toHaveCount(1);
    expect(errors).toEqual([]);
    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}

// One standard header and exit wall on every page, the homepage included.
test("every page shares the header and the exit wall", async ({ page }) => {
  for (const route of [
    "/",
    "/work/",
    "/work/loams/",
    "/research/",
    "/about/",
  ]) {
    await page.goto(route, { waitUntil: "networkidle" });
    await expect(page.locator("header[data-header]"), route).toBeVisible();
    await expect(
      page.locator('header[data-header] nav[aria-label="Primary"] a'),
      route,
    ).toHaveCount(3);
    await expect(
      page.locator("body > footer a[href^='mailto:']").first(),
      route,
    ).toBeVisible();
  }
  await page.goto("/research/", { waitUntil: "networkidle" });
  await expect(
    page.locator('header[data-header] a[aria-current="page"]'),
  ).toHaveText("Research");
});

test("no page scrolls sideways", async ({ page }) => {
  test.setTimeout(240_000);
  for (const route of routes) {
    await page.goto(route, { waitUntil: settled(route) });
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow, route).toBeLessThanOrEqual(0);
  }
});

// Release gate 4 (ChatGPT, 12 Nov 2026): no route scrolls sideways at any of the target viewports.
for (const [width, height] of [
  [320, 720],
  [375, 812],
  [390, 844],
  [768, 1024],
  [1440, 900],
  [1920, 1080],
]) {
  test(`no page scrolls sideways at ${width}×${height}`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width, height });
    const wide: string[] = [];
    for (const route of routes) {
      await page.goto(route, { waitUntil: settled(route) });
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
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
    await expect(
      page.getByRole("heading", { name: showTitle, level: 1 }),
    ).toBeVisible();
    // No pin, no sideways track: the six works stand as a plain column.
    await expect(page.locator("#work [data-track]")).not.toHaveAttribute(
      "data-track",
      "on",
    );
    await expect(page.locator("#work [data-panel]")).toHaveCount(6);
    await page.locator("#work [data-panel]").last().scrollIntoViewIfNeeded();
    await expect(page.locator("#work [data-panel]").last()).toBeVisible();
    await expect(page.locator("a[href^='mailto:']").first()).toBeVisible();
  });
});

// The first screen is the title on the field, and a way to write.
for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  test(`the first screen holds the title and the ask at ${width}×${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "networkidle" });
    const hero = page.locator("section#top");
    await expect(
      hero.getByRole("heading", { name: showTitle, level: 1 }),
    ).toBeVisible();
    await expect(hero).not.toContainText(/\d\s?ms\b/);
    const mail = page.locator("a[href^='mailto:']").first();
    const bottom = await mail.evaluate((a) => a.getBoundingClientRect().bottom);
    expect(bottom).toBeLessThanOrEqual(height);
  });
}

test("every project is linked from the homepage", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  for (const route of slugs("work")) {
    await expect(
      page.locator(`main a[href$="${route}"]`).first(),
      route,
    ).toBeAttached();
  }
});

test("a tab into a work panel off to the side brings it on screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });
  const last = page.locator("#work [data-panel]").last();
  await last.locator("a").first().focus();
  await expect(last.locator("a").first()).toBeInViewport();
});

test("the writing section is gone: no page, and nothing links to it", async ({
  page,
}) => {
  const res = await page.goto("/writing/");
  expect(res?.status()).toBe(404);
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("a[href^='/writing']")).toHaveCount(0);
});

test("the header reads the surface under it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });
  const header = page.locator("header[data-header]");
  await expect(header).toHaveAttribute("data-tone", "night");
  // Park each section just under the header, through Lenis when it runs.
  const park = (sel: string) =>
    page.evaluate((sel) => {
      const y = document.querySelector(sel)!.getBoundingClientRect().top + window.scrollY - 8;
      if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
    }, sel);
  await park("#index");
  await expect(header).toHaveAttribute("data-tone", "paper");
  await park("#contact");
  await expect(header).toHaveAttribute("data-tone", "hot");
});

test("the exp-009 instrument works from the keyboard", async ({ page }) => {
  await page.goto("/work/frontier/", { waitUntil: "networkidle" });
  const slider = page
    .getByRole("slider", { name: /Cases run before the first failure/ })
    .first();
  await slider.focus();
  await page.keyboard.press("Home");
  await expect(slider).toHaveAttribute("aria-valuetext", /k = 1 of 199/);
  await page.keyboard.press("End");
  await expect(slider).toHaveAttribute(
    "aria-valuetext",
    /k = 199 of 199: the model promised 0.0%/,
  );
});

test("experiment anchors resolve on the research page, with the record open", async ({
  page,
}) => {
  await page.goto("/research/#frontier-exp-009", { waitUntil: "networkidle" });
  const record = page.locator("#frontier-exp-009");
  await expect(record).toContainText("Is the modelled saving real?");
  await expect(record.locator("details")).toHaveAttribute("open", "");
  await expect(record.getByText("Question", { exact: true })).toBeVisible();
});

test("the work index lists every project", async ({ page }) => {
  await page.goto("/work/", { waitUntil: "networkidle" });
  for (const route of slugs("work")) {
    await expect(
      page.locator(`a[href$="${route}"]`).first(),
      route,
    ).toBeAttached();
  }
});

test("every registered experiment is on the homepage", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  // The grid and the list both open each record; count the records, not the links.
  const hrefs = await page
    .locator("#research a[href^='/research/#']")
    .evaluateAll((as) => new Set(as.map((a) => a.getAttribute("href"))).size);
  expect(hrefs).toBe(30);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the homepage is complete: the title, every work, the log, the ask", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: showTitle, level: 1 }),
    ).toBeVisible();
    await expect(page.locator("#work [data-panel] a[href^='/work/']")).toHaveCount(6);
    await expect(page.locator("#work [data-panel]").last()).toBeVisible();
    await expect(
      page.locator("body > footer a[href^='mailto:']").first(),
    ).toBeVisible();
  });
});
