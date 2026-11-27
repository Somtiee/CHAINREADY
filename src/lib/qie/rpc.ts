import type { QieNetwork } from "@/lib/qie";
import { RequestBudget } from "@/lib/qie/budget";
import { cached, deleteCache, readCache } from "@/lib/qie/cache";

const RPC_TIMEOUT_MS = 6_000;
const PROBE_TIMEOUT_MS = 4_500;
const ACTIVE_ENDPOINT_TTL_MS = 60_000;
const MAX_RESPONSE_BYTES = 1_000_000;

export type RpcErrorKind =
  | "timeout"
  | "transport"
  | "http"
  | "malformed"
  | "rpc"
  | "revert"
  | "budget"
  | "unavailable";

export interface RpcError {
  kind: RpcErrorKind;
  message: string;
  endpoint?: string;
  status?: number;
  code?: number;
  data?: string;
  retryable: boolean;
}

export interface RpcAttempt {
  url: string;
  ok: boolean;
  chainId: number | null;
  latencyMs: number;
  error?: string;
}

export interface RpcProbe {
  ok: boolean;
  endpoint: string | null;
  chainId: number | null;
  latencyMs: number;
  attempts: RpcAttempt[];
  error?: string;
}

export type RpcResult<T> =
  | {
      ok: true;
      result: T;
      endpoint: string;
      latencyMs: number;
      cached: boolean;
    }
  | {
      ok: false;
      error: RpcError;
      latencyMs: number;
    };

type RawOutcome =
  | { ok: true; result: unknown; latencyMs: number }
  | { ok: false; error: RpcError; latencyMs: number };

export interface RpcCallOptions {
  deadline?: number;
  timeoutMs?: number;
  cacheTtlMs?: number;
  budget?: RequestBudget;
  exclude?: Set<string>;
}

function activeEndpointKey(network: QieNetwork) {
  return `qie:rpc:active:${network.id}`;
}

function parseChainId(value: unknown): number | null {
  if (typeof value !== "string" || !/^0x[0-9a-f]+$/i.test(value)) return null;
  const parsed = Number(BigInt(value));
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function errorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  return "RPC request failed.";
}

function isTimeout(error: unknown) {
  return (
    error instanceof Error &&
    (error.name === "TimeoutError" || error.name === "AbortError")
  );
}

async function rawCall(
  url: string,
  method: string,
  params: unknown[],
  timeoutMs: number,
): Promise<RawOutcome> {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        latencyMs: Date.now() - started,
        error: {
          kind: "http",
          message: `RPC returned HTTP ${response.status}.`,
          endpoint: url,
          status: response.status,
          retryable: response.status === 429 || response.status >= 500,
        },
      };
    }

    const length = Number(response.headers.get("content-length") ?? 0);
    if (length > MAX_RESPONSE_BYTES) {
      return {
        ok: false,
        latencyMs: Date.now() - started,
        error: {
          kind: "malformed",
          message: "RPC response was too large to process.",
          endpoint: url,
          retryable: false,
        },
      };
    }

    const text = await response.text();
    if (text.length > MAX_RESPONSE_BYTES) {
      return {
        ok: false,
        latencyMs: Date.now() - started,
        error: {
          kind: "malformed",
          message: "RPC response was too large to process.",
          endpoint: url,
          retryable: false,
        },
      };
    }

    let payload: unknown;
    try {
      payload = JSON.parse(text);
    } catch {
      return {
        ok: false,
        latencyMs: Date.now() - started,
        error: {
          kind: "malformed",
          message: "RPC returned a non-JSON response.",
          endpoint: url,
          retryable: true,
        },
      };
    }

    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
      return {
        ok: false,
        latencyMs: Date.now() - started,
        error: {
          kind: "malformed",
          message: "RPC returned an unexpected JSON shape.",
          endpoint: url,
          retryable: false,
        },
      };
    }

    const record = payload as Record<string, unknown>;
    if (record.error && typeof record.error === "object") {
      const rpcError = record.error as Record<string, unknown>;
      const message =
        typeof rpcError.message === "string" && rpcError.message
          ? rpcError.message
          : "RPC returned an error.";
      const code = typeof rpcError.code === "number" ? rpcError.code : undefined;
      const data = typeof rpcError.data === "string" ? rpcError.data : undefined;
      const revert =
        method === "eth_call" &&
        (code === 3 ||
          /revert|invalid opcode|out of gas/i.test(message) ||
          typeof data === "string");
      return {
        ok: false,
        latencyMs: Date.now() - started,
        error: {
          kind: revert ? "revert" : "rpc",
          message,
          endpoint: url,
          code,
          data,
          retryable: false,
        },
      };
    }

    if (!("result" in record)) {
      return {
        ok: false,
        latencyMs: Date.now() - started,
        error: {
          kind: "malformed",
          message: "RPC response did not include a result.",
          endpoint: url,
          retryable: false,
        },
      };
    }

    return {
      ok: true,
      result: record.result,
      latencyMs: Date.now() - started,
    };
  } catch (error) {
    return {
      ok: false,
      latencyMs: Date.now() - started,
      error: {
        kind: isTimeout(error) ? "timeout" : "transport",
        message: isTimeout(error)
          ? `RPC did not respond within ${Math.round(timeoutMs / 1000)} seconds.`
          : errorMessage(error),
        endpoint: url,
        retryable: true,
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Races the official RPC endpoints and keeps the first one that reports the
 * expected chain ID. The winner is cached briefly so one scan does not probe
 * every endpoint for every call.
 */
export async function probeRpc(
  network: QieNetwork,
  options: { deadline?: number; exclude?: Set<string>; force?: boolean } = {},
): Promise<RpcProbe> {
  const started = Date.now();
  const cacheKey = activeEndpointKey(network);
  const cachedEndpoint = readCache<string>(cacheKey);

  if (
    !options.force &&
    cachedEndpoint &&
    !options.exclude?.has(cachedEndpoint)
  ) {
    return {
      ok: true,
      endpoint: cachedEndpoint,
      chainId: network.chainId,
      latencyMs: 0,
      attempts: [
        {
          url: cachedEndpoint,
          ok: true,
          chainId: network.chainId,
          latencyMs: 0,
        },
      ],
    };
  }

  const urls = network.rpcUrls.filter((url) => !options.exclude?.has(url));
  if (urls.length === 0) {
    return {
      ok: false,
      endpoint: null,
      chainId: null,
      latencyMs: 0,
      attempts: [],
      error: "No QIE RPC endpoint remained to try.",
    };
  }

  const timeoutMs = Math.max(
    250,
    Math.min(
      PROBE_TIMEOUT_MS,
      (options.deadline ?? started + PROBE_TIMEOUT_MS) - started,
    ),
  );

  const attempts: RpcAttempt[] = [];
  let settled = false;

  return new Promise<RpcProbe>((resolve) => {
    let pending = urls.length;

    function finishFailure() {
      if (settled) return;
      settled = true;
      const mismatch = attempts.find(
        (attempt) => attempt.chainId !== null && attempt.chainId !== network.chainId,
      );
      resolve({
        ok: false,
        endpoint: null,
        chainId: mismatch?.chainId ?? null,
        latencyMs: Date.now() - started,
        attempts: [...attempts],
        error: mismatch
          ? `RPC reported chain ID ${mismatch.chainId}; expected ${network.chainId}.`
          : "No QIE RPC endpoint responded with the expected chain ID.",
      });
    }

    for (const url of urls) {
      void rawCall(url, "eth_chainId", [], timeoutMs)
        .then((outcome) => {
          const chainId = outcome.ok ? parseChainId(outcome.result) : null;
          const attempt: RpcAttempt = {
            url,
            ok: outcome.ok,
            chainId,
            latencyMs: outcome.latencyMs,
            error: outcome.ok ? undefined : outcome.error.message,
          };
          attempts.push(attempt);

          if (!settled && outcome.ok && chainId === network.chainId) {
            settled = true;
            cached(cacheKey, ACTIVE_ENDPOINT_TTL_MS, async () => url).catch(() => undefined);
            resolve({
              ok: true,
              endpoint: url,
              chainId,
              latencyMs: Date.now() - started,
              attempts: [...attempts],
            });
          }
        })
        .catch(() => undefined)
        .finally(() => {
          pending -= 1;
          if (pending === 0) finishFailure();
        });
    }
  });
}

/**
 * Calls a JSON-RPC method against the selected QIE network. Transport failures
 * are retried once on a different endpoint; method-level reverts are returned
 * to the caller without retrying.
 */
export async function rpcCall<T = unknown>(
  network: QieNetwork,
  method: string,
  params: unknown[] = [],
  options: RpcCallOptions = {},
): Promise<RpcResult<T>> {
  const started = Date.now();
  const cacheKey = `qie:rpc:${network.id}:${method}:${JSON.stringify(params)}`;
  const cacheTtlMs = options.cacheTtlMs ?? 0;

  if (cacheTtlMs > 0) {
    const hit = readCache<T>(cacheKey);
    if (hit !== undefined) {
      return {
        ok: true,
        result: hit,
        endpoint: "cache",
        latencyMs: 0,
        cached: true,
      };
    }
  }

  if (options.deadline !== undefined && Date.now() >= options.deadline) {
    return {
      ok: false,
      latencyMs: 0,
      error: {
        kind: "timeout",
        message: "The scan deadline was reached before this RPC call.",
        retryable: false,
      },
    };
  }

  if (options.budget && !options.budget.take()) {
    return {
      ok: false,
      latencyMs: 0,
      error: {
        kind: "budget",
        message: "The scan request budget was exhausted.",
        retryable: false,
      },
    };
  }

  const exclude = new Set(options.exclude ?? []);
  let lastError: RpcError | null = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const probe = await probeRpc(network, {
      deadline: options.deadline,
      exclude,
      force: attempt > 0,
    });

    if (!probe.ok || !probe.endpoint) {
      return {
        ok: false,
        latencyMs: Date.now() - started,
        error: {
          kind: "unavailable",
          message: probe.error ?? "No QIE RPC endpoint was available.",
          retryable: false,
        },
      };
    }

    const remaining = options.deadline ? options.deadline - Date.now() : RPC_TIMEOUT_MS;
    const timeoutMs = Math.max(
      250,
      Math.min(options.timeoutMs ?? RPC_TIMEOUT_MS, remaining),
    );
    const outcome = await rawCall(probe.endpoint, method, params, timeoutMs);

    if (outcome.ok) {
      if (cacheTtlMs > 0) {
        await cached(cacheKey, cacheTtlMs, async () => outcome.result);
      }
      return {
        ok: true,
        result: outcome.result as T,
        endpoint: probe.endpoint,
        latencyMs: outcome.latencyMs,
        cached: false,
      };
    }

    lastError = outcome.error;
    if (!outcome.error.retryable || attempt > 0) break;

    exclude.add(probe.endpoint);
    deleteCache(activeEndpointKey(network));
  }

  return {
    ok: false,
    latencyMs: Date.now() - started,
    error:
      lastError ?? {
        kind: "unavailable",
        message: "No QIE RPC endpoint was available.",
        retryable: false,
      },
  };
}

export interface QieRpcHealth {
  ok: boolean;
  endpoint: string | null;
  observedChainId: number | null;
  chainIdMatches: boolean;
  blockNumber: number | null;
  gasPriceWei: string | null;
  latencyMs: number;
  attempts: RpcAttempt[];
  urls: readonly string[];
  error?: string;
}

export async function checkRpcHealth(
  network: QieNetwork,
  options: { deadline?: number } = {},
): Promise<QieRpcHealth> {
  const started = Date.now();
  const probe = await probeRpc(network, { deadline: options.deadline });

  if (!probe.ok || !probe.endpoint) {
    return {
      ok: false,
      endpoint: null,
      observedChainId: probe.chainId,
      chainIdMatches: probe.chainId === network.chainId,
      blockNumber: null,
      gasPriceWei: null,
      latencyMs: probe.latencyMs,
      attempts: probe.attempts,
      urls: network.rpcUrls,
      error: probe.error,
    };
  }

  const [block, gasPrice] = await Promise.all([
    rpcCall<string>(network, "eth_blockNumber", [], {
      deadline: options.deadline,
      cacheTtlMs: 10_000,
    }),
    rpcCall<string>(network, "eth_gasPrice", [], {
      deadline: options.deadline,
      cacheTtlMs: 10_000,
    }),
  ]);

  const blockNumber =
    block.ok && typeof block.result === "string"
      ? Number(BigInt(block.result))
      : null;
  const gasPriceWei = gasPrice.ok && typeof gasPrice.result === "string" ? gasPrice.result : null;

  return {
    ok: blockNumber !== null,
    endpoint: probe.endpoint,
    observedChainId: probe.chainId,
    chainIdMatches: probe.chainId === network.chainId,
    blockNumber: Number.isSafeInteger(blockNumber) ? blockNumber : null,
    gasPriceWei,
    latencyMs: Date.now() - started,
    attempts: probe.attempts,
    urls: network.rpcUrls,
    error:
      blockNumber === null
        ? block.ok
          ? "RPC returned an invalid block number."
          : block.error.message
        : undefined,
  };
}
