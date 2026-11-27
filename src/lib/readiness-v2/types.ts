import { z } from "zod";

export const readinessStatusSchema = z.enum([
  "pass",
  "fail",
  "warn",
  "unknown",
  "not-applicable",
]);

export const readinessCategorySchema = z.enum([
  "deployment",
  "contract-verification",
  "configuration",
  "contract-controls",
  "repository-documentation",
  "qie-integration",
]);

export const readinessEvidenceSchema = z.object({
  label: z.string(),
  value: z.string(),
  href: z.string().url().optional(),
});

export const readinessCheckSchema = z.object({
  id: z.string(),
  category: readinessCategorySchema,
  title: z.string(),
  status: readinessStatusSchema,
  mandatory: z.boolean(),
  critical: z.boolean(),
  explanation: z.string(),
  evidence: z.array(readinessEvidenceSchema),
  recommendation: z.string(),
});

export const readinessReportSchema = z.object({
  schemaVersion: z.literal("1.0"),
  kind: z.literal("deployment-readiness"),
  reportId: z.string(),
  generatedAt: z.string().datetime(),
  project: z.object({
    name: z.string(),
    network: z.enum(["mainnet", "testnet"]),
    chainId: z.number().int(),
    contractAddress: z.string(),
    scanBlockNumber: z.number().int().positive().nullable(),
    githubRepository: z.string().url().nullable(),
    expectedCommit: z.string().nullable(),
    applicationUrl: z.string().url().nullable(),
  }),
  checks: z.array(readinessCheckSchema),
  categories: z.array(
    z.object({
      id: readinessCategorySchema,
      label: z.string(),
      score: z.number().min(0).max(100).nullable(),
      applicableChecks: z.number().int().nonnegative(),
      weight: z.number().positive(),
    }),
  ),
  summary: z.object({
    score: z.number().min(0).max(100),
    evidenceCoverage: z.number().min(0).max(100),
    passed: z.number().int().nonnegative(),
    failed: z.number().int().nonnegative(),
    warnings: z.number().int().nonnegative(),
    unknown: z.number().int().nonnegative(),
    notApplicable: z.number().int().nonnegative(),
    recommendation: z.enum(["ready", "review", "not-ready", "incomplete"]),
    blockingCheckIds: z.array(z.string()),
  }),
  links: z.object({ explorer: z.string().url(), github: z.string().url().nullable() }),
  limitations: z.array(z.string()),
  disclaimer: z.string(),
  integrity: z.object({
    canonicalization: z.literal("RFC8785"),
    hashAlgorithm: z.literal("SHA-256"),
    reportHash: z.string().regex(/^0x[0-9a-f]{64}$/),
  }),
});

export type ReadinessStatus = z.infer<typeof readinessStatusSchema>;
export type ReadinessCategory = z.infer<typeof readinessCategorySchema>;
export type ReadinessEvidence = z.infer<typeof readinessEvidenceSchema>;
export type ReadinessCheck = z.infer<typeof readinessCheckSchema>;
export type ReadinessReport = z.infer<typeof readinessReportSchema>;

