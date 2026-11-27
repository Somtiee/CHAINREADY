import { connection } from "next/server";
import { z } from "zod";
import { ContractScanInputError, scanContract } from "@/lib/onchain/scan";
import { parseContractAddress } from "@/lib/onchain/address";
import { consumeSharedRateLimit } from "@/lib/rate-limit";

export const maxDuration = 30;

const MAX_BODY_BYTES = 2_048;
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60_000;

const requestSchema = z
  .object({
    network: z.enum(["mainnet", "testnet"]),
    address: z.string().trim().min(1).max(64),
  })
  .strict();

function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "anonymous";
}

function json(body: unknown, status: number, headers: Record<string, string> = {}) {
  return Response.json(body, {
    status,
    headers: {
      "cache-control": "no-store",
      ...headers,
    },
  });
}

export async function POST(request: Request) {
  await connection();

  const limit = await consumeSharedRateLimit(clientKey(request), RATE_LIMIT, RATE_WINDOW_MS);
  if (!limit.allowed) {
    return json(
      {
        error:
          "Too many scan requests from this client. Wait for the window to reset, then try again.",
      },
      429,
      {
        "retry-after": String(limit.retryAfterSeconds),
        "x-ratelimit-limit": String(limit.limit),
        "x-ratelimit-remaining": String(limit.remaining),
        "x-ratelimit-reset": String(Math.ceil(limit.resetAt / 1000)),
        "x-ratelimit-scope": limit.scope ?? "instance",
      },
    );
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return json({ error: "Send a JSON body with network and address." }, 415);
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return json({ error: "Request body is too large." }, 413);
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return json({ error: "Could not read the request body." }, 400);
  }

  if (raw.length > MAX_BODY_BYTES) {
    return json({ error: "Request body is too large." }, 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Request body must be valid JSON." }, 400);
  }

  const parsedBody = requestSchema.safeParse(body);
  if (!parsedBody.success) {
    return json(
      {
        error:
          "Expected a JSON object with a network of mainnet or testnet and a 0x-prefixed EVM address.",
      },
      400,
    );
  }

  const parsedAddress = parseContractAddress(parsedBody.data.address);
  if (!parsedAddress.ok) {
    return json({ error: parsedAddress.error }, 400);
  }

  try {
    const result = await scanContract({
      network: parsedBody.data.network,
      address: parsedAddress.address,
    });

    return json(result, 200, {
      "x-ratelimit-limit": String(limit.limit),
      "x-ratelimit-remaining": String(limit.remaining),
      "x-ratelimit-scope": limit.scope ?? "instance",
    });
  } catch (error) {
    if (error instanceof ContractScanInputError) {
      return json({ error: error.message }, 400);
    }

    console.error("contract scan failed", error instanceof Error ? error.name : "unknown");

    return json(
      {
        error:
          "The scan could not be completed. QIE RPC or explorer services may be unavailable; try again shortly.",
      },
      502,
    );
  }
}
