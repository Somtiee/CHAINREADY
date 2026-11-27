import { createHash, randomBytes } from "node:crypto";
import { connection } from "next/server";
import { getAddress, isAddress } from "viem";
import { z } from "zod";
import { NONCE_TTL_MS, persistenceStatus } from "@/lib/auth/config";
import { createSignInMessage } from "@/lib/auth/message";
import { apiJson, readJsonBody, requestClientKey, validRequestOrigin } from "@/lib/auth/request";
import { db } from "@/lib/auth/supabase";
import { consumeSharedRateLimit } from "@/lib/rate-limit";

const schema = z.object({ address: z.string().max(64), chainId: z.union([z.literal(1983), z.literal(1990)]) }).strict();
export async function POST(request: Request) {
  await connection();
  if (!validRequestOrigin(request)) return apiJson({ error: "Invalid request origin." }, 403);
  if (!persistenceStatus().configured) return apiJson({ error: persistenceStatus().message, code: "NOT_CONFIGURED" }, 503);
  const limited = await consumeSharedRateLimit(`auth-nonce:${requestClientKey(request)}`, 8, 60_000);
  if (!limited.allowed) return apiJson({ error: "Too many sign-in attempts." }, 429);
  const body = await readJsonBody(request, 4_096); if (!body.ok) return body.response;
  const parsed = schema.safeParse(body.value);
  if (!parsed.success || !isAddress(parsed.data?.address ?? "")) return apiJson({ error: "A valid QIE wallet address and chain are required." }, 400);
  const address = getAddress(parsed.data.address).toLowerCase();
  const nonce = randomBytes(16).toString("hex");
  const issuedAt = new Date(); const expiresAt = new Date(issuedAt.getTime() + NONCE_TTL_MS);
  const url = new URL(request.url); const uri = `${url.protocol}//${url.host}`;
  const message = createSignInMessage({ address, chainId: parsed.data.chainId, nonce, issuedAt: issuedAt.toISOString(), expiresAt: expiresAt.toISOString(), domain: url.host, uri });
  await db.insert("wallet_nonces", { owner_address: address, nonce_hash: createHash("sha256").update(nonce).digest("hex"), message, chain_id: parsed.data.chainId, expires_at: expiresAt.toISOString() });
  return apiJson({ nonce, message, expiresAt: expiresAt.toISOString() });
}

