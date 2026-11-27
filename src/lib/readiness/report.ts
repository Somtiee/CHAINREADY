import { z } from "zod";
import { CHECK_CATEGORIES, SEVERITIES, type ReadinessReport } from "./types";
import { scoreChecks } from "./score";

const evidenceSchema = z.object({
  line: z.number().int().positive(),
  snippet: z.string().max(2_000),
});

const checkSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  category: z.enum(Object.keys(CHECK_CATEGORIES) as [keyof typeof CHECK_CATEGORIES, ...(keyof typeof CHECK_CATEGORIES)[]]),
  severity: z.enum(SEVERITIES),
  weight: z.number().min(0).max(10),
  status: z.enum(["pass", "warn", "fail", "info"]),
  summary: z.string().min(1),
  detail: z.string(),
  recommendation: z.string().optional(),
  evidence: evidenceSchema.optional(),
});

const categorySchema = z.object({
  id: z.string(),
  label: z.string(),
  description: z.string(),
  weight: z.number(),
  score: z.number().min(0).max(100).nullable(),
  applicable: z.boolean(),
  passed: z.number().int().min(0),
  warned: z.number().int().min(0),
  failed: z.number().int().min(0),
});

export const readinessReportSchema = z
  .object({
    schemaVersion: z.literal("1.0"),
    id: z.string().min(1),
    createdAt: z.string().datetime({ offset: true }),
    network: z.enum(["mainnet", "testnet"]),
    contractName: z.string().min(1).max(96),
    score: z.number().min(0).max(100),
    grade: z.enum(["low-risk", "review", "at-risk", "blocked"]),
    summary: z.object({
      critical: z.number().int().min(0),
      high: z.number().int().min(0),
      medium: z.number().int().min(0),
      low: z.number().int().min(0),
      info: z.number().int().min(0),
      passed: z.number().int().min(0),
      total: z.number().int().min(0),
    }),
    categories: z.array(categorySchema),
    checks: z.array(checkSchema),
    sourceStats: z.object({
      lines: z.number().int().min(0),
      characters: z.number().int().min(0),
    }),
    analyzer: z.object({
      name: z.string().min(1),
      version: z.string().min(1),
      mode: z.literal("static-source"),
    }),
    sourceHash: z.string().regex(/^[a-f0-9]{64}$/i, "Expected a 64-character SHA-256 hash."),
    reportHash: z.string().regex(/^[a-f0-9]{64}$/i, "Expected a 64-character SHA-256 hash."),
    disclaimer: z.string().min(1),
  })
  .passthrough();

export type VerificationCheck = {
  id: string;
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
};

export type VerificationResult = {
  ok: boolean;
  checks: VerificationCheck[];
  report: ReadinessReport | null;
  declaredHash: string | null;
  computedHash: string | null;
  error?: string;
};

export function normalizeSource(source: string) {
  return source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
}

export async function sha256Hex(value: string) {
  if (typeof crypto === "undefined" || !crypto.subtle) {
    throw new Error("Web Crypto is not available in this environment.");
  }
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return Object.keys(record)
      .sort()
      .reduce<Record<string, unknown>>((result, key) => {
        if (record[key] !== undefined) result[key] = sortValue(record[key]);
        return result;
      }, {});
  }
  return value;
}

export function stableStringify(value: unknown) {
  return JSON.stringify(sortValue(value));
}

export function canonicalReport(report: ReadinessReport) {
  const { reportHash: _reportHash, ...payload } = report;
  void _reportHash;
  return payload;
}

export async function hashReport(report: ReadinessReport) {
  return sha256Hex(stableStringify(canonicalReport(report)));
}

export async function sealReport(
  draft: ReadinessReport,
  source: string,
): Promise<ReadinessReport> {
  const sourceHash = await sha256Hex(normalizeSource(source));
  const withSourceHash: ReadinessReport = { ...draft, sourceHash, reportHash: "" };
  const reportHash = await hashReport(withSourceHash);
  return { ...withSourceHash, reportHash };
}

function sameJson(left: unknown, right: unknown) {
  return stableStringify(left) === stableStringify(right);
}

export async function verifyReportPayload(input: unknown): Promise<VerificationResult> {
  let payload: unknown = input;

  if (typeof input === "string") {
    try {
      payload = JSON.parse(input);
    } catch {
      return {
        ok: false,
        checks: [
          {
            id: "json",
            label: "Valid JSON",
            status: "fail",
            detail: "The pasted text is not valid JSON.",
          },
        ],
        report: null,
        declaredHash: null,
        computedHash: null,
        error: "Invalid JSON.",
      };
    }
  }

  const parsed = readinessReportSchema.safeParse(payload);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      checks: [
        {
          id: "schema",
          label: "Report schema",
          status: "fail",
          detail: firstIssue
            ? `${firstIssue.path.join(".") || "report"}: ${firstIssue.message}`
            : "The payload does not match a ChainReady report.",
        },
      ],
      report: null,
      declaredHash: null,
      computedHash: null,
      error: "Report schema validation failed.",
    };
  }

  const report = payload as ReadinessReport;
  const checks: VerificationCheck[] = [
    {
      id: "schema",
      label: "Report schema",
      status: "pass",
      detail: "The payload matches the ChainReady report schema v1.0.",
    },
  ];

  const computedHash = await hashReport(report);
  const hashMatches = computedHash.toLowerCase() === report.reportHash.toLowerCase();
  checks.push({
    id: "hash",
    label: "Report fingerprint",
    status: hashMatches ? "pass" : "fail",
    detail: hashMatches
      ? "The declared SHA-256 fingerprint matches the report contents."
      : "The report contents changed after the fingerprint was created.",
  });

  const sourceHashValid = /^[a-f0-9]{64}$/i.test(report.sourceHash);
  checks.push({
    id: "source-hash",
    label: "Source hash format",
    status: sourceHashValid ? "pass" : "fail",
    detail: sourceHashValid
      ? "A SHA-256 source fingerprint is present. The original source is not included in the report."
      : "The source fingerprint is not a valid SHA-256 hash.",
  });

  const created = new Date(report.createdAt);
  const dateValid = !Number.isNaN(created.getTime());
  checks.push({
    id: "created-at",
    label: "Creation timestamp",
    status: dateValid ? "pass" : "fail",
    detail: dateValid
      ? `Report was created ${created.toISOString()}.`
      : "The creation timestamp is invalid.",
  });

  const recomputed = scoreChecks(report.checks);
  const scoreConsistent =
    recomputed.score === report.score &&
    recomputed.grade === report.grade &&
    sameJson(recomputed.summary, report.summary) &&
    sameJson(recomputed.categories, report.categories);
  checks.push({
    id: "score",
    label: "Score recomputation",
    status: scoreConsistent ? "pass" : "fail",
    detail: scoreConsistent
      ? "Score, grade, summary, and category totals recompute from the reported checks."
      : "The displayed score or category totals do not match the reported checks.",
  });

  const supportedAnalyzer = report.analyzer.mode === "static-source";
  checks.push({
    id: "analyzer",
    label: "Analyzer metadata",
    status: supportedAnalyzer ? "pass" : "warn",
    detail: supportedAnalyzer
      ? `${report.analyzer.name} v${report.analyzer.version} produced a static-source report.`
      : "This report uses an analyzer mode this client does not fully understand.",
  });

  checks.push({
    id: "authenticity",
    label: "Authenticity scope",
    status: "warn",
    detail:
      "This check proves internal consistency only. It does not prove who created the report or that it was anchored on QIE. Release Passport verification is a separate, configuration-dependent check.",
  });

  return {
    ok: checks.every((check) => check.status !== "fail"),
    checks,
    report,
    declaredHash: report.reportHash,
    computedHash,
  };
}
