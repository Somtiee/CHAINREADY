# ChainReady — Progress

**Verified:** November 27, 2026  
**Phases 1–7 implementation:** Complete  
**Phase 8 QA/polish:** Complete with release blockers  
**Phase 8A functional audit:** Complete — 64 PASS, 0 FAIL, 15 BLOCKED, 4 NOT_IMPLEMENTED  
**Phase 8B UI/UX overhaul:** Complete — control-room design system and nine-width responsive audit  
**Phase 8C payment architecture:** Complete — local mock payments and fail-closed production configuration  
**Phase 8D independent regression:** Complete — 70 PASS, 0 FAIL, 17 BLOCKED, 6 NOT_IMPLEMENTED  
**Phase 9 deployment preparation:** Complete; public Vercel deployment verified  
**Operational configuration:** Hosted Supabase and shared rate limiting are configured; QIE registry and production treasury remain unconfigured  
**Release decision:** **CONDITIONAL GO for a limited read-only beta; NO-GO for unrestricted production/Mainnet writes**

---

## Phase 8 completed work

- Audited the landing page, source/QIE/GitHub scanners, scoring and reports, local/cloud workspaces, wallet authentication, Release Passport, public verifier/directory, DriftGuard, CLI, GitHub Actions, legal pages, and developer documentation.
- Fixed the Release Passport event ABI to exactly match `ChainReadyRegistry.sol`. Updated-publication receipt validation now checks the genuine publisher-scoped commitment key and report hash.
- Prevented duplicate publication attempts after confirmation and froze commitment identifiers once a transaction is submitted.
- Added wallet/session mismatch disclosure, honest transaction wording, global 404/error states, and eliminated passive account 401 console errors.
- Added bounded JSON parsing to auth, account, and passport routes; bounded chunked GitHub API responses; added auth/passport request limits; reduced public directory RPC fan-out.
- Added production security headers: CSP, HSTS, clickjacking, MIME-sniffing, referrer, permissions, and cross-origin opener controls.
- Added Supabase hardening constraints and pgTAP tests for public passport reads and denied public writes.
- Fixed mobile horizontal overflow and verified main routes at 390px, 768px, and 1440px.
- Reconciled stale Phase 1/planned claims across FAQ, security, terms, pricing, verification, notices, navigation chrome, and report explanations.
- Added Playwright 1.65 release tests and Windows-compatible npm scripts.
- Updated Ethers to 6.17.0 and Hardhat Chai Matchers to 2.1.2 without force-upgrading Wagmi or Hardhat.

## Phase 8A completed work

- Created the verified feature inventory at `docs/audit/FEATURE_MATRIX.md` and evidence set under `docs/audit/phase8a/`.
- Exercised 83 implemented/planned/configuration-dependent capabilities: **64 PASS, 0 FAIL, 15 BLOCKED, 4 NOT_IMPLEMENTED**.
- Added production Playwright journeys for landing CTAs, source scan/export, report verification, modified-report detection, DriftGuard comparison, malformed on-chain input, fail-closed cloud state, Passport empty state, and mobile navigation.
- Captured eight verified screenshots at 390px and 1440px.
- Fixed cloud report data integrity: saved reports now require valid schema, matching canonical hash, and recomputed scoring before persistence.
- Fixed cloud GET error classification so database outages return 503 rather than a misleading 401.
- Corrected the stale landing CLI/CI claim and invalid Tailwind icon utilities.
- Stabilized the wallet verification route tests without removing replay, expiry, or atomic-consumption assertions.
- A refreshed November 28 dependency audit reports **46 advisories: 19 high, 13 moderate, and 14 low**. They are mainly transitive Wagmi/WalletConnect/Reown and Hardhat development-tree findings; no forced major upgrade was applied.
- Confirmed the workspace has no `.git` metadata, so Git history review is transparently BLOCKED.

## Phase 8B completed work

- Established the original **Web3 Deployment Control Room** design system: warm off-white light mode, graphite dark mode, acid-lime verification accents, editorial type, monospace operational labels, and modular evidence surfaces.
- Rebuilt the landing hero, navigation treatment, product storytelling, and footer without changing product behavior.
- Added original readiness, findings, Release Passport, DriftGuard, CLI, and CI/CD visualizations using clearly labeled illustrative data.
- Applied the shared system to page headers, cards, forms, tabs, empty states, scanner/results surfaces, workspace navigation, pricing, docs, verifier, directory, network, and settings routes.
- Added stacked mobile pricing cards while retaining semantic desktop comparison tables.
- Preserved light/dark/system themes, visible focus, skip navigation, reduced-motion support, semantic status text, and coarse-pointer touch targets.
- Audited landing, scanner, workspace, compare, network, passport, docs, and pricing routes at 320, 360, 375, 390, 430, 768, 1024, 1440, and 1920px with no document overflow.
- Saved visual evidence under `docs/evidence/phase8b/`.
- Added `docs/design/CHAINREADY_DESIGN_SYSTEM.md`, `UI_REDESIGN_REPORT.md`, and `RESPONSIVE_AUDIT.md`.
- Fixed a browser download race by deferring object-URL cleanup and routing DriftGuard export through the shared bounded JSON downloader.
- Re-ran the consolidated production browser suite after the redesign: **17 passed, 10 intentional viewport-specific skips**.

## Phase 8C completed work

- Added `/support` with connected, disconnected, wrong-network, insufficient-balance, authorization, pending, confirmed, rejected, failed, and unconfigured states.
- Kept all core product functionality free and independent from payment state. Release Passport publication adds no ChainReady service fee; QIE gas remains the publisher's responsibility.
- Added a reusable payment configuration that separates the developer/deployer, treasury operator, sender, and verification service. No production treasury address exists and production transfer execution is code-disabled.
- Added `MockQUSDC.sol` and a local-only chain 31337 deployment script. The temporary local deployment completed successfully and was stopped; no QIE transaction or real-money transfer occurred.
- Added receipt verification that requires the exact chain, successful receipt, expected sender, direct token call, exact treasury recipient and atomic amount, genuine token `Transfer` event, confirmations, and an unused transaction hash.
- Added bounded browser-local history for verified local simulations. It is explicitly not an invoice, subscription credit, or authoritative production record.
- Added 21 payment verification/interface-state tests and 4 Solidity mock-payment tests covering success, rejection state, wrong chain/token/recipient/amount, duplicate receipt, reverted transfer, missing configuration, RPC-failure state, and disconnection.
- Updated pricing to retain the Free product and label proposed **Pro $9/month** and **Team $29/month** plans as unavailable. No checkout, recurring billing, premium entitlement, or subscription contract was added.
- Added `docs/PAYMENT_ARCHITECTURE.md` and `docs/TREASURY_SECURITY.md`, including multisignature guidance, address-verification ceremony, reconciliation, refunds, incident response, and production activation gates.

## Phase 8D completed work

- Rebuilt the current inventory as a 93-feature final matrix: **70 PASS, 0 FAIL, 17 BLOCKED, 6 NOT_IMPLEMENTED**.
- Added a fresh production Playwright regression across 17 major routes, eight required widths, light/dark themes, source export/verification, altered-report detection, DriftGuard export, and fail-closed cloud/passport/payment states.
- Captured ten screenshots under `docs/evidence/final-audit/` and visually inspected mobile, dashboard, passport, and payment layouts.
- Restored the missing `docs/audit/BUG_REPORT.md` deliverable and added four direct payment-history persistence/duplicate tests.
- Re-ran live read-only QIE integration, registry/payment contracts, CLI help and Mainnet scan, dependency audit, secret scan, and production build without deploying or transferring funds.
- Created `FINAL_AUDIT.md`, `FINAL_FEATURE_MATRIX.md`, `FINAL_SECURITY_REVIEW.md`, `FINAL_RESPONSIVE_REVIEW.md`, and `FINAL_DEPLOYMENT_GATE.md`.
- Confirmed the current Hackathon terms require participants to be at least 18; submission, prize-wallet, treasury, and live-fund actions require an eligible authorized adult/team member.

## Phase 9 completed preparation

- Re-reviewed the Phase 8D gate and preserved its limited read-only approval; Mainnet registry writes, cloud persistence, public indexing, and payments remain blocked.
- Added a minimal Vercel framework configuration, deployment ignore file, and Node `22.x` engine constraint without linking or deploying a Vercel project.
- Added a fail-closed production environment checker. The read-only scope passes only when the registry, Supabase, and payment configuration are absent; a deliberately configured registry correctly failed the check.
- Added QIE Mainnet Hardhat configuration using a separate `QIE_MAINNET_DEPLOYER_KEY`, plus a double-gated deployment script that validates chain 1990, balance, receipt, confirmations, and deployed bytecode before recording public facts.
- Added a no-key read-only gas estimator, a reproducible standard JSON verification-bundle script, and an explorer verification-status check. Explorer submission remains manual because the public explorer page does not expose a stable documented submission API in the reviewed references.
- Live read-only estimation on chain 1990 returned 620,678 gas; the 20% buffer is 744,814. At the observed 1.125 gwei, estimated cost was 0.00069826275 QIE and the buffered figure was 0.00083791575 QIE. This was not a quote or authorization.
- Documented the Vercel, Supabase migration, contract verification, secret management, and adult-operator handoff procedures in `docs/MAINNET_DEPLOYMENT.md`.
- Added `.github/RELEASE_CHECKLIST.md` and `docs/LAUNCH_NOTES.md`.
- No private key was requested or used and no QIE transaction was broadcast. The application is deployed to Vercel and reviewed Supabase migrations were applied.
- Activated the atomic Supabase-backed shared rate limiter using HMAC bucket identifiers, a service-role-only SQL function, a 3-second failover, and the existing bounded per-instance fallback. A live production scan reported `x-ratelimit-scope: shared`.
- Initialized the previously absent Git metadata, created the reviewed initial commit, and pushed `main` to `https://github.com/Somtiee/CHAINREADY`. The remote branch was independently confirmed at `a69bc37f7528ad6d77b2004bf5e3441633c2a8bb`.
- Added Node 22 push/PR CI gates for lint, typecheck, unit tests, contract compile/tests, production build, and dependency audit. The Vercel hostname was subsequently deployed and verified on November 28.
- Fixed Supabase's new `sb_secret_...` key handling: opaque API keys are now sent only through `apikey`, while legacy JWT service-role keys retain the Bearer header. This follows Supabase's current key migration guidance and fixes Data API requests that rejected opaque keys as invalid JWTs.
- Added a bounded public-passport persistence error code that exposes only the upstream HTTP status, never credentials or database response bodies, so production configuration failures can be diagnosed safely.
- Added an explicit least-privilege `service_role` grant migration for wallet auth, cloud projects/reports, and public passport storage after production diagnostics confirmed the original tables returned HTTP 403 to the server API.
- Applied production migrations through `202611280005` after a clean dry run. Live `/api/auth/status` and `/api/passports` checks returned HTTP 200, with the passport directory honestly empty.
- Verified `https://chainready.vercel.app` returns HTTP 200 with CSP/HSTS, correct robots/sitemap origins, QIE Mainnet chain ID 1990, and a genuine QUSDC bytecode scan.

### Phase 9 validation

| Command | Result |
| --- | --- |
| `npm run production:check:read-only` with target HTTPS URL | **PASS** |
| Read-only preflight with a registry address deliberately present | **EXPECTED FAIL** — unsafe beta configuration rejected |
| `npm run contracts:estimate:qie-mainnet` | **PASS** — chain 1990; no signer or broadcast |
| `npm run lint` | **PASS** |
| `npm run typecheck` | **PASS** |
| `npm run test -- --maxWorkers=1` | **PASS** — 103 passed, 2 skipped |
| `npm run contracts:compile` | **PASS** |
| `npm run contracts:test` | **PASS** — 22 passed |
| `npm run build` | **PASS** — 35 route entries |
| `npm run test:e2e` | **PASS** — 24 passed, 18 intentional project-specific skips |
| `npm audit --json` | **FAIL** — 46 advisories: 19 high, 13 moderate, 14 low; deliberate upgrades required |

The first sandboxed production build compiled but could not spawn its TypeScript worker (`spawn EPERM`). The identical build passed with normal process permissions. The host is still Node 25.3.0, so the release must be rerun on the configured Node 22 line in CI/Vercel.

## Actual QIE integration results

Live read-only tests passed on November 26–27, 2026:

- QIE Mainnet returned chain ID **1990** for the official QUSDC address `0x3F43DA82eC9A4f5285F10FaF1F26EcA7319E5DA5`.
- The scan found **6,096 bytes** of runtime code with keccak256 `0x86c3675b798fef82ca801afa2f12eae09dfaa68772389ef78fa33cf18a649510`.
- Explorer bytecode matched RPC bytecode. Source verification was honestly reported as **partial/WARN**; a 19-function ABI and deployment transaction were available.
- ERC-20 reads returned QUSDC / QUSDC / 6 decimals. Privileged AccessControl functions were reported as **WARN**.
- The active fallback RPC reported a latest block and gas price; all required network/bytecode evidence completed without UNKNOWN results.
- QIE Testnet returned chain ID **1983** and RPC/bytecode evidence without assuming the Mainnet token address was deployed there.
- The CLI completed the same genuine Mainnet scan through a local production ChainReady API.
- On November 27, direct read-only QIE Mainnet RPC calls returned chain ID **1990**, QUSDC name/symbol **QUSDC**, and **6 decimals** for `0x3F43DA82eC9A4f5285F10FaF1F26EcA7319E5DA5`, matching the official QIE listing.

These results are observations at scan time, not guarantees of future RPC/explorer availability or contract safety.

## Validation results

| Command | Result |
| --- | --- |
| `npm run lint` | **PASS** |
| `npm run typecheck` | **PASS** |
| `npm run test -- --maxWorkers=1` | **PASS** — 27 files passed, 1 opt-in live file skipped; 103 passed, 2 skipped |
| Live QIE Vitest command | **PASS** — 2/2 |
| `npm run contracts:compile` | **PASS** |
| `npm run contracts:test` | **PASS** — 22/22, including 4 local mock-payment tests |
| `npm run payments:deploy:local` | **PASS** — temporary chain 31337 deployment only; node stopped |
| `npm run contracts:deploy:local` | **PASS** — ephemeral local deployment only |
| `npm run build` | **PASS** — 35 route entries |
| `npm run test:e2e` | **PASS** — 24 passed, 18 intentional project-specific skips |
| Phase 8D responsive matrix | **PASS** — 17 major routes at 320/360/390/430/768/1024/1440/1920px, light and dark evidence |
| Genuine CLI Mainnet scan | **PASS** |
| `npm audit --json` | **FAIL** — 46 advisories: 19 high, 13 moderate, 14 low |
| Supabase connectivity and migrations | **PASS** — hosted project linked; migrations through `202611280005` applied; public read endpoint HTTP 200 |
| Supabase pgTAP/two-wallet RLS suite | **BLOCKED** — requires database test runner and two injected wallets |

The current machine uses unsupported Node 25.3.0. Hardhat warns, and Vitest recommends Node 22.12+, 24, or 26+. Node 22 LTS remains the release target. One concurrent validation run timed out in an existing authentication test; that file passed 3/3 in isolation and the subsequent sequential full suite passed 99/99 non-skipped tests.

## Supported and unsupported capabilities

Supported:

- Browser-local source analysis and sealed reports.
- Genuine QIE Mainnet/Testnet network and contract checks.
- Public GitHub repository validation without executing repository code.
- Readiness scoring, JSON export, printing, local verification, modified-report detection, and manual DriftGuard comparison.
- Local workspace and CLI/CI workflows.
- Server-verified wallet authentication, cloud storage, registry publication, and public indexing when their external configuration is present.
- Local Hardhat registry publishing, updating, reading, and revocation.

Unsupported or operationally unavailable:

- Any claim that ChainReady is a security audit or certifies a contract.
- Server fetching of user-supplied application URLs.
- Team roles, billing, scheduled monitoring, GitHub App annotations, Foundry plugin, or global policy infrastructure.
- QIE ID resolution without an official supported API.
- Live cloud persistence/RLS validation in this workspace.
- QIE Testnet/Mainnet registry publication and hosted public passports without a reviewed configured registry.
- Production observability and alerting for shared rate limiting.
- Production QUSDC support transfers, treasury crediting, checkout, recurring billing, and premium entitlements.

## Remaining blockers

See `docs/RELEASE_CHECKLIST.md` for the authoritative release gate. The primary blockers are the pgTAP/two-wallet isolation tests, unresolved high-severity transitive dependency advisories, no independently reviewed QIE registry deployment, no real wallet-auth/publication end-to-end run, and no operator-approved treasury, legal/accounting review, or server-authoritative payment reconciliation.

Stop here. Phase 9 hosting and Supabase activation are complete. The live URL and repository are verified; the registry address, deployment transaction, and verified-source link remain explicitly unavailable until the documented blockers pass and an eligible authorized adult operator performs and verifies those actions.
