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
  "/resume/",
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

// One standard header and footer on every page, the homepage included.
test("every page shares the header and the footer", async ({ page }) => {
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
    ).toHaveCount(4);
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

const showTitle = "Keshav";

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("homepage uses a regular vertical flow", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#top h1")).toHaveText(showTitle);
    await expect(page.locator("[data-track],.pin-spacer")).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: "Experience" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "What did you get wrong?" }).click();
    await expect(page.locator("[data-asked]")).toContainText("Scenarios lost");
  });
});

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [320, 720],
]) {
  test(`the first screen identifies Keshav and links to the résumé at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "networkidle" });
    const hero = page.locator("#top");
    await expect(hero.locator("h1")).toHaveText(showTitle);
    await expect(hero).toContainText("backend systems");
    for (const link of [
      hero.getByRole("link", { name: "Résumé" }),
      page.locator("header a[href^='mailto:']"),
    ]) {
      await expect(link).toBeVisible();
      const box = await link.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(height);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    }
  });
}

test("project links and evidence are accessible from the keyboard", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  for (const slug of [
    "parergon",
    "gst-platform",
    "questqr",
    "agora",
    "loams",
    "cognitive-substrate",
    "frontier",
    "temporal-compute",
  ]) {
    const link = page.locator(`main a[href='/work/${slug}/']`).first();
    await link.focus();
    await expect(link).toBeInViewport();
  }
  await expect(page.locator('main a[href="/work/"]')).toBeVisible();
});

test("each question streams an answer drawn from its own data", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const sheet = page.locator("[data-asked]");
  await expect(sheet).toContainText("3,000 ms");
  for (const [question, figure] of [
    ["What did you get wrong?", "170"],
    ["Which result surprised you?", "92.9"],
    ["What was Parergon’s worst bug?", "24,828"],
  ]) {
    await page.getByRole("button", { name: question }).click();
    await expect(sheet.locator(".prg-message")).toHaveAttribute(
      "data-status",
      "complete",
    );
    await expect(sheet.locator(".prg-kpi-value")).toContainText(figure);
  }
});

test("Parergon draws pasted JSON and says when it cannot", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const box = page.getByRole("textbox", { name: /Your app’s JSON/ });
  const result = page.locator("[data-result]");
  await expect(result).toContainText("£412.60");
  await box.fill(
    '{"city":"Pune","signups":[{"day":"2026-01-01","count":12},{"day":"2026-01-02","count":31}]}',
  );
  await expect(result).toContainText("31");
  await box.fill("{ nope");
  await expect(result).toContainText("Not valid JSON");
  await box.fill("");
  await expect(result).toContainText("Paste some JSON");
});

test("a typed figure is refused and a bound one is drawn", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const forged = page.locator("[data-forged]");
  await expect(forged).toContainText("could not be shown");
  await page.getByRole("textbox", { name: "A made-up number" }).fill("77");
  await expect(forged).toContainText("could not be shown");
  await expect(forged.locator(".prg-kpi-value")).toHaveCount(0);
  await expect(page.locator("#work")).toContainText("$1,520,000");
});

test("a month can be taken out of the total", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const total = page.locator("[data-total]");
  await total.getByRole("button", { name: /3 months/ }).click();
  await total.getByRole("button", { name: /June/ }).click();
  await expect(total).toContainText("$960,000");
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
  await page
    .locator("#index")
    .evaluate((el) =>
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY),
    );
  await expect(header).toHaveAttribute("data-tone", "paper");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(header).toHaveAttribute("data-tone", "night");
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

test("research links to the complete experiment log", async ({ page }) => {
  await page.goto("/");
  await page.locator('#systems a[href="/research/"]').click();
  await expect(page.locator("li[data-verdict] details")).toHaveCount(30);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the main results, project links and contact remain readable", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("#top h1")).toHaveText(showTitle);
    await expect(page.locator("#top")).toContainText("3,000 ms");
    await expect(page.locator("#work")).toContainText("$1,482,000");
    await expect(page.locator("#work textarea:visible")).toHaveCount(0);
    await expect(
      page.locator("body > footer a[href^='mailto:']"),
    ).toBeVisible();
  });
});

test("only the check-then-write race oversells", async ({ page }) => {
  for (const route of ["/", "/work/questqr/"]) {
    await page.goto(route, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Scan all 20 at once" }).click();
    await expect(page.locator('[data-state="done"]')).toBeVisible();
    await expect(
      page.locator('[data-way="atomic"] [data-won="true"]'),
    ).toHaveCount(1);
    expect(
      await page.locator('[data-way="naive"] [data-won="true"]').count(),
    ).toBeGreaterThan(1);
  }
});
