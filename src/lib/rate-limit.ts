/**
 * Best-effort in-memory fixed-window limiter.
 *
 * Serverless and multi-instance deployments get a per-instance limit rather
 * than a global one. It is intentionally simple: the scan endpoint also has a
 * request budget, timeouts, and response-size caps.
 */
interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 5_000;
const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
  scope?: "instance" | "shared";
}

function sweep(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }

  while (buckets.size > MAX_BUCKETS) {
    const oldest = buckets.keys().next().value;
    if (oldest === undefined) break;
    buckets.delete(oldest);
  }
}

export function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
): RateLimitResult {
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    const bucket: Bucket = { count: 1, resetAt: now + windowMs };
    buckets.set(key, bucket);
    sweep(now);
    return {
      allowed: true,
      limit,
      remaining: Math.max(0, limit - 1),
      resetAt: bucket.resetAt,
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  existing.count += 1;
  const allowed = existing.count <= limit;
  return {
    allowed,
    limit,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export function resetRateLimit(key?: string) {
  if (key === undefined) {
    buckets.clear();
  } else {
    buckets.delete(key);
  }
}
import { createHmac } from "node:crypto";


interface SharedRateLimitRow {
  allowed: boolean;
  remaining: number;
  reset_at: string;
}

function sharedConfig() {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "") ?? "";
  const secret = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim() ?? "";
  const hashSecret = process.env.RATE_LIMIT_HASH_SECRET?.trim() ?? "";
  return { configured: Boolean(url && secret && hashSecret.length >= 32), url, secret, hashSecret };
}

/**
 * Uses an atomic Supabase function when production persistence and a dedicated
 * HMAC secret are configured. Raw client identifiers never leave the process.
 * Availability falls back to the existing bounded per-instance limiter.
 */
export async function consumeSharedRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
): Promise<RateLimitResult> {
  const local = consumeRateLimit(key, limit, windowMs, now);
  const config = sharedConfig();
  if (!config.configured) return { ...local, scope: "instance" };

  const bucketKey = createHmac("sha256", config.hashSecret).update(key).digest("hex");
  try {
    const headers = new Headers({
      apikey: config.secret,
      "content-type": "application/json",
    });
    if (!config.secret.startsWith("sb_")) headers.set("authorization", `Bearer ${config.secret}`);
    const response = await fetch(`${config.url}/rest/v1/rpc/consume_chainready_rate_limit`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        p_bucket_key: bucketKey,
        p_limit: limit,
        p_window_seconds: Math.max(1, Math.ceil(windowMs / 1000)),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(3_000),
    });
    if (!response.ok) return { ...local, scope: "instance" };
    const payload = (await response.json()) as unknown;
    const row = (Array.isArray(payload) ? payload[0] : payload) as Partial<SharedRateLimitRow> | undefined;
    const resetAt = row?.reset_at ? Date.parse(row.reset_at) : Number.NaN;
    if (typeof row?.allowed !== "boolean" || typeof row.remaining !== "number" || !Number.isFinite(resetAt)) {
      return { ...local, scope: "instance" };
    }
    return {
      allowed: row.allowed,
      limit,
      remaining: Math.max(0, row.remaining),
      resetAt,
      retryAfterSeconds: Math.max(1, Math.ceil((resetAt - now) / 1000)),
      scope: "shared",
    };
  } catch {
    return { ...local, scope: "instance" };
  }
}
