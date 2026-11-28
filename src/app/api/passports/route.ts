import { connection } from "next/server";
import { z } from "zod";
import { apiJson, readJsonBody, requestClientKey, validRequestOrigin } from "@/lib/auth/request";
import { getPersistenceConfig } from "@/lib/auth/config";
import { requireSession } from "@/lib/auth/session";
import { db, PersistenceRequestError } from "@/lib/auth/supabase";
import { hashPassportReport } from "@/lib/passport/canonical";
import { formatPassportReference, parsePassportReference } from "@/lib/passport/registry";
import { readPassportCommitment, validatePublicationTransaction } from "@/lib/passport/server";
import { readinessReportSchema } from "@/lib/readiness-v2/types";
import { consumeSharedRateLimit } from "@/lib/rate-limit";

const createSchema = z.object({ identifier: z.string().max(250), transactionHash: z.string().regex(/^0x[0-9a-fA-F]{64}$/), projectName: z.string().trim().min(2).max(80), releaseVersion: z.string().trim().min(1).max(100), report: readinessReportSchema }).strict();

export async function GET(request: Request) {
  await connection();
  if (!(await consumeSharedRateLimit(`passport-directory:${requestClientKey(request)}`, 30, 60_000)).allowed) {
    return apiJson({ error: "Too many directory requests." }, 429);
  }
  if (!getPersistenceConfig().configured) return apiJson({ configured: false, passports: [] });
  const url = new URL(request.url); const query = (url.searchParams.get("q") || "").toLowerCase().slice(0, 80); const network = url.searchParams.get("network"); const status = url.searchParams.get("status");
  try {
    const rows = await db.select<Record<string, unknown>>("public_passports", "select=*&order=published_at.desc&limit=20");
    const refreshed: Array<Record<string, unknown> | null> = await Promise.all(rows.map(async (row): Promise<Record<string, unknown> | null> => {
      const reference = parsePassportReference(String(row.identifier));
      if (!reference) return null;
      try {
        const commitment = await readPassportCommitment(reference);
        return { ...row, revoked: commitment.revoked, verification_status: commitment.revoked ? "revoked" : commitment.reportHash.toLowerCase() === String(row.report_hash).toLowerCase() ? "verified" : "modified" };
      } catch { return { ...row, verification_status: "unavailable" }; }
    }));
    const passports = refreshed.filter((row): row is NonNullable<typeof row> => Boolean(row)).filter((row) => (!query || String(row.project_name).toLowerCase().includes(query)) && (!network || network === "all" || row.network === network) && (!status || status === "all" || (status === "revoked" ? row.revoked === true : row.revoked !== true)));
    return apiJson({ configured: true, passports });
  } catch (error) {
    const code = error instanceof PersistenceRequestError
      ? `PERSISTENCE_HTTP_${error.status}`
      : "PERSISTENCE_UNAVAILABLE";
    console.error("public passport directory unavailable", code);
    return apiJson({ configured: true, passports: [], error: "Public passport directory is unavailable.", code }, 503);
  }
}

export async function POST(request: Request) {
  await connection();
  if (!validRequestOrigin(request)) return apiJson({ error: "Invalid request origin." }, 403);
  const body = await readJsonBody(request, 2_000_000); if (!body.ok) return body.response;
  try {
    const session = await requireSession(); const parsed = createSchema.safeParse(body.value);
    if (!parsed.success) return apiJson({ error: "Invalid public passport payload." }, 400);
    const reference = parsePassportReference(parsed.data.identifier);
    if (!reference || formatPassportReference(reference) !== parsed.data.identifier || reference.publisher.toLowerCase() !== session.address.toLowerCase()) return apiJson({ error: "Passport publisher must match the authenticated wallet." }, 403);
    if (parsed.data.report.project.network !== reference.network) return apiJson({ error: "Report and passport networks do not match." }, 400);
    const computedHash = await hashPassportReport(parsed.data.report);
    if (computedHash !== parsed.data.report.integrity.reportHash) return apiJson({ error: "Report contents were modified." }, 400);
    const commitment = await validatePublicationTransaction(reference, parsed.data.transactionHash as `0x${string}`, computedHash as `0x${string}`);
    const rows = await db.upsert("public_passports", { identifier: parsed.data.identifier, owner_address: session.address.toLowerCase(), network: reference.network, publisher: reference.publisher.toLowerCase(), project_id: reference.projectId, release_id: reference.releaseId, project_name: parsed.data.projectName, release_version: parsed.data.releaseVersion, report_hash: computedHash, publication_tx_hash: parsed.data.transactionHash.toLowerCase(), report: parsed.data.report, score: parsed.data.report.summary.score, evidence_coverage: parsed.data.report.summary.evidenceCoverage, recommendation: parsed.data.report.summary.recommendation, revoked: commitment.revoked, published_at: new Date(Number(commitment.publishedAt) * 1000).toISOString(), updated_at: new Date().toISOString() });
    return apiJson({ passport: rows[0] }, 201);
  } catch (error) { const message = error instanceof Error ? error.message : ""; return apiJson({ error: message === "UNAUTHENTICATED" ? "Authentication required to publish a public page." : "Could not validate and index this publication." }, message === "UNAUTHENTICATED" ? 401 : 503); }
}
