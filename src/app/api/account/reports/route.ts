import { connection } from "next/server";
import { z } from "zod";
import { apiJson, readJsonBody, validRequestOrigin } from "@/lib/auth/request";
import { requireSession } from "@/lib/auth/session";
import { db } from "@/lib/auth/supabase";
import { listReports } from "@/lib/cloud/data";
import { hashPassportReport } from "@/lib/passport/canonical";
import { scoreReadiness } from "@/lib/readiness-v2/score";
import { readinessReportSchema as deploymentReportSchema } from "@/lib/readiness-v2/types";
import { verifyReportPayload } from "@/lib/readiness/report";

const schema = z
  .object({
    projectId: z.string().uuid(),
    reportKind: z.enum(["source-readiness", "deployment-readiness"]),
    score: z.number().int().min(0).max(100).nullable(),
    report: z.record(z.string(), z.unknown()),
  })
  .strict();

async function validReportPayload(
  reportKind: z.infer<typeof schema>["reportKind"],
  report: Record<string, unknown>,
  score: number | null,
) {
  if (reportKind === "source-readiness") {
    const verification = await verifyReportPayload(report);
    return verification.ok && verification.report?.score === score;
  }

  const parsed = deploymentReportSchema.safeParse(report);
  if (!parsed.success || parsed.data.summary.score !== score) return false;

  const computedHash = await hashPassportReport(parsed.data);
  if (computedHash.toLowerCase() !== parsed.data.integrity.reportHash.toLowerCase()) {
    return false;
  }

  const computed = scoreReadiness(parsed.data.checks);
  return (
    computed.score === parsed.data.summary.score &&
    computed.evidenceCoverage === parsed.data.summary.evidenceCoverage &&
    computed.recommendation === parsed.data.summary.recommendation &&
    JSON.stringify(computed.categories) === JSON.stringify(parsed.data.categories)
  );
}

export async function GET(request: Request) {
  await connection();
  try {
    const session = await requireSession();
    const candidate = new URL(request.url).searchParams.get("project");
    const projectId =
      candidate && z.string().uuid().safeParse(candidate).success ? candidate : undefined;
    if (candidate && !projectId) {
      return apiJson({ error: "Invalid project identifier." }, 400);
    }
    return apiJson({ reports: await listReports(session, projectId) });
  } catch (error) {
    const unauthenticated = error instanceof Error && error.message === "UNAUTHENTICATED";
    return apiJson(
      { error: unauthenticated ? "Authentication required." : "Persistence is unavailable." },
      unauthenticated ? 401 : 503,
    );
  }
}

export async function POST(request: Request) {
  await connection();
  if (!validRequestOrigin(request)) {
    return apiJson({ error: "Invalid request origin." }, 403);
  }
  const body = await readJsonBody(request, 200_000);
  if (!body.ok) return body.response;

  try {
    const session = await requireSession();
    const parsed = schema.safeParse(body.value);
    if (
      !parsed.success ||
      !(await validReportPayload(
        parsed.data.reportKind,
        parsed.data.report,
        parsed.data.score,
      ))
    ) {
      return apiJson({ error: "Invalid or internally inconsistent report payload." }, 400);
    }

    const owner = session.address.toLowerCase();
    const projects = await db.select<{ id: string }>(
      "developer_projects",
      `select=id&id=eq.${parsed.data.projectId}&owner_address=eq.${owner}&limit=1`,
    );
    if (!projects[0]) return apiJson({ error: "Project not found." }, 404);

    const rows = await db.insert("scan_reports", {
      project_id: parsed.data.projectId,
      owner_address: owner,
      report_kind: parsed.data.reportKind,
      score: parsed.data.score,
      report: parsed.data.report,
    });
    await db.update(
      "developer_projects",
      `id=eq.${parsed.data.projectId}&owner_address=eq.${owner}`,
      { updated_at: new Date().toISOString() },
    );
    return apiJson({ report: rows[0] }, 201);
  } catch (error) {
    const unauthenticated = error instanceof Error && error.message === "UNAUTHENTICATED";
    return apiJson(
      { error: unauthenticated ? "Authentication required." : "Persistence is unavailable." },
      unauthenticated ? 401 : 503,
    );
  }
}
