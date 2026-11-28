# ChainReady

**Ship with confidence. Prove your readiness.**

ChainReady is a QIE-native deployment readiness platform for Solidity teams. It scans source code for launch risks, turns the result into a sealed report, and lets anyone re-verify that report's integrity before a contract reaches mainnet.

Built for **QIE Hackathon 3.0** in the **Developer Infrastructure & Tooling** track.

> **Phase 9 status:** the public application is live at [`chainready.vercel.app`](https://chainready.vercel.app) with genuine QIE reads, Supabase persistence configuration, and shared rate limiting. No QIE registry transaction was performed. Full Mainnet publication remains **NO-GO** until the documented contract, wallet, dependency, and adult-operator gates pass. See [`docs/MAINNET_DEPLOYMENT.md`](docs/MAINNET_DEPLOYMENT.md).

---

## What works today

- **Static Solidity analysis** — 26 transparent rules across security, access control, deployment safety, upgradeability, and code quality.
- **Deterministic scoring** — category weights, severity penalties, and hard caps for critical and high-severity findings. The grade is recomputed during verification.
- **Sealed reports** — SHA-256 source and report fingerprints produced with the Web Crypto API. The full source file is not stored in the report.
- **Offline verification** — paste or open a report to validate its schema, hashes, timestamp, score, grade, and analyzer metadata. Authenticity is explicitly marked as unproven.
- **Local-first workspace** — projects and reports live in browser `localStorage`; no account, upload, or database is required. Up to 20 reports per project.
- **Report comparison** — compare two reports for regressions, resolved findings, still-open findings, added checks, removed checks, and score/category deltas.
- **QIE network health** — a server API calls public QIE RPC endpoints for chain ID, block height, gas price, and latency. It validates the expected chain ID and surfaces failures honestly.
- **On-chain reconnaissance** — enter a QIE Mainnet or Testnet contract address to inspect runtime bytecode and its keccak256 hash, explorer verification and ABI data, deployment evidence, ERC-20 metadata, EIP-1967 proxy slots, owner/privileged-function indicators, and tracked official-token metadata. Unavailable evidence is `Unknown`, never a pass.
- **QIE/EVM wallet** — connect an injected wallet, switch QIE networks, read address/balance, authenticate, and explicitly publish registry commitments when configured. Phase 8C adds only a local Hardhat mock-token transfer simulation; production transfers and approvals remain disabled.
- **Release Passport** — review a generated report, explicitly approve a configured registry transaction, wait for a genuine receipt, and independently compare the RFC 8785 report commitment with QIE. A passport is not a safety certificate.
- **Public passport verification** — use a portable `crp1` identifier and exported report to distinguish verified, modified, missing, revoked, wrong-network, and unavailable evidence. Configured deployments can opt into public pages, directory discovery, downloads, and integrity-only badges.
- **DriftGuard** — compare saved scans, uploaded reports, deployment configuration, or a fresh QIE scan across bytecode, proxy, ownership, verification, GitHub, token, and readiness evidence. Unavailable evidence remains explicit.
- **CLI and CI** — run read-only scans, verify report integrity, compare reports, and apply deterministic policies from Node.js or GitHub Actions without keys or transactions.
- **Explore lookup** — validate an EVM address, open the official QIE explorer, or hand it to the on-chain scanner.
- **Complete product site** — original control-room landing page with interactive scanner, Passport, DriftGuard, and CLI visualizations; docs, pricing, network, legal pages, persistent light/dark/system themes, sitemap, and robots.

The demo report is generated from a deliberately flawed sample contract and is labeled **Sample data** everywhere it appears. It is not a scan of a deployed contract.

---

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Product landing page, interactive report preview, features, QIE integration, pricing preview, FAQ |
| `/scan` | Run a local source scan, read-only QIE contract scan, or GitHub-backed release-readiness report |
| `/app` | Workspace overview with metrics, recent reports, and QIE shortcuts |
| `/app/projects` | Search projects, inspect report history, compare or rescan, delete local projects |
| `/app/cloud` | Authenticated Supabase project and scan-history dashboard when configured |
| `/app/settings` | Authenticated wallet profile and session information |
| `/compare` | DriftGuard deployment evidence plus saved source-report comparison and JSON export |
| `/verify` | Verify local report integrity or compare an exported Release Passport report with QIE |
| `/passport` | Recompute a release report commitment and compare it with a configured publisher-scoped QIE registry record |
| `/passport/[identifier]` | Hosted public passport page when a genuine publication was explicitly indexed |
| `/explore` | Genuine public passport directory, address lookup, and official QIE resources |
| `/network` | Live QIE Mainnet/Testnet RPC health and a read-only wallet panel |
| `/docs` | Quickstart, scoring, all 26 rules, integrity model, QIE config, local workspace, API, roadmap |
| `/pricing` | Free developer tooling and clearly labeled proposed $9 Pro / $29 Team previews |
| `/support` | Test-only voluntary QUSDC support architecture; production treasury and transfers disabled |
| `/security` | Security model, source/report handling, wallet scope, limitations, disclosure notes |
| `/privacy` | Data stored locally, network requests, third parties, retention, choices |
| `/terms` | Developer-preview terms, no-audit disclaimer, acceptable use, warranties, liability |

---

## Quick start

Requirements: Node.js 20.9+ (Node 22 LTS recommended) and npm.

```bash
npm install
cp .env.example .env.local   # optional; defaults work without it
npm run dev
```

Open `http://localhost:3000`.

No API keys, database, or wallet are required for public scanning. The public QIE RPC defaults are used when environment variables are absent. Authenticated persistence requires the optional server-only Supabase configuration.

### Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | No | Public origin for metadata/sitemap. Defaults to `http://localhost:3000`. |
| `NEXT_PUBLIC_QIE_MAINNET_RPC_URL` | No | Override the QIE Mainnet RPC used by the app. |
| `NEXT_PUBLIC_QIE_TESTNET_RPC_URL` | No | Override the QIE Testnet RPC used by the app. |
| `QIE_DEPLOYER_KEY` | Testnet deployment only | Server/local-only Testnet key. Never expose it with `NEXT_PUBLIC_`. |
| `QIE_TESTNET_RPC_URL` | No | Optional deployment-script RPC override. |
| `CONFIRM_QIE_TESTNET_DEPLOY` | Testnet deployment only | Must equal `YES` before the script can broadcast. |
| `QIE_MAINNET_DEPLOYER_KEY` | Authorized Mainnet deployment only | Dedicated Mainnet key in the adult operator's local secret store; never reuse Testnet credentials or paste it into chat. |
| `QIE_MAINNET_RPC_URL` | No | Server/local Mainnet deployment RPC override; defaults to the official RPC. |
| `CHAINREADY_MAINNET_OPERATOR_APPROVED` | Authorized Mainnet deployment only | First fail-closed operator gate; must equal `YES`. |
| `CONFIRM_QIE_MAINNET_DEPLOY` | Authorized Mainnet deployment only | Exact second cost-approval phrase documented in `.env.example`. |
| `CHAINREADY_REGISTRY_ADDRESS` | Verification scripts only | Confirmed deployed address used for bytecode and explorer verification checks. |
| `NEXT_PUBLIC_CHAINREADY_REGISTRY_TESTNET_ADDRESS` | No | Enables real Testnet passport reads/writes only after a verified deployment. |
| `NEXT_PUBLIC_CHAINREADY_REGISTRY_MAINNET_ADDRESS` | No | Reserved for an explicitly authorized, verified future Mainnet deployment. |
| `GITHUB_TOKEN` | No | Server-only token for higher public GitHub REST limits. |
| `SUPABASE_URL` | Cloud only | Server-only Supabase project URL. |
| `SUPABASE_SECRET_KEY` | Cloud only | Server-only secret/service-role credential. Never expose it to browser code. |
| `RATE_LIMIT_HASH_SECRET` | Cloud only | Server-only 32+ character HMAC secret for privacy-preserving shared rate-limit buckets. |
| `NEXT_PUBLIC_CHAINREADY_PAYMENT_MODE` | Local test only | Must equal `local`; production payment mode does not exist. |
| `NEXT_PUBLIC_CHAINREADY_LOCAL_TOKEN_ADDRESS` | Local test only | Deployed `MockQUSDC` address on chain 31337. |
| `NEXT_PUBLIC_CHAINREADY_LOCAL_TREASURY_ADDRESS` | Local test only | Local Hardhat recipient; never a production treasury. |

All `NEXT_PUBLIC_*` values are visible to the browser. Never put a secret in them.

---

## Scripts

```bash
npm run dev              # Start the Next.js dev server
npm run build            # Production build
npm run start            # Serve the production build
npm run lint             # ESLint
npm run typecheck        # TypeScript, no emit
npm run test             # Vitest unit tests
npm run test:e2e         # Production journeys plus the 320–1920px responsive matrix
npm run test:e2e:ui      # Playwright interactive UI
npm run cli -- --help    # CLI entry point (commands: scan, verify, compare, ci)
npm run ci:chainready    # Apply chainready.config.json policy
npm run contracts:compile # Compile Solidity with Hardhat
npm run contracts:test   # Run the Hardhat registry tests
npm run contracts:deploy:local # Deploy to an ephemeral local Hardhat network
npm run payments:deploy:local # Deploy MockQUSDC to a separately running local Hardhat node
npm run contracts:deploy:qie-testnet # Explicitly gated QIE Testnet deployment
npm run contracts:estimate:qie-mainnet # Read-only gas/cost estimate; no key or broadcast
npm run contracts:deploy:qie-mainnet # Double-gated Mainnet broadcast; explicit approval required
npm run contracts:prepare-verification:qie-mainnet # Match bytecode and create standard JSON input
npm run contracts:check-verification:qie-mainnet # Independently read explorer verification status
npm run production:check:read-only # Fail-closed approved beta environment check
npm run production:check:cloud # Supabase/shared-limiter environment check without registry writes
npm run production:check:full # Future full-production environment-shape check
npm run check            # lint + typecheck + test + build
RUN_QIE_LIVE_TESTS=1 npx vitest run src/lib/onchain/scan.live.test.ts # optional live read-only QIE checks
```

The committed `.env.example` is the only env file tracked by git.

CLI usage, Windows examples, exit codes, policy fields, and GitHub Actions setup are documented in [`docs/CLI.md`](docs/CLI.md). CLI scans reuse the deployed/local `/api/contract/scan` service; set `CHAINREADY_API_URL` or pass `--api` when it is not running at `http://localhost:3000`.

The verified Vercel deployment, point-in-time gas estimate, Supabase migration procedure, blockers, and genuine deployment record are documented in [`docs/MAINNET_DEPLOYMENT.md`](docs/MAINNET_DEPLOYMENT.md). No registry address or transaction is claimed until observed.

---

## Architecture

```text
src/
  app/
    (site)/              Public product, tools, docs, legal
    (app)/app/           Workspace shell and dashboard routes
    api/network/status/  Server-only QIE RPC/explorer health endpoint
    api/contract/scan/   Rate-limited read-only contract reconnaissance
    api/readiness/scan/  Combined QIE and public GitHub readiness report
    api/passports/       Validated optional public passport index
    api/badge/           Integrity-only SVG status badges
  components/
    marketing/           Landing sections and interactive preview
    scan/ verify/ compare/ network/ app/ explore/
    common/ ui/          Shared primitives and data-display components
    legal/               Shared legal page shell
  lib/
    readiness/           Types, scoring, 26-rule analyzer, sealing, verification, compare
    onchain/             Address validation, scan aggregation, result types
    readiness-v2/        Release report schema, GitHub client, scoring, orchestration
    qie/                 Bounded RPC/explorer clients, cache, request budget
    workspace/           localStorage schema, store, selectors, React hook
    qie.ts               QIE chain constants and explorer helpers
    wagmi.ts             QIE/EVM injected wallet configuration
    payments/            Local-only configuration, receipt verification, and history
contracts/
  ReadinessRegistry.sol  Historical single-attester scaffold
  ChainReadyRegistry.sol Phase 5 publisher-scoped Release Passport registry
  MockQUSDC.sol          Phase 8C valueless local payment simulation token
test/
  registry.test.ts       Hardhat tests for the scaffold
```

### Static analyzer

The source analyzer is intentionally transparent and deterministic. It reads source patterns; it does not compile, execute, fuzz, or inspect deployed bytecode. The separate on-chain scanner reads deployed bytecode and public metadata but does not replace source review. Every source rule is documented in `/docs#rules`.

Scoring highlights:

- Any non-passing critical finding caps the score at **39** and grades the report **Blocked**.
- Any failing high-severity finding caps the score at **64** and grades it **At risk**.
- Grades: 85+ low-risk, 70–84 review, 50–69 at-risk, below 50 blocked.
- The verification flow recomputes the score, grade, summary, and category totals from the reported checks.

### Report integrity

A sealed report contains:

- `sourceHash` — SHA-256 of normalized source.
- `reportHash` — SHA-256 of the canonical report payload, excluding the hash field itself.
- Findings with short evidence snippets, score, grade, summary, categories, analyzer metadata, and timestamps.

Local verification is **tamper-evident, not tamper-proof**. A configured Release Passport can prove that a wallet published a matching commitment at a recorded time, but it still does not prove source authorship, audit status, or contract safety.

### QIE networks

| Network | Chain ID | RPC | Explorer |
| --- | --- | --- | --- |
| QIE Mainnet | 1990 (`0x7c6`) | `https://rpc1mainnet.qie.digital` | `https://mainnet.qie.digital` |
| QIE Testnet | 1983 (`0x7bf`) | `https://rpc1testnet.qie.digital` | `https://testnet.qie.digital` |

Testnet faucet: `https://www.qie.digital/faucet`. Chain and currency values live in `src/lib/qie.ts` and are reused across the app, API, and docs.

---

## Local-first data and security

- The full source file is read with the File API and analyzed in memory. It is **not uploaded or persisted**.
- Reports include short source evidence snippets. Those snippets and project metadata are stored in `localStorage` under `chainready.workspace.v1`.
- There is no encryption at rest beyond the browser/OS. Any script on the origin, a malicious extension, or physical access could read the workspace.
- The unconfigured default has no server-side account data. Configured Phase 4 uses an opaque HttpOnly session cookie and Supabase records owned by the authenticated wallet; analytics and advertising trackers remain absent.
- Public tools require no account. When Phase 4 persistence is configured, wallet sign-in uses an expiring one-time challenge and an opaque HttpOnly session cookie; connected addresses alone are never trusted as authentication.
- `/api/network/status` reads public network metadata. `/api/contract/scan` receives only a selected QIE network and public contract address. `/api/readiness/scan` additionally accepts report metadata and an optional canonical public GitHub repository, then performs bounded QIE and GitHub REST reads. Application URLs are never fetched. No route receives source code, private keys, or connected-wallet credentials.
- Wallet connection is injected-only. Authentication uses a canonical one-time dashboard challenge. Release Passport writes require explicit review. The support flow can request only an exact mock-token transfer on local Hardhat chain 31337 when deliberately configured; ChainReady never requests token approvals or production support transfers.
- Do not use ChainReady as a substitute for a professional audit. The legal pages and every report state this.

See `/security` and `/privacy` for the full descriptions.

---

## Release Passport registry

`contracts/ChainReadyRegistry.sol` is the Phase 5 publisher-scoped registry. It stores only the publisher, hashed project/release identifiers, canonical report hash, scanned chain/block, schema version, publication time, and revocation state. It supports initial publication, updates, reads, and revocation.

It is compiled, tested, and deployed successfully to an ephemeral local Hardhat network. It is **not deployed to QIE**, **not audited**, and the app remains disabled until a verified address is configured. `ReadinessRegistry.sol` is retained as the historical scaffold only.

```bash
npm run contracts:compile
npm run contracts:test
npm run contracts:deploy:local
```

The complete contract suite covers publisher-scoped publishing, reads, updates, duplicate handling, zero/identical hashes, unauthorized changes, revocation, and the historical scaffold.

---

## Validation

The Phase 8 release candidate was validated with:

```text
npm run lint               pass
npm run typecheck          pass
npm run test               103 tests pass, 2 opt-in live tests skipped
npm run contracts:compile  ChainReadyRegistry compiles
npm run contracts:test     22 tests pass, including 4 local payment simulations
npm run contracts:deploy:local ephemeral deployment passes
npm run build              production build passes (35 route entries)
npm run test:e2e           24 pass, 18 intentional project-specific skips
live QIE tests             2 pass
```

Hardhat prints a Node.js support warning on Node 25; use Node 22 LTS for release work. The November 26 Phase 8A audit reports 0 current `npm audit` advisories. Continue deliberate dependency upgrades and do not use `npm audit fix --force`; see the release checklist for the full risk record.

---

## Intentionally not built

- Team accounts, cross-wallet sharing, and automatic local-to-cloud migration.
- Billing, checkout, subscriptions, or plan enforcement.
- Production support transfers or a configured treasury; the payment interface is local-test-only.
- GitHub App installation, pull-request annotations, or scheduled monitoring infrastructure.
- A deployed or independently audited QIE registry; the implemented Release Passport flow remains disabled until a reviewed address is configured.
- Dependency analysis, transaction simulation, execution tracing, fuzzing, or formal verification.
- Team collaboration and billing.
- Analytics, marketing email, or tracking.

These are mapped to later phases in `/docs#roadmap` and `docs/PROJECT_PLAN.md`. “Planned” in the UI never means available.

---

## Documentation

- `docs/PROJECT_PLAN.md` — product scope, architecture, 10-phase roadmap, risks, success criteria.
- `docs/PROGRESS.md` — current phase status, live QIE evidence, validation results, and known blockers.
- `docs/RELEASE_CHECKLIST.md` — Phase 8 gates, security findings, blockers, and release decision.
- `docs/FINAL_AUDIT.md` — independent Phase 8D journey and defect summary.
- `docs/FINAL_FEATURE_MATRIX.md` — verified state of all 93 inventoried features.
- `docs/FINAL_SECURITY_REVIEW.md` — confirmed controls and open production risks.
- `docs/FINAL_RESPONSIVE_REVIEW.md` — eight-width light/dark browser evidence.
- `docs/FINAL_DEPLOYMENT_GATE.md` — conditional beta boundary and exact next steps.
- `docs/PAYMENT_ARCHITECTURE.md` — Phase 8C payment boundaries, receipt rules, and billing roadmap.
- `docs/TREASURY_SECURITY.md` — treasury separation, multisignature, and operator activation checklist.
- `AGENTS.md` — operating instructions for future contributors and coding agents.
- `/docs` — user-facing documentation and the full rule reference.

---

## Hackathon

ChainReady is an independent project built for QIE Hackathon 3.0. It is not affiliated with QIE. QIE names, RPC endpoints, and explorer links are used to integrate with the public network.
