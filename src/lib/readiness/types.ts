import type { QieNetworkId } from "@/lib/qie";

export const CHECK_CATEGORIES = {
  security: { label: "Security", weight: 35, description: "Known risky primitives and value-transfer surfaces." },
  access: { label: "Access control", weight: 20, description: "Privileged functions and who can reach them." },
  deployment: { label: "Deployment safety", weight: 20, description: "Compiler, imports, and build-time hazards." },
  upgradeability: { label: "Upgradeability", weight: 10, description: "Initializer and proxy safety signals." },
  "code-quality": { label: "Code quality", weight: 15, description: "Operational signals that make review easier." },
} as const;

export type CheckCategory = keyof typeof CHECK_CATEGORIES;

export const SEVERITIES = ["critical", "high", "medium", "low", "info"] as const;
export type Severity = (typeof SEVERITIES)[number];

export type CheckStatus = "pass" | "warn" | "fail" | "info";

export interface SourceEvidence {
  line: number;
  snippet: string;
}

export interface ReadinessCheck {
  id: string;
  title: string;
  category: CheckCategory;
  severity: Severity;
  weight: number;
  status: CheckStatus;
  summary: string;
  detail: string;
  recommendation?: string;
  evidence?: SourceEvidence;
}

export interface CategoryScore {
  id: CheckCategory;
  label: string;
  description: string;
  weight: number;
  score: number | null;
  applicable: boolean;
  passed: number;
  warned: number;
  failed: number;
}

export type ReadinessGrade = "low-risk" | "review" | "at-risk" | "blocked";

export interface ReadinessSummary {
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
  passed: number;
  total: number;
}

export interface ReadinessReport {
  schemaVersion: "1.0";
  id: string;
  createdAt: string;
  network: QieNetworkId;
  contractName: string;
  score: number;
  grade: ReadinessGrade;
  summary: ReadinessSummary;
  categories: CategoryScore[];
  checks: ReadinessCheck[];
  sourceStats: {
    lines: number;
    characters: number;
  };
  analyzer: {
    name: string;
    version: string;
    mode: "static-source";
  };
  sourceHash: string;
  reportHash: string;
  disclaimer: string;
}

export interface AnalyzerOptions {
  network: QieNetworkId;
  contractName: string;
  now?: Date;
  id?: string;
}

export const GRADE_META: Record<
  ReadinessGrade,
  { label: string; tone: "success" | "brand" | "warning" | "danger"; description: string }
> = {
  "low-risk": {
    label: "Low risk",
    tone: "success",
    description: "No high-severity static signals were triggered. Human review is still required.",
  },
  review: {
    label: "Review",
    tone: "brand",
    description: "Some readiness signals need attention before a production deployment.",
  },
  "at-risk": {
    label: "At risk",
    tone: "warning",
    description: "High-impact static signals were found. Resolve them before deploying.",
  },
  blocked: {
    label: "Blocked",
    tone: "danger",
    description: "Critical static signals were found. Do not deploy this source as-is.",
  },
};

export const SEVERITY_RANK: Record<Severity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
  info: 4,
};

export const ANALYZER_NAME = "ChainReady Static Analyzer";
export const ANALYZER_VERSION = "0.1.0";
export const REPORT_SCHEMA_VERSION = "1.0" as const;
export const REPORT_DISCLAIMER =
  "Static source review only. ChainReady is not a security audit, does not execute contract code, and does not prove deployment safety. Treat every finding as a prompt for human review.";
