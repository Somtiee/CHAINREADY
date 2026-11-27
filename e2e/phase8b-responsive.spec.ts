import { mkdir } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";

const evidenceDir = path.resolve("docs/evidence/phase8b");
const widths = [320, 360, 375, 390, 430, 768, 1024, 1440, 1920] as const;
const routes = ["/", "/scan", "/app", "/compare", "/network", "/passport", "/docs", "/pricing"];

test.beforeAll(async () => {
  await mkdir(evidenceDir, { recursive: true });
});

test("Phase 8B responsive control-room audit", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1440", "Run the viewport matrix once.");
  test.setTimeout(240_000);

  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  for (const width of widths) {
    await page.setViewportSize({ width, height: width <= 430 ? 844 : 1000 });
    for (const route of routes) {
      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status(), `${route} at ${width}px`).toBeLessThan(400);
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(dimensions.content, `${route} should not overflow at ${width}px`).toBeLessThanOrEqual(
        dimensions.viewport + 1,
      );
    }

    if ([320, 390, 768, 1440, 1920].includes(width)) {
      await page.goto("/");
      await page.screenshot({
        path: path.join(evidenceDir, `landing-light-${width}.png`),
        fullPage: true,
      });
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.screenshot({
    path: path.join(evidenceDir, "mobile-navigation-390.png"),
    fullPage: true,
  });

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("theme", "dark"));
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.screenshot({
    path: path.join(evidenceDir, "landing-dark-1440.png"),
    fullPage: true,
  });

  await page.goto("/app");
  await page.screenshot({
    path: path.join(evidenceDir, "workspace-dark-1440.png"),
    fullPage: true,
  });

  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 8B keyboard focus remains visible", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1440", "Run once.");
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeVisible();
});
