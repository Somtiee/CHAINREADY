import { z } from "zod";
import type { QieNetwork } from "@/lib/qie";
import { RequestBudget } from "@/lib/qie/budget";
import { cached, readCache } from "@/lib/qie/cache";

const EXPLORER_TIMEOUT_MS = 8_000;
const MAX_RESPONSE_BYTES = 3_000_000;
const ADDRESS_CACHE_TTL_MS = 5 * 60_000;
const CONTRACT_CACHE_TTL_MS = 5 * 60_000;
const TRANSACTION_CACHE_TTL_MS = 10 * 60_000;
const STATUS_CACHE_TTL_MS = 15_000;

const ADDRESS_PATTERN = /^0x[0-9a-fA-F]{40}$/;
const HASH_PATTERN = /^0x[0-9a-fA-F]{64}$/;

const implementationSchema = z.object({
  address: z.string(),
  name: z.string().nullish(),
});

const tokenSchema = z.object({
  address: z.string().nullish(),
  name: z.string().nullish(),
  symbol: z.string().nullish(),
  decimals: z.union([z.string(), z.number()]).nullish(),
  total_supply: z.string().nullish(),
  type: z.string().nullish(),
  holders: z.string().nullish(),
});

const addressInfoSchema = z.object({
  hash: z.string(),
  is_contract: z.boolean(),
  is_verified: z.boolean().nullish().transform((value) => value ?? false),
  name: z.string().nullish(),
  creation_transaction_hash: z.string().nullish(),
  creator_address_hash: z.string().nullish(),
  proxy_type: z.string().nullish(),
  implementations: z.array(implementationSchema).nullish(),
  token: tokenSchema.nullish(),
});

const smartContractSchema = z.object({
  name: z.string().nullish(),
  abi: z.union([z.array(z.unknown()), z.string(), z.null()]).optional(),
  source_code: z.string().nullish(),
  deployed_bytecode: z.string().nullish(),
  creation_bytecode: z.string().nullish(),
  compiler_version: z.string().nullish(),
  verified_at: z.string().nullish(),
  is_verified: z.boolean().nullish(),
  is_fully_verified: z.boolean().nullish(),
  is_partially_verified: z.boolean().nullish(),
  proxy_type: z.string().nullish(),
  implementations: z.array(implementationSchema).nullish(),
  language: z.string().nullish(),
  license_type: z.string().nullish(),
  optimization_enabled: z.boolean().nullish(),
  transaction_hash: z.string().nullish(),
});

const transactionSchema = z.object({
  hash: z.string(),
  status: z.string().nullish(),
  block_number: z.union([z.string(), z.number()]).nullish(),
  timestamp: z.string().nullish(),
  from: z.object({ hash: z.string() }).nullish(),
  to: z.object({ hash: z.string() }).nullish(),
  created_contract: z.object({ hash: z.string() }).nullish(),
});

const statsSchema = z.object({
  total_blocks: z.union([z.string(), z.number()]).nullable(),
  total_transactions: z.union([z.string(), z.number()]).nullable(),
});

export interface ExplorerTokenInfo {
  address: string | null;
  name: string | null;
  symbol: string | null;
  decimals: number | null;
  totalSupply: string | null;
  type: string | null;
  holders: string | null;
}

export interface ExplorerImplementation {
  address: string;
  name: string | null;
}

export interface ExplorerAddressInfo {
  hash: string;
  isContract: boolean;
  isVerified: boolean;
  name: string | null;
  creationTransactionHash: string | null;
  creatorAddressHash: string | null;
  proxyType: string | null;
  implementations: ExplorerImplementation[];
  token: ExplorerTokenInfo | null;
}

export interface ExplorerSmartContract {
  name: string | null;
  abi: unknown[] | null;
  sourceCode: string | null;
  deployedBytecode: string | null;
  creationBytecode: string | null;
  compilerVersion: string | null;
  verifiedAt: string | null;
  isVerified: boolean | null;
  isFullyVerified: boolean | null;
  isPartiallyVerified: boolean | null;
  proxyType: string | null;
  implementations: ExplorerImplementation[];
  language: string | null;
  licenseType: string | null;
  transactionHash: string | null;
}

export interface ExplorerTransaction {
  hash: string;
  status: string | null;
  blockNumber: number | null;
  timestamp: string | null;
  from: string | null;
  to: string | null;
  createdContract: string | null;
}

export interface ExplorerStatus {
  totalBlocks: number | null;
  totalTransactions: number | null;
}

export type ExplorerResult<T> =
  | {
      ok: true;
      data: T;
      latencyMs: number;
      url: string;
      cached: boolean;
    }
  | {
      ok: false;
      error: string;
      latencyMs: number;
      url: string;
      status?: number;
      notFound?: boolean;
    };

export interface ExplorerRequestOptions {
  deadline?: number;
  budget?: RequestBudget;
}

class ExplorerRequestError extends Error {
  constructor(
    message: string,
    readonly status: number | undefined,
    readonly notFound: boolean,
  ) {
    super(message);
    this.name = "ExplorerRequestError";
  }
}

function numberFrom(value: string | number | null | undefined): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function parseAbi(value: unknown): unknown[] | null {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  return null;
}

function toAddressInfo(
  data: z.infer<typeof addressInfoSchema>,
): ExplorerAddressInfo {
  return {
    hash: data.hash,
    isContract: data.is_contract,
    isVerified: data.is_verified,
    name: data.name ?? null,
    creationTransactionHash: data.creation_transaction_hash ?? null,
    creatorAddressHash: data.creator_address_hash ?? null,
    proxyType: data.proxy_type ?? null,
    implementations: (data.implementations ?? []).map((item) => ({
      address: item.address,
      name: item.name ?? null,
    })),
    token: data.token
      ? {
          address: data.token.address ?? null,
          name: data.token.name ?? null,
          symbol: data.token.symbol ?? null,
          decimals: numberFrom(data.token.decimals),
          totalSupply: data.token.total_supply ?? null,
          type: data.token.type ?? null,
          holders: data.token.holders ?? null,
        }
      : null,
  };
}

function toSmartContract(
  data: z.infer<typeof smartContractSchema>,
): ExplorerSmartContract {
  return {
    name: data.name ?? null,
    abi: parseAbi(data.abi),
    sourceCode: data.source_code ?? null,
    deployedBytecode: data.deployed_bytecode ?? null,
    creationBytecode: data.creation_bytecode ?? null,
    compilerVersion: data.compiler_version ?? null,
    verifiedAt: data.verified_at ?? null,
    isVerified: data.is_verified ?? null,
    isFullyVerified: data.is_fully_verified ?? null,
    isPartiallyVerified: data.is_partially_verified ?? null,
    proxyType: data.proxy_type ?? null,
    implementations: (data.implementations ?? []).map((item) => ({
      address: item.address,
      name: item.name ?? null,
    })),
    language: data.language ?? null,
    licenseType: data.license_type ?? null,
    transactionHash: data.transaction_hash ?? null,
  };
}

async function explorerFetch(
  network: QieNetwork,
  path: string,
  options: ExplorerRequestOptions,
): Promise<{ payload: unknown; url: string }> {
  if (!path.startsWith("/")) {
    throw new ExplorerRequestError("Invalid explorer path.", undefined, false);
  }

  const url = `${network.explorerUrl}/api/v2${path}`;
  let lastError: ExplorerRequestError | null = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const remaining = options.deadline
      ? options.deadline - Date.now()
      : EXPLORER_TIMEOUT_MS;
    if (remaining <= 0) {
      throw new ExplorerRequestError(
        "The scan deadline was reached before the explorer request.",
        undefined,
        false,
      );
    }
    if (options.budget && !options.budget.take()) {
      throw new ExplorerRequestError(
        "The scan request budget was exhausted before the explorer request.",
        undefined,
        false,
      );
    }

    const timeoutMs = Math.max(250, Math.min(EXPLORER_TIMEOUT_MS, remaining));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        headers: {
          accept: "application/json",
          "user-agent": "ChainReady/0.2 (read-only QIE explorer client)",
        },
        cache: "no-store",
        signal: controller.signal,
      });

      if (!response.ok) {
        const notFound = response.status === 404;
        const error = new ExplorerRequestError(
          notFound
            ? "The QIE explorer has no record for this value."
            : `The QIE explorer returned HTTP ${response.status}.`,
          response.status,
          notFound,
        );

        if (
          attempt === 0 &&
          (response.status === 429 || response.status >= 500)
        ) {
          lastError = error;
          await new Promise((resolve) => setTimeout(resolve, 250));
          continue;
        }
        throw error;
      }

      const length = Number(response.headers.get("content-length") ?? 0);
      if (length > MAX_RESPONSE_BYTES) {
        throw new ExplorerRequestError(
          "The QIE explorer response was too large to process.",
          response.status,
          false,
        );
      }

      const text = await response.text();
      if (text.length > MAX_RESPONSE_BYTES) {
        throw new ExplorerRequestError(
          "The QIE explorer response was too large to process.",
          response.status,
          false,
        );
      }

      try {
        return { payload: JSON.parse(text), url };
      } catch {
        throw new ExplorerRequestError(
          "The QIE explorer returned a non-JSON response.",
          response.status,
          false,
        );
      }
    } catch (error) {
      if (error instanceof ExplorerRequestError) {
        if (attempt === 0 && error.status && error.status >= 500) {
          lastError = error;
          await new Promise((resolve) => setTimeout(resolve, 250));
          continue;
        }
        throw error;
      }

      const timedOut =
        error instanceof Error &&
        (error.name === "TimeoutError" || error.name === "AbortError");
      lastError = new ExplorerRequestError(
        timedOut
          ? `The QIE explorer did not respond within ${Math.max(1, Math.round(timeoutMs / 1000))} seconds.`
          : error instanceof Error
            ? error.message
            : "The QIE explorer request failed.",
        undefined,
        false,
      );

      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 250));
        continue;
      }
      throw lastError;
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError ?? new ExplorerRequestError("The QIE explorer request failed.", undefined, false);
}

async function request<T>(
  network: QieNetwork,
  path: string,
  cacheKey: string,
  ttlMs: number,
  schema: z.ZodType<T>,
  options: ExplorerRequestOptions = {},
): Promise<ExplorerResult<T>> {
  const started = Date.now();
  const url = `${network.explorerUrl}/api/v2${path}`;

  try {
    const cachedHit = readCache<T>(cacheKey) !== undefined;
    const data = await cached(cacheKey, ttlMs, async () => {
      const result = await explorerFetch(network, path, options);
      const parsed = schema.safeParse(result.payload);
      if (!parsed.success) {
        throw new ExplorerRequestError(
          "The QIE explorer response did not match the expected schema.",
          200,
          false,
        );
      }
      return parsed.data;
    });

    return {
      ok: true,
      data,
      latencyMs: Date.now() - started,
      url,
      cached: cachedHit,
    };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "The QIE explorer request failed.",
      latencyMs: Date.now() - started,
      url,
      status: error instanceof ExplorerRequestError ? error.status : undefined,
      notFound: error instanceof ExplorerRequestError ? error.notFound : undefined,
    };
  }
}

export function getAddressInfo(
  network: QieNetwork,
  address: string,
  options: ExplorerRequestOptions = {},
): Promise<ExplorerResult<ExplorerAddressInfo>> {
  if (!ADDRESS_PATTERN.test(address)) {
    return Promise.resolve({
      ok: false,
      error: "Invalid EVM address.",
      latencyMs: 0,
      url: `${network.explorerUrl}/api/v2/addresses`,
    });
  }

  return request(
    network,
    `/addresses/${address}`,
    `qie:explorer:${network.id}:address:${address.toLowerCase()}`,
    ADDRESS_CACHE_TTL_MS,
    addressInfoSchema.transform(toAddressInfo),
    options,
  );
}

export function getSmartContract(
  network: QieNetwork,
  address: string,
  options: ExplorerRequestOptions = {},
): Promise<ExplorerResult<ExplorerSmartContract>> {
  if (!ADDRESS_PATTERN.test(address)) {
    return Promise.resolve({
      ok: false,
      error: "Invalid EVM address.",
      latencyMs: 0,
      url: `${network.explorerUrl}/api/v2/smart-contracts`,
    });
  }

  return request(
    network,
    `/smart-contracts/${address}`,
    `qie:explorer:${network.id}:contract:${address.toLowerCase()}`,
    CONTRACT_CACHE_TTL_MS,
    smartContractSchema.transform(toSmartContract),
    options,
  );
}

export function getTransaction(
  network: QieNetwork,
  hash: string,
  options: ExplorerRequestOptions = {},
): Promise<ExplorerResult<ExplorerTransaction>> {
  if (!HASH_PATTERN.test(hash)) {
    return Promise.resolve({
      ok: false,
      error: "Invalid transaction hash.",
      latencyMs: 0,
      url: `${network.explorerUrl}/api/v2/transactions`,
    });
  }

  return request(
    network,
    `/transactions/${hash}`,
    `qie:explorer:${network.id}:transaction:${hash.toLowerCase()}`,
    TRANSACTION_CACHE_TTL_MS,
    transactionSchema.transform((data) => ({
      hash: data.hash,
      status: data.status ?? null,
      blockNumber: numberFrom(data.block_number),
      timestamp: data.timestamp ?? null,
      from: data.from?.hash ?? null,
      to: data.to?.hash ?? null,
      createdContract: data.created_contract?.hash ?? null,
    })),
    options,
  );
}

export function getExplorerStatus(
  network: QieNetwork,
  options: ExplorerRequestOptions = {},
): Promise<ExplorerResult<ExplorerStatus>> {
  return request(
    network,
    "/stats",
    `qie:explorer:${network.id}:status`,
    STATUS_CACHE_TTL_MS,
    statsSchema.transform((data) => ({
      totalBlocks: numberFrom(data.total_blocks),
      totalTransactions: numberFrom(data.total_transactions),
    })),
    options,
  );
}
