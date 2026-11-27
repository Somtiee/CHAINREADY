import { beforeEach, describe, expect, it, vi } from "vitest";
import { buildDemoReport, DEMO_CONTRACT_SOURCE } from "@/lib/readiness/demo";
import { sealReport } from "@/lib/readiness/report";

vi.mock("next/server", () => ({ connection: vi.fn(async () => {}) }));

const { select, insert, update } = vi.hoisted(() => ({
  select: vi.fn(async () => [{ id: "4e6f39df-66a6-4da8-a8dc-f1b57d16b235" }]),
  insert: vi.fn(async () => [{ id: "saved-report" }]),
  update: vi.fn(async () => []),
}));

vi.mock("@/lib/auth/supabase", () => ({ db: { select, insert, update } }));
vi.mock("@/lib/auth/session", () => ({
  requireSession: vi.fn(async () => ({
    address: "0x1111111111111111111111111111111111111111",
  })),
}));
vi.mock("@/lib/cloud/data", () => ({ listReports: vi.fn(async () => []) }));

import { POST } from "./route";

const projectId = "4e6f39df-66a6-4da8-a8dc-f1b57d16b235";

function request(body: unknown) {
  return new Request("http://localhost/api/account/reports", {
    method: "POST",
    headers: { origin: "http://localhost", "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("cloud report integrity", () => {
  beforeEach(() => vi.clearAllMocks());

  it("accepts an internally consistent sealed source report", async () => {
    const report = await sealReport(buildDemoReport(), DEMO_CONTRACT_SOURCE);
    const response = await POST(
      request({
        projectId,
        reportKind: "source-readiness",
        score: report.score,
        report,
      }),
    );

    expect(response.status).toBe(201);
    expect(insert).toHaveBeenCalledOnce();
  });

  it("rejects a forged client score and modified report", async () => {
    const report = await sealReport(buildDemoReport(), DEMO_CONTRACT_SOURCE);
    const response = await POST(
      request({
        projectId,
        reportKind: "source-readiness",
        score: Math.min(100, report.score + 1),
        report: { ...report, contractName: "Modified after sealing" },
      }),
    );

    expect(response.status).toBe(400);
    expect(insert).not.toHaveBeenCalled();
  });
});
