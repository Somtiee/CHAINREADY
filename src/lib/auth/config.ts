import "server-only";

export const AUTH_COOKIE = "chainready_session";
export const NONCE_TTL_MS = 5 * 60_000;
export const SESSION_TTL_MS = 7 * 24 * 60 * 60_000;

export function getPersistenceConfig() {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "") ?? "";
  const secret = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim() ?? "";
  return { configured: Boolean(url && secret), url, secret };
}

export function persistenceStatus() {
  return getPersistenceConfig().configured
    ? { configured: true as const, message: "Wallet authentication and cloud persistence are configured." }
    : { configured: false as const, message: "Cloud persistence is not configured. Public scans and the local workspace remain available." };
}

