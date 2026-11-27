import type { ReadinessCategory, ReadinessCheck } from "./types";

export const CATEGORY_META: Record<ReadinessCategory, { label: string; weight: number }> = {
  deployment: { label: "Deployment", weight: 20 },
  "contract-verification": { label: "Contract verification", weight: 20 },
  configuration: { label: "Configuration", weight: 15 },
  "contract-controls": { label: "Contract controls", weight: 15 },
  "repository-documentation": { label: "Repository / documentation", weight: 15 },
  "qie-integration": { label: "QIE integration", weight: 15 },
};

const POINTS = { pass: 1, warn: 0.5, fail: 0, unknown: 0, "not-applicable": 0 } as const;

export function scoreReadiness(checks: ReadinessCheck[]) {
  const applicable = checks.filter((check) => check.status !== "not-applicable");
  const categories = (Object.keys(CATEGORY_META) as ReadinessCategory[]).map((id) => {
    const items = applicable.filter((check) => check.category === id);
    const points = items.reduce((sum, check) => sum + POINTS[check.status], 0);
    return {
      id,
      label: CATEGORY_META[id].label,
      score: items.length ? Math.round((points / items.length) * 100) : null,
      applicableChecks: items.length,
      weight: CATEGORY_META[id].weight,
    };
  });
  const weighted = categories.filter((category) => category.score !== null);
  const weightTotal = weighted.reduce((sum, category) => sum + category.weight, 0);
  const score = weightTotal
    ? Math.round(
        weighted.reduce((sum, category) => sum + (category.score ?? 0) * category.weight, 0) /
          weightTotal,
      )
    : 0;
  const blocking = applicable.filter(
    (check) => check.mandatory && (check.status === "fail" || check.status === "unknown"),
  );
  const counts = {
    passed: checks.filter((check) => check.status === "pass").length,
    failed: checks.filter((check) => check.status === "fail").length,
    warnings: checks.filter((check) => check.status === "warn").length,
    unknown: checks.filter((check) => check.status === "unknown").length,
    notApplicable: checks.filter((check) => check.status === "not-applicable").length,
  };
  const evidenceCoverage = applicable.length
    ? Math.round(((applicable.length - counts.unknown) / applicable.length) * 100)
    : 0;
  let recommendation: "ready" | "review" | "not-ready" | "incomplete";
  if (blocking.some((check) => check.status === "fail") || applicable.some((check) => check.critical && check.status === "fail")) {
    recommendation = "not-ready";
  } else if (blocking.length > 0) {
    recommendation = "incomplete";
  } else if (score >= 85 && counts.failed === 0 && counts.warnings === 0 && counts.unknown === 0) {
    recommendation = "ready";
  } else {
    recommendation = "review";
  }
  return { score, evidenceCoverage, ...counts, recommendation, blockingCheckIds: blocking.map((item) => item.id), categories };
}

