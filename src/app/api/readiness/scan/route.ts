import { connection } from "next/server";
import { z } from "zod";
import { parseContractAddress } from "@/lib/onchain/address";
import { generateReadinessReport } from "@/lib/readiness-v2/report";
import { parseGithubRepository } from "@/lib/readiness-v2/github";
import { consumeSharedRateLimit } from "@/lib/rate-limit";

export const maxDuration = 45;
const MAX_BODY_BYTES = 8_192;
const schema = z.object({ projectName: z.string().trim().min(1).max(100), network: z.enum(["mainnet", "testnet"]), contractAddress: z.string().trim().min(1).max(64), githubRepository: z.string().trim().max(250).optional().nullable(), expectedCommit: z.string().trim().max(64).regex(/^[0-9a-fA-F]{7,64}$/).optional().nullable(), applicationUrl: z.string().trim().max(500).optional().nullable() }).strict();
function clientKey(request: Request) { return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "anonymous"; }
function response(body: unknown, status: number, headers: Record<string, string> = {}) { return Response.json(body, { status, headers: { "cache-control": "no-store", ...headers } }); }
function optional(value: string | null | undefined) { return value?.trim() || null; }

export async function POST(request: Request) {
  await connection();
  const limit = await consumeSharedRateLimit(`readiness:${clientKey(request)}`, 5, 60_000);
  if (!limit.allowed) return response({ error: "Too many readiness scans. Wait briefly and try again." }, 429, { "retry-after": String(limit.retryAfterSeconds) });
  if (!(request.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) return response({ error: "Send an application/json request." }, 415);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return response({ error: "Request body is too large." }, 413);
  const raw = await request.text().catch(() => "");
  if (!raw || raw.length > MAX_BODY_BYTES) return response({ error: raw ? "Request body is too large." : "Could not read the request body." }, raw ? 413 : 400);
  let value: unknown;
  try { value = JSON.parse(raw); } catch { return response({ error: "Request body must be valid JSON." }, 400); }
  const parsed = schema.safeParse(value);
  if (!parsed.success) return response({ error: "Check the project name, QIE network, contract address, commit SHA, and optional URLs." }, 400);
  const address = parseContractAddress(parsed.data.contractAddress);
  if (!address.ok) return response({ error: address.error }, 400);
  const githubRepository = optional(parsed.data.githubRepository);
  if (githubRepository) { try { parseGithubRepository(githubRepository); } catch (error) { return response({ error: error instanceof Error ? error.message : "Invalid GitHub repository URL." }, 400); } }
  const applicationUrl = optional(parsed.data.applicationUrl);
  if (applicationUrl) { try { const url = new URL(applicationUrl); if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error(); } catch { return response({ error: "Application URL must be an absolute HTTP or HTTPS URL. It will be recorded but not fetched." }, 400); } }
  try { return response(await generateReadinessReport({ projectName: parsed.data.projectName, network: parsed.data.network, contractAddress: address.address, githubRepository, expectedCommit: optional(parsed.data.expectedCommit), applicationUrl }), 200); }
  catch (error) { console.error("readiness scan failed", error instanceof Error ? error.name : "unknown"); return response({ error: "The readiness report could not be completed. Public QIE or GitHub services may be unavailable." }, 502); }
}

