# Phase 8D Test Log

**Run date:** November 27, 2026  
**Host:** Windows, Node 25.3.0 (unsupported by Hardhat; Node 22 LTS remains required for release)

| Gate | Result |
|---|---|
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm run test -- --maxWorkers=1` | PASS — 27 files passed, 1 live file skipped; 103 passed, 2 skipped |
| Live QIE test command | PASS — 2/2 |
| `npm run contracts:compile` | PASS — artifacts current |
| `npm run contracts:test` | PASS — 22/22 |
| `npm audit --json` | PASS — 0 advisories across 1,254 dependencies |
| `npm run build` | PASS — 35 route entries |
| `npx --no-install playwright test` | PASS — 24 passed, 18 intentional project-specific skips |
| CLI help | PASS — scan/verify/compare/ci and exit codes printed |
| Real CLI Mainnet scan | PASS — QUSDC, 9 PASS / 2 WARN / 0 FAIL / 0 UNKNOWN |
| Example CI policy | EXPECTED UNAVAILABLE — exit 2 against placeholder host; unavailable evidence did not pass |
| Secret-pattern scan | PASS — only commented `.env.example` placeholder matched |
| Supabase pgTAP | BLOCKED — no configured database |

The first focused payment-history run was attempted concurrently with TypeScript and ESLint and its Vitest worker timed out before loading tests. The same file then passed 4/4 alone, and the subsequent sequential full suite passed 103/103 non-skipped tests. No test was disabled or weakened.

No deployment or live transaction was executed. Live QIE activity was read-only.
