import {
  CHECK_CATEGORIES,
  type CategoryScore,
  type CheckCategory,
  type ReadinessCheck,
  type ReadinessGrade,
  type ReadinessSummary,
} from "./types";

export interface ScoreResult {
  score: number;
  grade: ReadinessGrade;
  summary: ReadinessSummary;
  categories: CategoryScore[];
}

const CATEGORY_ORDER: CheckCategory[] = [
  "security",
  "access",
  "deployment",
  "upgradeability",
  "code-quality",
];

function round(value: number) {
  return Math.round(value);
}

export function gradeForScore(score: number): ReadinessGrade {
  if (score >= 85) return "low-risk";
  if (score >= 70) return "review";
  if (score >= 50) return "at-risk";
  return "blocked";
}

export function scoreChecks(checks: ReadinessCheck[]): ScoreResult {
  const summary: ReadinessSummary = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0,
    passed: 0,
    total: checks.length,
  };

  for (const check of checks) {
    if (check.status === "pass") {
      summary.passed += 1;
      continue;
    }

    if (check.status === "info") {
      summary.info += 1;
      continue;
    }

    if (check.status === "warn" || check.status === "fail") {
      summary[check.severity] += 1;
    }
  }

  const categories = CATEGORY_ORDER.map((id): CategoryScore => {
    const meta = CHECK_CATEGORIES[id];
    const scoped = checks.filter(
      (check) =>
        check.category === id && check.status !== "info" && check.weight > 0,
    );
    const totalWeight = scoped.reduce((sum, check) => sum + check.weight, 0);
    const earned = scoped.reduce((sum, check) => {
      if (check.status === "pass") return sum + check.weight;
      if (check.status === "warn") return sum + check.weight * 0.5;
      return sum;
    }, 0);

    return {
      id,
      label: meta.label,
      description: meta.description,
      weight: meta.weight,
      score: totalWeight > 0 ? round((earned / totalWeight) * 100) : null,
      applicable: totalWeight > 0,
      passed: scoped.filter((check) => check.status === "pass").length,
      warned: scoped.filter((check) => check.status === "warn").length,
      failed: scoped.filter((check) => check.status === "fail").length,
    };
  });

  const applicableCategories = categories.filter(
    (category) => category.applicable && category.score !== null,
  );
  const categoryWeight = applicableCategories.reduce(
    (sum, category) => sum + category.weight,
    0,
  );
  const weighted = applicableCategories.reduce(
    (sum, category) => sum + (category.score ?? 0) * category.weight,
    0,
  );

  let score = categoryWeight > 0 ? round(weighted / categoryWeight) : 0;

  const hasCritical = checks.some(
    (check) => check.severity === "critical" && check.status !== "pass",
  );
  const hasHighFailure = checks.some(
    (check) => check.severity === "high" && check.status === "fail",
  );

  if (hasCritical) {
    score = Math.min(score, 39);
  } else if (hasHighFailure) {
    score = Math.min(score, 64);
  }

  return {
    score,
    grade: gradeForScore(score),
    summary,
    categories,
  };
}
