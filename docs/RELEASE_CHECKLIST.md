# ChainReady Release Checklist

**QA date:** November 27, 2026 — superseded by Phase 8D evidence  
**Scope:** Phases 1–9 preparation as implemented in this repository  
**Decision:** **CONDITIONAL GO for a limited read-only beta; NO-GO for unrestricted production/Mainnet writes.** See `docs/FINAL_DEPLOYMENT_GATE.md`.

## Release decision

ChainReady's public source scanner, QIE reconnaissance, report integrity flow, DriftGuard, CLI, local workspace, responsive shell, and production-disabled support page passed fresh Phase 8D gates. The full product is not ready to be presented as unrestricted production/Mainnet-ready because the Release Passport registry is not deployed or independently reviewed on QIE, Supabase is not configured or tested against a live database, wallet authentication/publication/payment could not be exercised end to end, and shared production rate limiting is absent. The dependency audit reports zero advisories.

Do not deploy to QIE Mainnet until every blocking item below is closed and the complete gate is rerun on Node 22 LTS.

## Phase 9 preparation

- [x] Added Node 22/Vercel configuration and a fail-closed read-only production preflight.
- [x] Added separate QIE Mainnet network configuration and dedicated secret name.
- [x] Added read-only gas estimation, double-gated deployment, reproducible verification input, and explorer status scripts.
- [x] Confirmed the read-only preflight rejects a configured Mainnet registry.
- [x] Captured a genuine chain-1990 gas estimate without a key or broadcast.
- [x] Added `docs/MAINNET_DEPLOYMENT.md`, `.github/RELEASE_CHECKLIST.md`, and public launch-note draft.
- [ ] Restore Git metadata and an authenticated GitHub remote.
- [ ] Authenticate/link Vercel and verify a preview deployment.
- [ ] Provision and validate hosted Supabase before enabling cloud features.
- [ ] Complete independent contract review and Testnet soak before requesting Mainnet authorization.
- [ ] Deploy/verify Mainnet registry — **not authorized and not performed**.

## Automated gates

| Gate | Result | Evidence |
| --- | --- | --- |
| ESLint | PASS | `npm run lint` |
| TypeScript | PASS | `npm run typecheck` |
| Unit/integration tests | PASS | 27 files passed, 1 opt-in live file skipped; 103 passed, 2 skipped |
| Live QIE tests | PASS | 2/2 passed with `RUN_QIE_LIVE_TESTS=1` |
| Contract compile | PASS | Solidity 0.8.24 artifacts current |
| Contract tests | PASS | 22/22 passed |
| Local registry deployment | PASS | Ephemeral Hardhat address `0x5FbDB2315678afecb367f032d93F642f64180aa3`; no external broadcast |
| Production build | PASS | 35 generated route entries |
| Playwright release matrix | PASS | 24 passed, 18 intentional project-specific skips; eight-width Phase 8D matrix plus 390/768/1440 projects |
| CLI help and real scan | PASS | Mainnet QUSDC scan completed through the production API |
| Dependency audit | PASS | Current lockfile reports 0 advisories |
| Supabase RLS database tests | BLOCKED | No configured Supabase database in this workspace |

The test host runs Node 25.3.0. Hardhat does not support it. The suite passed, but the release workflow must use the documented Node 22 LTS version. The workspace has no `.git` metadata, so release-commit hygiene remains unverified.

## End-to-end product checks

- [x] Run a genuine read-only QIE scan. Mainnet QUSDC returned chain ID 1990, 6,096 bytes of runtime code, bytecode hash, partial source verification, ABI, deployment transaction, ERC-20 metadata, privilege indicators, and current RPC evidence. Testnet returned chain ID 1983 without assuming the Mainnet address was a contract.
- [x] Generate a local static-source report from the labeled sample source.
- [x] Confirm the report download control is available.
- [x] Handoff the report to `/verify` and recompute its fingerprint and score.
- [x] Detect altered reports in the verification unit suite.
- [x] Save, validate, cap, search, compare, and delete local workspace reports in the unit/component suite.
- [x] Exercise DriftGuard changed, unchanged, and unavailable evidence classifications.
- [x] Exercise the CLI against the real Mainnet QUSDC contract and verify deterministic CI exit codes.
- [x] Publish, update, read, and revoke Release Passport commitments on an ephemeral local Hardhat chain.
- [ ] Authenticate with a real wallet-backed server session. Correctly unavailable because Supabase is not configured.
- [ ] Save and isolate cloud projects against a live Supabase instance. Migrations and pgTAP tests exist, but were not executed against a database.
- [ ] Publish through the browser wallet flow. Correctly disabled because no reviewed QIE registry address is configured.
- [ ] Verify a genuine QIE-hosted Release Passport/public directory entry. No QIE registry deployment or public record exists.
- [x] Verify that the Phase 8C support page is production-disabled without a treasury.
- [x] Exercise local mock-token transfers and receipt failure cases through Hardhat/unit tests.
- [ ] Exercise the payment UI with an injected local wallet. No test wallet extension was available.

## Security review

### Verified controls

- Full Solidity source remains browser-local; application URLs are metadata only and are never fetched by the server.
- GitHub requests accept only canonical public `github.com/{owner}/{repo}` input and call the GitHub API, with timeouts and response-size limits.
- Auth uses expiring one-time nonces, server-side signature verification, opaque HttpOnly `SameSite=Strict` sessions, replay rejection, and origin checks.
- Database operations derive ownership from the authenticated session; client-supplied owners are ignored.
- Supabase migrations enable RLS, owner filters, public-read-only passport rows, and revoke public writes.
- API JSON bodies, addresses, identifiers, report files, and fetched GitHub payloads have explicit size/schema limits.
- Public scan/auth/passport routes have best-effort per-instance rate limits. Missing evidence remains `UNKNOWN`, not `PASS`.
- Release Passport indexing requires the authenticated publisher, canonical report hash, successful transaction receipt, matching registry event, and current commitment.
- The frontend registry ABI now exactly matches the Solidity `ReleaseUpdated` and `ReleaseRevoked` events.
- CSP, clickjacking, MIME-sniffing, referrer, browser-permission, COOP, and HSTS headers are configured and browser-tested.

### Open security concerns

- `npm audit --json` currently reports 0 advisories. Continue deliberate upgrades and do not use `npm audit fix --force`.
- The CSP permits inline scripts/styles because strict nonce CSP is incompatible with the current Partial Prerendering setup documented by Next.js. Keep avoiding unsafe HTML and plan a CSP tightening review.
- Rate limits use an atomic Supabase function when production persistence and `RATE_LIMIT_HASH_SECRET` are configured. Until the hosted migration is applied, they honestly fall back to bounded per-instance limits.
- The registry has passing tests but no independent contract audit, QIE Testnet soak, or Mainnet deployment review.
- Supabase migrations and pgTAP isolation tests have not run against the intended production project.
- No security headers were validated through a real CDN/proxy; deployment infrastructure may alter them.

## Product and accessibility checks

- [x] Main routes return successfully at 390px, 768px, and 1440px.
- [x] No horizontal page overflow at the tested widths.
- [x] Mobile navigation works from the keyboard and routes correctly.
- [x] Public pages emit no unexpected console errors in the tested unconfigured state.
- [x] Loading, empty, error, warning, success, unavailable, and configuration-disabled states are explicit.
- [x] Light/dark/system theming remains in place; focus-visible styling and semantic labels are retained.
- [x] Global 404 and fatal-error views are present and do not imply that a transaction succeeded.
- [x] Stale Phase 1/“planned” product claims were updated to match shipped and configuration-gated behavior.

## Mainnet blockers

1. Run all gates on Node 22 LTS in CI.
2. Provision Supabase, apply every migration, and pass the pgTAP RLS suite plus wallet nonce/session replay tests in the deployed environment.
3. Obtain an independent review of `ChainReadyRegistry.sol`; deploy and verify it on QIE Testnet first; run publication/update/revocation soak tests.
4. Complete an explicit Mainnet deployment and key-management review. Do not reuse a development key.
5. Rerun wallet connect, network switch, signature auth, cloud ownership, publication, confirmation, public indexing, download, revocation, and independent verification end to end.
6. Add shared production rate limiting and verify headers/CSP behind the final CDN.
7. Restore/initialize the intended Git repository and run all gates against the release commit on Node 22.
8. Keep production payment/treasury functionality disabled pending separate operator, legal/accounting, reconciliation, and security review.

## Approved release scope

A limited public beta may expose the account-free read-only tools if the deployment clearly retains the developer-preview, not-an-audit, configuration-unavailable, and report-integrity disclaimers. Wallet-authenticated persistence, Release Passport publication/indexing, and production payment functionality must remain disabled until their configuration and blocker checks pass. The current Hackathon terms require participants to be at least 18; an eligible authorized adult/team member must handle submission, prize-wallet, and any funds-related action.
