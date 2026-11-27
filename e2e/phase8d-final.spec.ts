import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";

const evidenceDir = path.resolve("docs/evidence/final-audit");
const widths = [320, 360, 390, 430, 768, 1024, 1440, 1920] as const;
const majorRoutes = [
  "/",
  "/scan",
  "/app",
  "/app/projects",
  "/app/cloud",
  "/app/settings",
  "/compare",
  "/verify",
  "/passport",
  "/explore",
  "/network",
  "/support",
  "/docs",
  "/pricing",
  "/security",
  "/privacy",
  "/terms",
] as const;

test.beforeAll(async () => {
  await mkdir(evidenceDir, { recursive: true });
});

test("final route, overflow, theme, and console regression", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1440", "Run the eight-width matrix once.");
  test.setTimeout(420_000);
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  for (const width of widths) {
    await page.setViewportSize({ width, height: width <= 430 ? 844 : 1000 });
    await page.goto("/");
    await page.evaluate(() => localStorage.setItem("theme", "light"));
    await page.reload();
    await expect(page.locator("html")).not.toHaveClass(/dark/);

    for (const route of majorRoutes) {
      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status(), `${route} at ${width}px`).toBeLessThan(400);
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(dimensions.content, `${route} overflow at ${width}px`).toBeLessThanOrEqual(
        dimensions.viewport + 1,
      );
    }

    await page.goto("/");
    await page.evaluate(() => localStorage.setItem("theme", "dark"));
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
    const darkDimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(darkDimensions.content).toBeLessThanOrEqual(darkDimensions.viewport + 1);
  }

  for (const width of [390, 1440] as const) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    for (const route of ["/scan", "/app", "/app/projects", "/app/settings", "/passport", "/support"] as const) {
      await page.goto(route);
      await expect(page.locator("html")).toHaveClass(/dark/);
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(dimensions.content, `${route} dark overflow at ${width}px`).toBeLessThanOrEqual(
        dimensions.viewport + 1,
      );
    }
  }

  expect(consoleErrors, consoleErrors.join("\n")).toEqual([]);
});

test("final public source, verification, and DriftGuard journey", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1440", "Run the journey once.");
  test.setTimeout(240_000);

  await page.goto("/");
  await page.getByRole("link", { name: /run a free scan/i }).first().click();
  await expect(page).toHaveURL(/\/scan/);
  await page.getByRole("button", { name: "Load sample" }).click();
  await page.getByRole("button", { name: "Analyze source" }).click();
  await expect(page.getByText("Latest report", { exact: true })).toBeVisible();
  await page.screenshot({ path: path.join(evidenceDir, "journey-source-report-1440.png"), fullPage: true });

  const reportDownloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download" }).click();
  const reportDownload = await reportDownloadPromise;
  expect(await reportDownload.failure()).toBeNull();
  const reportPath = await reportDownload.path();
  expect(reportPath).toBeTruthy();
  const reportText = await readFile(reportPath!, "utf8");

  await page.getByRole("button", { name: "Verify this report" }).click();
  await page.getByRole("button", { name: "Verify report" }).click();
  await expect(page.getByText("Verified with a scope note", { exact: true })).toBeVisible();

  const report = JSON.parse(reportText) as Record<string, unknown>;
  await page.getByLabel("Open a ChainReady report JSON file").setInputFiles({
    name: "altered-report.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ ...report, contractName: "Altered" })),
  });
  await page.getByRole("button", { name: "Verify report" }).click();
  await expect(page.getByText("Verification failed", { exact: true })).toBeVisible();

  await page.goto("/compare");
  const file = { name: "report.json", mimeType: "application/json", buffer: Buffer.from(reportText) };
  await page.locator("#drift-previous").setInputFiles(file);
  await page.locator("#drift-current").setInputFiles(file);
  await page.getByRole("button", { name: "Compare states" }).click();
  await expect(page.getByText("Confirmed changes", { exact: true })).toBeVisible();
  const driftDownloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export comparison JSON" }).click();
  expect(await (await driftDownloadPromise).failure()).toBeNull();
});

test("final failure and configuration gates remain honest", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1440", "Run once.");

  await page.goto("/scan?mode=onchain&network=testnet");
  await page.locator("#onchain-address").fill("not-an-address");
  await page.getByRole("button", { name: "Run on-chain scan" }).click();
  await expect(page.getByText("Scan not completed", { exact: true })).toBeVisible();

  await page.goto("/app/cloud");
  await expect(page.getByText("Cloud persistence is not configured", { exact: true })).toBeVisible();

  await page.goto("/support");
  await expect(page.getByText("No live treasury configured", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Approve local test transfer" })).toBeDisabled();
  await page.screenshot({ path: path.join(evidenceDir, "support-production-disabled-1440.png"), fullPage: true });

  await page.goto("/passport");
  await expect(page.getByText("No passport checked yet", { exact: true })).toBeVisible();
});

test("final screenshot evidence across requested widths", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1440", "Capture once.");
  const captures = [
    { width: 320, route: "/", theme: "light", name: "landing-light-320.png" },
    { width: 360, route: "/scan", theme: "light", name: "scanner-light-360.png" },
    { width: 390, route: "/app", theme: "dark", name: "dashboard-dark-390.png" },
    { width: 430, route: "/support", theme: "light", name: "support-light-430.png" },
    { width: 768, route: "/app/projects", theme: "light", name: "projects-light-768.png" },
    { width: 1024, route: "/passport", theme: "dark", name: "passport-dark-1024.png" },
    { width: 1440, route: "/support", theme: "dark", name: "support-dark-1440.png" },
    { width: 1920, route: "/", theme: "dark", name: "landing-dark-1920.png" },
  ] as const;

  for (const capture of captures) {
    await page.setViewportSize({ width: capture.width, height: capture.width <= 430 ? 844 : 1000 });
    await page.goto("/");
    await page.evaluate((theme) => localStorage.setItem("theme", theme), capture.theme);
    await page.goto(capture.route);
    await expect(page.locator("html")).toHaveClass(capture.theme === "dark" ? /dark/ : /light/);
    await page.screenshot({ path: path.join(evidenceDir, capture.name), fullPage: true });
  }
});
