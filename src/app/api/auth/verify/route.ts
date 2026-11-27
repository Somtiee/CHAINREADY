import { createHash } from "node:crypto";
import { connection } from "next/server";
import { getAddress, isAddress, verifyMessage } from "viem";
import { z } from "zod";
import { apiJson, readJsonBody, requestClientKey, validRequestOrigin } from "@/lib/auth/request";
import { createSession } from "@/lib/auth/session";
import { db } from "@/lib/auth/supabase";
import { consumeSharedRateLimit } from "@/lib/rate-limit";

const schema = z.object({ address: z.string().max(64), nonce: z.string().length(32), message: z.string().max(1000), signature: z.string().regex(/^0x[0-9a-fA-F]{130}$/) }).strict();
export async function POST(request: Request) {
  await connection();
  if (!validRequestOrigin(request)) return apiJson({ error: "Invalid request origin." }, 403);
  if (!(await consumeSharedRateLimit(`auth-verify:${requestClientKey(request)}`, 12, 60_000)).allowed) return apiJson({ error: "Too many signature verification attempts." }, 429);
  const body = await readJsonBody(request, 4_096); if (!body.ok) return body.response;
  const parsed = schema.safeParse(body.value);
  if (!parsed.success || !isAddress(parsed.data?.address ?? "")) return apiJson({ error: "Invalid signature verification request." }, 400);
  const address = getAddress(parsed.data.address).toLowerCase();
  const rows = await db.select<{ message: string }>("wallet_nonces", `select=message&nonce_hash=eq.${createHash("sha256").update(parsed.data.nonce).digest("hex")}&owner_address=eq.${address}&consumed_at=is.null&expires_at=gt.${encodeURIComponent(new Date().toISOString())}&limit=1`).catch(() => []);
  if (!rows[0] || rows[0].message !== parsed.data.message) return apiJson({ error: "The sign-in challenge is expired, invalid, or already used." }, 401);
  const valid = await verifyMessage({ address: getAddress(address), message: parsed.data.message, signature: parsed.data.signature as `0x${string}` }).catch(() => false);
  if (!valid) return apiJson({ error: "The wallet signature is invalid." }, 401);
  const consumed = await db.rpc<boolean>("consume_wallet_nonce", { p_nonce_hash: createHash("sha256").update(parsed.data.nonce).digest("hex"), p_owner_address: address });
  if (!consumed) return apiJson({ error: "The sign-in challenge has expired or was already used." }, 401);
  const session = await createSession(address);
  await db.insert("developer_profiles", { owner_address: address }).catch(() => []);
  return apiJson({ authenticated: true, session });
}

