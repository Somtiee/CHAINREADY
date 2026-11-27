import { connection } from "next/server";
import { getPersistenceConfig } from "@/lib/auth/config";
import { db } from "@/lib/auth/supabase";
import { parsePassportReference } from "@/lib/passport/registry";
import { readPassportCommitment } from "@/lib/passport/server";

function svg(label: string, color: string) {
  const safe = label.replace(/[<>&"']/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="208" height="20" role="img" aria-label="ChainReady: ${safe}"><linearGradient id="s" x2="0" y2="100%"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-opacity=".12"/></linearGradient><clipPath id="r"><rect width="208" height="20" rx="3"/></clipPath><g clip-path="url(#r)"><rect width="116" height="20" fill="#24292f"/><rect x="116" width="92" height="20" fill="${color}"/><rect width="208" height="20" fill="url(#s)"/></g><g fill="#fff" text-anchor="middle" font-family="Verdana,Arial,sans-serif" font-size="11"><text x="58" y="15">ChainReady</text><text x="162" y="15">${safe}</text></g></svg>`;
}

export async function GET(_request: Request, { params }: { params: Promise<{ identifier: string }> }) {
  await connection(); const { identifier } = await params; let label = "not found"; let color = "#6b7280";
  if (getPersistenceConfig().configured) {
    const reference = parsePassportReference(identifier);
    if (reference) try {
      const rows = await db.select<{ report_hash: string }>("public_passports", `select=report_hash&identifier=eq.${encodeURIComponent(identifier)}&limit=1`);
      if (rows[0]) { try { const commitment = await readPassportCommitment(reference); if (commitment.revoked) { label = "revoked"; color = "#b45309"; } else if (commitment.reportHash.toLowerCase() === rows[0].report_hash.toLowerCase()) { label = "hash verified"; color = "#16845b"; } else { label = "modified"; color = "#b42318"; } } catch { label = "unavailable"; } }
    } catch { label = "unavailable"; }
  } else { label = "unavailable"; }
  return new Response(svg(label, color), { headers: { "content-type": "image/svg+xml; charset=utf-8", "cache-control": "public, max-age=60, stale-while-revalidate=300", "x-content-type-options": "nosniff" } });
}
