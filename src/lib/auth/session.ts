import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getAddress, isAddress } from "viem";
import { AUTH_COOKIE, SESSION_TTL_MS } from "./config";
import { db } from "./supabase";

export interface WalletSession { address: string; qieId: string | null; expiresAt: string; }
function hash(value: string) { return createHash("sha256").update(value).digest("hex"); }

export async function createSession(address: string) {
  if (!isAddress(address)) throw new Error("Invalid wallet address.");
  const normalized = getAddress(address).toLowerCase();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.insert("wallet_sessions", { token_hash: hash(token), owner_address: normalized, expires_at: expiresAt.toISOString() });
  const store = await cookies();
  store.set(AUTH_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", expires: expiresAt });
  return { address: getAddress(address), qieId: null, expiresAt: expiresAt.toISOString() } satisfies WalletSession;
}

export async function getSession(): Promise<WalletSession | null> {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return null;
  const rows = await db.select<{ owner_address: string; expires_at: string }>("wallet_sessions", `select=owner_address,expires_at&token_hash=eq.${hash(token)}&revoked_at=is.null&expires_at=gt.${encodeURIComponent(new Date().toISOString())}&limit=1`).catch(() => []);
  const row = rows[0];
  if (!row || !isAddress(row.owner_address)) return null;
  return { address: getAddress(row.owner_address), qieId: null, expiresAt: row.expires_at };
}

export async function revokeSession() {
  const store = await cookies();
  const token = store.get(AUTH_COOKIE)?.value;
  if (token) await db.update("wallet_sessions", `token_hash=eq.${hash(token)}`, { revoked_at: new Date().toISOString() }).catch(() => []);
  store.delete(AUTH_COOKIE);
}

export async function requireSession() {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");
  return session;
}

