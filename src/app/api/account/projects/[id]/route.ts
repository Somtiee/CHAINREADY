import { connection } from "next/server";
import { isAddress } from "viem";
import { z } from "zod";
import { apiJson, readJsonBody, validRequestOrigin } from "@/lib/auth/request";
import { requireSession } from "@/lib/auth/session";
import { db } from "@/lib/auth/supabase";

const idSchema = z.string().uuid();
const schema = z.object({ name: z.string().trim().min(2).max(80), description: z.string().trim().max(500), network: z.enum(["mainnet", "testnet"]), contractAddress: z.string().trim().max(64).nullable() }).strict();
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection(); if (!validRequestOrigin(request)) return apiJson({ error: "Invalid request origin." }, 403);
  const body = await readJsonBody(request, 4_096); if (!body.ok) return body.response;
  try { const session = await requireSession(); const { id } = await params; const parsed = schema.safeParse(body.value); if (!idSchema.safeParse(id).success || !parsed.success || (parsed.data.contractAddress && !isAddress(parsed.data.contractAddress))) return apiJson({ error: "Invalid project update." }, 400); const rows = await db.update("developer_projects", `id=eq.${id}&owner_address=eq.${session.address.toLowerCase()}`, { name: parsed.data.name, description: parsed.data.description, network: parsed.data.network, contract_address: parsed.data.contractAddress || null, updated_at: new Date().toISOString() }); return rows.length ? apiJson({ project: rows[0] }) : apiJson({ error: "Project not found." }, 404); } catch (error) { return apiJson({ error: error instanceof Error && error.message === "UNAUTHENTICATED" ? "Authentication required." : "Persistence is unavailable." }, error instanceof Error && error.message === "UNAUTHENTICATED" ? 401 : 503); }
}
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) { await connection(); if (!validRequestOrigin(request)) return apiJson({ error: "Invalid request origin." }, 403); try { const session = await requireSession(); const { id } = await params; if (!idSchema.safeParse(id).success) return apiJson({ error: "Invalid project identifier." }, 400); const rows = await db.delete("developer_projects", `id=eq.${id}&owner_address=eq.${session.address.toLowerCase()}`); return rows.length ? apiJson({ deleted: true }) : apiJson({ error: "Project not found." }, 404); } catch (error) { return apiJson({ error: error instanceof Error && error.message === "UNAUTHENTICATED" ? "Authentication required." : "Persistence is unavailable." }, error instanceof Error && error.message === "UNAUTHENTICATED" ? 401 : 503); } }
