export function validRequestOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return process.env.NODE_ENV !== "production";
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}

export function requestClientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const candidate = forwarded || request.headers.get("x-real-ip")?.trim() || "anonymous";
  return candidate.slice(0, 80);
}

export function apiJson(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { "cache-control": "no-store", ...headers } });
}

export async function readJsonBody(request: Request, maxBytes: number): Promise<{ ok: true; value: unknown } | { ok: false; response: Response }> {
  if (!(request.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) return { ok: false, response: apiJson({ error: "Send an application/json request." }, 415) };
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(declared) && declared > maxBytes) return { ok: false, response: apiJson({ error: "Request body is too large." }, 413) };
  const raw = await request.text().catch(() => "");
  if (!raw) return { ok: false, response: apiJson({ error: "Request body is required." }, 400) };
  if (new TextEncoder().encode(raw).byteLength > maxBytes) return { ok: false, response: apiJson({ error: "Request body is too large." }, 413) };
  try { return { ok: true, value: JSON.parse(raw) }; } catch { return { ok: false, response: apiJson({ error: "Request body must be valid JSON." }, 400) }; }
}

