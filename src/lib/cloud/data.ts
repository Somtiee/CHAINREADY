import "server-only";
import { db } from "@/lib/auth/supabase";
import type { WalletSession } from "@/lib/auth/session";
import type { CloudProject, CloudReport } from "./types";

interface ProjectRow { id: string; name: string; description: string; network: "mainnet" | "testnet"; contract_address: string | null; created_at: string; updated_at: string; }
interface ReportRow { id: string; project_id: string; report_kind: string; score: number | null; report: unknown; created_at: string; }
export async function listProjects(session: WalletSession): Promise<CloudProject[]> {
  const owner = session.address.toLowerCase();
  const projects = await db.select<ProjectRow>("developer_projects", `select=id,name,description,network,contract_address,created_at,updated_at&owner_address=eq.${owner}&order=updated_at.desc`);
  const reports = await db.select<ReportRow>("scan_reports", `select=id,project_id,report_kind,score,report,created_at&owner_address=eq.${owner}&order=created_at.desc&limit=200`);
  return projects.map((project) => { const owned = reports.filter((report) => report.project_id === project.id); return { id: project.id, name: project.name, description: project.description, network: project.network, contractAddress: project.contract_address, createdAt: project.created_at, updatedAt: project.updated_at, reportCount: owned.length, latestScore: owned[0]?.score ?? null }; });
}
export async function listReports(session: WalletSession, projectId?: string): Promise<CloudReport[]> {
  const query = `select=id,project_id,report_kind,score,report,created_at&owner_address=eq.${session.address.toLowerCase()}${projectId ? `&project_id=eq.${projectId}` : ""}&order=created_at.desc&limit=100`;
  return (await db.select<ReportRow>("scan_reports", query)).map((row) => ({ id: row.id, projectId: row.project_id, reportKind: row.report_kind, score: row.score, report: row.report, createdAt: row.created_at }));
}

