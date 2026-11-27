import type { ReadinessReport } from "@/lib/readiness/types";
import type { Project } from "./types";

export function getLatestReport(project: Project): ReadinessReport | null {
  return project.reports[0] ?? null;
}

export interface WorkspaceReportRow {
  projectId: string;
  projectName: string;
  report: ReadinessReport;
}

export function getAllReports(projects: Project[]): WorkspaceReportRow[] {
  return projects
    .flatMap((project) =>
      project.reports.map((report) => ({
        projectId: project.id,
        projectName: project.name,
        report,
      })),
    )
    .sort(
      (left, right) =>
        new Date(right.report.createdAt).getTime() -
        new Date(left.report.createdAt).getTime(),
    );
}

export interface WorkspaceStats {
  projectCount: number;
  scanCount: number;
  projectsWithReports: number;
  averageScore: number | null;
  highFindings: number;
  criticalFindings: number;
}

export function getWorkspaceStats(projects: Project[]): WorkspaceStats {
  const latestReports = projects
    .map(getLatestReport)
    .filter((report): report is ReadinessReport => report !== null);

  const averageScore =
    latestReports.length > 0
      ? Math.round(
          latestReports.reduce((sum, report) => sum + report.score, 0) /
            latestReports.length,
        )
      : null;

  return {
    projectCount: projects.length,
    scanCount: projects.reduce((sum, project) => sum + project.reports.length, 0),
    projectsWithReports: latestReports.length,
    averageScore,
    highFindings: latestReports.reduce(
      (sum, report) => sum + report.summary.high,
      0,
    ),
    criticalFindings: latestReports.reduce(
      (sum, report) => sum + report.summary.critical,
      0,
    ),
  };
}
