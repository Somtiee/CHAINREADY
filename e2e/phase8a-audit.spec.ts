import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";

const evidenceDir = path.resolve("docs/audit/phase8a/screenshots");

test.beforeAll(async () => {
  await mkdir(evidenceDir, { recursive: true });
});

test("Phase 8A critical public journeys and evidence", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1440", "Captured once at desktop width.");
  test.setTimeout(180_000);

  await page.goto("/");
  await expect(page.getByRole("link", { name: /run a free scan/i }).first()).toHaveAttribute(
    "href",
    /scan/,
  );
  await expect(page.getByRole("link", { name: /read the docs/i }).first()).toHaveAttribute(
    "href",
    /docs/,
  );
  await expect(page.getByText("CLI + CI", { exact: true })).toBeVisible();
  await expect(page.getByText("Available", { exact: true }).last()).toBeVisible();
  await page.screenshot({
    path: path.join(evidenceDir, "01-landing-desktop.png"),
    fullPage: true,
  });

  await page.goto("/scan");
  await page.getByRole("button", { name: "Load sample" }).click();
  await page.getByRole("button", { name: "Analyze source" }).click();
  await expect(page.getByText("Latest report", { exact: true })).toBeVisible();
  await page.screenshot({
    path: path.join(evidenceDir, "02-source-report.png"),
    fullPage: true,
  });

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download" }).click();
  const reportDownload = await downloadPromise;
  const reportPath = await reportDownload.path();
  expect(reportPath).toBeTruthy();
  const reportText = await readFile(reportPath!, "utf8");
  const report = JSON.parse(reportText) as Record<string, unknown>;
  expect(report).toMatchObject({ schemaVersion: "1.0" });

  await page.getByRole("button", { name: "Verify this report" }).click();
  await page.getByRole("button", { name: "Verify report" }).click();
  await expect(page.getByText("Verified with a scope note", { exact: true })).toBeVisible();
  await page.screenshot({
    path: path.join(evidenceDir, "03-report-verified.png"),
    fullPage: true,
  });

  const modified = { ...report, contractName: "Modified after export" };
  await page
    .getByLabel("Open a ChainReady report JSON file")
    .setInputFiles({
    name: "modified-report.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(modified)),
    });
  await page.getByRole("button", { name: "Verify report" }).click();
  await expect(page.getByText("Verification failed", { exact: true })).toBeVisible();
  await page.screenshot({
    path: path.join(evidenceDir, "04-modified-report-detected.png"),
    fullPage: true,
  });

  await page.goto("/compare");
  const originalFile = {
    name: "report.json",
    mimeType: "application/json",
    buffer: Buffer.from(reportText),
  };
  await page.locator("#drift-previous").setInputFiles(originalFile);
  await page.locator("#drift-current").setInputFiles(originalFile);
  await page.getByRole("button", { name: "Compare states" }).click();
  await expect(page.getByText("Confirmed changes", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Export comparison JSON" })).toBeVisible();
  const driftDownloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export comparison JSON" }).click();
  const driftDownload = await driftDownloadPromise;
  expect(await driftDownload.failure()).toBeNull();
  await page.screenshot({
    path: path.join(evidenceDir, "05-driftguard-no-change.png"),
    fullPage: true,
  });

  await page.goto("/scan?mode=onchain&network=testnet");
  await page.locator("#onchain-address").fill("not-an-address");
  await page.getByRole("button", { name: "Run on-chain scan" }).click();
  await expect(page.getByText("Scan not completed", { exact: true })).toBeVisible();

  await page.goto("/app/cloud");
  await expect(page.getByText("Cloud persistence is not configured", { exact: true })).toBeVisible();
  await page.screenshot({
    path: path.join(evidenceDir, "06-cloud-fails-closed.png"),
    fullPage: true,
  });

  await page.goto("/passport");
  await expect(page.getByText("No passport checked yet", { exact: true })).toBeVisible();
  await page.screenshot({
    path: path.join(evidenceDir, "07-passport-empty-state.png"),
    fullPage: true,
  });
});

test("Phase 8A mobile navigation evidence", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-390", "Captured once at mobile width.");
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await page.screenshot({
    path: path.join(evidenceDir, "08-mobile-navigation-390.png"),
    fullPage: true,
  });
});
