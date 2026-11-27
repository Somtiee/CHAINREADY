# ChainReady — Project Plan

**Version:** Phase 7  
**Date:** November 23, 2026  
**Hackathon track:** Developer Infrastructure & Tooling  
**Tagline:** Ship with confidence. Prove your readiness.

---

## 1. Vision

QIE developers can deploy a contract in minutes, but knowing whether it is *ready* to deploy is still a manual, inconsistent process. Small teams rarely have a dedicated security reviewer, and a green test suite says little about privileged functions, upgrade hazards, unsafe value transfer, or deployment settings.

ChainReady makes readiness a first-class artifact:

1. **Scan** Solidity source against transparent, documented checks.
2. **Reconnoiter** a deployed QIE address through bounded, read-only public data checks.
3. **Understand** the score, status, evidence, and recommended action without mixing source and on-chain scopes.
4. **Seal** source results into a deterministic, tamper-evident report.
5. **Prove** the report has not changed since it was created.
6. **Compare** source-report versions and decide whether the contract improved.

The long-term product is a QIE-native trust layer: sealed reports become signed and on-chain attestations, teams enforce policy gates, and CI blocks unsafe deployments.

## 2. Problem

- Generic linters produce noise without deployment context.
- Security audits are expensive and happen late, if at all.
- Screenshots and chat messages are not verifiable evidence.
- “It passed tests” is not a readiness statement.
- QIE-specific tooling is still early; developers need a clear starting point.
- Small teams need a shared record of what changed between reviews.

## 3. Users

| Persona | Need |
| --- | --- |
| Solo QIE developer | A fast pre-deployment checklist with actionable findings |
| Small protocol team | A shared, comparable record of readiness across releases |
| Hackathon judge/reviewer | A credible, inspectable report instead of a claim |
| Security reviewer | A triage summary and evidence to focus human review |
| CI owner | Deterministic JSON output and exit codes (Phase 7) |

## 4. Product principles

1. **Truth over polish.** Unimplemented features are labeled, never simulated.
2. **Local-first by default.** Source stays in the browser; no account is required.
3. **Transparent rules.** Every check has an ID, category, severity, evidence, and recommendation.
4. **Deterministic evidence.** Same source + same options = same report hash.
5. **Human review is mandatory.** Static analysis is an input, not an audit.
6. **QIE-native.** Chain IDs, RPCs, explorers, faucet, and deployment guidance are first-class.
7. **Simple architecture.** One Next.js app, shared logic, no unnecessary services.
8. **Accessible and responsive.** The product works on a phone and with a keyboard.

## 5. Phase 1 scope (shipped)

### Product surface

- Premium landing page with interactive sample report.
- Features, how-it-works, developer tools, QIE integration, pricing preview, FAQ, footer.
- Persistent light/dark/system theme.
- Original logo and favicon.
- Public docs, pricing, security, privacy, and terms pages.

### Readiness engine

- 26 static rules across five weighted categories:
  - Security (35%)
  - Access control (20%)
  - Deployment safety (20%)
  - Upgradeability (10%)
  - Code quality (15%)
- Severity-aware penalties.
- Hard caps: non-passing critical → max 39; failing high → max 64.
- Grades: low-risk, review, at-risk, blocked.
- Source normalization, evidence lines, recommendations.
- Demo contract and sample report, clearly labeled.

### Reports and workspace

- SHA-256 source hash.
- Canonical JSON report hash (hash field excluded).
- Zod report schema v1.0.
- Local verification of schema, hash, timestamp, score/grade/category consistency, and analyzer metadata.
- Explicit authenticity warning (no signatures, no on-chain anchor).
- `localStorage` workspace with projects, reports, max 20 reports per project.
- Project search, report history, download, delete.
- Report comparison: regressions, resolved, still open, added, removed, score/category deltas.

### QIE integration

- Mainnet chain ID 1990, testnet chain ID 1983.
- Public RPC health endpoint with chain-ID validation, timeout, latency, and no-store responses.
- Read-only injected wallet connection and QIE balance display.
- Address lookup to the official QIE explorer.
- Faucet, docs, and developer portal links.

### Contracts

- `ReadinessRegistry.sol` scaffold for Phase 4.
- Single immutable attester, one attestation per report hash, score bounds, revocation without deletion.
- Hardhat tests. **Not deployed, not audited, not used by the app.**

### Documentation

- This plan, `README.md`, `AGENTS.md`, `docs/PROGRESS.md`, `.env.example`.
- User-facing docs with all rules, scoring, integrity, API, QIE config, and roadmap.

## 6. Phase 2 scope and explicit non-goals

Phase 2 adds a separate on-chain scanner for QIE Mainnet and Testnet. It validates the network and address; reads runtime bytecode and its keccak256 hash; consumes supported explorer verification, ABI, deployment, and token metadata; checks ERC-20 getters; reads EIP-1967 implementation, beacon, and admin slots; and surfaces basic owner and privileged-function indicators. Calls are read-only, deadline-bound, cached, rate-limited at the route, and capped by a per-scan request budget.

Source reports and on-chain results remain separate. On-chain results are ephemeral and are not sealed, saved to the workspace, or presented as proof of safety or authorship.

- No user accounts, authentication, or cloud database.
- No Supabase integration.
- No billing, checkout, subscriptions, or plan enforcement.
- No GitHub App installation, pull-request annotation, or scheduled monitoring infrastructure. The Phase 7 CLI and example workflow are manual/read-only.
- No on-chain deployment, attestation, or issuer signature.
- No dependency graph, execution trace, transaction simulation, fuzzing, symbolic execution, or formal verification.
- No exhaustive proxy detection beyond EIP-1967 and explorer metadata.
- No exhaustive role-holder enumeration or proof that privileged authority is absent.
- No public project discovery or team roles.
- No analytics, advertising, marketing email, or tracking.
- No claim of audit, certification, SLA, or guaranteed security.

Any later-phase capability shown in marketing must say “Planned” and must not be actionable.

## 7. Architecture

### Runtime

```text
Browser
  ├─ File API → in-memory source
  ├─ 26-rule analyzer → score/grade/checks
  ├─ Web Crypto → source + report SHA-256
  ├─ localStorage → projects/reports (no full source)
  └─ sessionStorage → one-time verify handoff

Next.js server
  ├─ /api/network/status → public QIE RPC/explorer health
  ├─ /api/contract/scan → bounded RPC/explorer reconnaissance for a public address
  └─ /api/readiness/scan → combined QIE evidence and bounded public GitHub metadata

Wallet (optional, read-only)
  └─ injected connector → public address/balance via QIE RPC
```

### Key modules

| Module | Responsibility |
| --- | --- |
| `src/lib/readiness/types.ts` | Shared types, categories, severities, disclaimers |
| `src/lib/readiness/analyze.ts` | Rule definitions and static source evaluation |
| `src/lib/readiness/score.ts` | Category scoring, caps, summary, grade |
| `src/lib/readiness/report.ts` | Canonicalization, sealing, Zod schema, verification |
| `src/lib/readiness/compare.ts` | Report-level diff and delta classification |
| `src/lib/readiness/demo.ts` | Deliberately flawed sample contract/report |
| `src/lib/workspace/store.ts` | Validated localStorage persistence and limits |
| `src/lib/workspace/use-workspace.ts` | Hydration-safe React subscription |
| `src/lib/qie.ts` | Canonical QIE network facts |
| `src/lib/qie/rpc.ts` | Chain-validated RPC probing, failover, timeouts, and read cache |
| `src/lib/qie/explorer.ts` | Validated Blockscout-compatible explorer reads |
| `src/lib/onchain/scan.ts` | Twelve-check on-chain scan aggregation and honest status rules |
| `src/lib/wagmi.ts` | QIE chains and injected connector |
| `src/app/api/network/status/route.ts` | Server-side RPC health |
| `src/app/api/contract/scan/route.ts` | Input-limited and rate-limited contract scan endpoint |

### Data model

**Project:** id, name, description, network, optional public contract address, timestamps, reports.

**Report:** schema version, id, createdAt, network, contract name, score, grade, severity summary, category scores, checks (with optional evidence), source stats, analyzer metadata, source hash, report hash, disclaimer.

**Verification handoff:** a serialized report in session storage, consumed by `/verify`.

**On-chain scan result:** ephemeral network/address evidence, twelve statuses, contract metadata, upstream budget use, limitations, and disclaimer. It is returned to the requesting browser and not persisted by ChainReady.

### Storage rules

- Key: `chainready.workspace.v1`.
- Validate on every read with `readinessReportSchema`.
- Max 20 reports per project; newest kept.
- Full source is never persisted.
- Corrupt or oversized data fails closed with an honest UI state.
- The local workspace remains the default. Phase 4 adds optional wallet-owned Supabase persistence without migrating or replacing local data.

## 8. Roadmap

| Phase | Scope | Dependencies | Exit criteria |
| --- | --- | --- | --- |
| 1 | Foundation, static readiness, reports, workspace, QIE health, docs | None | Build, lint, typecheck, unit and contract tests pass |
| 2 | On-chain recon: bytecode, proxy/standard detection, explorer verification status, contract metadata | QIE RPC/explorer access | Real contract data, caching, rate limits, labels separating recon from source analysis |
| 3 | GitHub validation, six-category deployment readiness scoring, reusable reports, export/print/rescan | QIE RPC/explorer + public GitHub REST | Mandatory evidence gates Ready; report schema and failure paths tested; no repository code execution |
| 4 | Wallet authentication and developer dashboard: QIE/EVM connect, nonce signatures, secure sessions, optional Supabase projects/history/settings | Supabase configuration | Public tools remain open; replay/expiry and ownership isolation tested; unconfigured persistence is explicit |
| 5 | On-chain Release Passport: canonical report commitments, publisher-scoped QIE registry, publication and independent verification | Stable report schema, wallet integration | Local deployment/tests pass; real transaction confirmation only; registry address configuration is explicit |
| 6 | Public passport verification: portable identifiers, report-to-chain comparison, opt-in hosted pages, genuine-publication search, downloads, sharing, integrity badges | Phase 5 registry, optional Supabase, privacy review | Only transaction-validated opt-in reports are public; modified/revoked/unavailable states tested; badges make no audit claim |
| 7 | DriftGuard, developer CLI, and GitHub Actions: manual deployment evidence comparison, JSON output, exit policies, read-only CI | Existing scan/report engines, Node 22 | Web and CLI comparisons agree on important drift; policy failures and unavailable evidence use deterministic non-zero exits; CI has no keys or transactions |
| 8 | Policy gates: thresholds, required checks, waivers, approvals, audit log | Teams + attestations | Deterministic allow/block decisions; exceptions attributable |
| 9 | Ecosystem integrations: Hardhat/Foundry plugins, public API/webhooks, QIE dApps | Stable API | Versioned, documented, tested on testnet |
| 10 | Production hardening: observability, CSP, rate limits, pen test, backups, incident response, SLA | All prior phases | Security review, SLOs, recovery and disclosure exercises |

### Phase gate rule

A phase is complete only when its exit criteria are demonstrated in `docs/PROGRESS.md`. Marketing may preview later phases, but the app must not pretend they exist.

## 9. Security and privacy plan

### Current controls

- Client-side analysis; no source upload.
- Strict report schema validation.
- Unkeyed SHA-256 integrity checks with explicit limits.
- Read-only wallet.
- Public RPC endpoint with timeout, no-store, and chain-ID validation.
- Contract-scan input/body limits, expected-chain validation, safe retries, response-size caps, a shared scan deadline, a 20-unit RPC/explorer data-read budget, short-lived in-process caches, and a best-effort per-instance rate limit.
- Public scanning has no account requirement. Configured Phase 4 uses an opaque HttpOnly session cookie and an owner-scoped server-side workspace; analytics remain absent.
- Local storage caps and fail-closed parsing.

### Known gaps

- No signed reports or on-chain authenticity.
- No CSP or formal threat model yet.
- No rate limiting on the public health endpoint.
- Contract-scan caching and rate limiting are per process, not globally durable across serverless instances.
- Local storage is readable by same-origin scripts and extensions.
- Static analysis has false positives/negatives.
- Dependency audit debt from wallets/Hardhat.

### Planned hardening (Phase 10)

- Content Security Policy and security headers.
- Rate limiting and abuse controls.
- Signed releases and dependency policy.
- Independent penetration test.
- Incident response and disclosure program.
- Backup/restore and SLO measurement for cloud features.

## 10. Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Users treat a score as an audit | Unsafe deployment | Persistent disclaimers, authenticity warning, “not an audit” copy, legal terms |
| False confidence from static rules | Missed vulnerabilities | Document scope, show evidence, recommend human review, plan recon/audit integrations |
| Sample data mistaken for real | Credibility loss | “Sample data” badges on every demo surface |
| Hash treated as signature | Impersonation | Explain unkeyed hashing; Phase 4 signatures/attestations |
| Local data loss | Frustration | Download report, clear storage guidance, future cloud sync |
| Scope creep across 10 phases | Unfinished core | Enforce phase gates and non-goals |
| RPC outage/misconfiguration | Health page fails | Honest error states, timeouts, chain-ID validation, fallback URL constant |
| Dependency vulnerabilities | Security debt | Deliberate upgrades, no force fixes, audit before production |

## 11. Success metrics

### Phase 1

- A new user can scan the sample contract and understand the top findings in under two minutes.
- A sealed report verifies successfully after download/reopen.
- A modified report fails verification.
- All routes render without console errors at mobile and desktop widths.
- `lint`, `typecheck`, 20 unit tests, 11 contract tests, and production build pass.
- No fake data or unlabeled planned feature is reachable.

### Phase 2

- A user can scan a public QIE address without a wallet or account.
- Correct-chain, bytecode, explorer, ABI, deployment, ERC-20, proxy, privilege, official-token, and RPC evidence is labeled independently.
- Upstream failures and missing evidence resolve to `UNKNOWN`, never `PASS`.
- Live QIE Mainnet and Testnet checks, clean lint/typecheck, 47 unit tests, 11 contract tests, and the production build pass.
- Privacy, security, terms, README, docs, and progress records match the Phase 2 data flow.

### Later phases

- Scan-to-report completion rate.
- Percentage of reports with a follow-up comparison.
- CI adoption and blocked unsafe deployments.
- On-chain attestations verified independently.
- Time from scan to human review.

## 12. Technical decisions

| Decision | Rationale |
| --- | --- |
| Next.js App Router + TypeScript | One deployable app, server API, strong typing, Vercel fit |
| Tailwind + Radix/shadcn-style primitives | Fast, accessible, consistent premium UI |
| Viem/Wagmi pinned to v2 | Stable APIs and QIE custom chain support |
| Browser Web Crypto for SHA-256 | No server round-trip; source stays local |
| Zod report schema | Fail-closed verification and storage |
| localStorage for Phase 1 | Zero backend, honest local-first scope |
| Deterministic rule engine | Testable, explainable, CI-ready later |
| Hardhat scaffold only | Validate contract design without pretending Phase 4 shipped |
| No Supabase/auth/billing | Avoid unneeded services and fake account flows |

## 13. Definition of done for Phase 1

- All required routes exist and are responsive.
- Landing page includes interactive preview, features, how it works, developer tools, QIE integration, pricing, FAQ, footer.
- Scanner, sealing, saving, comparison, and verification work end to end.
- Demo/sample and planned labels are visible.
- Legal and docs pages match actual behavior.
- Required project documents exist.
- Validation suite passes.
- `docs/PROGRESS.md` records the results and known issues.

## 14. Definition of done for Phase 2

- `/scan` offers separate source and on-chain modes without requiring a wallet.
- `/network` reports genuine QIE RPC and explorer health with fallback evidence.
- All twelve on-chain checks use pass, fail, warn, unknown, or not-applicable semantics.
- Explorer and RPC calls are validated, bounded, cached, rate-limited where appropriate, and deadline-aware.
- Known Mainnet and Testnet contracts and failure states are smoke-tested read-only.
- Phase 2 unit tests and all repository validation gates pass.
- User-facing disclosures match the public-address data flow and unsupported capabilities.
- `docs/PROGRESS.md` records the live integration snapshot and validation results.
- Work stops before Phase 3.
