export const EXIT: { PASS: 0; POLICY_FAILED: 1; UNAVAILABLE_OR_USAGE: 2 };
export function verifyReport(report: unknown): { ok: boolean; [key: string]: unknown };
export function compareReports(previous: unknown, current: unknown): { summary: { changed: number; unchanged: number; unavailable: number; warnings: number }; [key: string]: unknown };
export function runCommand(argv: string[]): Promise<{ exitCode: number; output: unknown }>;
