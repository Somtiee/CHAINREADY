import { connection } from "next/server";
import { apiJson, requestClientKey } from "@/lib/auth/request";
import { getPersistenceConfig } from "@/lib/auth/config";
import { db } from "@/lib/auth/supabase";
import { parsePassportReference } from "@/lib/passport/registry";
import { readPassportCommitment } from "@/lib/passport/server";
import { consumeSharedRateLimit } from "@/lib/rate-limit";

export async function GET(request: Request, { params }: { params: Promise<{ identifier: string }> }) {
  await connection(); const { identifier } = await params;
  if (!(await consumeSharedRateLimit(`passport-detail:${requestClientKey(request)}`, 30, 60_000)).allowed) return apiJson({ error: "Too many passport requests." }, 429);
  if (!getPersistenceConfig().configured) return apiJson({ error: "Public passport hosting is not configured." }, 503);
  const reference = parsePassportReference(identifier); if (!reference) return apiJson({ error: "Invalid passport identifier." }, 400);
  try {
    const rows = await db.select<Record<string, unknown>>("public_passports", `select=*&identifier=eq.${encodeURIComponent(identifier)}&limit=1`); const passport = rows[0];
    if (!passport) return apiJson({ error: "Public passport not found." }, 404);
    try {
      const commitment = await readPassportCommitment(reference);
      return apiJson({ passport: { ...passport, revoked: commitment.revoked, verification_status: commitment.reportHash.toLowerCase() === String(passport.report_hash).toLowerCase() && !commitment.revoked ? "verified" : commitment.revoked ? "revoked" : "modified" } });
    } catch { return apiJson({ passport: { ...passport, verification_status: "unavailable" } }); }
  } catch { return apiJson({ error: "Public passport is unavailable." }, 503); }
}
