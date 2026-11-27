import { connection } from "next/server";
import { isAddress } from "viem";
import { z } from "zod";
import { apiJson, readJsonBody, validRequestOrigin } from "@/lib/auth/request";
import { requireSession } from "@/lib/auth/session";
import { db } from "@/lib/auth/supabase";
import { listProjects } from "@/lib/cloud/data";

const schema = z.object({ name: z.string().trim().min(2).max(80), description: z.string().trim().max(500).default(""), network: z.enum(["mainnet", "testnet"]), contractAddress: z.string().trim().max(64).nullable().optional() }).strict();
export async function GET() { await connection(); try { const session = await requireSession(); return apiJson({ projects: await listProjects(session) }); } catch (error) { const unauthenticated = error instanceof Error && error.message === "UNAUTHENTICATED"; return apiJson({ error: unauthenticated ? "Authentication required." : "Persistence is unavailable." }, unauthenticated ? 401 : 503); } }
export async function POST(request: Request) {
  await connection();
  if (!validRequestOrigin(request)) return apiJson({ error: "Invalid request origin." }, 403);
  const body = await readJsonBody(request, 4_096); if (!body.ok) return body.response;
  try {
    const session = await requireSession(); const parsed = schema.safeParse(body.value);
    if (!parsed.success || (parsed.data.contractAddress && !isAddress(parsed.data.contractAddress))) return apiJson({ error: "Check the project fields and contract address." }, 400);
    const rows = await db.insert("developer_projects", { owner_address: session.address.toLowerCase(), name: parsed.data.name, description: parsed.data.description, network: parsed.data.network, contract_address: parsed.data.contractAddress || null });
    return apiJson({ project: rows[0] }, 201);
  } catch (error) { const unauthenticated = error instanceof Error && error.message === "UNAUTHENTICATED"; return apiJson({ error: unauthenticated ? "Authentication required." : "Could not create the project." }, unauthenticated ? 401 : 503); }
}
