import { expect, test } from "@playwright/test";

test.setTimeout(180_000);

const publicRoutes = [
  "/",
  "/scan",
  "/verify",
  "/compare",
  "/explore",
  "/network",
  "/passport",
  "/docs",
  "/pricing",
  "/support",
  "/security",
  "/privacy",
  "/terms",
  "/app",
  "/app/projects",
  "/app/cloud",
  "/app/settings",
];

test("public routes render without horizontal overflow", async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  for (const route of publicRoutes) {
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(response?.status(), `${route} should return success`).toBeLessThan(400);
    await expect(page.locator("body")).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content, `${route} should not overflow at this viewport`).toBeLessThanOrEqual(
      dimensions.viewport + 1,
    );
  }

  expect(consoleErrors, consoleErrors.join("\n")).toEqual([]);
});

test("security headers are present", async ({ request }) => {
  const response = await request.get("/");
  expect(response.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
  expect(response.headers()["x-frame-options"]).toBe("DENY");
  expect(response.headers()["referrer-policy"]).toBe("strict-origin-when-cross-origin");
});

test("source scan produces a genuine local report and verification handoff", async ({ page }) => {
  await page.goto("/scan");
  await page.getByRole("button", { name: "Load sample" }).click();
  await page.getByRole("button", { name: "Analyze source" }).click();
  await expect(page.getByText("Latest report", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Download" })).toBeVisible();
  await page.getByRole("button", { name: "Verify this report" }).click();
  await expect(page).toHaveURL(/\/verify/);
  await page.getByRole("button", { name: "Verify report" }).click();
  await expect(page.getByText("Verified with a scope note", { exact: true })).toBeVisible();
});

test("mobile navigation remains keyboard and touch accessible", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-390", "Mobile-specific check");
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Open navigation" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await page.getByRole("link", { name: "Docs", exact: true }).click();
  await expect(page).toHaveURL(/\/docs/);
});

test("configuration-dependent features fail closed", async ({ page }) => {
  await page.goto("/app/cloud");
  await expect(page.getByText("Cloud persistence is not configured", { exact: true })).toBeVisible();
  const directory = await page.request.get("/api/passports");
  await expect(directory.json()).resolves.toMatchObject({ configured: false, passports: [] });
});

test("production support payments fail closed without a treasury", async ({ page }) => {
  await page.goto("/support");
  await expect(page.getByText("No live treasury configured", { exact: true })).toBeVisible();
  await expect(page.getByText("Not configured", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Approve local test transfer" })).toBeDisabled();
});
