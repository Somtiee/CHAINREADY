# Phase 8A Test Results

**Environment:** Windows, Node 25.3.0 (unsupported by Hardhat; Node 22 LTS required for release)  
**Production browser target:** Chrome, Next.js server on localhost:3100  
**External writes:** none

| Check | Result | Evidence |
|---|---|---|
| ESLint | PASS | `npm run lint` |
| TypeScript | PASS | `npm run typecheck` |
| Unit/API/component tests | PASS | 25 files passed, 1 optional live file skipped; 78 passed, 2 skipped |
| Live QIE tests | PASS | 2/2 with `RUN_QIE_LIVE_TESTS=1`; chain IDs 1990 and 1983 |
| Contract compile | PASS | Solidity artifacts current; Hardhat Node-version warning recorded |
| Contract tests | PASS | 18/18 on ephemeral local Hardhat network |
| Production build | PASS | 34 route entries; initial sandbox `spawn EPERM` was environmental, escalated rerun passed |
| Playwright release matrix | PASS | 15 passed, 6 intentional project/viewport-specific skips |
| Phase 8A focused Playwright | PASS | Included in the full matrix: desktop critical journey and 390px mobile evidence |
| Dependency audit | PASS | 0 vulnerabilities in current lockfile |
| Supabase pgTAP/RLS | BLOCKED | No configured database |
| Real wallet/browser signature flow | BLOCKED | No injected wallet and no configured Supabase |
| QIE-hosted passport publication | BLOCKED | Registry deliberately unconfigured |
| Git history inspection | BLOCKED | Workspace contains no `.git` metadata |

The first full unit run exposed a cold-import timeout in the auth route test, not an assertion failure. The assertions were preserved, the three test timeouts were raised to 15 seconds, the focused 3/3 test passed, and the final full suite was rerun.

## Screenshot evidence

1. `screenshots/01-landing-desktop.png`
2. `screenshots/02-source-report.png`
3. `screenshots/03-report-verified.png`
4. `screenshots/04-modified-report-detected.png`
5. `screenshots/05-driftguard-no-change.png`
6. `screenshots/06-cloud-fails-closed.png`
7. `screenshots/07-passport-empty-state.png`
8. `screenshots/08-mobile-navigation-390.png`

Playwright retained failure traces during test-authoring corrections under `test-results/`; those failures were incorrect test locators/assertions and were corrected before the passing focused run.

## Decision

**Phase 8A implemented-feature audit: PASS with documented external blockers.**  
**Full production/Mainnet release: NO-GO.** A limited account-free read-only beta remains the only supportable release scope until Supabase, wallet, registry, shared rate limiting, and Node 22 release-host checks pass.
