import {
  CHECK_CATEGORIES,
  type CategoryScore,
  type CheckStatus,
  type ReadinessCheck,
  type ReadinessReport,
} from "./types";

export type ChangeKind = "regressed" | "improved" | "added" | "removed" | "unchanged";

export interface CheckChange {
  id: string;
  title: string;
  category: ReadinessCheck["category"];
  severity: ReadinessCheck["severity"];
  from: CheckStatus | "absent";
  to: CheckStatus | "absent";
  kind: ChangeKind;
}

export interface CategoryDelta {
  id: CategoryScore["id"];
  label: string;
  base: number | null;
  current: number | null;
  delta: number | null;
}

export interface ReportComparison {
  scoreDelta: number;
  gradeChanged: boolean;
  baseGrade: ReadinessReport["grade"];
  currentGrade: ReadinessReport["grade"];
  categories: CategoryDelta[];
  changes: CheckChange[];
  regressions: CheckChange[];
  improvements: CheckChange[];
  stillOpen: CheckChange[];
  added: CheckChange[];
  removed: CheckChange[];
  summaryDelta: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    passed: number;
  };
}

const STATUS_RANK: Record<CheckStatus, number> = {
  pass: 0,
  info: 1,
  warn: 2,
  fail: 3,
};

const CATEGORY_ORDER: ReadinessCheck["category"][] = [
  "security",
  "access",
  "deployment",
  "upgradeability",
  "code-quality",
];

function isOpen(check: ReadinessCheck) {
  return check.status === "fail" || check.status === "warn";
}

export function compareReports(
  base: ReadinessReport,
  current: ReadinessReport,
): ReportComparison {
  const baseChecks = new Map(base.checks.map((check) => [check.id, check]));
  const currentChecks = new Map(current.checks.map((check) => [check.id, check]));
  const ids = new Set([...baseChecks.keys(), ...currentChecks.keys()]);

  const changes: CheckChange[] = [];
  for (const id of ids) {
    const before = baseChecks.get(id);
    const after = currentChecks.get(id);
    const reference = after ?? before;
    if (!reference) continue;

    const from = before?.status ?? "absent";
    const to = after?.status ?? "absent";
    let kind: ChangeKind;

    if (!before) {
      kind = "added";
    } else if (!after) {
      kind = "removed";
    } else if (STATUS_RANK[after.status] > STATUS_RANK[before.status]) {
      kind = "regressed";
    } else if (STATUS_RANK[after.status] < STATUS_RANK[before.status]) {
      kind = "improved";
    } else {
      kind = "unchanged";
    }

    changes.push({
      id,
      title: reference.title,
      category: reference.category,
      severity: reference.severity,
      from,
      to,
      kind,
    });
  }

  changes.sort(
    (left, right) =>
      CATEGORY_ORDER.indexOf(left.category) - CATEGORY_ORDER.indexOf(right.category) ||
      left.title.localeCompare(right.title),
  );

  const categories = CATEGORY_ORDER.map((id): CategoryDelta => {
    const before = base.categories.find((category) => category.id === id);
    const after = current.categories.find((category) => category.id === id);
    const baseScore = before?.applicable ? before.score : null;
    const currentScore = after?.applicable ? after.score : null;

    return {
      id,
      label: CHECK_CATEGORIES[id].label,
      base: baseScore,
      current: currentScore,
      delta:
        baseScore !== null && currentScore !== null ? currentScore - baseScore : null,
    };
  });

  const regressions = changes.filter((change) => change.kind === "regressed");
  const improvements = changes.filter(
    (change) => change.kind === "improved" && (change.from === "fail" || change.from === "warn"),
  );

  return {
    scoreDelta: current.score - base.score,
    gradeChanged: base.grade !== current.grade,
    baseGrade: base.grade,
    currentGrade: current.grade,
    categories,
    changes,
    regressions,
    improvements,
    stillOpen: changes.filter((change) => {
      if (change.kind !== "unchanged") return false;
      const before = baseChecks.get(change.id);
      return before ? isOpen(before) : false;
    }),
    added: changes.filter((change) => change.kind === "added"),
    removed: changes.filter((change) => change.kind === "removed"),
    summaryDelta: {
      critical: current.summary.critical - base.summary.critical,
      high: current.summary.high - base.summary.high,
      medium: current.summary.medium - base.summary.medium,
      low: current.summary.low - base.summary.low,
      passed: current.summary.passed - base.summary.passed,
    },
  };
}
